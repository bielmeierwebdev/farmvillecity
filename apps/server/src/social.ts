import { randomUUID } from 'node:crypto';
import { and, count, desc, eq, inArray, max, ne, or, sql } from 'drizzle-orm';
import { levelOf, MAX_FRIENDS, RuleError, type Me, type Message, type Person, type Profile, type Relation, type Social, type SocialAction, type Visits, type Whereabouts } from '@fl/shared';
import type { Db } from './db';
import { blocks, friends, messages, photos, players, reports, requests } from './schema';

type Presence = (id: string) => Whereabouts | null;
const PENDING_MAX = 50;
const card = { id: players.id, name: players.name, avatar: players.avatar, xp: players.xp };
const person = ({ xp, ...p }: Pick<typeof players.$inferSelect, 'id' | 'name' | 'avatar' | 'xp'>): Person => ({ id: p.id, name: p.name, avatar: p.avatar, level: levelOf(xp) });

/** Freunde, Anfragen, Sperren, private Nachrichten und Profile. */
export class SocialBook {
  constructor(private db: Db, private presence: Presence) {}

  async me(id: string): Promise<Me> { const [p] = await this.db.select({ id: players.id, code: players.code, email: players.email, visits: players.visits, sharePos: players.sharePos }).from(players).where(eq(players.id, id)); return p; }
  async setPrivacy(id: string, v: { visits: Visits; sharePos: boolean }) { await this.db.update(players).set(v).where(eq(players.id, id)); }
  async friendIds(id: string): Promise<string[]> { return (await this.db.select({ id: friends.otherId }).from(friends).where(eq(friends.playerId, id))).map((f) => f.id); }
  /** Alle, mit denen in einer der beiden Richtungen eine Sperre besteht. */
  async walls(id: string): Promise<string[]> { return (await this.db.select().from(blocks).where(or(eq(blocks.playerId, id), eq(blocks.otherId, id)))).map((b) => (b.playerId === id ? b.otherId : b.playerId)); }

