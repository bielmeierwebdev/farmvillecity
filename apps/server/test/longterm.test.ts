import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PACE, countOf, starterFarm, areaBlocked, canPlace, key, NO_DESIGN, chopDef, dayStart, DEFAULT_AVATAR, findPath, footprint, GATHER, isWild, MAP_SIZE, MAPS, NEW_LIFE, terrainAt, type ClientEvents, type Entered, type FarmState, type FestState, type Patch, type Profile, type PublicArea, type Reply, type ServerEvents, villageGifts } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { players } from '../src/schema';
import { startServer } from '../src/server';

let t = dayStart(480 + 6), db: Awaited<ReturnType<typeof openDb>>['db'], port = 0, stop: () => Promise<void>, game: Game;
type C = Socket<ServerEvents, ClientEvents>;
const clients: C[] = [];
const raw = (c: C) => c as unknown as { emit: (...x: unknown[]) => void };
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => raw(c).emit(ev, ...a, r));
const ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
async function person(name: string) { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); const r = ok(await ask<{ token: string; state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })); return { c, id: r.state.player.id }; }
const go = (c: C, to: string) => ask<Entered>(c, 'world:enter', { to });
/** Läuft Kachel für Kachel neben ein Ziel. */
async function walk(c: C, area: PublicArea, from: { x: number; y: number }, x: number, y: number, w = 1, h = 1) {
  const block = areaBlocked(area), goals: { x: number; y: number }[] = []; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) if (!block(x + i, y + j)) goals.push({ x: x + i, y: y + j });
  const path = findPath(MAP_SIZE, block, () => 1, { x: Math.floor(from.x), y: Math.floor(from.y) }, goals)!;
  for (const p of path) { t += 600; c.emit('world:move', { x: p.x + 0.5, y: p.y + 0.5, dir: 0, anim: 'walk' }); await new Promise((r) => setTimeout(r, 12)); }
}
beforeAll(async () => { const d = await openDb({}); db = d.db; game = new Game(d.db, starterFarm); const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());

describe('Gebiete und Feste auf dem Server', () => {
  it('prüft Ort und Nähe beim Sammeln und Angeln', async () => {
    const { c, id } = await person('Wanda'), log = [...GATHER.values()].find((n) => n.kind === 'log')!;
    expect(await ask(c, 'action', { type: 'gather', node: log.id })).toMatchObject({ ok: false, error: expect.stringContaining('zu weit') });
    ok(await go(c, 'village')); const e = ok(await go(c, 'forest')); expect(e).toMatchObject({ area: 'forest', x: 29.8, y: 17.5 });
    await walk(c, 'forest', e, log.x, log.y);
    const p = ok(await ask<Patch>(c, 'action', { type: 'gather', node: log.id })); expect(p.inventory!.wood).toBeGreaterThan(1);
    expect((await ask(c, 'action', { type: 'gather', node: log.id })).ok).toBe(false);
    expect((await game.load(id)).player.life.gathered[log.id]).toBe(t);
    expect(await ask(c, 'action', { type: 'cast', area: 'lake', x: 18, y: 14 })).toMatchObject({ ok: false });
    expect(await ask(c, 'action', { type: 'reel' })).toMatchObject({ ok: false });
  });
  it('fängt einen Fisch zur rechten Zeit', async () => {
    const { c, id } = await person('Petra'); ok(await go(c, 'village')); const e = ok(await go(c, 'lake')); expect(e.x).toBe(1.4);
    const jetty = Object.values(MAPS.lake).filter((o) => o.kind === 'jetty' && o.y === 17).sort((a, b) => b.x - a.x)[0]; await walk(c, 'lake', e, jetty.x, jetty.y, 0, 0);
    let w = { x: jetty.x + 1, y: 17 }; if (terrainAt(w.x, w.y, 'lake') !== 'water') w = { x: jetty.x, y: 18 };
    expect(await ask(c, 'action', { type: 'cast', area: 'lake', ...w })).toMatchObject({ ok: false, error: expect.stringContaining('Ben') });
    await game.db.transaction((tx) => game.write(tx, id, { bonds: { ben: { points: 0, talkDay: 0, giftDay: 0, favor: null, done: [], memories: { 'met:first': { kind: 'met', ref: 'first', value: '', count: 1, at: 1 } } } } }));
    const cast = ok(await ask<Patch>(c, 'action', { type: 'cast', area: 'lake', ...w })).player!.life.cast!; expect(cast).toEqual({ x: w.x, y: w.y });
    const bite = (await game.load(id)).player.life.cast!.bite!, told = new Promise<{ ms: number }>((r) => c.once('world:bite', r)); let early = false; void told.then(() => { early = true; });
    await new Promise((r) => setTimeout(r, 250)); expect(early).toBe(false); t = bite.at + 500; expect((await told).ms).toBe(bite.until - t);
    expect(ok(await ask<Patch>(c, 'action', { type: 'reel' })).caught).toMatchObject({ why: 'hooked' }); t += 4000 * PACE; const p = ok(await ask<Patch>(c, 'action', { type: 'land', won: true })); expect(p.caught).toMatchObject({ why: 'ok', fish: bite.fish });
    expect(countOf((await game.load(id)).inventory, bite.fish)).toBe(1);
  });
  it('sammelt Spenden vieler Leute in einem Topf, auch gleichzeitig', async () => {
    const stall = Object.values(MAPS.fair).find((o) => o.kind === 'fest_stall')!, [w, h] = footprint('fest_stall', 0), a = await person('Anna'), b = await person('Bert');
    for (const p of [a, b]) { await game.db.transaction((tx) => game.write(tx, p.id, { inventory: { bread: 20 } })); }
    expect(await ask(a.c, 'fest:give', { item: 'bread', qty: 2 })).toMatchObject({ ok: false, error: expect.stringContaining('Feststand') });
    for (const p of [a, b]) { ok(await go(p.c, 'village')); const e = ok(await go(p.c, 'fair')); await walk(p.c, 'fair', e, stall.x, stall.y, w, h); }
    const news = new Promise<FestState>((r) => b.c.once('fest:news', r));
    await Promise.all([ask(a.c, 'fest:give', { item: 'bread', qty: 4 }), ask(b.c, 'fest:give', { item: 'bread', qty: 3 }), ask(a.c, 'fest:give', { item: 'bread', qty: 1 })]).then((l) => l.forEach(ok));
    expect((await news).key).toBe('5-spring'); expect(ok(await ask<FestState>(a.c, 'fest:get'))).toMatchObject({ points: 40 + villageGifts(t).points, people: 2 + villageGifts(t).people, village: villageGifts(t).points });
    for (const bad of [{ item: 'bread', qty: -5 }, { item: 'gold', qty: 1 }, { item: 'bread', qty: 1.5 }, null]) expect((await ask(a.c, 'fest:give', bad)).ok).toBe(false);
    const r = await Promise.all([ask(a.c, 'fest:claim', 0), ask(a.c, 'fest:claim', 0)]); expect(r.filter((e) => e.ok)).toHaveLength(1); expect((await ask(b.c, 'fest:claim', 1)).ok).toBe(false);
    expect((await game.load(a.id)).player.life.marks).toBe(5 + 5);
  });
  it('speichert Ausbau, Erfolge und Titel und zeigt sie im Profil', async () => {
    const { c, id } = await person('Lena'), o = await person('Olaf');
    await game.db.update(players).set({ coins: 9000, stats: { photo: 40 } }).where(eq(players.id, id)); await game.db.transaction((tx) => game.write(tx, id, { inventory: { wood: 60, stone: 30 } }));
    ok(await go(c, 'home')); ok(await ask(c, 'action', { type: 'expand', what: 'land' })); ok(await ask(c, 'action', { type: 'expand', what: 'house' }));
    for (let i = 0; i < 3; i++) ok(await ask(c, 'action', { type: 'trophy', trophy: 'photo' })); ok(await ask(c, 'action', { type: 'title', title: 'Auge für Schönes' }));
    const s = await game.load(id); expect(Object.values(s.objects).filter((e) => e.kind === 'house' || e.kind === 'marker')).toHaveLength(2); expect(Object.keys(s.player.life.sites)).toHaveLength(1);
    const p = ok(await ask<Profile>(o.c, 'player:profile', id)); expect(p).toMatchObject({ title: 'Auge für Schönes', trophies: ['photo:1', 'photo:2', 'photo:3'] }); expect(p.rating.points).toBeGreaterThan(100); expect(JSON.stringify(p)).not.toContain('gathered');
    ok(await go(c, 'village')); expect((await ask(c, 'action', { type: 'expand', what: 'land' })).ok).toBe(false);
  });
  it('lässt jede Farm einmal verwildern, räumt frei und verbessert nur bei der Schmiede', async () => {
    const { c, id } = await person('Wilma'), wilds = async () => Object.values((await game.load(id)).objects).filter((o) => isWild(o.kind)), first = await wilds(); expect(first.length).toBeGreaterThan(20); expect(await wilds()).toHaveLength(first.length);
    await game.db.update(players).set({ coins: 9000, life: { ...NEW_LIFE, home: { ...NEW_LIFE.home, ready: true } } }).where(eq(players.id, id)); await game.db.transaction((tx) => game.write(tx, id, { inventory: { wood: 20, stone: 20 } }));
    ok(await go(c, 'home')); const far = first.find((o) => Math.hypot(o.x - 13, o.y - 11) > 12)!; expect(await ask(c, 'action', { type: 'cut', id: far.id })).toMatchObject({ ok: false, error: 'Dafür stehst du zu weit weg.' });
    expect(await ask(c, 'action', { type: 'upgradeTool', tool: 'hoe' })).toMatchObject({ ok: false, error: 'Das macht Oskar in der Schmiede im Dorf.' });
    const e = ok(await go(c, 'village')); expect((await ask(c, 'action', { type: 'cut', id: far.id })).ok).toBe(false); expect((await ask(c, 'action', { type: 'upgradeTool', tool: 'hoe' })).ok).toBe(false);
    const s = Object.values(MAPS.village).find((o) => o.kind === 'smithy')!, [w, h] = footprint(s.kind, s.rot); await walk(c, 'village', e, s.x, s.y, w, h);
    const r = await Promise.all([1, 2, 3].map(() => ask(c, 'action', { type: 'upgradeTool', tool: 'hoe' }))); expect(r.filter((x) => x.ok)).toHaveLength(1);
    const end = await game.load(id); expect(end.player.life.tools.hoe).toBe(2); expect(end.player.coins).toBe(8800); expect(end.inventory).toMatchObject({ wood: 12, stone: 12 });
  });
  it('gehackt wird nur, was in Reichweite steht, und nur einmal', async () => {
    const { c, id } = await person('Holger'), e = ok(await go(c, 'village')), l = Object.values(MAPS.village).filter((o) => chopDef(o.kind)), d = (o: { x: number; y: number }) => Math.hypot(o.x - e.x, o.y - e.y); l.sort((p, q) => d(p) - d(q));
    const near = l.find((o) => !MAPS.village[o.id].on)!, far = l.at(-1)!, chop = (o: { id: string }, area = 'village') => ask(c, 'action', { type: 'chop', id: o.id, area });
    expect(await chop(far)).toMatchObject({ ok: false, error: 'Dafür stehst du zu weit weg.' }); expect((await chop(near, 'farm')).ok).toBe(false); expect((await chop(Object.values(MAPS.forest).find((o) => o.kind === 'oak')!, 'forest')).ok).toBe(false);
    await walk(c, 'village', e, near.x, near.y); const r = await Promise.all([chop(near), chop(near), chop(near)]); expect(r.filter((x) => x.ok)).toHaveLength(1);
    const s = await game.load(id); expect(s.player.stats.chop).toBe(1); expect(Object.keys(s.player.life.cut)).toEqual([near.id]);
  });
  it('Sprenger baut man nur in der Schmiede, und die Felder merken sich das Gießen', async () => {
    const { c, id } = await person('Greta'); expect(await ask(c, 'action', { type: 'forge', kind: 'sprinkler' })).toMatchObject({ ok: false, error: 'Das macht Oskar in der Schmiede im Dorf.' });
    await db.update(players).set({ coins: 900 }).where(eq(players.id, id)); await db.transaction((tx) => game.write(tx, id, { inventory: { wood: 9, stone: 9 } }));
    await game.act(id, { type: 'forge', kind: 'sprinkler' }, Date.now()); let s = await game.load(id); const p = Object.values(s.plots)[0], free = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => ({ x: p.x + x, y: p.y + y })).find((e) => canPlace(s, 'sprinkler', e.x, e.y, 0))!;
    await game.act(id, { type: 'design', ...NO_DESIGN, add: [{ kind: 'sprinkler', ...free, rot: 0 }] }, Date.now()); s = await game.load(id); expect(s.plots[key(p.x, p.y)].spray).toBe(true); expect(Object.values(s.plots).filter((e) => !e.spray).length).toBeGreaterThan(3);
  });
  it('liest alte Spielstände ohne Langzeitwerte', async () => {
    const { id } = await person('Alt'); await game.db.update(players).set({ life: {} }).where(eq(players.id, id)); expect((await game.load(id)).player.life).toEqual({ ...NEW_LIFE, wild: 1, home: { ...NEW_LIFE.home, ready: true } });
  });
});
