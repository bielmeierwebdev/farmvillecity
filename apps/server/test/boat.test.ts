import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PACE, areaBlocked, BOAT, dayStart, DEFAULT_AVATAR, findPath, MAP_SIZE, PIER, TRIP_MS, type BoatView, type ClientEvents, type Entered, type FarmState, type Patch, type PublicArea, type Reply, type ServerEvents } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { players } from '../src/schema';
import { startServer } from '../src/server';

let t = dayStart(480 + 6), port = 0, stop: () => Promise<void>, game: Game;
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
beforeAll(async () => { const d = await openDb({}); game = new Game(d.db); const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());


const ben = { ben: { points: 0, talkDay: 0, giftDay: 0, favor: null, done: [], memories: { 'met:first': { kind: 'met' as const, ref: 'first', value: '', count: 1, at: 1 } } } };
async function sailor(name: string, coins: number) { const p = await person(name); await game.db.update(players).set({ coins }).where(eq(players.id, p.id)); await game.db.transaction((tx) => game.write(tx, p.id, { bonds: ben })); return p; }
const toPier = async (c: C) => { ok(await go(c, 'lake')); const e = ok(await go(c, 'beach')); await walk(c, 'beach', e, Math.floor(PIER.x), Math.floor(PIER.y), 0, 0); };
const befriend = async (a: { c: C; id: string }, b: { c: C; id: string }) => { ok(await ask(a.c, 'social:act', { type: 'request', id: b.id })); ok(await ask(b.c, 'social:act', { type: 'accept', id: a.id })); };
const purse = async (id: string) => (await game.load(id)).player.coins;
describe('Bootsfahrt auf dem Server', () => {
  it('angelt im eigenen Farmteich nur am Ufer', async () => {
    const p = await sailor('Teichwirt', 10); expect(await ask(p.c, 'action', { type: 'cast', area: 'farm', x: 24, y: 20 })).toMatchObject({ ok: false, error: expect.stringContaining('So weit') });
    expect(await ask(p.c, 'action', { type: 'cast', area: 'sea', x: 14, y: 18 })).toMatchObject({ ok: false });
  });
  it('mieten, zusteigen, angeln und pünktlich zurück', async () => {
    const a = await sailor('Kapitän', 100), b = await sailor('Maat', 40), x = await sailor('Fremd', 40); await befriend(a, b);
    expect(await go(a.c, 'sea')).toMatchObject({ ok: false, error: expect.stringContaining('vorbei') }); expect(await ask(a.c, 'action', { type: 'sail' })).toMatchObject({ ok: false, error: expect.stringContaining('Kutter') });
    for (const p of [a, b, x]) await toPier(p.c);
    const start = t; const both = await Promise.all([ask<Patch>(a.c, 'action', { type: 'sail' }), ask<Patch>(a.c, 'action', { type: 'sail' })]); expect(both.filter((r) => r.ok)).toHaveLength(1); expect(await purse(a.id)).toBe(100 - BOAT.price);
    expect(await ask(b.c, 'boat:board', a.id)).toMatchObject({ ok: false, error: expect.stringContaining('nicht draußen') });
    const e = ok(await go(a.c, 'sea')); expect(e).toMatchObject({ area: 'sea', peers: [] });
    expect(ok(await ask<BoatView[]>(b.c, 'boat:list'))).toEqual([{ id: a.id, name: 'Kapitän', free: BOAT.seats, until: start + TRIP_MS, mine: false }]); expect(ok(await ask<BoatView[]>(x.c, 'boat:list'))).toEqual([]);
    expect(await ask(x.c, 'boat:board', a.id)).toMatchObject({ ok: false, error: expect.stringContaining('Freunden') }); expect(await go(b.c, 'sea')).toMatchObject({ ok: false }); expect((await ask(b.c, 'boat:board', 'quatsch')).ok).toBe(false); expect((await ask(a.c, 'boat:board', a.id)).ok).toBe(false);
    const news = new Promise<{ text: string; patch: Patch }>((r) => a.c.once('boat:news', r)), tries = await Promise.all([ask(b.c, 'boat:board', a.id), ask(b.c, 'boat:board', a.id)]); expect(tries.filter((r) => r.ok)).toHaveLength(1);
    expect(await purse(b.id)).toBe(40 - BOAT.share); expect(await purse(a.id)).toBe(100 - BOAT.price + BOAT.share); expect((await news).text).toContain('Maat'); expect(await purse(x.id)).toBe(40);
    const m = ok(await go(b.c, 'sea')); expect(m.peers.map((p) => p.name)).toEqual(['Kapitän']);
    const cast = ok(await ask<Patch>(b.c, 'action', { type: 'cast', area: 'sea', x: 16, y: 18 })); expect(cast.player!.life.cast).toEqual({ x: 16, y: 18 }); const bite = (await game.load(b.id)).player.life.cast!.bite!; t = bite.at + 500; expect(ok(await ask<Patch>(b.c, 'action', { type: 'reel' })).caught).toMatchObject({ why: 'hooked' }); t += 4000 * PACE; expect(ok(await ask<Patch>(b.c, 'action', { type: 'land', won: true })).caught).toMatchObject({ why: 'ok' });
    // Zwischendurch an Land und ohne neue Zahlung zurück
    expect(ok(await go(b.c, 'beach'))).toMatchObject({ x: PIER.x, y: PIER.y }); ok(await go(b.c, 'sea')); expect(await purse(b.id)).toBe(40 - BOAT.share);
    const ashore = Promise.all([a, b].map((p) => new Promise<string>((r) => p.c.once('boat:ashore', r)))); t = start + TRIP_MS + 10; expect((await ashore)[0]).toContain('vorbei');
    expect(await ask(a.c, 'action', { type: 'cast', area: 'sea', x: 16, y: 18 })).toMatchObject({ ok: false, error: expect.stringContaining('vorbei') });
    expect(ok(await go(a.c, 'beach'))).toMatchObject({ x: PIER.x, y: PIER.y }); expect((await go(a.c, 'sea')).ok).toBe(false);
  }, 20_000);
});
