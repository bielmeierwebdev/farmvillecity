import { expect, it } from 'vitest';
import { newPlayer, testServer } from './helper';

const server = testServer({ secure: true });
it('schickt das Cookie im Betrieb nur verschlüsselt', async () => {
  const { b } = await newPlayer(server, false);
  expect(b.cookie?.name).toBe('__Host-fc_session'); expect(b.setCookie).toMatch(/; Secure/);
  expect((await b.get('/api/session')).headers['strict-transport-security']).toBeDefined();
});

const behind = testServer({ addressHeader: 'cf-connecting-ip' });
it('bremst hinter einem Vermittler jede echte Adresse einzeln', async () => {
  const ask = (ip: string) => behind.app.inject({ url: '/api/session', remoteAddress: '10.9.9.9', headers: { host: 'spiel.test', 'cf-connecting-ip': ip } }).then((r) => r.statusCode);
  let last = 0; for (let i = 0; i < 260 && last !== 429; i++) last = await ask('1.1.1.1');
  expect([last, await ask('2.2.2.2')]).toEqual([429, 200]);
});
