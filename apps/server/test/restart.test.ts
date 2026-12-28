import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DAY_MS, dayStart, DEFAULT_AVATAR, farmYear, gameTime, realDay, setSlept, type ClientEvents, type FarmState, type Reply, type ServerEvents } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { bonds, friends, offers, players } from '../src/schema';
import { startServer } from '../src/server';

/** 29. Herbst, Jahr 1, abends */
const start = dayStart(88) + (21 / 24) * DAY_MS;
let t = start, port = 0, d: Awaited<ReturnType<typeof openDb>>, game: Game, s: ReturnType<typeof startServer>;
type C = Socket<ServerEvents, ClientEvents>; const clients: C[] = [];
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => (c as unknown as { emit: (...x: unknown[]) => void }).emit(ev, ...a, r)), ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
const open = () => { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); return c; };
const person = async (name: string) => { const c = open(), r = ok(await ask<{ token: string; state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })); return { c, token: r.token, id: r.state.player.id }; };
beforeAll(async () => { d = await openDb({}); game = new Game(d.db); s = startServer(game, { port: 0, clock: () => t }); port = await s.ready; }, 60_000);
afterAll(async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); setSlept(0); });

/** Spielstand ohne die zufälligen Ids */
const shape = (f: FarmState) => ({ coins: f.player.coins, gems: f.player.gems, stats: f.player.stats, store: f.player.store, inventory: f.inventory, bonds: f.bonds, animals: f.animals, jobs: f.jobs, plots: Object.keys(f.plots).sort(), objects: Object.values(f.objects).map((o) => `${o.kind}:${o.x}:${o.y}`).sort(), furniture: Object.values(f.furniture).map((o) => `${o.kind}:${o.x}:${o.y}`).sort() });

describe('Neu anfangen', () => {
  it('löscht den Spielstand, behält Name, Schlüssel und Freunde und lässt andere Farmen in Ruhe', async () => {
    const a = await person('Alma'), b = await person('Bela'), other = shape(await game.load(b.id));
    await d.db.update(players).set({ coins: 5789, store: 2, stats: { harvest: 90 } }).where(eq(players.id, a.id));
    await d.db.insert(bonds).values({ playerId: a.id, npc: 'martha', points: 300, talkDay: 1, giftDay: 1, favor: null, done: [] });
    await d.db.insert(friends).values([{ playerId: a.id, otherId: b.id, at: t }, { playerId: b.id, otherId: a.id, at: t }]);
    const offer = { kind: 'market' as const, give: { wheat: 1 }, giveCoins: 0, want: {}, wantCoins: 5, note: '', at: t, until: t + DAY_MS, state: 'open' as const };
    await d.db.insert(offers).values([{ ...offer, id: '00000000-0000-4000-8000-000000000001', fromId: a.id }, { ...offer, id: '00000000-0000-4000-8000-000000000002', fromId: b.id }]);
    expect((await ask(a.c, 'farm:restart', false)).ok).toBe(false); expect((await game.load(a.id)).player.coins).toBe(5789);
    // Bela spielt gerade: die gemeinsame Uhr bleibt stehen
    expect(ok(await ask(a.c, 'farm:restart', true))).toEqual({ spring: false });
    const again = ok(await ask<FarmState>(open(), 'session:resume', a.token)), fresh = await game.create('Neu', DEFAULT_AVATAR, t);
    expect(again.player).toMatchObject({ id: a.id, name: 'Alma', coins: 150, createdAt: t }); expect(shape(again)).toEqual(shape(await game.load(fresh.state.player.id)));
    expect(await d.db.select().from(friends)).toHaveLength(2); expect((await d.db.select().from(offers)).map((o) => o.fromId)).toEqual([b.id]); expect(shape(await game.load(b.id))).toEqual(other);
    expect((await ask(a.c, 'action', { type: 'dawn' })).ok).toBe(false);
  });
  it('beginnt allein am 1. Frühling, ohne echte Tage zu überspringen', async () => {
    clients.forEach((c) => c.disconnect()); await new Promise((r) => setTimeout(r, 200));
    const day = realDay(t), c = await person('Cleo'), clock = new Promise<{ now: number; slept: number }>((r) => c.c.once('world:clock', r));
    // Wer eben noch richtig gespielt hat, hält die Uhr fest
    await d.db.update(players).set({ playSeconds: 5000, seenAt: t - 3_600_000 }).where(eq(players.name, 'Bela')); expect(ok(await ask(c.c, 'farm:restart', true))).toEqual({ spring: false });
    await d.db.update(players).set({ seenAt: t - 2 * 86_400_000 }).where(eq(players.name, 'Bela')); ok(await ask(c.c, 'session:resume', c.token)); expect(ok(await ask(c.c, 'farm:restart', true))).toEqual({ spring: true });
    const { now, slept } = await clock; expect(gameTime(now)).toMatchObject({ season: 'spring', day: 1, hour: 6 }); expect(await game.slept()).toBe(slept); expect(realDay(now)).toBe(day);
    const again = ok(await ask<FarmState>(c.c, 'session:resume', c.token)); expect(farmYear(now, again.player.createdAt)).toBe(1); expect(farmYear(now + 120 * DAY_MS, again.player.createdAt)).toBe(2);
  });
});
