import { eq } from 'drizzle-orm';
import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { areaBlocked, DAY_MS, dayStart, DEFAULT_AVATAR, findPath, HEARTS, MAP_SIZE, NEW_LIFE, NO_BOND, NPC_IDS, sceneDef, starterFarm, WED_AFTER, weddingScene, xpForLevel, type Action, type Bonds, type ClientEvents, type Entered, type FarmState, type Life, type Patch, type Reply, type ServerEvents } from '@fl/shared';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { players } from '../src/schema';
import { startServer } from '../src/server';

const at = (h: number, d = 400) => dayStart(d) + (h / 24) * DAY_MS;
let t = at(10), port = 0, stop: () => Promise<void>, game: Game;
type C = Socket<ServerEvents, ClientEvents>;
const clients: C[] = [];
const connect = () => { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); return c; };
const act = (c: C, a: Action) => new Promise<Reply<Patch>>((r) => c.emit('action', a, r)), go = (c: C, to: unknown) => new Promise<Reply<Entered>>((r) => c.emit('world:enter', to as never, r as never));
const ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
async function walk(c: C, e: Entered, x: number, y: number) {
  const path = findPath(MAP_SIZE, areaBlocked('village'), () => 1, { x: Math.floor(e.x), y: Math.floor(e.y) }, [{ x, y }])!;
  for (const p of path) { t += 600; c.emit('world:move', { x: p.x + 0.5, y: p.y + 0.5, dir: 0, anim: 'walk' }); await new Promise((r) => setTimeout(r, 12)); }
}
/** Person, die alle im Dorf schon gut kennt */
async function person(points: number, love: Life['love'] = null) {
  const c = connect(), { token, state } = ok(await new Promise<Reply<{ token: string; state: FarmState }>>((r) => c.emit('session:create', { name: 'Lotte', avatar: DEFAULT_AVATAR }, r))), id = state.player.id;
  const bonds: Bonds = Object.fromEntries(NPC_IDS.map((n) => [n, { ...NO_BOND, points, memories: { 'met:first': { kind: 'met', ref: 'first', value: '', count: 1, at: 1 } } }]));
  await game.db.update(players).set({ xp: xpForLevel(8), life: { ...state.player.life, love } }).where(eq(players.id, id)); await game.db.transaction((tx) => game.write(tx, id, { bonds }));
  const s = ok(await new Promise<Reply<FarmState | null>>((r) => c.emit('session:resume', token, r)))!; return { c, id, s };
}
beforeAll(async () => { const d = await openDb({}); game = new Game(d.db, starterFarm); const s = startServer(game, { port: 0, clock: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());

describe('Liebe auf dem Server', () => {
  it('eine Szene zählt nur am richtigen Ort und nur einmal, auch bei gleichzeitigen Anfragen', async () => {
    t = at(6); const { c, id } = await person(HEARTS[1]), e = sceneDef('martha_dough')!, a: Action = { type: 'scene', id: e.id, option: 0 };
    expect(await act(c, a)).toMatchObject({ ok: false, error: expect.stringContaining('zu weit') });
    const v = ok(await go(c, { to: 'village' })); expect((await act(c, a)).ok).toBe(false); await walk(c, v, e.me.x, e.me.y);
    const all = await Promise.all([1, 2, 3, 4].map(() => act(c, a))); expect(all.filter((r) => r.ok)).toHaveLength(1);
    const b = (await game.load(id)).bonds.martha!; expect(b.points).toBe(HEARTS[1] + e.options[0].points); expect(b.memories[`scene:${e.id}`]).toMatchObject({ value: '0' });
  });
  it('geheiratet wird am Brunnen, und danach wohnt ihr zusammen', async () => {
    t = at(10, 402); const { c, id } = await person(HEARTS[9], { ...{ npc: 'ben', stage: 'engaged', since: 400, wedding: 400 + WED_AFTER, helped: -1 } }), e = weddingScene('ben');
    expect((await act(c, { type: 'wed' })).ok).toBe(false); await walk(c, ok(await go(c, { to: 'village' })), e.me.x, e.me.y); ok(await act(c, { type: 'wed' })); expect((await game.load(id)).player.life.love).toMatchObject({ npc: 'ben', stage: 'married' });
    // Nachts ist Ben bei dir im Haus, alle anderen schlafen woanders
    t = at(23, 402); ok(await go(c, { to: 'home' })); expect((await act(c, { type: 'talk', npc: 'ben' })).ok).toBe(false); ok(await go(c, { to: 'house' })); ok(await act(c, { type: 'talk', npc: 'ben' })); expect((await act(c, { type: 'talk', npc: 'martha' })).ok).toBe(false);
    ok(await act(c, { type: 'part' })); expect((await act(c, { type: 'talk', npc: 'ben' })).ok).toBe(false);
  });
  it('alte Spielstände ohne Liebesleben funktionieren weiter', async () => { const { id } = await person(0), { love: _, ...old } = NEW_LIFE; await game.db.update(players).set({ life: old }).where(eq(players.id, id)); expect((await game.load(id)).player.life.love).toBeNull(); });
});
