import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { SessionView } from '@fc/protocol';
import { expect, it } from 'vitest';
import { openDb } from '../src/db/open';
import { buildApp } from '../src/http/app';
import { newPlayer, sleep } from './helper';

it('behält Konto, Sitzung und Farm über einen Neustart und sperrt den Ordner gegen einen zweiten Server', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-test-')), dir = path.join(root, 'pg');
  try {
    const one = await openDb({ dir }), server = { app: await buildApp({ db: one.db }) }, { b } = await newPlayer(server);
    await b.post('/api/save/command', sleep(1));
    const before = (await b.get<SessionView>('/api/session')).data;
    fs.writeFileSync(`${dir}.lock`, String(process.ppid));
    await expect(openDb({ dir })).rejects.toThrow('wird schon von Prozess');
    await server.app.close(); await one.close();
    expect(fs.existsSync(`${dir}.lock`)).toBe(false);
    // Rest eines abgestürzten Servers: Die Prozessnummer gibt es nicht mehr.
    fs.writeFileSync(`${dir}.lock`, '99999999');
    const two = await openDb({ dir }); server.app = await buildApp({ db: two.db });
    expect((await b.get<SessionView>('/api/session')).data).toEqual(before);
    expect(before.save?.state.clock.dayIndex).toBe(1);
    await server.app.close(); await two.close();
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
