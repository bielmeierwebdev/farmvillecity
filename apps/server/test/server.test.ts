import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { starterFarm, DAY_MS, dayStart, DEFAULT_AVATAR, findPath, isBlocked, MAP_SIZE, npcAt, occupancy, SPAWN, VILLAGE_OCC, weatherOf, type Action, type Area, type ClientEvents, type FarmState, type Patch, type Reply, type ServerEvents } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { plots } from '../src/schema';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { startServer } from '../src/server';

let dry = 0; while (weatherOf(dry) === 'rain') dry++;
let t = dayStart(dry) + DAY_MS / 3, port = 0, stop: () => Promise<void>, game: Game;
type C = Socket<ServerEvents, ClientEvents>;
const clients: C[] = [];
const connect = () => { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); return c; };
const act = (c: C, a: unknown) => new Promise<Reply<Patch>>((r) => c.emit('action', a as Action, r));
const create = (c: C, name = 'Lotte') => new Promise<Reply<{ token: string; state: FarmState }>>((r) => c.emit('session:create', { name, avatar: DEFAULT_AVATAR }, r));
const resume = (c: C, token: string) => new Promise<Reply<FarmState | null>>((r) => c.emit('session:resume', token, r));
/** Läuft wie ein echter Client Kachel für Kachel zum Ziel. */
async function walk(c: C, s: Pick<FarmState, 'objects'>, x: number, y: number, from = SPAWN, area: Area = 'farm') {
  const occ = area === 'farm' ? occupancy(s.objects) : VILLAGE_OCC, path = findPath(MAP_SIZE, (a, b) => isBlocked(occ, a, b, area), () => 1, { x: Math.floor(from.x), y: Math.floor(from.y) }, [{ x, y }])!;
  for (let i = 0; i < path.length; i += 5) { t += 4000; for (const p of path.slice(i, i + 5)) c.emit('world:move', { x: p.x + 0.5, y: p.y + 0.5, dir: 1, anim: 'walk' }); await new Promise((r) => c.emit('social:get', r)); }
}
const ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };

/** Lässt alles auf der Farm reif werden. */
const ripen = (id: string) => game.db.update(plots).set({ progress: 4, at: t }).where(eq(plots.playerId, id));

beforeAll(async () => {
  const d = await openDb({});
  game = new Game(d.db, starterFarm);
  const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t });
  port = await s.ready;
  stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); };
}, 60_000);
afterAll(() => stop());

