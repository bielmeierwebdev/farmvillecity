import { randomUUID } from 'node:crypto';
import { and, asc, count, eq, sql, inArray } from 'drizzle-orm';
import { villageGifts, withVillage, STARTER_HOME, boardBoat, helpWater, plotPatch, tripAt, type Trip,
  applyAction, festAt, festClaim, festGive, NEW_LIFE, countStat, key, mergePatch, NEW_HOME, MAX_PHOTOS, RuleError, CROPS, endDay, FIRST_MORNING, DAY_MS, type DayReport, newFarm, landOf, overgrow,
  type Action, type Avatar, type Bonds, type NpcId, type FarmState, type Patch, type PhotoMeta, type Player, type FestState, type ItemId,
} from '@fl/shared';
import type { Db } from './db';
import { hashToken, newCode, newToken } from './accounts';
import { animals, bonds, fests, furniture, inventory, jobs, memories, objects, offers, photos, players, plots, sessions, worldState } from './schema';
import type { Farm, House } from './world';

export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/** Geburtsstunde der Farm. Die Minuten sind gewürfelt, damit keine zwei Farmen dasselbe Glück haben. */
const born = (now: number) => Math.floor(now) + Math.floor(Math.random() * (DAY_MS / 4));
/** Alle Zugriffe auf Spielstände. Jede Änderung läuft in einer Transaktion mit gesperrter Spielerzeile. */
export class Game {
  /** `start` legt fest, womit neue Farmen beginnen */
  constructor(readonly db: Db, private readonly start = newFarm) {}
  /** Um so viel ging die frühere gemeinsame Uhr vor. Alte Farmen übernehmen diesen Stand. */
  /** Spielzeit einer Farm, null bei alten Farmen */
  async clock(id: string): Promise<number | null> { const [r] = await this.db.select({ clock: players.clock }).from(players).where(eq(players.id, id)); return r?.clock ?? null; }
  async saveClock(id: string, clock: number) { await this.db.update(players).set({ clock: Math.floor(clock) }).where(eq(players.id, id)); }
  /** Alte Farmen bekommen eine eigene Uhr. Was auf den Feldern steht, wächst ab jetzt in Nächten. */
  async modernize(id: string, now: number): Promise<void> {
    await this.db.transaction(async (tx) => {
      const s = await this.read(tx, id, true); await tx.update(players).set({ clock: Math.floor(now) }).where(eq(players.id, id));
      const fields = Object.fromEntries(Object.entries(s.plots).map(([k, p]) => [k, p.crop ? { ...p, progress: Math.min(CROPS[p.crop].days, Math.round(p.progress / 1_800_000 * 2) + 2), at: Math.floor(now), wetUntil: 0 } : p]));
      // Aus Lagerplätzen werden Rucksackfächer. Was nicht hineinpasst, bleibt trotzdem erhalten.
      await this.write(tx, id, { plots: fields, player: { ...s.player, store: s.player.store >= 6 ? 2 : s.player.store >= 2 ? 1 : 0 } });
    });
  }
  /** Nacht: Verkaufskiste abrechnen, ausschlafen, Uhr auf den Morgen stellen. */
  sleep(id: string, now: number, faint: boolean): Promise<{ patch: Patch; report: DayReport; wake: number }> {
    return this.db.transaction(async (tx) => {
      const r = endDay(await this.read(tx, id, true), now, faint); await this.write(tx, id, r.patch);
      await tx.update(players).set({ clock: Math.floor(r.wake) }).where(eq(players.id, id)); return r;
    });
  }
  async slept(): Promise<number> { const [r] = await this.db.select().from(worldState).where(eq(worldState.key, 'slept')); return r?.value ?? 0; }

