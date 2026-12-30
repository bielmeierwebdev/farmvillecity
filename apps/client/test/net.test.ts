import { newSave, type SaveState } from '@fc/rules';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, forget, onFailure, synced } from '../src/state/act';
import { clock } from '../src/state/clock';
import { login, opened, useGame } from '../src/state/store';

const state = newSave({ playerName: 'Mara', farmName: 'Haselhof', birthday: { season: 'herbst', day: 11 } }, () => 0);
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const sent = (i: number) => JSON.parse(String(fetchMock.mock.calls[i]![1].body)) as { id: string; revision: number; commands: { type: string; at: number }[] };
const after = (o: Partial<SaveState>, revision = 5) => ({ revision, state: { ...state, ...o } });
const TILL = { tiles: [[125, 68]] as [number, number][], green: false }, day = { type: 'dayStarted', dayIndex: 1, weather: 'sonnig', earned: 0, sold: [], notes: [] };

beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('fetch', fetchMock); clock.set(0, true); useGame.setState({ phase: 'ready', account: { email: 'a@example.test' }, ...opened({ revision: 4, state }), notice: null, offline: false }); });
afterEach(() => { forget(); fetchMock.mockReset(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('Befehle', () => {
  it('rechnet sofort voraus, was ohne Zufall auskommt, und schickt es gesammelt', async () => {
    const till = after({ clock: { ...state.clock, minute: 7 } }); fetchMock.mockResolvedValueOnce(json(200, { save: till, events: [], failed: [] })); clock.set(7);
    expect(await act('refill')).toEqual([]); expect(await act('sort', { from: 0, to: 3 })).toEqual([]); expect(useGame.getState().state!.bag.slots[3]?.id).toBe('saat-pastinake'); expect(fetchMock).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1300); expect(fetchMock).toHaveBeenCalledTimes(1); expect(sent(0)).toMatchObject({ revision: 4, commands: [{ type: 'refill', at: 7 }, { type: 'sort', at: 7 }] }); expect(useGame.getState()).toMatchObject({ save: till, state: till.state });
  });
  it('wartet bei Zufall auf den Server und reiht Späteres dahinter ein', async () => {
    const tiles = { '125,68': { w: false } }; fetchMock.mockResolvedValueOnce(json(200, { save: after({ farm: { ...state.farm, tiles } }), events: [{ type: 'xp', skill: 'landwirtschaft', n: 1 }], failed: [] })).mockResolvedValue(json(200, { save: after({}, 6), events: [], failed: [] }));
    const a = act('till', TILL), b = act('water', TILL); expect(useGame.getState().state!.farm.tiles).toEqual({}); expect(await a).toEqual([{ type: 'xp', skill: 'landwirtschaft', n: 1 }]); expect(await b).toEqual([]);
    expect(sent(0).commands).toHaveLength(1); expect(useGame.getState().state!.farm.tiles['125,68']).toEqual({ w: true });
  });
  it('meldet Regelverstöße sofort und schickt sie nicht', async () => { const said: string[] = [], off = onFailure((m) => said.push(m)); expect(await act('buyBackpack')).toBeNull(); off(); expect(said).toHaveLength(1); await vi.advanceTimersByTimeAsync(2000); expect(fetchMock).not.toHaveBeenCalled(); });
  it('wiederholt nach einem Abbruch mit derselben Nummer und spielt offline weiter', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('weg')).mockResolvedValueOnce(new Response('<html>502</html>', { status: 502 })).mockRejectedValueOnce(new TypeError('weg')).mockResolvedValueOnce(json(200, { save: after({ clock: { ...state.clock, dayIndex: 1 } }), events: [day], failed: [] }));
    const r = act('sleep', { collapsed: false }); await vi.advanceTimersByTimeAsync(1500); expect(useGame.getState().offline).toBe(true); await vi.advanceTimersByTimeAsync(3000);
    expect(await r).toEqual([day]); expect(new Set([0, 1, 2, 3].map((i) => sent(i).id)).size).toBe(1); expect(useGame.getState()).toMatchObject({ offline: false, save: { revision: 5 } });
  });
  it('lädt bei einem Konflikt den neuen Stand und wiederholt den Befehl nicht', async () => {
    const save = { revision: 9, state }; fetchMock.mockResolvedValueOnce(json(409, { error: { code: 'conflict', message: 'Anderswo weitergespielt.' } })).mockResolvedValueOnce(json(200, { account: { email: 'a@example.test' }, save }));
    expect(await act('sleep', { collapsed: false })).toBeNull(); await synced(); await vi.advanceTimersByTimeAsync(10); expect(fetchMock.mock.calls.map((c) => c[0])).toEqual(['/api/save/command', '/api/session']); expect(useGame.getState()).toMatchObject({ save, notice: 'Anderswo weitergespielt.' });
  });
  it('kehrt bei abgelaufener Anmeldung zum Anmelden zurück', async () => {
    fetchMock.mockResolvedValueOnce(json(401, { error: { code: 'unauthorized', message: 'Bitte melde dich an.' } })).mockResolvedValueOnce(json(200, { account: null, save: null }));
    await act('sleep', { collapsed: false }); await vi.advanceTimersByTimeAsync(10); expect(useGame.getState()).toMatchObject({ account: null, save: null, state: null, notice: 'Bitte melde dich an.' });
  });
});
it('zeigt Fehler beim Anmelden im Formular, ohne den Bildschirm zu wechseln', async () => {
  fetchMock.mockResolvedValueOnce(json(401, { error: { code: 'unauthorized', message: 'E-Mail oder Passwort stimmt nicht.' } }));
  await expect(login('a@example.test', 'x')).rejects.toThrow('E-Mail oder Passwort stimmt nicht.'); expect(fetchMock).toHaveBeenCalledTimes(1); expect(useGame.getState().notice).toBeNull();
});