describe('Server', () => {
  it('speichert Anbau dauerhaft und zeigt ihn beim Wiederkommen', async () => {
    const a = connect(), { token, state } = ok(await create(a));
    expect(JSON.stringify(state)).not.toContain('tokenHash');
    expect((await act(a, { type: 'plant', x: 6, y: 17, crop: 'wheat' })).ok).toBe(false); // zu weit weg
    await walk(a, state, 7, 19);
    ok(await act(a, { type: 'plant', x: 6, y: 17, crop: 'wheat' }));
    expect((await act(a, { type: 'harvest', x: 6, y: 17 })).ok).toBe(false);
    a.disconnect(); await ripen(state.player.id);
    const b = connect(), s = ok(await resume(b, token))!;
    expect(s.plots['6,17'].crop).toBe('wheat');
    await walk(b, s, 7, 19);
    expect(ok(await act(b, { type: 'harvest', x: 6, y: 17 })).inventory).toEqual({ wheat: 2 });
  });
  it('verkauft gleichzeitig abgeschickte Ware nur einmal', async () => {
    const a = connect(), { token, state } = ok(await create(a));
    await walk(a, state, 7, 19);
    ok(await act(a, { type: 'plant', x: 6, y: 17, crop: 'wheat' }));
    await ripen(state.player.id);
    ok(await act(a, { type: 'harvest', x: 6, y: 17 }));
    const r = await Promise.all(Array.from({ length: 8 }, () => act(a, { type: 'sell', item: 'wheat', qty: 2 })));
    expect(r.filter((e) => e.ok)).toHaveLength(1);
    expect(ok(await resume(a, token))!.player).toMatchObject({ coins: 150, life: { bin: { wheat: 2 } } });
  });
  it('weist Unangemeldete, falsche Schlüssel und kaputte Anfragen ab', async () => {
    const a = connect();
    expect((await act(a, { type: 'till', x: 14, y: 20 })).ok).toBe(false);
    expect(ok(await resume(a, 'f'.repeat(64)))).toBeNull();
    expect((await create(a, '<b>')).ok).toBe(false);
    ok(await create(a));
    for (const bad of [null, {}, { type: 'x' }, { type: 'sell', item: 'wheat', qty: -5 }, { type: 'sell', item: 'wheat', qty: 1.5 }, { type: 'till', x: 1e9, y: 0 }, { type: 'plant', x: 6, y: 17, crop: '__proto__' }])
      expect((await act(a, bad)).ok, JSON.stringify(bad)).toBe(false);
  });
  it('trennt Farmen voneinander', async () => {
    const a = connect(), b = connect(), A = ok(await create(a, 'Anna')).state; ok(await create(b, 'Ben'));
    const bush = Object.values(A.objects).find((o) => o.kind === 'bush')!;
    expect((await act(b, { type: 'remove', id: bush.id })).ok).toBe(false);
    ok(await act(a, { type: 'remove', id: bush.id }));
  });
  it('Fotos: speichern, zählen, löschen, nur Bilder', async () => {
    const a = connect(); ok(await create(a));
    const save = (d: string) => new Promise<Reply<{ photo: { id: string }; patch: Patch }>>((r) => a.emit('photo:save', d, r));
    const p = ok(await save('data:image/png;base64,iVBORw0KGgo='));
    expect(p.patch.player!.stats.photo).toBe(1);
    expect((await save('javascript:alert(1)')).ok).toBe(false);
    ok(await new Promise<Reply<null>>((r) => a.emit('photo:delete', p.photo.id, r)));
    expect(ok(await new Promise<Reply<unknown[]>>((r) => a.emit('photo:list', r as never)))).toEqual([]);
  });
  it('merkt sich Freundschaft und Erinnerungen dauerhaft', async () => {
    const keep = t; t = dayStart(400) + DAY_MS * (8.5 / 24);
    const a = connect(), { token } = ok(await create(a, 'Mia'));
    expect((await act(a, { type: 'talk', npc: 'martha' })).ok).toBe(false); // noch auf der Farm
    ok(await new Promise<Reply<unknown>>((r) => a.emit('world:enter', { to: 'village' }, r)));
    const m = npcAt('martha', t + 12_000, {}); await walk(a, { objects: {} }, Math.floor(m.x), Math.floor(m.y) + 2, { x: 13.5, y: 1.4 }, 'village');
    ok(await act(a, { type: 'talk', npc: 'martha' }));
    const gifts = await Promise.all(Array.from({ length: 5 }, () => act(a, { type: 'answer', npc: 'martha', topic: 'martha_bread', option: 2 })));
    expect(gifts.filter((e) => e.ok)).toHaveLength(1);
    expect((await act(a, { type: 'gift', npc: '__proto__', item: 'wheat' })).ok).toBe(false);
    const b = ok(await resume(connect(), token))!.bonds.martha!;
    expect(b).toMatchObject({ points: 13, favor: null, done: [] });
    expect(b.memories['choice:martha_bread']).toMatchObject({ value: '2', count: 1 });
    expect(Object.keys(b.memories).sort()).toEqual(['choice:martha_bread', 'met:first']);
    t = keep;
  });
  it('bremst Anfragefluten', async () => {
    const a = connect(); ok(await create(a));
    const r = await Promise.all(Array.from({ length: 80 }, () => act(a, { type: 'till', x: 0, y: 0 })));
    expect(r.some((e) => !e.ok && e.error.startsWith('Langsam'))).toBe(true);
  });
});