  async create(name: string, avatar: Avatar, now = FIRST_MORNING, seen = Date.now()): Promise<{ token: string; state: FarmState }> {
    const token = newToken(), id = randomUUID(), s = this.start(now);
    const state = await this.db.transaction(async (tx) => {
      await tx.insert(players).values({ id, code: newCode(7), seenAt: Math.floor(seen), clock: Math.floor(now), name, avatar, coins: 150, gems: 5, xp: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, createdAt: born(now), /** Das Grundstück ist frei, nur neues Land verwildert */ life: { wild: s.wild } });
      if (s.plots.length) await tx.insert(plots).values(s.plots.map((p) => ({ ...p, playerId: id })));
      await tx.insert(sessions).values({ tokenHash: hashToken(token), playerId: id, createdAt: Math.floor(seen), seenAt: Math.floor(seen) });
      await tx.insert(objects).values(s.objects.map((o) => ({ ...o, id: randomUUID(), playerId: id })));
      await tx.insert(inventory).values(Object.entries(s.inventory).map(([item, qty]) => ({ playerId: id, item, qty })));
      return this.moveIn(tx, await this.read(tx, id));
    });
    return { token, state };
  }
  /** Ganz von vorn: der Spielstand wird gelöscht und neu angelegt. Name, Aussehen, Konto, Freunde, Gruppe und Fotos bleiben. */
  async restart(id: string, now = FIRST_MORNING): Promise<void> {
    const s = this.start(now);
    await this.db.transaction(async (tx) => {
      await tx.select({ id: players.id }).from(players).where(eq(players.id, id)).for('update');
      // Tiere und Aufträge hängen an den Gebäuden und gehen mit ihnen
      await tx.delete(offers).where(and(eq(offers.fromId, id), eq(offers.state, 'open')));
      for (const t of [jobs, animals, objects, plots, inventory, furniture, bonds, memories]) await tx.delete(t).where(eq(t.playerId, id));
      await tx.update(players).set({ coins: 150, gems: 5, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: { wild: s.wild }, createdAt: born(now), clock: now }).where(eq(players.id, id));
      if (s.plots.length) await tx.insert(plots).values(s.plots.map((p) => ({ ...p, playerId: id })));
      await tx.insert(objects).values(s.objects.map((o) => ({ ...o, id: randomUUID(), playerId: id })));
      await tx.insert(inventory).values(Object.entries(s.inventory).map(([item, qty]) => ({ playerId: id, item, qty })));
      await this.moveIn(tx, await this.read(tx, id));
    });
  }
  async load(id: string): Promise<FarmState> {
    const s = await this.db.transaction((tx) => this.read(tx, id));
    // Farmen von früher bekommen ihre erste Einrichtung und verwilderte Ecken
    return this.settled(s) ? s : this.db.transaction(async (tx) => this.moveIn(tx, await this.read(tx, id, true)));
  }
  private settled(s: FarmState) { return s.player.life.home.ready && s.player.life.wild > landOf(s.objects); }
  /** Stellt einmalig die Startmöbel auf und lässt freie Ecken verwildern. */
  private async moveIn(tx: Tx, s: FarmState): Promise<FarmState> {
    if (this.settled(s)) return s;
    const wild = overgrow(s, randomUUID); if (wild) { await this.write(tx, s.player.id, wild); s = mergePatch(s, wild); }
    if (s.player.life.home.ready) return s;
    const patch: Patch = { player: { ...s.player, life: { ...s.player.life, home: { ...s.player.life.home, ready: true } } }, furniture: Object.fromEntries(STARTER_HOME.map((o) => { const id = randomUUID(); return [id, { ...o, id }]; })) };
    await this.write(tx, s.player.id, patch);
    return mergePatch(s, patch);
  }
  /** Alles, was Besuch im Haus sieht. */
  async house(id: string): Promise<House> { const s = await this.load(id); return { id, name: s.player.name, objects: s.furniture, home: s.player.life.home }; }
  /** Öffentlicher Teil einer Farm, für Besuche. */
  async farm(id: string): Promise<Farm> {
    const s = await this.load(id);
    return { id, name: s.player.name, objects: s.objects, plots: s.plots, animals: s.animals, jobs: s.jobs };
  }
  act(id: string, action: Action, now: number): Promise<Patch> {
    return this.db.transaction(async (tx) => {
      const patch = applyAction(await this.read(tx, id, true), action, now, randomUUID);
      await this.write(tx, id, patch);
      return patch;
    });
  }
  /** Gießt ein Feld auf einer fremden Farm. Beide Zeilen werden in fester Reihenfolge gesperrt. */
  help(id: string, owner: string, x: number, y: number, /** Uhr der besuchten Farm */ now: number): Promise<{ mine: Patch; theirs: Patch }> {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: players.id }).from(players).where(inArray(players.id, [id, owner])).orderBy(players.id).for('update');
      const [row] = await tx.select().from(plots).where(and(eq(plots.playerId, owner), eq(plots.x, x), eq(plots.y, y)));
      const { plot, patch } = helpWater(row && { x, y, crop: row.crop, progress: row.progress, at: row.at, wetUntil: row.wetUntil, spray: row.spray }, await this.player(tx, id), now), theirs = { plots: plotPatch(plot) };
      await this.write(tx, id, patch); await this.write(tx, owner, theirs);
      return { mine: patch, theirs };
    });
  }
  /** Zusteigen auf dem Kutter eines Freundes. Der Anteil wandert in derselben Transaktion. */
  board(id: string, host: string, mine: number, now: number): Promise<{ mine: Patch; theirs: Patch }> {
    if (id === host) throw new RuleError('Das ist dein eigenes Boot.');
    return this.db.transaction(async (tx) => {
      await tx.select({ id: players.id }).from(players).where(inArray(players.id, [id, host])).orderBy(players.id).for('update');
      const r = boardBoat(await this.player(tx, id), await this.player(tx, host), mine, now);
      await this.write(tx, id, r.mine); await this.write(tx, host, r.theirs);
      return r;
    });
  }
  /** Laufende Fahrten dieser Personen. */
  async trips(ids: string[], clock: (id: string) => number): Promise<{ id: string; name: string; trip: Trip }[]> {
    if (!ids.length) return [];
    const rows = await this.db.select({ id: players.id, name: players.name, life: players.life }).from(players).where(inArray(players.id, ids));
    return rows.flatMap(({ id, name, life }) => { const trip = tripAt({ ...NEW_LIFE, ...life }, clock(id)); return trip?.host === id ? [{ id, name, trip }] : []; });
  }
  /** Stand des Dorfziels beim laufenden Fest. */
  async fest(now: number): Promise<FestState | null> {
    const f = festAt(now); if (!f) return null;
    const [row] = await this.db.select().from(fests).where(eq(fests.key, f.key));
    return withVillage(row ?? { key: f.key, points: 0, people: 0 }, now);
  }
  /** Spende ins Dorfziel: Lager und gemeinsamer Topf ändern sich zusammen oder gar nicht. */
  festGive(id: string, item: ItemId, qty: number, now: number): Promise<{ patch: Patch; fest: FestState }> {
    return this.db.transaction(async (tx) => {
      const { patch, points, key: k, first } = festGive(await this.read(tx, id, true), item, qty, now), people = first ? 1 : 0;
      await this.write(tx, id, patch);
      const [fest] = await tx.insert(fests).values({ key: k, points, people }).onConflictDoUpdate({ target: fests.key, set: { points: sql`${fests.points} + ${points}`, people: sql`${fests.people} + ${people}` } }).returning();
      return { patch, fest: withVillage(fest, now) };
    });
  }
  festClaim(id: string, step: number, now: number): Promise<Patch> {
    return this.db.transaction(async (tx) => {
      const s = await this.read(tx, id, true), f = festAt(now), [row] = f ? await tx.select().from(fests).where(eq(fests.key, f.key)) : [];
      const patch = festClaim(s, step, (row?.points ?? 0) + villageGifts(now).points, now); await this.write(tx, id, patch);
      return patch;
    });
  }
  async photos(id: string): Promise<PhotoMeta[]> {
    return this.db.select({ id: photos.id, at: photos.at, data: photos.data, shared: photos.shared }).from(photos).where(eq(photos.playerId, id)).orderBy(asc(photos.at));
  }
  savePhoto(id: string, data: string, now: number): Promise<{ photo: PhotoMeta; patch: Patch }> {
    return this.db.transaction(async (tx) => {
      const player = await this.player(tx, id, true);
      const [{ n }] = await tx.select({ n: count() }).from(photos).where(eq(photos.playerId, id));
      if (n >= MAX_PHOTOS) throw new RuleError(`Dein Album ist voll (${MAX_PHOTOS} Fotos). Lösche zuerst eines.`);
      const photo = { id: randomUUID(), at: now, data, shared: false };
      await tx.insert(photos).values({ ...photo, playerId: id });
      countStat(player, 'photo', 1, now);
      await this.write(tx, id, { player });
      return { photo, patch: { player } };
    });
  }
  async deletePhoto(id: string, photoId: string): Promise<null> {
    await this.db.delete(photos).where(and(eq(photos.playerId, id), eq(photos.id, photoId)));
    return null;
  }
  async sharePhoto(id: string, photoId: string, shared: boolean): Promise<null> {
    await this.db.update(photos).set({ shared }).where(and(eq(photos.playerId, id), eq(photos.id, photoId)));
    return null;
  }
  async addPlayTime(id: string, seconds: number) {
    if (seconds > 0) await this.db.update(players).set({ playSeconds: sql`${players.playSeconds} + ${seconds}` }).where(eq(players.id, id));
  }

  private async player(tx: Tx, id: string, lock = false): Promise<Player> {
    const q = tx.select().from(players).where(eq(players.id, id)), [row] = await (lock ? q.for('update') : q);
    if (!row) throw new RuleError('Dieses Konto gibt es nicht mehr.');
    // Nur Spielwerte weitergeben. Anmeldedaten bleiben in accounts.ts.
    const { name, avatar, coins, gems, stats, claimed, daily, playSeconds, createdAt, store, life } = row;
    return { id, name, avatar, coins, gems, stats, claimed, daily, playSeconds, createdAt, store, life: { ...NEW_LIFE, ...life, home: { ...NEW_HOME, ...life.home } } };
  }
  /** Nur innerhalb einer Transaktion. Mit `lock` wird die Spielerzeile gesperrt. */
  async read(tx: Tx, id: string, lock = false): Promise<FarmState> {
    const player = await this.player(tx, id, lock);
    const ps = await tx.select().from(plots).where(eq(plots.playerId, id));
    const os = await tx.select().from(objects).where(eq(objects.playerId, id));
    const inv = await tx.select().from(inventory).where(eq(inventory.playerId, id));
    const as = await tx.select().from(animals).where(eq(animals.playerId, id)), js = await tx.select().from(jobs).where(eq(jobs.playerId, id));
    const fs = await tx.select().from(furniture).where(eq(furniture.playerId, id));
    const known: Bonds = {};
    for (const { playerId: _, npc, ...b } of await tx.select().from(bonds).where(eq(bonds.playerId, id))) known[npc] = { ...b, memories: {} };
    for (const { playerId: _, npc, ...m } of await tx.select().from(memories).where(eq(memories.playerId, id))) { const b = known[npc]; if (b) b.memories[`${m.kind}:${m.ref}`] = m; }
    return {
      animals: Object.fromEntries(as.map(({ playerId: _, ...a }) => [a.id, a])), jobs: Object.fromEntries(js.map(({ playerId: _, ...j }) => [j.id, j])),
      furniture: Object.fromEntries(fs.map(({ playerId: _, on, ...f }) => [f.id, { ...f, ...(on === null ? {} : { on }) }])), bonds: known, player, plots: Object.fromEntries(ps.map(({ playerId: _, ...p }) => [key(p.x, p.y), p])),
      objects: Object.fromEntries(os.map(({ playerId: _, look, ...o }) => [o.id, look ? { ...o, look } : o])), inventory: Object.fromEntries(inv.map((i) => [i.item, i.qty])),
    };
  }
  async write(tx: Tx, id: string, p: Patch) {
    if (p.player) {
      const { name, avatar, coins, gems, stats, claimed, daily, store, life } = p.player;
      await tx.update(players).set({ name, avatar, coins, gems, stats, claimed, daily, store, life }).where(eq(players.id, id));
    }
    for (const [k, v] of Object.entries(p.plots ?? {})) {
      const [x, y] = k.split(',').map(Number);
      if (!v) await tx.delete(plots).where(and(eq(plots.playerId, id), eq(plots.x, x), eq(plots.y, y)));
      else await tx.insert(plots).values({ ...v, playerId: id }).onConflictDoUpdate({ target: [plots.playerId, plots.x, plots.y], set: { crop: v.crop, progress: v.progress, at: v.at, wetUntil: v.wetUntil, spray: v.spray ?? false } });
    }
    const gone = Object.entries(p.objects ?? {}).filter(([, v]) => !v).map(([oid]) => oid), built = Object.values(p.objects ?? {}).filter((v) => !!v);
    if (gone.length) await tx.delete(objects).where(and(eq(objects.playerId, id), inArray(objects.id, gone)));
    if (built.length) await tx.insert(objects).values(built.map((v) => ({ ...v, look: v.look ?? null, playerId: id }))).onConflictDoUpdate({ target: objects.id, set: { kind: sql`excluded.kind`, x: sql`excluded.x`, y: sql`excluded.y`, rot: sql`excluded.rot`, look: sql`excluded.look` } });
    const put = Object.values(p.furniture ?? {}).filter((v) => !!v);
    for (const [fid, v] of Object.entries(p.furniture ?? {})) if (!v) await tx.delete(furniture).where(and(eq(furniture.playerId, id), eq(furniture.id, fid)));
    if (put.length) await tx.insert(furniture).values(put.map((v) => ({ ...v, playerId: id }))).onConflictDoUpdate({ target: furniture.id, set: { x: sql`excluded.x`, y: sql`excluded.y`, rot: sql`excluded.rot`, on: sql`excluded.is_on` } });
    for (const [aid, v] of Object.entries(p.animals ?? {})) {
      if (!v) await tx.delete(animals).where(and(eq(animals.playerId, id), eq(animals.id, aid)));
      else await tx.insert(animals).values({ ...v, playerId: id }).onConflictDoUpdate({ target: animals.id, set: { name: v.name, food: v.food, care: v.care, progress: v.progress, at: v.at, well: v.well } });
    }
    for (const [jid, v] of Object.entries(p.jobs ?? {})) {
      if (!v) await tx.delete(jobs).where(and(eq(jobs.playerId, id), eq(jobs.id, jid)));
      else await tx.insert(jobs).values({ ...v, playerId: id }).onConflictDoNothing();
    }
    for (const [n, v] of Object.entries(p.bonds ?? {})) {
      const npc = n as NpcId, { memories: ms, ...b } = v!;
      await tx.insert(bonds).values({ ...b, npc, playerId: id }).onConflictDoUpdate({ target: [bonds.playerId, bonds.npc], set: b });
      const old = new Map((await tx.select().from(memories).where(and(eq(memories.playerId, id), eq(memories.npc, npc)))).map((m) => [`${m.kind}:${m.ref}`, m]));
      for (const [k, m] of Object.entries(ms)) {
        const was = old.get(k);
        if (was?.count === m.count && was.at === m.at) continue;
        await tx.insert(memories).values({ ...m, npc, playerId: id }).onConflictDoUpdate({ target: [memories.playerId, memories.npc, memories.kind, memories.ref], set: { value: m.value, count: m.count, at: m.at } });
      }
    }
    for (const [item, qty] of Object.entries(p.inventory ?? {})) {
      await tx.insert(inventory).values({ playerId: id, item, qty }).onConflictDoUpdate({ target: [inventory.playerId, inventory.item], set: { qty } });
    }
  }
}
