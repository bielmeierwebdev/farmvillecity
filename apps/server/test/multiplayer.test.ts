import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { starterFarm, dayStart, DEFAULT_AVATAR, findPath, isBlocked, MAP_SIZE, occupancy, weatherOf, type ClientEvents, type Entered, type FarmState, type Goto, type Message, type Peer, type Person, type Profile, type Reply, type ServerEvents, type Social } from '@fl/shared';
import { openDb } from '../src/db';
import { Game } from '../src/game';
import { players, plots, reports, sessions } from '../src/schema';
import { startServer } from '../src/server';

let t = dayStart(500), port = 0, stop: () => Promise<void>, game: Game;
type C = Socket<ServerEvents, ClientEvents>;
const clients: C[] = [];
const connect = () => { const c: C = io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true }); clients.push(c); return c; };
const raw = (c: C) => c as unknown as { emit: (...x: unknown[]) => void };
/** Beliebige Anfrage, auch mit absichtlich falschem Inhalt. */
const ask = <T>(c: C, ev: string, ...a: unknown[]) => new Promise<Reply<T>>((r) => raw(c).emit(ev, ...a, r));
const ok = <T>(r: Reply<T>): T => { if (!r.ok) throw new Error(r.error); return r.data; };
const once = <T>(c: C, ev: string, f: (x: T) => boolean = () => true) => new Promise<T>((res, rej) => { const to = setTimeout(() => rej(new Error(`${ev} kam nicht`)), 3000), h = (x: T) => { if (f(x)) { clearTimeout(to); c.off(ev as never, h as never); res(x); } }; c.on(ev as never, h as never); });
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function person(name: string) { const c = connect(), r = ok(await ask<{ token: string; state: FarmState }>(c, 'session:create', { name, avatar: DEFAULT_AVATAR })); return { c, id: r.state.player.id, token: r.token, state: r.state }; }
const go = (c: C, g: Goto) => ask<Entered>(c, 'world:enter', g);
const social = async (c: C) => ok(await ask<Social>(c, 'social:get'));
type P = Awaited<ReturnType<typeof person>>;
async function befriend(a: P, b: P) { ok(await ask(a.c, 'social:act', { type: 'request', id: b.id })); ok(await ask(b.c, 'social:act', { type: 'accept', id: a.id })); }

async function start() {
  const d = await openDb({}); game = new Game(d.db, starterFarm);
  const s = startServer(game, { port: 0, clock: () => t, pace: 1, begin: () => t }); port = await s.ready;
  stop = async () => { clients.splice(0).forEach((c) => c.disconnect()); await s.close(); await d.close(); };
}
// Jede Gruppe bekommt einen frischen Server, damit die Bremsen je Anschluss sich nicht vermischen.
const group = (name: string, body: () => void) => describe(name, () => { beforeAll(start, 60_000); afterAll(() => stop()); body(); });

