import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { areaBlocked, DANCE_MS, DAY_MS, dayStart, DEFAULT_AVATAR, EXPRESS_MS, feastFinds, feastOn, feastSpots, findPath, isBlocked, MAP_SIZE, occupancy, parcelSpot, starterFarm, type ClientEvents, type Entered, type FarmState, type PublicArea, type Reply, type ServerEvents } from '@fl/shared';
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
let last: { x: number; y: number } | null = null;
const hop = async (c: C, p: { x: number; y: number }) => { t += 600; c.emit('world:move', { x: p.x + 0.5, y: p.y + 0.5, dir: 0, anim: 'walk' }); await new Promise((r) => setTimeout(r, 12)); };
/** Läuft Kachel für Kachel neben ein Ziel. */
async function walk(c: C, area: PublicArea, from: { x: number; y: number }, x: number, y: number, w = 1, h = 1) {
  const block = areaBlocked(area), goals: { x: number; y: number }[] = []; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) if (!block(x + i, y + j)) goals.push({ x: x + i, y: y + j });
  const path = findPath(MAP_SIZE, block, () => 1, { x: Math.floor(from.x), y: Math.floor(from.y) }, goals)!;
  for (const p of path) { await hop(c, p); last = p; }
}
/** Von der Hofeinfahrt bis vor das Paket */
async function walkHome(c: C, farm: FarmState['objects'], from: { x: number; y: number }) {
  const occ = occupancy(farm), p = parcelSpot(farm), block = (x: number, y: number) => isBlocked(occ, x, y), g = { x: Math.floor(from.x), y: Math.floor(from.y) };
  for (const q of findPath(MAP_SIZE, block, () => 1, g, [{ x: p.x + 1, y: p.y }, { x: p.x, y: p.y + 1 }])!) { t += 600; c.emit('world:move', { x: q.x + 0.5, y: q.y + 0.5, dir: 0, anim: 'walk' }); await new Promise((r) => setTimeout(r, 12)); }
}
beforeAll(async () => { const d = await openDb({}); db = d.db; game = new Game(d.db, starterFarm); const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());

const hour = (d: number, h: number) => dayStart(d) + (h / 24) * DAY_MS;
describe('Stadtfeste und Talversand auf dem Server', () => {
  it('zählt nur Fundstücke, neben denen man wirklich steht', async () => {
    const day = 480 + 6, e = feastOn(day)!; expect(e.def.kind).toBe('hunt'); t = hour(day, e.def.from) - 60_000;
    const { c, id } = await person('Nestor'), find = (n: number) => ask(c, 'action', { type: 'feastFind', n });
    expect(await find(0)).toMatchObject({ ok: false }); ok(await go(c, 'village')); const at = ok(await go(c, e.def.area)); expect(await find(0)).toMatchObject({ ok: false });
    t = e.start + 1000; const spots = feastFinds(e), far = spots.reduce((a, b, i) => (Math.hypot(b.x - at.x, b.y - at.y) > Math.hypot(spots[a].x - at.x, spots[a].y - at.y) ? i : a), 0);
    expect(await find(far)).toMatchObject({ ok: false, error: expect.stringContaining('zu weit') });
    await walk(c, e.def.area, at, spots[far].x, spots[far].y); ok(await find(far)); expect((await game.load(id)).player.life.feast.got).toEqual([far]); expect((await find(far)).ok).toBe(false);
  });
  it('erlaubt beim Tanz den Schritt neben die Person, danach geht das Gespräch weiter', async () => {
    const day = 480 + 13, e = feastOn(day)!; expect(e.def.kind).toBe('dance'); t = e.start + 60_000; const { c, id } = await person('Tanzbein'); ok(await go(c, 'village')); const at = ok(await go(c, e.def.area));
    const s = feastSpots(e).martha[0]; await walk(c, e.def.area, at, s.x, s.y); ok(await ask(c, 'action', { type: 'talk', npc: 'martha' })); ok(await ask(c, 'action', { type: 'feastDance', npc: 'martha' }));
    expect((await ask(c, 'action', { type: 'feastDance', npc: 'martha', stars: 3 })).ok).toBe(false);
    const block = areaBlocked(e.def.area);
    t += DANCE_MS * 3; const old = last!, far = [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [2, 1], [-2, -1], [1, 2], [-1, -2]].map(([i, j]) => ({ x: old.x + i, y: old.y + j })).find((p) => !block(p.x, p.y) && Math.hypot(p.x - old.x, p.y - old.y) > 1.5 && Math.hypot(p.x - s.x, p.y - s.y) < 3)!;
    for (const p of findPath(MAP_SIZE, block, () => 1, old, [far])!) await hop(c, p); ok(await ask(c, 'action', { type: 'feastDance', npc: 'martha', stars: 2 })); expect((await game.load(id)).player.life.feast.danced).toEqual(['martha']);
    await db.transaction((tx) => game.write(tx, id, { inventory: { bread: 1 } })); ok(await ask(c, 'action', { type: 'gift', npc: 'martha', item: 'bread' }));
  });
  it('liefert erst nach der Wartezeit und nur auf der eigenen Farm', async () => {
    const { c, id } = await person('Paketta'); await db.update(players).set({ coins: 500 }).where(eq(players.id, id)); await game.load(id);
    const order = { type: 'order', lines: [['s_wheat', 5], ['o_bench', 1]], ship: 'express' }; const before = (await game.load(id)).player.coins; ok(await ask(c, 'action', order)); const s = await game.load(id); expect(s.player.coins).toBeLessThan(before); expect(s.player.life.orders).toHaveLength(1);
    expect(await ask(c, 'action', { type: 'unpack' })).toMatchObject({ ok: false }); t += EXPRESS_MS + 1000;
    ok(await go(c, 'village')); expect(await ask(c, 'action', { type: 'unpack' })).toMatchObject({ ok: false, error: expect.stringContaining('auf deiner Farm') }); const back = ok(await go(c, 'home'));
    const wheat = s.inventory.seed_wheat ?? 0; await walkHome(c, s.objects, back); ok(await ask(c, 'action', { type: 'unpack' })); const n = await game.load(id); expect(n.player.life.orders).toHaveLength(0); expect(n.inventory.seed_wheat).toBe(wheat + 5);
    expect((await ask(c, 'action', { type: 'unpack' })).ok).toBe(false);
  });
});
