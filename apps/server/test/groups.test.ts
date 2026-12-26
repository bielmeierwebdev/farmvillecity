import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dayStart, DEFAULT_AVATAR, GROUP_MAX, GROUP_PRICE, realWeek, xpForLevel, type ChatLine, type ClientEvents, type FarmState, type GroupCard, type GroupHome, type GroupInput, type Patch, type Profile, type Reply, type ServerEvents } from '@fl/shared';
import { eq } from 'drizzle-orm';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { groupLines, groupMembers, players, reports } from '../src/schema';
import { startServer } from '../src/server';

const t = dayStart(480 + 3); let port = 0, stop: () => Promise<void>, game: Game, n = 0;
type C = Socket<ServerEvents, ClientEvents>; interface P { c: C; id: string; name: string; news: string[]; home: GroupHome | null; heard: ChatLine[] }
const clients: C[] = [];
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => (c as unknown as { emit: (...x: unknown[]) => void }).emit(ev, ...a, r));
const ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
const settle = () => new Promise((r) => setTimeout(r, 60));
/** Jede Person kommt über einen eigenen Server derselben Datenbank, damit die Anmeldebremse nicht stört. */
async function person(coins = 1000): Promise<P> {
  const name = `Test ${++n}`, { state, token } = await game.create(name, DEFAULT_AVATAR, t), id = state.player.id;
  await game.db.update(players).set({ coins, xp: xpForLevel(5) }).where(eq(players.id, id));
  const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }), p: P = { c, id, name, news: [], home: null, heard: [] }; clients.push(c);
  c.on('group', (g, text) => { p.home = g; if (text) p.news.push(text); }); c.on('chat:line', (l) => { if (l.channel === 'group') p.heard.push(l); });
  ok(await ask<FarmState>(c, 'session:resume', token)); return p;
}
const make = (o: Partial<GroupInput> = {}): GroupInput => ({ name: `Gruppe ${++n}`, text: 'Wir gießen gern.', icon: 'apple', color: 3, entry: 'open', ...o });
const act = (p: P, a: object) => ask<null>(p.c, 'group:act', a), home = async (p: P) => ok(await ask<GroupHome>(p.c, 'group:get'));
const found = async (p: P, o: Partial<GroupInput> = {}) => { ok(await ask<Patch>(p.c, 'group:found', make(o))); return (await home(p)).mine!; };
beforeAll(async () => { const d = await openDb({}); game = new Game(d.db); const s = startServer(game, { port: 0, clock: () => t }); port = await s.ready; stop = async () => { clients.forEach((c) => c.disconnect()); await s.close(); await d.close(); }; }, 60_000);
afterAll(() => stop());

