import type { SessionView } from '@fc/protocol';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { SESSION_MS } from '../src/accounts/accounts';
import { hashToken } from '../src/accounts/secrets';
import { throttle } from '../src/accounts/throttle';
import { accounts, saveBackups, saveClock, saves, sessions } from '../src/db/schema';
import { Browser, newEmail, newPlayer, PASSWORD, testServer } from './helper';

const server = testServer();
const session = async (b: Browser) => (await b.get<SessionView>('/api/session')).data;

describe('Registrierung', () => {
  it('legt ein Konto an, meldet an und zeigt einmal den Wiederherstellungscode', async () => {
    const { b, email, code } = await newPlayer(server, false);
    expect(code).toMatch(/^([2-9A-HJKMNP-Z]{4}-){3}[2-9A-HJKMNP-Z]{4}$/);
    expect(await session(b)).toEqual({ account: { email }, save: null });
    expect(b.setCookie).toMatch(/HttpOnly/); expect(b.setCookie).toMatch(/SameSite=Lax/);
  });
  it('speichert Passwort, Code und Sitzungsschlüssel nur als Hash', async () => {
    const { b, email, code } = await newPlayer(server, false);
    const [a] = await server.open.db.select().from(accounts).where(eq(accounts.email, email)), rows = await server.open.db.select().from(sessions).where(eq(sessions.accountId, a!.id));
    const all = JSON.stringify([a, rows]);
    for (const secret of [PASSWORD, code, code.replaceAll('-', ''), b.cookie!.value]) expect(all).not.toContain(secret);
    expect(rows.map((r) => r.tokenHash)).toEqual([hashToken(b.cookie!.value)]);
  });
  it('lehnt doppelte Adressen ab, auch in anderer Schreibweise und gleichzeitig', async () => {
    const { email } = await newPlayer(server, false);
    const again = await new Browser(server).post('/api/account', { email: ` ${email.toUpperCase()} `, password: PASSWORD });
    expect([again.status, again.error?.code]).toEqual([409, 'conflict']);
    const race = newEmail(), r = await Promise.all([1, 2, 3].map(() => new Browser(server).post('/api/account', { email: race, password: PASSWORD })));
    expect(r.map((x) => x.status).sort()).toEqual([200, 409, 409]);
  });
  it('erklärt ungültige Eingaben auf Deutsch', async () => {
    const b = new Browser(server);
    expect((await b.post('/api/account', { email: 'kein-at', password: PASSWORD })).error).toEqual({ code: 'invalid', message: 'Das ist keine gültige E-Mail-Adresse.' });
    expect((await b.post('/api/account', { email: newEmail(), password: 'kurz' })).error?.message).toBe('Das Passwort braucht mindestens 10 Zeichen.');
    for (const bad of [{}, [], { email: 5, password: PASSWORD }, { email: newEmail(), password: PASSWORD, admin: true }]) expect((await b.post('/api/account', bad)).error?.message).toBe('Die Anfrage ist ungültig.');
  });
});

describe('Anmeldung', () => {
  it('antwortet bei falschem Passwort und unbekannter Adresse gleich', async () => {
    const { email } = await newPlayer(server, false);
    const wrong = await new Browser(server).post('/api/session', { email, password: 'falsch-falsch' }), nobody = await new Browser(server).post('/api/session', { email: newEmail(), password: 'falsch-falsch' });
    expect(wrong.status).toBe(401); expect(wrong.error).toEqual(nobody.error); expect(nobody.status).toBe(401);
  });
  it('meldet auf einem zweiten Gerät an und einzeln wieder ab', async () => {
    const { b, email } = await newPlayer(server), c = new Browser(server), stolen = new Browser(server);
    expect((await c.post<SessionView>('/api/session', { email, password: PASSWORD })).data.save?.state.profile.farmName).toBe('Haselhof');
    stolen.cookie = c.cookie;
    expect((await c.send('DELETE', '/api/session')).status).toBe(204);
    expect(c.cookie).toBeNull();
    expect((await session(stolen)).account).toBeNull();
    expect((await session(b)).account?.email).toBe(email);
  });
  it('lässt Sitzungen nach langer Pause ablaufen, aber nicht bei regelmäßigem Spielen', async () => {
    const { b } = await newPlayer(server, false);
    for (let i = 0; i < 3; i++) { server.now += SESSION_MS * 0.6; expect((await session(b)).account).not.toBeNull(); }
    server.now += SESSION_MS + 1;
    expect((await session(b)).account).toBeNull();
  });
  it('verlangt für alles rund um den Spielstand eine Anmeldung', async () => {
    const b = new Browser(server); b.cookie = { name: 'fc_session', value: 'erfunden' };
    for (const [m, u] of [['POST', '/api/save'], ['POST', '/api/save/command'], ['GET', '/api/save/backups'], ['POST', '/api/save/restore'], ['POST', '/api/account/password'], ['POST', '/api/account/code'], ['POST', '/api/account/delete']] as const) expect((await b.send(m, u, m === 'POST' ? {} : undefined)).status, u).toBe(401);
  });
});

