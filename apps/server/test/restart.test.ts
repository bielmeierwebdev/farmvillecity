import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DAY_MS, dayStart, DEFAULT_AVATAR, FIRST_MORNING, gameTime, type ClientEvents, type FarmState, type Reply, type ServerEvents } from '@fl/shared';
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
beforeAll(async () => { d = await openDb({}); game = new Game(d.db); s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready; }, 60_000);
afterAll(async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); });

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
    ok(await ask(a.c, 'farm:restart', true));
    const again = ok(await ask<FarmState>(open(), 'session:resume', a.token)), fresh = await game.create('Neu', DEFAULT_AVATAR, t);
    expect(again.player).toMatchObject({ id: a.id, name: 'Alma', coins: 150 }); expect(shape(again)).toEqual(shape(await game.load(fresh.state.player.id)));
    expect(await d.db.select().from(friends)).toHaveLength(2); expect((await d.db.select().from(offers)).map((o) => o.fromId)).toEqual([b.id]); expect(shape(await game.load(b.id))).toEqual(other);
    expect((await ask(a.c, 'action', { type: 'dawn' })).ok).toBe(false);
  });
  it('beginnt am 1. Frühling, die anderen merken davon nichts', async () => {
    clients.splice(0).forEach((c) => c.disconnect()); await s.close(); s = startServer(game, { port: 0, clock: () => t, pace: 1 }); port = await s.ready;
    const c = await person('Cleo'), b = await person('Dana'), time = async (x: C) => (await ask(x, 'social:get')).time!.now; await game.saveClock(c.id, start); c.c.disconnect(); await new Promise((q) => setTimeout(q, 150)); await game.saveClock(c.id, start);
    const x = open(); ok(await ask(x, 'session:resume', c.token)); expect(gameTime(await time(x)).season).toBe('autumn'); const other = await time(b.c);
    ok(await ask(x, 'farm:restart', true)); expect(await game.clock(c.id)).toBe(FIRST_MORNING);
    const y = open(), fresh = ok(await ask<FarmState>(y, 'session:resume', c.token)); expect(gameTime(await time(y))).toMatchObject({ season: 'spring', day: 1, hour: 6 }); expect(gameTime(fresh.player.createdAt)).toMatchObject({ dayIndex: 0 }); expect(await time(b.c)).toBe(other);
  });
});
