import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { starterFarm, areaBlocked, caveCode, caveOf, DAY_MS, dayStart, DEFAULT_AVATAR, findPath, footprint, key, MAP_SIZE, MAPS, spiritSpot, weatherOf, type ClientEvents, type Entered, type FarmState, type Patch, type PublicArea, type Reply, type ServerEvents } from '@fl/shared';
import { openDb } from '../src/db';
import { Game } from '../src/game';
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
beforeAll(async () => { const d = await openDb({}); game = new Game(d.db, starterFarm); const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());

describe('Mine und Wesen auf dem Server', () => {
  it('lässt nur mit gefundener Leiter tiefer in die Mine und merkt sich Abgebautes', async () => {
    const { c, id } = await person('Mina');
    expect(await go(c, 'mine')).toMatchObject({ ok: false, error: expect.stringContaining('Eingang') }); expect((await ask(c, 'action', { type: 'delve', floor: 1, top: true })).ok).toBe(false);
    ok(await go(c, 'village')); ok(await go(c, 'forest')); const e = ok(await go(c, 'quarry')), pit = Object.values(MAPS.quarry).find((o) => o.kind === 'mine')!, [w, h] = footprint('mine', 0);
    expect(await ask(c, 'action', { type: 'delve', floor: 1, top: true })).toMatchObject({ ok: false, error: expect.stringContaining('zu weit') }); await walk(c, 'quarry', e, pit.x, pit.y, w, h);
    expect((await ask(c, 'action', { type: 'delve', floor: 1, top: false })).ok).toBe(false); expect((await ask(c, 'action', { type: 'delve', floor: 5, top: true })).ok).toBe(false);
    ok(await ask(c, 'action', { type: 'delve', floor: 1, top: true })); const m = (await game.load(id)).player.life.mine, cave = caveOf(caveCode(m.day, 1)); expect(ok(await go(c, 'mine'))).toMatchObject({ area: 'mine', x: cave.start.x + 0.5, y: cave.start.y + 0.5 });
    expect((await ask(c, 'action', { type: 'delve', floor: 2, top: false })).ok).toBe(false); const far = cave.objects.filter((o) => o.kind === 'mine_rock').sort((a, b) => Math.hypot(b.x - cave.start.x, b.y - cave.start.y) - Math.hypot(a.x - cave.start.x, a.y - cave.start.y))[0];
    expect(await ask(c, 'action', { type: 'dig', floor: 1, id: far.id })).toMatchObject({ ok: false, error: expect.stringContaining('zu weit') });
    const solid = new Set(cave.objects.map((o) => key(o.x, o.y))), path = findPath(MAP_SIZE, (x, y) => !cave.floor.has(key(x, y)) || solid.has(key(x, y)), () => 1, cave.start, [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: far.x + a, y: far.y + b })));
    if (path) { for (const p of path) { t += 600; c.emit('world:move', { x: p.x + 0.5, y: p.y + 0.5, dir: 0, anim: 'walk' }); await new Promise((r) => setTimeout(r, 12)); } expect(ok(await ask<Patch>(c, 'action', { type: 'dig', floor: 1, id: far.id })).inventory!.stone).toBeGreaterThan(0); expect((await ask(c, 'action', { type: 'dig', floor: 1, id: far.id })).ok).toBe(false); expect((await game.load(id)).player.life.mine.got[1]).toEqual([key(far.x, far.y)]); }
    ok(await go(c, 'quarry'));
  });
  it('lässt geheimnisvolle Wesen nur aus der Nähe ansprechen', async () => {
    const before = t; let d = Math.floor(t / DAY_MS) + 1; while (weatherOf(d) === 'rain') d++; t = dayStart(d) + DAY_MS * 0.86; const { c, id } = await person('Luna'), talk = { type: 'spirit', id: 'mirabel', step: 'talk' };
    expect(await ask(c, 'action', talk)).toMatchObject({ ok: false, error: expect.stringContaining('niemand') }); ok(await go(c, 'village')); const e = ok(await go(c, 'forest')); expect((await ask(c, 'action', talk)).ok).toBe(false);
    const at = spiritSpot('mirabel', t, null)!; await walk(c, 'forest', e, at.x, at.y); ok(await ask(c, 'action', talk)); expect((await game.load(id)).player.life.spirits.mirabel!.points).toBe(10); expect((await ask(c, 'action', { type: 'spirit', id: 'nox', step: 'talk' })).ok).toBe(false); expect((await ask(c, 'action', { type: 'spirit', id: 'mirabel', step: 'bless' })).ok).toBe(false); t = Math.max(before, t);
  });
});