describe('Passwort', () => {
  it('setzt es mit dem Code neu, meldet alle Geräte ab und entwertet den alten Code', async () => {
    const { b, email, code } = await newPlayer(server), c = new Browser(server), password = 'neues-passwort-2';
    expect((await c.post('/api/account/recover', { email, code: 'AAAA-AAAA-AAAA-AAAA', password })).status).toBe(401);
    const r = await c.post<{ recoveryCode: string }>('/api/account/recover', { email, code: code.toLowerCase().replaceAll('-', ' '), password });
    expect(r.status).toBe(200); expect(r.data.recoveryCode).not.toBe(code);
    expect((await session(b)).account).toBeNull(); expect((await session(c)).save?.state.profile.playerName).toBe('Mara');
    expect((await new Browser(server).post('/api/account/recover', { email, code, password })).status).toBe(401);
    expect((await new Browser(server).post('/api/session', { email, password: PASSWORD })).status).toBe(401);
    expect((await new Browser(server).post('/api/session', { email, password })).status).toBe(200);
  });
  it('stellt auf Wunsch einen neuen Code aus und entwertet den alten', async () => {
    const { b, email, code } = await newPlayer(server, false), password = 'neues-passwort-4';
    expect((await b.post('/api/account/code', { password: 'falsch-falsch' })).status).toBe(403);
    const fresh = (await b.post<{ recoveryCode: string }>('/api/account/code', { password: PASSWORD })).data.recoveryCode;
    expect((await new Browser(server).post('/api/account/recover', { email, code, password })).status).toBe(401);
    expect((await new Browser(server).post('/api/account/recover', { email, code: fresh, password })).status).toBe(200);
  });
  it('ändert es nur mit dem bisherigen und meldet die anderen Geräte ab', async () => {
    const { b, email } = await newPlayer(server, false), c = new Browser(server), password = 'neues-passwort-3';
    await c.post('/api/session', { email, password: PASSWORD });
    expect((await b.post('/api/account/password', { current: 'falsch-falsch', password })).status).toBe(403);
    expect((await b.post('/api/account/password', { current: PASSWORD, password })).status).toBe(204);
    expect((await session(b)).account).not.toBeNull(); expect((await session(c)).account).toBeNull();
  });
});

describe('Konto löschen', () => {
  it('entfernt mit dem richtigen Passwort alle Daten', async () => {
    const { b, email } = await newPlayer(server), { db } = server.open, [a] = await db.select().from(accounts).where(eq(accounts.email, email));
    expect((await b.post('/api/account/delete', { password: 'falsch-falsch' })).status).toBe(403);
    expect((await b.post('/api/account/delete', { password: PASSWORD })).status).toBe(204);
    for (const t of [saves, saveClock, saveBackups, sessions]) expect(await db.select().from(t).where(eq(t.accountId, a!.id))).toEqual([]);
    expect((await new Browser(server).post('/api/session', { email, password: PASSWORD })).status).toBe(401);
  });
});

describe('Schutz', () => {
  it('bremst das Ausprobieren von Passwörtern je E-Mail, auch von verschiedenen Adressen', async () => {
    const { email } = await newPlayer(server, false), codes: number[] = [];
    for (let i = 0; i < 9; i++) codes.push((await new Browser(server).post('/api/session', { email, password: `falsch-falsch-${i}` })).status);
    expect(codes).toEqual([...Array(8).fill(401), 429]);
    server.now += 60_000;
    expect((await new Browser(server).post('/api/session', { email, password: PASSWORD })).status).toBe(200);
  });
  it('füllt die Bremse langsam wieder auf', () => {
    let now = 0; const allow = throttle(2, 3, () => now);
    expect([1, 2, 3, 4].map(() => allow('a'))).toEqual([true, true, true, false]); expect(allow('b')).toBe(true);
    now = 29_000; expect(allow('a')).toBe(false); now = 30_000; expect(allow('a')).toBe(true); expect(allow('a')).toBe(false);
  });
  it('weist Anfragen fremder Seiten und Formulare ab', async () => {
    const { b } = await newPlayer(server);
    for (const origin of ['http://boese.test', 'null', 'http://spiel.test:81']) expect((await b.send('DELETE', '/api/session', undefined, { origin })).status, origin).toBe(403);
    expect((await b.send('POST', '/api/save/command', 'type=sleep' as unknown, { 'content-type': 'application/x-www-form-urlencoded' })).status).toBe(400);
    expect((await b.send('POST', '/api/save/command', '{}' as unknown, { 'content-type': 'text/plain' })).status).toBe(400);
    expect((await session(b)).account).not.toBeNull();
  });
  it('schickt Schutzkopfzeilen mit und lässt nichts zwischenspeichern', async () => {
    const { headers } = await new Browser(server).get('/api/session');
    expect(headers['cache-control']).toBe('no-store'); expect(headers['x-frame-options']).toBe('DENY'); expect(headers['content-security-policy']).toContain("default-src 'self'");
  });
});
