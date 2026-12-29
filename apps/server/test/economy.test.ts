import { ITEM_IDS } from '@fl/shared';
import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dayStart, DEFAULT_AVATAR, feeOf, findPath, isBlocked, MAP_SIZE, occupancy, OFFER_MS, type ClientEvents, type DealsView, type FarmState, type Offer, type Patch, type Reply, type ServerEvents } from '@fl/shared';
import { eq, sql } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { inventory, objects, offers, players } from '../src/schema';
import { startServer } from '../src/server';

let t = dayStart(700), port = 0, stop: () => Promise<void>, game: Game;
type C = Socket<ServerEvents, ClientEvents>;
const clients: C[] = [];
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => (c as unknown as { emit: (...x: unknown[]) => void }).emit(ev, ...a, r));
const ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
const once = <T>(c: C, ev: string) => new Promise<T>((res, rej) => { const to = setTimeout(() => rej(new Error(`${ev} kam nicht`)), 3000); c.once(ev as never, ((x: T) => { clearTimeout(to); res(x); }) as never); });
async function person(name: string, goods: Record<string, number> = {}, coins = 1000) {
  const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c);
  const r = ok(await ask<{ state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })), id = r.state.player.id;
  await game.db.update(players).set({ coins,  }).where(eq(players.id, id));
  if (Object.keys(goods).length) await game.db.insert(inventory).values(Object.entries(goods).map(([item, qty]) => ({ playerId: id, item, qty })));
  return { c, id };
}
type P = Awaited<ReturnType<typeof person>>;
const befriend = async (a: P, b: P) => { ok(await ask(a.c, 'social:act', { type: 'request', id: b.id })); ok(await ask(b.c, 'social:act', { type: 'accept', id: a.id })); };
const has = async (p: P) => { const s = await game.load(p.id); return { coins: s.player.coins, inv: s.inventory }; };
const deals = async (p: P) => ok(await ask<DealsView>(p.c, 'deal:list'));
async function start() {
  const d = await openDb({}); game = new Game(d.db);
  const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready;
  stop = async () => { clients.splice(0).forEach((c) => c.disconnect()); await s.close(); await d.close(); };
}
const group = (name: string, body: () => void) => describe(name, () => { beforeAll(start, 60_000); afterAll(() => stop()); body(); });