describe('Gruppen', () => {
  it('gründen kostet Münzen, der Name ist eindeutig und jede Person hat nur eine Gruppe', async () => {
    const [a, b, poor] = await Promise.all([person(), person(), person(10)]), g = await found(a, { name: 'Morgentau' });
    expect(g).toMatchObject({ name: 'Morgentau', role: 'lead', members: 1, online: 1 }); expect((await game.load(a.id)).player.coins).toBe(1000 - GROUP_PRICE);
    expect(await ask(b.c, 'group:found', make({ name: 'MORGENTAU' }))).toMatchObject({ ok: false, error: expect.stringContaining('schon eine andere') }); expect((await game.load(b.id)).player.coins).toBe(1000);
    expect(await ask(a.c, 'group:found', make())).toMatchObject({ ok: false, error: expect.stringContaining('nur in einer Gruppe') }); expect((await game.load(a.id)).player.coins).toBe(1000 - GROUP_PRICE);
    expect((await ask(poor.c, 'group:found', make())).ok).toBe(false);
    for (const bad of [{ name: 'ab' }, { name: 'x'.repeat(21) }, { name: '<b>hallo' }, { icon: 'gibtsnicht' }, { color: 99 }, { entry: 'alle' }]) expect((await ask(b.c, 'group:found', { ...make(), ...bad })).ok).toBe(false);
    await game.db.update(players).set({ xp: 0 }).where(eq(players.id, b.id)); expect(await ask(b.c, 'group:found', make())).toMatchObject({ ok: false, error: expect.stringContaining('Stufe 3') });
  });
  it('suchen findet nach Namen, zeigt Vorschläge und verrät geschlossene nur auf Nachfrage', async () => {
    const [a, b, c] = await Promise.all([person(), person(), person()]); await found(a, { name: 'Apfelfreunde 100' }); await found(b, { name: 'Stille Apfelecke', entry: 'closed' });
    const find = async (q: string) => ok(await ask<GroupCard[]>(c.c, 'group:find', q)).map((g) => g.name);
    expect((await find('apfel')).sort()).toEqual(['Apfelfreunde 100', 'Stille Apfelecke']); expect(await find('%')).toEqual([]); expect(await find('')).toContain('Apfelfreunde 100'); expect(await find('')).not.toContain('Stille Apfelecke');
  });
  it('beitreten: offen sofort, auf Anfrage nach Zusage, geschlossen nur mit Einladung', async () => {
    const [a, b, c] = await Promise.all([person(), person(), person()]), g = await found(a, { entry: 'ask' });
    ok(await act(b, { type: 'join', group: g.id })); await settle(); expect(a.news.at(-1)).toContain(b.name); expect(a.home!.mine!.asks.map((e) => e.id)).toEqual([b.id]);
    expect((await home(b)).asked).toHaveLength(1); expect((await act(b, { type: 'join', group: g.id })).ok).toBe(false);
    expect((await act(b, { type: 'accept', id: b.id })).ok).toBe(false); // niemand nimmt sich selbst auf
    ok(await act(a, { type: 'accept', id: b.id })); await settle(); expect(b.home!.mine).toMatchObject({ id: g.id, role: 'member', members: 2 }); expect(b.home!.mine!.asks).toEqual([]); expect(b.news.at(-1)).toContain('Willkommen');
    ok(await act(a, { type: 'edit', input: make({ entry: 'closed', name: g.name }) })); expect(await act(c, { type: 'join', group: g.id })).toMatchObject({ ok: false, error: expect.stringContaining('Einladung') });
    expect((await act(b, { type: 'invite', id: c.id })).ok).toBe(false); ok(await act(a, { type: 'invite', id: c.id })); await settle(); expect(c.home!.invites.map((e) => e.id)).toEqual([g.id]);
    ok(await act(c, { type: 'join', group: g.id })); expect((await home(a)).mine!.people).toHaveLength(3);
    const p = ok(await ask<Profile>(a.c, 'player:profile', c.id)); expect(p.group?.name).toBe(g.name); expect(p.canInvite).toBe(false);
  });
  it('Rechte: nur Leitung und Stellvertretung, und niemand entfernt nach oben', async () => {
    const [a, b, c, x] = await Promise.all([person(), person(), person(), person()]), g = await found(a); for (const p of [b, c]) ok(await act(p, { type: 'join', group: g.id }));
    for (const bad of [{ type: 'kick', id: c.id }, { type: 'role', id: b.id, role: 'lead' }, { type: 'edit', input: make() }, { type: 'dissolve' }]) expect((await act(b, bad)).ok, bad.type).toBe(false);
    for (const bad of [{ type: 'kick', id: a.id }, { type: 'edit', input: make() }, { type: 'dissolve' }, { type: 'leave' }]) expect((await act(x, bad)).ok, bad.type).toBe(false);
    ok(await act(a, { type: 'role', id: b.id, role: 'helper' })); expect((await act(b, { type: 'kick', id: a.id })).ok).toBe(false); ok(await act(b, { type: 'kick', id: c.id })); await settle(); expect(c.home!.mine).toBeNull();
    ok(await act(a, { type: 'leave' })); await settle(); expect(b.home!.mine).toMatchObject({ role: 'lead', members: 1 }); expect(b.news.at(-1)).toContain('Du leitest jetzt');
    ok(await act(b, { type: 'leave' })); expect(ok(await ask<GroupCard[]>(x.c, 'group:find', g.name))).toEqual([]);
  });
  it('gleichzeitige Beitritte überschreiten die Grenze nicht', async () => {
    const [a, b, c] = await Promise.all([person(), person(), person()]), g = await found(a), extra = await Promise.all(Array.from({ length: GROUP_MAX - 2 }, (_, i) => game.create(`Gast ${i}`, DEFAULT_AVATAR, t)));
    await game.db.insert(groupMembers).values(extra.map((e) => ({ playerId: e.state.player.id, groupId: g.id, role: 'member' as const, at: t })));
    const r = await Promise.all([act(b, { type: 'join', group: g.id }), act(c, { type: 'join', group: g.id })]); expect(r.filter((e) => e.ok)).toHaveLength(1);
    expect(await game.db.select().from(groupMembers).where(eq(groupMembers.groupId, g.id))).toHaveLength(GROUP_MAX);
  });
  it('Gruppenchat erreicht nur Mitglieder, bleibt gespeichert und beachtet Sperren', async () => {
    const [a, b, c, x] = await Promise.all([person(), person(), person(), person()]), g = await found(a); for (const p of [b, c]) ok(await act(p, { type: 'join', group: g.id }));
    ok(await ask(c.c, 'social:act', { type: 'block', id: a.id })); ok(await ask(a.c, 'chat:say', { channel: 'group', text: 'Guten  Morgen!' })); await settle();
    expect([a, b, c, x].map((p) => p.heard.map((l) => l.text))).toEqual([['Guten Morgen!'], ['Guten Morgen!'], [], []]);
    expect(await ask(x.c, 'chat:say', { channel: 'group', text: 'Hallo?' })).toMatchObject({ ok: false }); expect(await game.db.select().from(groupLines).where(eq(groupLines.fromId, x.id))).toEqual([]);
    expect(ok(await ask<ChatLine[]>(b.c, 'group:lines')).map((l) => l.text)).toEqual(['Guten Morgen!']); expect(ok(await ask<ChatLine[]>(c.c, 'group:lines'))).toEqual([]); expect(ok(await ask<ChatLine[]>(x.c, 'group:lines'))).toEqual([]);
    ok(await ask(b.c, 'player:report', { id: a.id, reason: 'spam' })); ok(await ask(b.c, 'group:report', g.id)); const rs = await game.db.select().from(reports).where(eq(reports.fromId, b.id)); expect(rs.flatMap((r) => r.context).join()).toMatch(/Gruppe: Guten Morgen!.*Gruppenname: /);
    ok(await act(b, { type: 'leave' })); expect(ok(await ask<ChatLine[]>(b.c, 'group:lines'))).toEqual([]);
  });
  it('Wochenziel zählt echte Beiträge und zahlt je Person nur einmal, auch beim Wechsel der Gruppe', async () => {
    const [a, b] = await Promise.all([person(), person()]), g = await found(a); ok(await act(b, { type: 'join', group: g.id }));
    expect((await ask(a.c, 'group:claim')).ok).toBe(false);
    const s = await game.load(a.id); await game.db.update(players).set({ life: { ...s.player.life, week: { week: realWeek(t), counts: { harvest: 100, fish: 20 }, claimed: [] } } }).where(eq(players.id, a.id));
    expect((await home(b)).mine).toMatchObject({ points: 160, goal: 150 }); expect(await ask(b.c, 'group:claim')).toMatchObject({ ok: false, error: expect.stringContaining('selbst') });
    const many = await Promise.all(Array.from({ length: 4 }, () => ask<Patch>(a.c, 'group:claim'))); expect(many.filter((r) => r.ok)).toHaveLength(1); expect((await game.load(a.id)).player.coins).toBe(1000 - GROUP_PRICE + 200);
    ok(await act(a, { type: 'leave' })); await found(a); expect((await ask(a.c, 'group:claim')).ok).toBe(false);
  });
});
