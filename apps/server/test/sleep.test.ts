import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DAY_MS, dayStart, DEFAULT_AVATAR, FIRST_MORNING, gameTime, morningOf, PACE, seatOn, type ClientEvents, type DayReport, type FarmState, type GameClock, type Patch, type Reply, type ServerEvents } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { players, plots } from '../src/schema';
import { startServer } from '../src/server';

/** Echte Uhr: 1. Januar 2027 */
let t = Date.UTC(2027, 0, 1), port = 0, d: Awaited<ReturnType<typeof openDb>>, game: Game, s: ReturnType<typeof startServer>;
type C = Socket<ServerEvents, ClientEvents>; const clients: C[] = [];
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => (c as unknown as { emit: (...x: unknown[]) => void }).emit(ev, ...a, r)), ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
const open = () => { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); return c; };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clockOf = async (c: C) => (await ask(c, 'social:get')).time!;
const morning = (c: C) => new Promise<{ patch: Patch; report: DayReport }>((r) => c.once('day:new', r));
let route: (bed: { x: number; y: number }) => [number, number][];
async function person(name: string) {
  const c = open(), { token, state } = ok(await ask<{ token: string; state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })), id = state.player.id;
  const lie = async () => {
    ok(await ask(c, 'world:enter', { to: 'house' })); const bed = Object.values(state.furniture).find((o) => o.kind === 'bed')!, p = seatOn(bed, bed.x, bed.y);
    for (const [x, y] of route(bed)) { t += 900; c.emit('world:move', { x, y, dir: 1, anim: 'walk' }); await wait(10); } c.emit('world:move', { x: p.x, y: p.y, dir: 1, anim: 'sit' }); await wait(30);
  };
  return { c, id, token, lie };
}
beforeAll(async () => {
  const { findPath, homeMask, houseOcc, HOUSE_IN, isBlocked, MAP_SIZE } = await import('@fl/shared');
  d = await openDb({}); game = new Game(d.db); s = startServer(game, { port: 0, clock: () => t }); port = await s.ready;
  const probe = await game.create('Probe', DEFAULT_AVATAR), occ = houseOcc(probe.state.furniture, homeMask(probe.state.player.life.home));
  route = (bed) => { const goals = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => ({ x: bed.x + i, y: bed.y + j }))).filter((q) => !isBlocked(occ, q.x, q.y, 'house')); return findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y, 'house'), () => 1, { x: Math.floor(HOUSE_IN.x), y: Math.floor(HOUSE_IN.y) }, goals)!.map((q) => [q.x + 0.5, q.y + 0.5]); };
}, 60_000);
afterAll(async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); });

describe('Eigene Uhr', () => {
  it('beginnt am 1. Frühling um sechs und läuft nur beim Spielen', async () => {
    const a = await person('Anna'); expect(gameTime((await clockOf(a.c)).now)).toMatchObject({ season: 'spring', day: 1, hour: 6 });
    t += 60_000; expect((await clockOf(a.c)).now).toBeCloseTo(FIRST_MORNING + 60_000 * PACE, -2);
    // Offenes Fenster: Die Zeit steht
    a.c.emit('world:pause', true); await wait(30); const was = await clockOf(a.c); expect(was.paused).toBe(true); t += 600_000; expect((await clockOf(a.c)).now).toBe(was.now);
    a.c.emit('world:pause', false); await wait(30); t += 10_000; const then = (await clockOf(a.c)).now; expect(then).toBeGreaterThan(was.now);
    // Drei Wochen nicht da: Es ist dieselbe Minute wie beim Gehen
    a.c.disconnect(); await wait(150); t += 21 * 86_400_000; const b = open(); ok(await ask(b, 'session:resume', a.token)); expect((await clockOf(b)).now).toBeCloseTo(then, -2);
  });
  it('jede Farm hat ihre eigene Zeit', async () => {
    const a = await person('Bodo'); t += 120_000; const b = await person('Cleo'), x = await clockOf(a.c), y = await clockOf(b.c); expect(x.now - y.now).toBeCloseTo(120_000 * PACE, -2);
  });
  it('übernimmt alte Farmen in den neuen Takt', async () => {
    const { token, state } = await game.create('Alt', DEFAULT_AVATAR), id = state.player.id; await d.db.update(players).set({ clock: null }).where(eq(players.id, id));
    await d.db.insert(plots).values({ playerId: id, x: 20, y: 20, crop: 'wheat', progress: 0, at: t - 60_000, wetUntil: 0 }).onConflictDoNothing();
    const c = open(); ok(await ask(c, 'session:resume', token)); expect((await clockOf(c)).now).toBeCloseTo(t, -2); expect(await game.clock(id)).not.toBeNull();
  });
});
describe('Schlafen', () => {
  it('geht jederzeit und bringt nur einen selbst zum Morgen', async () => {
    const a = await person('Dora'), b = await person('Emil');
    await d.db.update(players).set({ life: { ...(await game.load(a.id)).player.life, bin: { egg: 3 }, energy: 10 } }).where(eq(players.id, a.id));
    await a.lie(); const next = morning(a.c), other = (await clockOf(b.c)).now; ok(await ask(a.c, 'world:sleep')); const { patch, report } = await next;
    expect(report).toMatchObject({ day: 1, faint: false, total: 48 }); expect(patch.player!.life).toMatchObject({ bin: {}, energy: 270 });
    expect(gameTime((await clockOf(a.c)).now)).toMatchObject({ day: 2, hour: 6 }); expect(Math.abs((await clockOf(b.c)).now - other)).toBeLessThan(DAY_MS / 24); expect(await game.clock(a.id)).toBe(morningOf(1));
  });
  it('geht auch ohne Bett, mitten am Tag und draußen', async () => {
    const a = await person('Hanna'); ok(await ask(a.c, 'world:enter', { to: 'village' })); const next = morning(a.c); ok(await ask(a.c, 'world:sleep')); const { patch, report } = await next;
    expect(report).toMatchObject({ day: 1, faint: false, lost: 0 }); expect(patch.player).toMatchObject({ coins: 150 }); expect(gameTime((await clockOf(a.c)).now)).toMatchObject({ day: 2, hour: 6 }); ok(await ask(a.c, 'world:enter', { to: 'house' }));
  });
  it('um zwei Uhr nachts fällt man um', async () => {
    const a = await person('Frida'), next = morning(a.c), left = dayStart(1) + (2 / 24) * DAY_MS - (await clockOf(a.c)).now; t += left / PACE + 500;
    const { patch, report } = await next; expect(report).toMatchObject({ day: 1, faint: true, lost: 15 }); expect(patch.player).toMatchObject({ coins: 135 }); expect(patch.player!.life.energy).toBe(135);
  }, 10_000);
  it('die Uhr übersteht einen Neustart des Servers', async () => {
    const a = await person('Gero'); t += 100_000; const was = (await clockOf(a.c)).now as GameClock['now']; clients.splice(0).forEach((c) => c.disconnect()); await wait(150);
    await s.close(); s = startServer(new Game(d.db), { port: 0, clock: () => t }); port = await s.ready; t += 9_000_000;
    const c = open(); ok(await ask(c, 'session:resume', a.token)); expect((await clockOf(c)).now).toBeCloseTo(was, -2);
  });
});
