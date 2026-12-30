import { FEASTS, feastPlanById, SEASONS } from '@fc/content';
import type { CommandResult, FriendProfile, FriendsView, SaveView, SessionView } from '@fc/protocol';
import { expect, it } from 'vitest';
import { saveClock } from '../src/db/schema';
import { newPlayer, sleep, testServer } from './helper';

const server = testServer();
const view = async (b: Awaited<ReturnType<typeof newPlayer>>['b']) => (await b.get<FriendsView>('/api/friends')).data;
async function pair() { const a = await newPlayer(server), c = await newPlayer(server), code = (await view(c.b)).code; expect((await a.b.post<{ result: string }>('/api/friends/ask', { code })).data.result).toBe('asked'); const ask = (await view(c.b)).requests[0]!; return { a: a.b, c: c.b, ask: ask.id }; }

it('verbindet zwei Farmen erst nach Zustimmung und verrät keine E-Mail-Adresse', async () => {
  const { a, c, ask } = await pair(); expect((await view(a)).friends).toEqual([]); expect((await c.post('/api/friends/accept', { friend: ask })).status).toBe(204);
  const v = await view(a); expect(v.friends[0]).toMatchObject({ playerName: 'Mara', farmName: 'Haselhof', level: 1, gifted: false }); expect(JSON.stringify(v)).not.toContain('@');
  await a.post('/api/friends/remove', { friend: v.friends[0]!.id }); expect((await view(c)).friends).toEqual([]);
});
it('schickt ein Paket am Tag, das genau einmal zählt, auch nach einer Rückkehr zu gestern', async () => {
  const { a, c, ask } = await pair(); const stranger = (await view(a)); expect(stranger.friends).toEqual([]); expect((await c.post('/api/friends/gift', { friend: ask, gift: 0 })).status).toBe(404);
  await c.post('/api/friends/accept', { friend: ask }); expect((await c.post('/api/friends/gift', { friend: ask, gift: 0 })).status).toBe(204); expect((await c.post('/api/friends/gift', { friend: ask, gift: 1 })).error?.message).toContain('Morgen wieder');
  const gift = (await view(a)).gifts[0]!; expect(gift).toMatchObject({ item: 'duenger', n: 3 }); expect((await c.post('/api/friends/claim', { gift: gift.id, revision: 1 })).status).toBe(404);
  const both = await Promise.all([1, 2].map(() => a.post<CommandResult>('/api/friends/claim', { gift: gift.id, revision: 1 }))); for (const r of both) expect(r.data.save.state.bag.slots[1]).toEqual({ id: 'duenger', q: 0, n: 3 });
  await a.post('/api/save/command', sleep(2)); const back = await a.post<SaveView>('/api/save/restore', { dayIndex: 0, revision: 3 }); expect(back.data.state.bag.slots[1]).toBeNull();
  expect((await a.post('/api/friends/claim', { gift: gift.id, revision: 4 })).status).toBe(404); expect((await view(a)).gifts).toEqual([]);
});
it('rechnet mehrere Befehle in einer Anfrage und meldet Regelverstöße einzeln', async () => {
  const { b } = await newPlayer(server), till = (x: number) => ({ type: 'till', at: 10, tiles: [[x, 68]], green: false });
  const r = await b.post<CommandResult>('/api/save/command', { id: crypto.randomUUID(), revision: 1, commands: [till(125), till(125), till(126)] });
  expect(r.data.failed).toEqual([{ index: 1, message: 'Hier kann man nicht hacken.' }]); expect(Object.keys(r.data.save.state.farm.tiles).sort()).toEqual(['125,68', '126,68']); expect((await b.get<SessionView>('/api/session')).data.save).toEqual(r.data.save);
});
it('zeigt den Steckbrief nur Befreundeten und ohne Kontodaten', async () => {
  const { a, c, ask } = await pair(); expect((await c.get(`/api/friends/profile/${ask}`)).status).toBe(404); await c.post('/api/friends/accept', { friend: ask }); const p = await c.get<FriendProfile>(`/api/friends/profile/${ask}`);
  expect(p.data).toMatchObject({ playerName: 'Mara', farmName: 'Haselhof', level: 1, active: true, brings: 'pastinake', birthday: { season: 'herbst', day: 11 }, married: null, kids: [], deepest: 0 }); expect(JSON.stringify(p.data)).not.toMatch(/@|coins|wallet/); expect((await c.get('/api/friends/profile/quatsch')).status).toBe(400); void a;
});
it('lässt die Blüte nach sieben Tagen ohne Spiel ruhen', async () => { const { c, ask } = await pair(); await c.post('/api/friends/accept', { friend: ask }); expect((await view(c)).friends[0]!.active).toBe(true); server.now += 8 * 86_400_000; expect((await view(c)).friends[0]!.active).toBe(false); server.now -= 8 * 86_400_000; });
it('lässt auf dem Fest einmal je Freund probieren', async () => {
  const { c, ask } = await pair(), feast = FEASTS[0]!, plan = feastPlanById.get(feast.id)!, day = SEASONS.indexOf(feast.season) * 28 + feast.day - 1, taste = (revision: number, at: number) => c.post<CommandResult>('/api/friends/taste', { id: crypto.randomUUID(), friend: ask, revision, at }); expect((await taste(1, 100)).status).toBe(404); await c.post('/api/friends/accept', { friend: ask });
  expect((await taste(1, 100)).error?.message).toContain('abgeräumt'); await server.open.db.update(saveClock).set({ dayIndex: day }); const r = await taste(1, plan.from + 5); expect(r.status).toBe(200); expect(r.data.events).toContainEqual({ type: 'ate', id: 'pastinake' }); expect(r.data.save.state.clock.minute).toBe(plan.from + 5); expect((await taste(2, plan.from + 6)).error?.message).toContain('schon probiert');
});
