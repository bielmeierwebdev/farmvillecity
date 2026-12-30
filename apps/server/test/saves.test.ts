import type { BackupView, CommandResult, SaveView, SessionView } from '@fc/protocol';
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { accounts, saveBackups, saveClock, saves, saveWallet } from '../src/db/schema';
import { Browser, newPlayer, profile, sleep, testServer } from './helper';

const server = testServer();
const load = async (b: Browser) => (await b.get<SessionView>('/api/session')).data.save!;
const idOf = async (email: string) => (await server.open.db.select({ id: accounts.id }).from(accounts).where(eq(accounts.email, email)))[0]!.id;
async function sleepTimes(b: Browser, n: number) { let { revision } = await load(b); for (let i = 0; i < n; i++) revision = (await b.post<CommandResult>('/api/save/command', sleep(revision))).data.save.revision; return revision; }

describe('Farm anlegen', () => {
  it('speichert einen leeren Stand am 1. Frühling und sichert ihn', async () => {
    const { b } = await newPlayer(server, false), r = await b.post<SaveView>('/api/save', profile);
    expect(r.data).toMatchObject({ revision: 1, state: { version: 5, profile, clock: { dayIndex: 0, weather: 'sonnig', tomorrow: 'sonnig' }, wallet: { coins: 500, tokens: 0 } } });
    expect(await load(b)).toEqual(r.data);
    expect((await b.get<BackupView[]>('/api/save/backups')).data).toEqual([{ dayIndex: 0, coins: 500, madeAt: server.now }]);
  });
  it('gibt es nur einmal, auch bei doppeltem Klick', async () => {
    const { b } = await newPlayer(server, false), r = await Promise.all([b.post('/api/save', profile), b.post('/api/save', { ...profile, farmName: 'Zweithof' })]);
    expect(r.map((x) => x.status).sort()).toEqual([200, 409]);
  });
  it('nimmt keine erfundenen Startwerte an', async () => {
    const { b } = await newPlayer(server, false);
    for (const bad of [{ ...profile, coins: 99999 }, { ...profile, playerName: '<script>' }, { ...profile, birthday: { season: 'herbst', day: 40 } }]) expect((await b.post('/api/save', bad)).status).toBe(400);
    expect((await b.get<SessionView>('/api/session')).data.save).toBeNull();
  });
  it('trennt die Farmen verschiedener Konten', async () => {
    const a = await newPlayer(server), c = await newPlayer(server); await sleepTimes(a.b, 3);
    expect((await load(a.b)).state.clock.dayIndex).toBe(3); expect((await load(c.b)).state.clock.dayIndex).toBe(0);
  });
});

describe('Befehle', () => {
  it('beginnt beim Schlafen einen neuen Tag', async () => {
    const { b } = await newPlayer(server), r = await b.post<CommandResult>('/api/save/command', sleep(1));
    expect(r.data.events).toMatchObject([{ type: 'dayStarted', dayIndex: 1, weather: 'sonnig' }]);
    expect(r.data.save.revision).toBe(2); expect(await load(b)).toEqual(r.data.save);
  });
  it('zählt eine wiederholte Anfrage nur einmal', async () => {
    const { b } = await newPlayer(server), request = sleep(1);
    const first = await b.post<CommandResult>('/api/save/command', request), again = await b.post<CommandResult>('/api/save/command', request);
    expect(again.data).toEqual(first.data); expect((await load(b)).state.clock.dayIndex).toBe(1);
  });
  it('lässt von mehreren gleichzeitigen Anfragen nur eine gelten', async () => {
    const { b } = await newPlayer(server), r = await Promise.all(Array.from({ length: 6 }, () => b.post('/api/save/command', sleep(1))));
    expect(r.map((x) => x.status).sort()).toEqual([200, 409, 409, 409, 409, 409]);
    expect((await load(b)).state.clock.dayIndex).toBe(1);
  });
  it('lehnt manipulierte Anfragen ab, ohne etwas zu ändern', async () => {
    const { b } = await newPlayer(server), before = await load(b);
    for (const bad of [{ ...sleep(1), commands: [{ type: 'addCoins', coins: 1e6 }] }, { ...sleep(1), commands: [{ type: 'sleep', dayIndex: 90 }] }, { ...sleep(1), state: before.state }, { ...sleep(1), id: 'x' }, sleep(0), sleep(1.5), {}]) expect((await b.post('/api/save/command', bad)).status, JSON.stringify(bad)).toBe(400);
    expect((await b.post('/api/save/command', sleep(7))).status).toBe(409);
    expect(await load(b)).toEqual(before);
  });
  it('verlangt eine Farm', async () => { const { b } = await newPlayer(server, false); expect((await b.post('/api/save/command', sleep(1))).status).toBe(404); });
});

