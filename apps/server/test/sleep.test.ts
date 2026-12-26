import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DAY_MS, dayStart, DEFAULT_AVATAR, gameTime, realDay, seatOn, setSlept, type ChatLine, type ClientEvents, type FarmState, type Reply, type ServerEvents } from '@fl/shared';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { startServer } from '../src/server';

const at = (h: number) => dayStart(500) + (h / 24) * DAY_MS;
let t = at(12), port = 0, d: Awaited<ReturnType<typeof openDb>>, s: ReturnType<typeof startServer>;
type C = Socket<ServerEvents, ClientEvents>; const clients: C[] = [];
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => (c as unknown as { emit: (...x: unknown[]) => void }).emit(ev, ...a, r)), ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
const open = () => { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); return c; };
/** Neue Person im eigenen Haus, schon im Bett. */
async function sleeper(name: string) {
  const c = open(), { state } = ok(await ask<{ token: string; state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })); ok(await ask(c, 'world:enter', { to: 'house' }));
  const bed = Object.values(state.furniture).find((o) => o.kind === 'bed')!, p = seatOn(bed, bed.x, bed.y);
  return { c, id: state.player.id, lie: async () => { for (const [x, y] of route(bed)) { t += 900; c.emit('world:move', { x, y, dir: 1, anim: 'walk' }); await new Promise((r) => setTimeout(r, 10)); } c.emit('world:move', { x: p.x, y: p.y, dir: 1, anim: 'sit' }); await new Promise((r) => setTimeout(r, 30)); } };
}
let route: (bed: { x: number; y: number }) => [number, number][];
beforeAll(async () => {
  const { findPath, homeMask, houseOcc, HOUSE_IN, isBlocked, MAP_SIZE } = await import('@fl/shared');
  d = await openDb({}); const game = new Game(d.db); s = startServer(game, { port: 0, clock: () => t }); port = await s.ready;
  const probe = await game.create('Probe', DEFAULT_AVATAR, t), st = await game.load(probe.state.player.id), occ = houseOcc(st.furniture, homeMask(st.player.life.home));
  route = (bed) => { const goals = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => ({ x: bed.x + i, y: bed.y + j }))).filter((q) => !isBlocked(occ, q.x, q.y, 'house')); return findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y, 'house'), () => 1, { x: Math.floor(HOUSE_IN.x), y: Math.floor(HOUSE_IN.y) }, goals)!.map((q) => [q.x + 0.5, q.y + 0.5]); };
}, 60_000);
afterAll(async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); setSlept(0); });
const woke = (c: C) => new Promise<{ now: number; slept: number }>((r) => { const f = (e: { now: number; slept: number; woke: boolean }) => { if (e.woke) { c.off('world:clock', f); r(e); } }; c.on('world:clock', f); });

describe('Schlafen', () => {
  it('geht nur nachts und nur im Bett und bringt alle gemeinsam zum Morgen', async () => {
    const a = await sleeper('Anna'); await a.lie(); expect(await ask(a.c, 'world:sleep', true)).toMatchObject({ ok: false, error: expect.stringContaining('21 Uhr') });
    const b = await sleeper('Bodo'); t = at(21.5); expect(await ask(b.c, 'world:sleep', true)).toMatchObject({ ok: false, error: expect.stringContaining('Bett') });
    // Bodo ist noch wach: Anna wartet
    const wait = new Promise<{ asleep: number; awake: number }>((r) => a.c.once('world:sleepers', r)); ok(await ask(a.c, 'world:sleep', true)); expect(await wait).toEqual({ asleep: 1, awake: 1 });
    await b.lie(); const day = realDay(t), before = t, up = [woke(a.c), woke(b.c)], r = await ask(b.c, 'world:sleep', true); expect(r.ok).toBe(true);
    const [x, y] = await Promise.all(up); expect(x).toEqual(y); expect(gameTime(x.now)).toMatchObject({ hour: 6, dayIndex: 501 }); expect(t).toBe(before);
    // Echte Tage laufen nicht schneller, Nachrichten tragen die echte Uhrzeit
    expect(realDay(x.now)).toBe(day); const line = new Promise<ChatLine>((q) => a.c.once('chat:line', q)); ok(await ask(a.c, 'chat:say', { channel: 'here', text: 'Guten Morgen' })); expect((await line).at).toBe(t);
    expect(await ask(a.c, 'world:sleep', true)).toMatchObject({ ok: false, error: expect.stringContaining('21 Uhr') });
    // Die Uhr läuft nach einem Neustart nicht zurück
    clients.splice(0).forEach((c) => c.disconnect()); await s.close(); s = startServer(new Game(d.db), { port: 0, clock: () => t }); port = await s.ready;
    const c = open(), first = await new Promise<{ slept: number }>((q) => c.once('world:clock', q)); expect(first.slept).toBe(x.slept);
  });
  it('wer aufsteht oder geht, schläft nicht mehr', async () => {
    clients.splice(0).forEach((c) => c.disconnect()); await new Promise((r) => setTimeout(r, 100)); t += DAY_MS * 0.65; // rund 21:36 Uhr
    const a = await sleeper('Clara'), b = await sleeper('Dora'); await a.lie(); ok(await ask(a.c, 'world:sleep', true)); ok(await ask(a.c, 'world:sleep', false));
    await b.lie(); let jumped = false; a.c.on('world:clock', (e) => { jumped ||= e.woke; }); ok(await ask(b.c, 'world:sleep', true)); await new Promise((r) => setTimeout(r, 1200)); expect(jumped).toBe(false);
    // Clara geht: Dora ist die Einzige und wacht am Morgen auf
    const up = woke(b.c); a.c.disconnect(); expect(gameTime((await up).now).hour).toBe(6);
  });
});
