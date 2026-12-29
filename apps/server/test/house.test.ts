import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { isPond, dayStart, DEFAULT_AVATAR, HOUSE_IN, MAPS, STARTER_HOME, type ClientEvents, type Entered, type FarmState, type HouseView, type Patch, type Played, type Reply, type ServerEvents } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { furniture, players } from '../src/schema';
import { startServer } from '../src/server';

let t = dayStart(500) + 1000, port = 0, stop: () => Promise<void>, game: Game;
type C = Socket<ServerEvents, ClientEvents>;
const clients: C[] = [], raw = (c: C) => c as unknown as { emit: (...x: unknown[]) => void };
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => raw(c).emit(ev, ...a, r)), ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
async function person(name: string) { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); const r = ok(await ask<{ token: string; state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })); return { c, id: r.state.player.id, state: r.state }; }
const enter = (c: C, g: object) => ask<Entered>(c, 'world:enter', g), act = (c: C, a: object) => ask<Patch>(c, 'action', a);
const steps = async (c: C, l: [number, number][]) => { for (const [x, y] of l) { t += 600; c.emit('world:move', { x, y, dir: 1, anim: 'walk' }); await new Promise((r) => setTimeout(r, 15)); } };
beforeAll(async () => { const d = await openDb({}); game = new Game(d.db); const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());

describe('Haus auf dem Server', () => {
  it('neue Farmen sind bis auf Haus und Verkaufsstand leer und bleiben es', async () => {
    const p = await person('Leer'), s = await game.load(p.id); expect(Object.values(s.objects).filter((o) => !isPond(o) && o.kind !== 'soil_earth').map((o) => o.kind).sort()).toEqual(['house', 'stall']); expect(s.plots).toEqual({}); expect(s.inventory.home_barn).toBe(1);
  });
  it('richtet neue und alte Farmen genau einmal ein', async () => {
    const p = await person('Neu'); expect(Object.keys(p.state.furniture)).toHaveLength(STARTER_HOME.length); expect(p.state.player.life.home.ready).toBe(true);
    await game.db.delete(furniture).where(eq(furniture.playerId, p.id)); await game.db.update(players).set({ life: {} }).where(eq(players.id, p.id));
    await Promise.all([game.load(p.id), game.load(p.id), game.load(p.id)]); expect(Object.keys((await game.load(p.id)).furniture)).toHaveLength(STARTER_HOME.length);
  });
  it('einrichten geht nur im eigenen Haus und bleibt gespeichert', async () => {
    const p = await person('Wirtin'), put = { type: 'furnish', kind: 'chair', x: 14, y: 16, rot: 2 }; expect(await act(p.c, put)).toMatchObject({ ok: false, error: expect.stringContaining('eigenen Haus') });
    const e = ok(await enter(p.c, { to: 'house' })); expect(e).toMatchObject({ area: 'house', visit: null, ...HOUSE_IN });
    const both = await Promise.all([act(p.c, put), act(p.c, put)]); expect(both.filter((r) => r.ok)).toHaveLength(1); const s = await game.load(p.id); expect(Object.values(s.furniture).filter((o) => o.x === 14 && o.y === 16 && o.kind === 'chair')).toHaveLength(1); expect(s.player.coins).toBe(p.state.player.coins - 25);
    const lamp = Object.values(s.furniture).find((o) => o.kind === 'floor_lamp')!; expect(await act(p.c, { type: 'toggle', id: lamp.id })).toMatchObject({ ok: false, error: expect.stringContaining('weit') }); expect(await act(p.c, { type: 'till', x: 15, y: 15 })).toMatchObject({ ok: false });
    await steps(p.c, [[15.5, 15.5], [15.5, 14.5], [16.5, 14.5]]); ok(await act(p.c, { type: 'toggle', id: lamp.id })); expect((await game.load(p.id)).furniture[lamp.id].on).toBe(false);
    // Hinaus geht es vor die Haustür
    const out = ok(await enter(p.c, { to: 'home', door: true })); expect(out.area).toBe('farm'); expect(Math.hypot(out.x - 13.5, out.y - 11.5)).toBeLessThan(1.6);
  });
  it('Freunde kommen herein, sehen Änderungen und dürfen nichts verstellen, Fremde bleiben draußen', async () => {
    const a = await person('Gastgeber'), b = await person('Gast'), x = await person('Fremde'); ok(await ask(a.c, 'social:act', { type: 'request', id: b.id })); ok(await ask(b.c, 'social:act', { type: 'accept', id: a.id }));
    expect((await enter(x.c, { to: 'house', id: a.id })).ok).toBe(false); ok(await enter(a.c, { to: 'house' })); const e = ok(await enter(b.c, { to: 'house', id: a.id })); expect(e.visit?.house && Object.keys(e.visit.house.furniture)).toHaveLength(STARTER_HOME.length); expect(e.peers.map((p) => p.id)).toEqual([a.id]);
    const seen = new Promise<HouseView>((r) => b.c.once('world:house', r)), put = { type: 'furnish', kind: 'stool', x: 14, y: 16, rot: 0 }; ok(await act(a.c, put)); expect(Object.values((await seen).furniture).some((o) => o.kind === 'stool')).toBe(true);
    const bed = Object.values(e.visit!.house!.furniture).find((o) => o.kind === 'bed')!; for (const q of [{ ...put, x: 13 }, { type: 'stow', id: bed.id }, { type: 'wallpaper', room: 'living', style: 'cream' }, { type: 'rest', id: bed.id }]) expect((await act(b.c, q)).ok).toBe(false);
    const look = new Promise<HouseView>((r) => b.c.once('world:house', r)); ok(await act(a.c, { type: 'wallpaper', room: 'living', style: 'rose' })); expect((await look).home.look.living?.wall).toBe('rose');
    // Dieselbe Pflanze gießen, der andere sieht es
    const plant = Object.values(e.visit!.house!.furniture).find((o) => o.kind === 'house_plant')!; await steps(b.c, [[14.5, 16.5], [13.5, 16.5]]); const play = new Promise<Played & { by: string }>((r) => a.c.once('world:play', r)); const r = ok(await act(b.c, { type: 'play', id: plant.id, kind: 'house_plant', area: 'house' })); expect(r.played).toMatchObject({ id: plant.id }); expect(await play).toMatchObject({ by: b.id, id: plant.id, line: r.played!.line });
    // Beendet der Gastgeber die Freundschaft, muss der Gast gehen
    const sent = new Promise<string>((q) => b.c.once('world:home', q)); ok(await ask(a.c, 'social:act', { type: 'unfriend', id: b.id })); expect(await sent).toBeTruthy();
  });
  it('Ausprobieren verlangt den richtigen Ort und Nähe', async () => {
    const p = await person('Neugierig'), well = Object.values(MAPS.village).find((o) => o.kind === 'fountain' || o.kind === 'well')!, a = { type: 'play', id: well.id, kind: well.kind, area: 'village' };
    expect(await act(p.c, a)).toMatchObject({ ok: false, error: expect.stringContaining('nicht mehr hier') }); ok(await enter(p.c, { to: 'village' })); expect(await act(p.c, a)).toMatchObject({ ok: false, error: expect.stringContaining('weit') });
    for (const q of [{ ...a, kind: 'campfire' }, { ...a, id: 'constructor' }, { ...a, area: 'house' }]) expect((await act(p.c, q)).ok).toBe(false);
  });
});