group('Markt', () => {
  it('verkauft genau einmal, auch wenn mehrere gleichzeitig zugreifen', async () => {
    const a = await person('Anna', { egg: 10 }), others = await Promise.all(['Bo', 'Cy', 'Di'].map((n) => person(n)));
    ok(await ask(a.c, 'market:sell', { item: 'egg', qty: 6, price: 80 })); expect((await has(a)).inv.egg).toBe(4);
    const [o] = ok(await ask<Offer[]>(others[0].c, 'market:list', { item: 'egg' })); expect(o).toMatchObject({ give: { egg: 6 }, wantCoins: 80, from: { name: 'Anna' } });
    const news = once<{ patch: Patch; text: string }>(a.c, 'deal:news'), r = await Promise.all(others.flatMap((p) => [ask(p.c, 'deal:accept', o.id), ask(p.c, 'deal:accept', o.id)]));
    expect(r.filter((e) => e.ok)).toHaveLength(1); expect((await news).text).toContain('Verkauft');
    const all = await Promise.all(others.map(has)); expect(all.reduce((n, p) => n + (p.inv.egg ?? 0), 0)).toBe(6); expect(all.reduce((n, p) => n + p.coins, 0)).toBe(2920);
    expect((await has(a)).coins).toBe(1000 + 80 - feeOf(80)); expect((await deals(a)).mine[0]).toMatchObject({ state: 'done' });
    expect((await ask(a.c, 'deal:cancel', o.id)).ok).toBe(false);
  });
  it('lehnt Unfug ab', async () => {
    const a = await person('Eva', { milk: 5 }), sell = (o: unknown) => ask(a.c, 'market:sell', o);
    for (const bad of [null, {}, { item: 'milk', qty: 6, price: 150 }, { item: 'milk', qty: -1, price: 20 }, { item: 'milk', qty: 1.5, price: 40 }, { item: 'gold', qty: 1, price: 5 }, { item: 'milk', qty: 1, price: 1 }]) expect((await sell(bad)).ok).toBe(false);
    expect((await has(a)).inv.milk).toBe(5);
  });
  it('kauft nicht ohne Geld, nicht bei sich selbst und nicht nach Ablauf', async () => {
    const a = await person('Gabi', { milk: 5 }), b = await person('Hugo', {}, 10), c = await person('Ina');
    ok(await ask(a.c, 'market:sell', { item: 'milk', qty: 1, price: 60 }));
    const id = (await deals(a)).mine[0].id;
    expect(await ask(b.c, 'deal:accept', id)).toMatchObject({ ok: false, error: 'Dafür reichen deine Münzen nicht.' }); expect((await ask(a.c, 'deal:accept', id)).ok).toBe(false); expect((await ask(b.c, 'deal:cancel', id)).ok).toBe(false); expect((await ask(b.c, 'deal:decline', id)).ok).toBe(false);
    ok(await ask(c.c, 'social:act', { type: 'block', id: a.id })); expect((await ask(c.c, 'deal:accept', id)).ok).toBe(false); expect(ok(await ask<Offer[]>(c.c, 'market:list', { item: 'milk' }))).toHaveLength(0);
    t += OFFER_MS + 1; expect((await ask(b.c, 'deal:accept', id)).ok).toBe(false); expect(ok(await ask<Offer[]>(b.c, 'market:list', { item: null })).some((o) => o.id === id)).toBe(false);
    ok(await ask(a.c, 'deal:cancel', id)); expect((await has(a)).inv.milk).toBe(5);
  });
});
group('Dorf kauft ein', () => {
  it('faire Angebote gehen genau einmal an jemanden aus dem Dorf, überteuerte bleiben liegen', async () => {
    const a = await person('Solo', { egg: 20 }); ok(await ask(a.c, 'market:sell', { item: 'egg', qty: 5, price: 60 })); ok(await ask(a.c, 'market:sell', { item: 'egg', qty: 5, price: 200 }));
    expect((await deals(a)).mine.filter((o) => o.state === 'open')).toHaveLength(2); t += 60 * 60_000;
    const news = once<{ patch: Patch; text: string }>(a.c, 'deal:news'), [l] = await Promise.all([deals(a), deals(a), deals(a)]); expect((await news).text).toContain('bei dir eingekauft');
    expect(l.mine.filter((o) => o.state === 'open')).toHaveLength(1); expect(l.mine.find((o) => o.state === 'done')!.by).toMatch(/^[A-Z][a-z]+$/); expect(await has(a)).toMatchObject({ coins: 1000 + 60 - feeOf(60), inv: { egg: 10 } });
    expect((await game.load(a.id)).player.stats.trade).toBe(1); t += OFFER_MS; const [open] = (await deals(a)).mine.filter((o) => o.state === 'open'); ok(await ask(a.c, 'deal:cancel', open.id)); expect((await has(a)).inv.egg).toBe(15);
  });
  it('Glashaus und Korb gibt es nur vor Ort', async () => {
    const a = await person('Fern'); for (const x of [{ type: 'basket' }, { type: 'story', step: 'clear' }]) expect(await ask(a.c, 'action', x)).toMatchObject({ ok: false, error: expect.stringContaining('Glashaus') });
    expect(await ask(a.c, 'action', { type: 'story', step: 'key', npc: 'clara' })).toMatchObject({ ok: false, error: 'Sprich die Person zuerst an.' });
  });
});
group('Gestalten', () => {
  it('ein Umbau wird vollständig gespeichert und geht nur auf der eigenen Farm', async () => {
    const a = await person('Gestalter'), none = { add: [], move: [], stow: [], plots: [] }, s = ok(await ask(a.c, 'action', { type: 'design', ...none, add: [{ kind: 'path_stone', x: 16, y: 24, rot: 0 }, { kind: 'path_stone', x: 17, y: 24, rot: 0 }] })) as { objects: Record<string, { id: string; kind: string; x: number }> };
    const [p, q] = Object.values(s.objects).sort((m, n) => m.x - n.x); expect(q.x).toBe(17);
    ok(await ask(a.c, 'action', { type: 'design', ...none, move: [{ id: p.id, x: 17, y: 24, rot: 0 }], stow: [q.id] })); const l = await game.load(a.id); expect(l.objects[p.id]).toMatchObject({ x: 17, y: 24 }); expect(l.objects[q.id]).toBeUndefined(); expect(l.inventory.home_path_stone).toBe(1);
    const h = Object.values(l.objects).find((o) => o.kind === 'house')!; ok(await ask(a.c, 'action', { type: 'design', ...none, paint: [{ id: h.id, look: { roof: 'teal' } }] })); expect((await game.load(a.id)).objects[h.id].look).toEqual({ roof: 'teal' });
    ok(await ask(a.c, 'action', { type: 'design', ...none, paint: [{ id: h.id, look: null }] })); expect((await game.load(a.id)).objects[h.id].look).toBeUndefined();
    ok(await ask(a.c, 'world:enter', { to: 'village' })); expect(await ask(a.c, 'action', { type: 'design', ...none, stow: [p.id] })).toMatchObject({ ok: false, error: expect.stringContaining('eigenen Farm') });
  });
});
group('Elfen', () => {
  it('finden kann man sie nur dort, wo sie stecken, und helfen lassen nur auf der eigenen Farm', async () => {
    const a = await person('Sucher'); for (const id of ['krume', 'moos', 'funkel']) expect(await ask(a.c, 'action', { type: 'gnome', id })).toMatchObject({ ok: false, error: expect.stringContaining('niemand') });
    expect(await ask(a.c, 'action', { type: 'gnomeHelp', id: 'krume' })).toMatchObject({ ok: false, error: expect.stringContaining('noch nicht gefunden') });
    ok(await ask(a.c, 'world:enter', { to: 'village' })); expect(await ask(a.c, 'action', { type: 'gnomeHelp', id: 'krume' })).toMatchObject({ ok: false, error: expect.stringContaining('auf deiner Farm') });
  });
});
group('Tausch', () => {
  it('tauscht beide Seiten auf einmal und nie doppelt', async () => {
    const a = await person('Jana', { wool: 4 }), b = await person('Karl', { cheese: 2 }), x = await person('Lea'), offer = { to: b.id, give: { wool: 3 }, giveCoins: 50, want: { cheese: 1 }, wantCoins: 0 };
    expect((await ask(a.c, 'deal:trade', offer)).ok).toBe(false); await befriend(a, b);
    ok(await ask(a.c, 'deal:trade', offer)); expect(await has(a)).toMatchObject({ coins: 950, inv: { wool: 1 } });
    const id = (await deals(b)).incoming[0].id; expect((await ask(x.c, 'deal:accept', id)).ok).toBe(false);
    // Annehmen, ablehnen und zurückziehen im selben Moment: genau eines gewinnt
    const r = await Promise.all([ask(b.c, 'deal:accept', id), ask(a.c, 'deal:cancel', id), ask(b.c, 'deal:decline', id), ask(b.c, 'deal:accept', id)]); expect(r.filter((e) => e.ok)).toHaveLength(1);
    const p = await has(a), q = await has(b); expect((p.inv.wool ?? 0) + (q.inv.wool ?? 0)).toBe(4); expect((p.inv.cheese ?? 0) + (q.inv.cheese ?? 0)).toBe(2); expect(p.coins + q.coins).toBe(2000);
  });
  it('gibt beim Ablehnen alles zurück und prüft die Gegenleistung', async () => {
    const a = await person('Mia', { bread: 2 }), b = await person('Nils'); await befriend(a, b);
    ok(await ask(a.c, 'deal:trade', { to: b.id, give: { bread: 2 }, giveCoins: 5, want: { cloth: 1 }, wantCoins: 0 }));
    const id = (await deals(b)).incoming[0].id; expect(await ask(b.c, 'deal:accept', id)).toMatchObject({ ok: false, error: 'Dafür fehlt dir Stoff.' });
    const news = once<{ patch: Patch }>(a.c, 'deal:news'); ok(await ask(b.c, 'deal:decline', id)); expect((await news).patch).toMatchObject({ inventory: { bread: 2 }, player: { coins: 1000 } });
    expect((await deals(a)).mine).toHaveLength(0);
    for (const bad of [{ to: b.id, give: {}, giveCoins: 5, want: {}, wantCoins: 9 }, { to: b.id, give: { bread: 1 }, giveCoins: 0, want: {}, wantCoins: 0 }, { to: b.id, give: { bread: 1 }, giveCoins: -50, want: {}, wantCoins: 5 }, { to: a.id, give: { bread: 1 }, giveCoins: 0, want: {}, wantCoins: 5 }]) expect((await ask(a.c, 'deal:trade', bad)).ok).toBe(false);
  });
});
group('Geschenke', () => {
  it('kommen an, höchstens fünf am Tag', async () => {
    const a = await person('Olga', { jam: 9 }), b = await person('Paul'); await befriend(a, b);
    const gift = () => ask(a.c, 'deal:gift', { to: b.id, give: { jam: 1 }, note: 'Lass es dir schmecken' });
    for (let i = 0; i < 5; i++) ok(await gift()); expect((await gift()).ok).toBe(false); expect((await has(a)).inv.jam).toBe(4);
    const l = (await deals(b)).incoming; expect(l).toHaveLength(5); expect(l[0]).toMatchObject({ kind: 'gift', note: 'Lass es dir schmecken', from: { name: 'Olga' } });
    ok(await ask(b.c, 'deal:accept', l[0].id)); expect(await has(b)).toMatchObject({ coins: 1000, inv: { jam: 1 } });
    // Voller Rucksack: das Geschenk wartet
    await game.db.delete(inventory).where(eq(inventory.playerId, b.id));
    await game.db.insert(inventory).values(ITEM_IDS.filter((i) => i !== 'jam').slice(0, 40).map((item) => ({ playerId: b.id, item, qty: 1 }))).onConflictDoNothing(); expect(await ask(b.c, 'deal:accept', l[1].id)).toMatchObject({ ok: false }); expect((await deals(b)).incoming).toHaveLength(4);
  });
});
group('Stall auf dem Server', () => {
  it('bedient nur, wer davorsteht, und übersteht das Neuladen', async () => {
    const a = await person('Rita'), b = await person('Sven'); await game.db.transaction((tx) => game.write(tx, a.id, { inventory: { wood: 60, stone: 30 } }));
    const put = ok(await ask<Patch>(a.c, 'action', { type: 'place', kind: 'coop', x: 16, y: 24, rot: 0 })), home = Object.keys(put.objects!)[0]; await game.db.update(players).set({ life: { ...(await game.load(a.id)).player.life, sites: {} } }).where(eq(players.id, a.id));
    const buy = () => ask<Patch>(a.c, 'action', { type: 'buyAnimal', home, kind: 'chicken' }); expect(await buy()).toMatchObject({ ok: false, error: 'Dafür stehst du zu weit weg.' });
    const occ = occupancy((await game.load(a.id)).objects), way = findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y), () => 1, { x: 13, y: 11 }, [{ x: 17, y: 26 }])!;
    for (const p of way) { t += 6000; a.c.emit('world:move', { x: p.x + 0.5, y: p.y + 0.5, dir: 1, anim: 'walk' }); await ask(a.c, 'social:get'); }
    ok(await buy()); expect((await ask(b.c, 'action', { type: 'collect', home })).ok).toBe(false);
    ok(await ask(a.c, 'social:act', { type: 'request', id: b.id })); ok(await ask(b.c, 'social:act', { type: 'accept', id: a.id }));
    const e = ok(await ask<{ visit: { animals: object } }>(b.c, 'world:enter', { to: 'visit', id: a.id })); expect(Object.keys(e.visit.animals)).toHaveLength(1);
    t += 41 * 60_000; const seen = once<{ animals: object }>(b.c, 'world:farm'), r = await Promise.all([1, 2, 3].map(() => ask(a.c, 'action', { type: 'collect', home }))); expect(r.filter((x) => x.ok)).toHaveLength(1); expect(Object.keys((await seen).animals)).toHaveLength(1);
    expect((await game.load(a.id)).inventory.egg).toBe(1);
    await expect(game.db.update(inventory).set({ qty: sql`-1` }).where(eq(inventory.playerId, a.id))).rejects.toThrow(); expect((await game.db.select().from(objects).where(eq(objects.id, home)))[0].kind).toBe('coop'); expect(await game.db.select().from(offers)).toHaveLength(0);
  });
});
