import type { SessionView } from '@fc/protocol';
import { expect, it } from 'vitest';
import { saveMine, saves, saveStats } from '../src/db/schema';
import { newPlayer, sleep, testServer } from './helper';

const server = testServer();
it('schreibt eine Farm aus Version 1 beim ersten Speichern vollständig neu', async () => {
  const { b } = await newPlayer(server), { db } = server.open;
  await db.update(saves).set({ version: 1 }); await db.delete(saveMine); await db.delete(saveStats);
  expect((await b.post('/api/save/command', sleep(1))).status).toBe(200);
  expect((await b.get<SessionView>('/api/session')).data.save?.state.clock.dayIndex).toBe(1);
  expect((await db.select().from(saveMine)).length).toBe(1);
});
