import { randomInt, randomUUID } from 'node:crypto';
import { DAILY_GIFTS } from '@fc/content';
import type { CommandResult, FriendProfile, FriendsView } from '@fc/protocol';
import { change, feastGood, playerLevel, readSave, receiveGift, RuleError, START_LOOK, tasteFeast, type Look, type SaveState } from '@fc/rules';
import { and, count, eq, inArray, isNull, or } from 'drizzle-orm';
import type { Db } from '../db/open';
import { friendCodes, friendships, gifts, saveClock, savePlayer, saveProfile, saves as saveHeads, saveStats } from '../db/schema';
import { GameError } from '../http/errors';
import type { SaveStore } from '../saves/store';

export const MAX_FRIENDS = 30;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
/** Echter Kalendertag, Wechsel um Mitternacht nach koordinierter Weltzeit */
const realDay = (now: number) => Math.floor(now / 86_400_000);
/** So lange blüht jemand am Freundschaftsbaum nach dem letzten Spielen weiter */
const ACTIVE = 7 * 86_400_000;
const missing = () => new GameError('not_found', 'Ihr seid nicht (mehr) befreundet.');

/** Freunde, Anfragen und Tagesgeschenke. Farmen bleiben getrennt: Hierüber kommen nur Pakete aus einer festen Liste. */
export class Friends {
  constructor(private db: Db, private now: () => number, private saves: SaveStore) {}

  private async code(accountId: string): Promise<string> {
    for (;;) {
      const [old] = await this.db.select().from(friendCodes).where(eq(friendCodes.accountId, accountId)); if (old) return old.code;
      await this.db.insert(friendCodes).values({ accountId, code: newCode() }).onConflictDoNothing();
    }
  }
  private between = (a: string, b: string) => or(and(eq(friendships.from, a), eq(friendships.to, b)), and(eq(friendships.from, b), eq(friendships.to, a)));
  private async friendsOf(db: Db, id: string) { const rows = await db.select().from(friendships).where(or(eq(friendships.from, id), eq(friendships.to, id))); return { friends: rows.filter((r) => r.accepted).map((r) => (r.from === id ? r.to : r.from)), asked: rows.filter((r) => !r.accepted && r.to === id).map((r) => r.from) }; }

  async view(id: string): Promise<FriendsView> {
    const code = await this.code(id), { friends, asked } = await this.friendsOf(this.db, id), all = [...friends, ...asked], day = realDay(this.now());
    const people = all.length ? await this.db.select({ id: saveProfile.accountId, playerName: saveProfile.playerName, farmName: saveProfile.farmName, look: saveProfile.look, day: saveClock.dayIndex, player: savePlayer.data, stats: saveStats.data, seen: saveHeads.updatedAt }).from(saveProfile).innerJoin(saveHeads, eq(saveHeads.accountId, saveProfile.accountId)).leftJoin(saveStats, eq(saveStats.accountId, saveProfile.accountId)).innerJoin(saveClock, eq(saveClock.accountId, saveProfile.accountId)).leftJoin(savePlayer, eq(savePlayer.accountId, saveProfile.accountId)).where(inArray(saveProfile.accountId, all)) : [];
    const sent = new Set((await this.db.select({ to: gifts.to }).from(gifts).where(and(eq(gifts.from, id), eq(gifts.day, day)))).map((g) => g.to));
    const mine = await this.db.select({ id: gifts.id, from: saveProfile.playerName, item: gifts.item, n: gifts.n }).from(gifts).innerJoin(saveProfile, eq(saveProfile.accountId, gifts.from)).where(and(eq(gifts.to, id), isNull(gifts.claimedAt))).orderBy(gifts.day);
    const level = (player: unknown) => { const v = (player as { v?: { xp: Record<string, number> } } | null)?.v; return v ? playerLevel({ player: v } as never) : 1; };
    return {
      code, gifts: mine,
      friends: people.filter((p) => friends.includes(p.id)).map((p) => ({ id: p.id, playerName: p.playerName, farmName: p.farmName, look: { ...START_LOOK, ...(p.look as Partial<Look> | null) }, level: level(p.player), dayIndex: p.day, gifted: sent.has(p.id), active: this.now() - p.seen < ACTIVE, brings: feastGood((p.stats as { v?: SaveState['stats'] } | null)?.v?.seen ?? {}, day, p.id) })).sort((a, b) => a.playerName.localeCompare(b.playerName, 'de')),
      requests: people.filter((p) => asked.includes(p.id)).map((p) => ({ id: p.id, playerName: p.playerName, farmName: p.farmName })),
    };
  }
  async ask(id: string, code: string): Promise<'asked' | 'friends'> {
    const [other] = await this.db.select().from(friendCodes).innerJoin(saveProfile, eq(saveProfile.accountId, friendCodes.accountId)).where(eq(friendCodes.code, code.replace(/[^A-Z0-9]/g, ''))), to = other?.friend_codes.accountId;
    if (!to) throw new GameError('not_found', 'Diesen Freundescode gibt es nicht.');
    if (to === id) throw new GameError('invalid', 'Das ist dein eigener Code. Schön, dass du dich magst.');
    return this.db.transaction(async (tx) => {
      const [old] = await tx.select().from(friendships).where(this.between(id, to)).for('update');
      if (old?.accepted) throw new GameError('invalid', 'Ihr seid schon befreundet.');
      if (old && old.from === id) return 'asked';
      await this.room(tx, id); await this.room(tx, to);
      if (old) { await tx.update(friendships).set({ accepted: true }).where(this.between(id, to)); return 'friends'; }
      await tx.insert(friendships).values({ from: id, to, accepted: false, createdAt: this.now() }).onConflictDoNothing(); return 'asked';
    });
  }
  private async room(db: Db, id: string) { const [n] = await db.select({ n: count() }).from(friendships).where(or(eq(friendships.from, id), eq(friendships.to, id))); if ((n?.n ?? 0) >= MAX_FRIENDS) throw new GameError('invalid', `Mehr als ${MAX_FRIENDS} Freunde und Anfragen passen nicht ins Adressbuch.`); }
  async accept(id: string, from: string) { const r = await this.db.update(friendships).set({ accepted: true }).where(and(eq(friendships.from, from), eq(friendships.to, id))).returning(); if (!r.length) throw new GameError('not_found', 'Diese Anfrage gibt es nicht mehr.'); }
  /** Beendet eine Freundschaft oder lehnt eine Anfrage ab */
  async remove(id: string, other: string) { await this.db.delete(friendships).where(this.between(id, other)); }