  async snapshot(id: string): Promise<Social> {
    const [me, fr, inc, out, bl, un, last] = await Promise.all([
      this.me(id),
      this.db.select({ ...card, sharePos: players.sharePos, seenAt: players.seenAt, visits: players.visits }).from(friends).innerJoin(players, eq(players.id, friends.otherId)).where(eq(friends.playerId, id)),
      this.db.select(card).from(requests).innerJoin(players, eq(players.id, requests.fromId)).where(eq(requests.toId, id)).orderBy(desc(requests.at)),
      this.db.select(card).from(requests).innerJoin(players, eq(players.id, requests.toId)).where(eq(requests.fromId, id)).orderBy(desc(requests.at)),
      this.db.select(card).from(blocks).innerJoin(players, eq(players.id, blocks.otherId)).where(eq(blocks.playerId, id)),
      this.db.select({ from: messages.fromId, n: count() }).from(messages).where(and(eq(messages.toId, id), eq(messages.read, false))).groupBy(messages.fromId),
      this.db.select({ from: messages.fromId, to: messages.toId, at: max(messages.at) }).from(messages).where(or(eq(messages.toId, id), eq(messages.fromId, id))).groupBy(messages.fromId, messages.toId),
    ]);
    const lastAt = (f: string) => Math.max(0, ...last.filter((l) => l.from === f || l.to === f).map((l) => l.at ?? 0));
    return {
      me, incoming: inc.map(person), outgoing: out.map(person), blocked: bl.map(person),
      friends: fr.map((f) => { const place = this.presence(f.id); return { ...person(f), online: !!place, place: f.sharePos ? place : null, seenAt: f.seenAt, unread: un.find((u) => u.from === f.id)?.n ?? 0, lastAt: lastAt(f.id), visits: f.visits !== 'none' }; }).sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name, 'de')),
    };
  }
  async relation(me: string, id: string): Promise<Relation> {
    if (me === id) return 'self';
    const [[b], [f], rs] = await Promise.all([
      this.db.select().from(blocks).where(and(eq(blocks.playerId, me), eq(blocks.otherId, id))), this.db.select().from(friends).where(and(eq(friends.playerId, me), eq(friends.otherId, id))),
      this.db.select().from(requests).where(or(and(eq(requests.fromId, me), eq(requests.toId, id)), and(eq(requests.fromId, id), eq(requests.toId, me)))),
    ]);
    return b ? 'blocked' : f ? 'friend' : rs.some((r) => r.fromId === id) ? 'incoming' : rs.length ? 'outgoing' : 'none';
  }
  async act(me: string, a: SocialAction, now: number) {
    if (a.id === me) throw new RuleError('Das bist du selbst.');
    const pair = (t: typeof friends | typeof blocks, x: string, y: string) => and(eq(t.playerId, x), eq(t.otherId, y)), ask = (x: string, y: string) => and(eq(requests.fromId, x), eq(requests.toId, y));
    await this.db.transaction(async (tx) => {
      // Beide Zeilen in fester Reihenfolge sperren, damit gleichzeitige Anfragen sich nicht verklemmen oder doppeln
      const both = await tx.select({ id: players.id }).from(players).where(inArray(players.id, [me, a.id])).orderBy(players.id).for('update');
      if (both.length < 2) throw new RuleError('Diese Person gibt es nicht.');
      const total = async (x: string) => (await tx.select({ n: count() }).from(friends).where(eq(friends.playerId, x)))[0].n;
      const join = async () => {
        if ((await total(me)) >= MAX_FRIENDS || (await total(a.id)) >= MAX_FRIENDS) throw new RuleError('Mehr Freunde passen nicht in die Liste.');
        await tx.delete(requests).where(or(ask(me, a.id), ask(a.id, me)));
        await tx.insert(friends).values([{ playerId: me, otherId: a.id, at: now }, { playerId: a.id, otherId: me, at: now }]).onConflictDoNothing();
      };
      switch (a.type) {
        case 'request': {
          if ((await tx.select().from(blocks).where(pair(blocks, me, a.id))).length) throw new RuleError('Du hast diese Person blockiert.');
          if ((await tx.select().from(blocks).where(pair(blocks, a.id, me))).length) throw new RuleError('Diese Person nimmt keine Anfragen von dir an.');
          if ((await tx.select().from(friends).where(pair(friends, me, a.id))).length) throw new RuleError('Ihr seid schon befreundet.');
          if ((await tx.select().from(requests).where(ask(a.id, me))).length) { await join(); break; }
          if ((await tx.select({ n: count() }).from(requests).where(eq(requests.fromId, me)))[0].n >= PENDING_MAX) throw new RuleError('Du hast schon sehr viele offene Anfragen.');
          await tx.insert(requests).values({ fromId: me, toId: a.id, at: now }).onConflictDoNothing();
          break;
        }
        case 'accept': if (!(await tx.select().from(requests).where(ask(a.id, me))).length) throw new RuleError('Diese Anfrage gibt es nicht mehr.'); await join(); break;
        case 'decline': await tx.delete(requests).where(ask(a.id, me)); break;
        case 'cancel': await tx.delete(requests).where(ask(me, a.id)); break;
        case 'unfriend': await tx.delete(friends).where(or(pair(friends, me, a.id), pair(friends, a.id, me))); break;
        case 'block':
          await tx.delete(friends).where(or(pair(friends, me, a.id), pair(friends, a.id, me))); await tx.delete(requests).where(or(ask(me, a.id), ask(a.id, me)));
          await tx.insert(blocks).values({ playerId: me, otherId: a.id, at: now }).onConflictDoNothing(); break;
        case 'unblock': await tx.delete(blocks).where(pair(blocks, me, a.id)); break;
      }
    });
  }
  /** Suche nach Namensanfang oder genauem Spielercode. */
  async search(me: string, q: string): Promise<Person[]> {
    const like = `${q.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`, rows = await this.db.select(card).from(players).where(and(ne(players.id, me), or(sql`lower(${players.name}) like ${like}`, eq(players.code, q.toUpperCase())))).orderBy(desc(players.seenAt)).limit(12), walls = new Set(await this.walls(me));
    return rows.filter((r) => !walls.has(r.id)).map(person);
  }
  async canVisit(me: string, id: string): Promise<boolean> {
    const [[p], walls, rel] = await Promise.all([this.db.select({ visits: players.visits }).from(players).where(eq(players.id, id)), this.walls(me), this.relation(me, id)]);
    return !!p && me !== id && !walls.includes(id) && (p.visits === 'all' || (p.visits === 'friends' && rel === 'friend'));
  }
  async profile(me: string, id: string): Promise<Omit<Profile, 'title' | 'trophies' | 'rating' | 'group' | 'canInvite'>> {
    const [p] = await this.db.select().from(players).where(eq(players.id, id));
    if (!p) throw new RuleError('Diese Person gibt es nicht.');
    const [relation, canVisit, walls] = await Promise.all([this.relation(me, id), this.canVisit(me, id), this.walls(me)]), s = p.stats, wall = walls.includes(id), close = relation === 'friend' || relation === 'self';
    const pics = close ? await this.db.select({ id: photos.id, at: photos.at, data: photos.data }).from(photos).where(and(eq(photos.playerId, id), eq(photos.shared, true))).orderBy(desc(photos.at)).limit(6) : [];
    return { ...person(p), relation, canVisit, online: !wall && !!this.presence(id), since: p.createdAt, stats: { harvest: s.harvest ?? 0, meet: s.meet ?? 0, favor: s.favor ?? 0, help: s.help ?? 0 }, photos: pics };
  }
  async send(me: string, to: string, text: string, now: number): Promise<Message> {
    if ((await this.relation(me, to)) !== 'friend') throw new RuleError('Schreiben kannst du nur deinen Freunden.');
    const m = { id: randomUUID(), from: me, to, text, at: now };
    await this.db.insert(messages).values({ id: m.id, fromId: me, toId: to, text, at: now, read: false });
    return m;
  }
  async thread(me: string, other: string): Promise<Message[]> {
    const rows = await this.db.select().from(messages).where(or(and(eq(messages.fromId, me), eq(messages.toId, other)), and(eq(messages.fromId, other), eq(messages.toId, me)))).orderBy(desc(messages.at)).limit(100);
    return rows.reverse().map((m) => ({ id: m.id, from: m.fromId, to: m.toId, text: m.text, at: m.at }));
  }
  async read(me: string, other: string) { await this.db.update(messages).set({ read: true }).where(and(eq(messages.toId, me), eq(messages.fromId, other), eq(messages.read, false))); }
  async report(me: string, target: string, reason: string, context: string[], now: number) {
    if (me === target) throw new RuleError('Das bist du selbst.');
    if (!(await this.db.select({ id: players.id }).from(players).where(eq(players.id, target))).length) throw new RuleError('Diese Person gibt es nicht.');
    await this.db.insert(reports).values({ id: randomUUID(), fromId: me, targetId: target, reason, context, at: now });
  }
  async seen(id: string, now: number) { await this.db.update(players).set({ seenAt: now }).where(eq(players.id, id)); }
}