describe('Sicherungen', () => {
  it('behält die letzten sieben Spieltage', async () => {
    const { b } = await newPlayer(server); await sleepTimes(b, 9);
    expect((await b.get<BackupView[]>('/api/save/backups')).data.map((x) => x.dayIndex)).toEqual([9, 8, 7, 6, 5, 4, 3]);
  });
  it('kehrt zu einem früheren Tag zurück und spielt von dort weiter', async () => {
    const { b, email } = await newPlayer(server); await sleepTimes(b, 5);
    await server.open.db.update(saveWallet).set({ coins: 3 }).where(eq(saveWallet.accountId, await idOf(email)));
    const r = await b.post<SaveView>('/api/save/restore', { dayIndex: 2, revision: 6 });
    expect(r.data.revision).toBe(7); expect(r.data.state.clock.dayIndex).toBe(2); expect(r.data.state.wallet.coins).toBe(500);
    expect(await load(b)).toEqual(r.data);
    expect((await b.get<BackupView[]>('/api/save/backups')).data.map((x) => x.dayIndex)).toEqual([2, 1, 0]);
    expect((await b.post('/api/save/command', sleep(6))).status).toBe(409);
    await sleepTimes(b, 1); expect((await load(b)).state.clock.dayIndex).toBe(3);
  });
  it('kennt keine gelöschten, künftigen oder fremden Tage', async () => {
    const a = await newPlayer(server), c = await newPlayer(server); await sleepTimes(a.b, 9);
    for (const dayIndex of [0, 2, 10]) expect((await a.b.post('/api/save/restore', { dayIndex, revision: 10 })).status).toBe(404);
    expect((await c.b.post('/api/save/restore', { dayIndex: 9, revision: 1 })).status).toBe(404);
    expect((await a.b.post('/api/save/restore', { dayIndex: 8, revision: 3 })).status).toBe(409);
  });
});

describe('Beschädigte und neuere Stände', () => {
  it('meldet einen Fehler, statt sie zu überschreiben', async () => {
    const { b, email } = await newPlayer(server), { db } = server.open, id = await idOf(email), log = console.error, seen: unknown[] = [];
    console.error = (e) => { seen.push(e); };
    try {
      await db.update(saves).set({ version: 99 }).where(eq(saves.accountId, id));
      const r = await b.post('/api/save/command', sleep(1));
      expect(r.status).toBe(500); expect(r.error?.message).not.toContain('99');
      expect((await db.select().from(saveClock).where(eq(saveClock.accountId, id)))[0]!.dayIndex).toBe(0);
    } finally { console.error = log; }
    expect(String(seen[0])).toContain('neuer als das Spiel');
  });
  it('nimmt eine Änderung ganz zurück, wenn unterwegs etwas scheitert', async () => {
    const { b, email } = await newPlayer(server), { db } = server.open, id = await idOf(email), before = await load(b);
    const { SaveStore } = await import('../src/saves/store');
    const store = new SaveStore(db, () => { throw new Error('Platte voll'); }, () => 0);
    await expect(store.change(id, 1, randomUUID(), (s) => ({ state: { ...s, wallet: { coins: 1, tokens: 0 } }, events: [], failed: [] }))).rejects.toThrow('Platte voll');
    expect(await load(b)).toEqual(before); expect(await db.select().from(saveBackups).where(eq(saveBackups.accountId, id))).toHaveLength(1);
  });
});