group('Konto', () => {
  it('sichert die Farm, meldet an und ab, ohne Geheimnisse zu speichern', async () => {
    const a = await person('Konto'), login = { email: 'Konto@Example.org ', password: 'sonnige-felder' };
    expect((await ask(a.c, 'account:logout')).ok).toBe(false); // Gäste würden ihre Farm verlieren
    const { code, me } = ok(await ask<{ code: string; me: Social['me'] }>(a.c, 'account:register', login));
    expect(me.email).toBe('konto@example.org');
    const rows = JSON.stringify([await game.db.select().from(players), await game.db.select().from(sessions)]);
    for (const secret of [login.password, code, code.replace(/-/g, ''), a.token]) expect(rows).not.toContain(secret);
    const b = connect();
    expect(await ask(b, 'account:login', { ...login, password: 'falsch-falsch' })).toMatchObject({ ok: false, error: 'E-Mail oder Passwort stimmt nicht.' });
    expect(await ask(b, 'account:login', { email: 'niemand@example.org', password: 'falsch-falsch' })).toMatchObject({ ok: false, error: 'E-Mail oder Passwort stimmt nicht.' });
    const r = ok(await ask<{ token: string; state: FarmState }>(b, 'account:login', login));
    expect(r.state.player.id).toBe(a.id); expect(JSON.stringify(r)).not.toMatch(/hash|scrypt/i);
    ok(await ask(b, 'account:logout'));
    expect((await ask(b, 'action', { type: 'claim', quest: 'x' })).ok).toBe(false);
    expect(ok(await ask(b, 'session:resume', r.token))).toBeNull();
    // Vergessenes Passwort: der Code gilt einmal und meldet alle Geräte ab
    const n = ok(await ask<{ code: string }>(connect(), 'account:recover', { email: login.email, code: code.toLowerCase(), password: 'neue-saat-2027' }));
    expect(n.code).not.toBe(code);
    expect(ok(await ask(connect(), 'session:resume', a.token))).toBeNull();
    expect((await ask(connect(), 'account:recover', { email: login.email, code, password: 'noch-ein-neues' })).ok).toBe(false);
  });
  it('lehnt schwache Angaben ab', async () => {
    const a = await person('Schwach');
    for (const bad of [null, { email: 'quatsch', password: 'sonnige-felder' }, { email: 'a@b.de', password: 'kurz' }, { email: 'a@b.de', password: 'passwort' }]) expect((await ask(a.c, 'account:register', bad)).ok).toBe(false);
  });
});
group('Konto unter Druck', () => {
  it('vergibt jede E-Mail nur einmal und bremst Passwortraten', async () => {
    const a = await person('Eins'), b = await person('Zwei'), l = { email: 'doppelt@example.org', password: 'gleiche-mail-1' };
    const r = await Promise.all([ask(a.c, 'account:register', l), ask(b.c, 'account:register', l)]);
    expect(r.filter((e) => e.ok)).toHaveLength(1);
    const x = connect(), tries = await Promise.all(Array.from({ length: 9 }, (_, i) => ask(x, 'account:login', { email: l.email, password: `raten-${i}` })));
    expect(tries.some((e) => !e.ok && e.error.startsWith('Zu viele Versuche'))).toBe(true);
  });
});
group('Gemeinsame Welt', () => {
  it('zeigt Mitspieler, überträgt Schritte und meldet Abschied', async () => {
    const a = await person('Ida'), b = await person('Jon'); ok(await go(a.c, { to: 'village' }));
    const join = once<Peer>(a.c, 'world:join', (p) => p.id === b.id), e = ok(await go(b.c, { to: 'village' }));
    expect(e.peers.map((p) => p.name)).toContain('Ida'); expect((await join).name).toBe('Jon');
    t += 2000; const moves = once<unknown[][]>(a.c, 'world:moves');
    b.c.emit('world:move', { x: 13.5, y: 4.5, dir: 2, anim: 'walk' });
    expect((await moves)[0]).toEqual([b.id, 13.5, 4.5, 2, 'walk']);
    const bye = once<string>(a.c, 'world:leave'); b.c.disconnect(); expect(await bye).toBe(b.id);
  });
  it('lehnt Teleport, Wände, Sitzen ohne Bank und Unsinn ab', async () => {
    const a = await person('Flink'); ok(await go(a.c, { to: 'village' })); t += 60_000;
    const refused = async (m: unknown) => { t += 500; const f = once<{ x: number; y: number }>(a.c, 'world:fix'); raw(a.c).emit('world:move', m); return f; };
    expect(await refused({ x: 13.5, y: 25.5, dir: 1, anim: 'walk' })).toEqual({ x: 13.5, y: 1.4 }); // quer durchs Dorf
    expect(await refused({ x: 9.5, y: 2.5, dir: 1, anim: 'walk' })).toEqual({ x: 13.5, y: 1.4 }); // in den Wald
    expect(await refused({ x: 13.5, y: 2, dir: 1, anim: 'sit' })).toEqual({ x: 13.5, y: 1.4 });
    for (const bad of [null, { x: NaN, y: 1, dir: 1, anim: 'walk' }, { x: 13.5, y: 2, dir: 99, anim: 'walk' }, { x: 13.5, y: 2, dir: 1, anim: '__proto__' }]) raw(a.c).emit('world:move', bad);
    expect(ok(await go(a.c, { to: 'village', back: true }))).toMatchObject({ x: 13.5, y: 1.4 });
    expect(await ask(a.c, 'action', { type: 'plant', x: 6, y: 17, crop: 'wheat' })).toMatchObject({ ok: false, error: 'Das geht nur auf deiner eigenen Farm.' });
  });
  it('behält nach einem Verbindungsabbruch den Platz im Dorf', async () => {
    const a = await person('Netz'); ok(await go(a.c, { to: 'village' })); t += 2000;
    a.c.emit('world:move', { x: 13.5, y: 4.5, dir: 2, anim: 'idle' }); await social(a.c); a.c.disconnect(); await pause(60); t += 3000;
    const b = connect(); ok(await ask(b, 'session:resume', a.token));
    expect(ok(await go(b, { to: 'village', back: true }))).toMatchObject({ area: 'village', x: 13.5, y: 4.5 });
  });
  it('erlaubt Farmbesuche nur mit Zustimmung und zeigt Änderungen live', async () => {
    const a = await person('Wirtin'), b = await person('Gast');
    expect((await go(b.c, { to: 'visit', id: a.id })).ok).toBe(false);
    await befriend(b, a);
    const e = ok(await go(b.c, { to: 'visit', id: a.id }));
    expect(e.visit!.name).toBe('Wirtin'); expect(JSON.stringify(e.visit)).not.toMatch(/coins|inventory|email/);
    const live = once<{ objects: Record<string, unknown> }>(b.c, 'world:farm'), bush = Object.values(a.state.objects).find((o) => o.kind === 'bush')!;
    expect((await ask(b.c, 'action', { type: 'remove', id: bush.id })).ok).toBe(false);
    ok(await ask(a.c, 'action', { type: 'remove', id: bush.id })); expect((await live).objects[bush.id]).toBeNull();
    const out = once(b.c, 'world:home'); ok(await ask(a.c, 'privacy:set', { visits: 'none', sharePos: false })); await out;
  });
});
group('Helfen', () => {
  it('Freunde gießen auf der Farm, Fremde und Abwesende nicht', async () => {
    let day = 501; while (weatherOf(day) === 'rain') day++; t = dayStart(day); // Regen würde alles gießen
    const a = await person('Hof'), b = await person('Hilfe'), at = { x: 6, y: 18 };
    const steps = async (c: C, l: number[][]) => { for (const [x, y] of l) { t += 6000; c.emit('world:move', { x, y, dir: 1, anim: 'walk' }); await social(c); } };
    await game.db.insert(plots).values({ playerId: a.id, x: 6, y: 18, crop: 'wheat', progress: 0, at: t, wetUntil: 0 }).onConflictDoUpdate({ target: [plots.playerId, plots.x, plots.y], set: { crop: 'wheat', progress: 0, at: t, wetUntil: 0 } });
    ok(await ask(a.c, 'privacy:set', { visits: 'all', sharePos: false }));
    expect((await ask(b.c, 'farm:help', at)).ok).toBe(false); // nicht zu Besuch
    ok(await go(a.c, { to: 'village' })); // Hof leeren, damit der Besuch den neuen Stand lädt
    const e = ok(await go(b.c, { to: 'visit', id: a.id })); expect((await ask(b.c, 'farm:help', at)).ok).toBe(false); // zu weit weg
    const occ = occupancy(e.visit!.objects), path = findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y, 'farm'), () => 1, { x: Math.floor(e.x), y: Math.floor(e.y) }, [{ x: 7, y: 19 }])!;
    await steps(b.c, path.map((p) => [p.x + 0.5, p.y + 0.5]));
    expect(await ask(b.c, 'farm:help', at)).toMatchObject({ ok: false, error: 'Helfen kannst du nur auf den Farmen deiner Freunde.' });
    await befriend(a, b);
    const had = (await game.load(b.id)).player.coins, told = once<{ by: string }>(a.c, 'farm:patch'), r = await Promise.all([ask<{ player: { coins: number } }>(b.c, 'farm:help', at), ask(b.c, 'farm:help', at)]);
    expect(r.filter((x) => x.ok), JSON.stringify(r)).toHaveLength(1); expect((await told).by).toBe('Hilfe');
    expect((await game.load(a.id)).plots['6,18'].wetUntil).toBeGreaterThan(t); expect((await game.load(b.id)).player.coins).toBe(had + 2);
  });
});
group('Chat und Freunde', () => {
  it('trennt Ort und Welt, säubert Text und bremst', async () => {
    const a = await person('Mara'), b = await person('Nils'), c = await person('Ole');
    ok(await go(a.c, { to: 'village' })); ok(await go(b.c, { to: 'village' }));
    const got: string[] = []; c.c.on('chat:line', (l) => got.push(l.text));
    const near = once<{ text: string }>(b.c, 'chat:line'); ok(await ask(a.c, 'chat:say', { channel: 'here', text: '  Hallo \u202e\n Dorf  ' })); expect((await near).text).toBe('Hallo Dorf');
    const wide = once<{ text: string }>(c.c, 'chat:line'); ok(await ask(a.c, 'chat:say', { channel: 'all', text: 'So ein Arschloch!' })); expect((await wide).text).toBe('So ein *********!');
    expect(got).toEqual(['So ein *********!']);
    for (const text of ['', '   ', 'x'.repeat(201), 5]) expect((await ask(a.c, 'chat:say', { channel: 'here', text })).ok).toBe(false);
    const r = await Promise.all(Array.from({ length: 12 }, () => ask(b.c, 'chat:say', { channel: 'here', text: 'spam' }))); expect(r.filter((e) => e.ok).length).toBeLessThan(7);
  });
  it('Anfrage, Annahme, private Nachricht und ungelesen', async () => {
    const a = await person('Paula'), b = await person('Quirin'), x = await person('Fremd');
    expect((await ask(a.c, 'msg:send', { to: b.id, text: 'Hi' })).ok).toBe(false);
    expect((await ask(x.c, 'social:act', { type: 'accept', id: b.id })).ok).toBe(false); // nichts anzunehmen
    const hits = ok(await ask<Person[]>(a.c, 'social:search', 'quir')); expect(hits.map((h) => h.id)).toContain(b.id); expect(JSON.stringify(hits)).not.toMatch(/email|coins/);
    expect(ok(await ask<Person[]>(a.c, 'social:search', (await social(b.c)).me.code.toLowerCase())).map((h) => h.id)).toEqual([b.id]);
    await befriend(a, b);
    ok(await ask(a.c, 'msg:send', { to: b.id, text: 'Hallo Quirin' }));
    expect((await social(b.c)).friends[0]).toMatchObject({ id: a.id, unread: 1, online: true, place: null });
    expect(ok(await ask<Message[]>(x.c, 'msg:thread', a.id))).toEqual([]);
    expect(ok(await ask<Message[]>(b.c, 'msg:thread', a.id)).map((m) => m.text)).toEqual(['Hallo Quirin']);
    ok(await ask(b.c, 'msg:read', a.id)); expect((await social(b.c)).friends[0].unread).toBe(0);
    // Position erst nach Freigabe
    expect(ok(await ask<unknown[]>(b.c, 'social:where'))).toEqual([]);
    ok(await ask(a.c, 'privacy:set', { visits: 'friends', sharePos: true })); expect(ok(await ask<unknown[]>(b.c, 'social:where'))).toHaveLength(1);
  });
});
group('Freundschaft unter Druck', () => {
  it('gleichzeitige Gegenanfragen ergeben genau eine Freundschaft', async () => {
    const a = await person('Rosa'), b = await person('Sven');
    await Promise.all([ask(a.c, 'social:act', { type: 'request', id: b.id }), ask(b.c, 'social:act', { type: 'request', id: a.id })]);
    const s = await social(a.c); expect(s.friends).toHaveLength(1); expect([...s.incoming, ...s.outgoing]).toHaveLength(0);
  });
  it('Blockieren wirkt sofort und in beide Richtungen, Melden sichert den Verlauf', async () => {
    const a = await person('Tine'), b = await person('Uwe'); await befriend(a, b); ok(await go(a.c, { to: 'village' })); ok(await go(b.c, { to: 'village' }));
    ok(await ask(b.c, 'chat:say', { channel: 'here', text: 'Du nervst' }));
    ok(await ask(a.c, 'player:report', { id: b.id, reason: 'insult' })); expect((await game.db.select().from(reports))[0].context).toEqual(['Du nervst']);
    ok(await ask(a.c, 'social:act', { type: 'block', id: b.id }));
    const heard: string[] = []; a.c.on('chat:line', (l) => heard.push(l.text)); b.c.on('chat:line', (l) => { if (l.from.id === a.id) heard.push(l.text); });
    ok(await ask(b.c, 'chat:say', { channel: 'here', text: 'Hörst du mich?' })); ok(await ask(a.c, 'chat:say', { channel: 'here', text: 'Endlich Ruhe' })); await pause(80);
    expect(heard).toEqual(['Endlich Ruhe']);
    for (const r of [await ask(b.c, 'msg:send', { to: a.id, text: 'He' }), await ask(b.c, 'social:act', { type: 'request', id: a.id }), await go(b.c, { to: 'visit', id: a.id })]) expect(r.ok).toBe(false);
    expect(ok(await ask<Person[]>(b.c, 'social:search', 'Tine')).map((p) => p.id)).not.toContain(a.id);
    expect(ok(await ask<Profile>(b.c, 'player:profile', a.id))).toMatchObject({ online: false, canVisit: false, photos: [] });
  });
});