  async send(id: string, to: string, gift: number) {
    const g = DAILY_GIFTS[gift]; if (!g) throw new GameError('invalid', 'Dieses Geschenk gibt es nicht.');
    const [f] = await this.db.select().from(friendships).where(and(this.between(id, to), eq(friendships.accepted, true))); if (!f) throw missing();
    const made = await this.db.insert(gifts).values({ id: randomUUID(), from: id, to, day: realDay(this.now()), item: g[0], n: g[1] }).onConflictDoNothing().returning({ id: gifts.id });
    if (!made.length) throw new GameError('invalid', 'Heute hast du dorthin schon ein Paket geschickt. Morgen wieder!');
  }
  private async bound(id: string, other: string) { const [f] = await this.db.select().from(friendships).where(and(this.between(id, other), eq(friendships.accepted, true))); if (!f) throw missing(); }
  /** Steckbrief eines Freundes. Nur für Befreundete und ohne Kontodaten. */
  async profile(id: string, friend: string): Promise<FriendProfile> {
    await this.bound(id, friend); const v = (await this.view(id)).friends.find((f) => f.id === friend), s = (await this.saves.load(friend))?.state; if (!v || !s) throw missing(); const seen = s.stats.seen;
    return { ...v, birthday: s.profile.birthday, married: s.social.married, kids: s.social.kids.map((k) => k.name), skills: s.player.xp, pet: s.animals.pet?.name ?? null, animals: s.animals.list.length, crops: seen.sorten?.length ?? 0, dishes: seen.gerichte?.length ?? 0, fish: seen.fischarten?.length ?? 0, museum: s.world.museum.length, deepest: s.mine.deepest, achievements: s.stats.done.length };
  }
  /** Probiert auf dem Fest, was ein Freund mitgebracht hat. Was es ist, entscheidet der Server. */
  async taste(id: string, b: { id: string; friend: string; revision: number; at: number }): Promise<CommandResult> {
    await this.bound(id, b.friend); const good = (await this.view(id)).friends.find((f) => f.id === b.friend)?.brings; if (!good) throw missing();
    return this.saves.change(id, b.revision, b.id, (state, dice) => { try { const o = change(state, dice(state), (c) => tasteFeast(c, b.friend, good, b.at)); return { ...o, state: readSave(o.state), failed: [] }; } catch (e) { throw e instanceof RuleError ? new GameError('invalid', e.message) : e; } });
  }
  /** Öffnet ein Paket. Vermerk und Gegenstand entstehen in derselben Transaktion, also genau einmal. */
  claim(id: string, gift: string, revision: number): Promise<CommandResult> {
    return this.saves.change<typeof gifts.$inferSelect>(id, revision, gift, (state, dice, g) => { const o = change(state, dice(state), (c) => receiveGift(c, g.item, g.n)); return { ...o, state: readSave(o.state), failed: [] }; }, async (tx) => {
      const [g] = await tx.update(gifts).set({ claimedAt: this.now() }).where(and(eq(gifts.id, gift), eq(gifts.to, id), isNull(gifts.claimedAt))).returning();
      if (!g) throw new GameError('not_found', 'Dieses Paket ist schon geöffnet.'); return g;
    });
  }
}
