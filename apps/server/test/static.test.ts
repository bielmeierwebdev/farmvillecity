import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { Browser, testServer } from './helper';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-client-')), clientDir = path.join(root, 'dist');
fs.mkdirSync(path.join(clientDir, 'assets'), { recursive: true });
fs.writeFileSync(path.join(root, 'geheim.txt'), 'geheim');
fs.writeFileSync(path.join(clientDir, 'index.html'), '<!doctype html><title>Spiel</title>');
fs.writeFileSync(path.join(clientDir, 'assets', 'index-abcd1234.js'), 'export {}');
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));
const server = testServer({ clientDir });
const get = (url: string) => server.app.inject({ url, headers: { host: 'spiel.test' } });

describe('Ausliefern des gebauten Spiels', () => {
  it('schickt die Startseite für jede Seitenadresse, mit Schutzkopfzeilen', async () => {
    for (const url of ['/', '/farm', '/farm?x=1.js']) { const r = await get(url); expect([r.statusCode, r.body.includes('Spiel')], url).toEqual([200, true]); expect(r.headers['content-security-policy']).toContain("frame-ancestors 'none'"); }
  });
  it('lässt nur Dateien mit Prüfsumme lange im Browser liegen', async () => {
    expect((await get('/assets/index-abcd1234.js')).headers['cache-control']).toContain('immutable');
    expect((await get('/')).headers['cache-control']).not.toContain('immutable');
  });
  it('meldet fehlende Dateien und Schnittstellen und gibt nichts außerhalb des Ordners heraus', async () => {
    for (const url of ['/assets/fehlt.png', '/api/fehlt', '/api/save']) expect((await get(url)).statusCode, url).toBe(404);
    for (const url of ['/../geheim.txt', '/%2e%2e/geheim.txt', '/..%2fgeheim.txt', '/assets/..%5c..%5cgeheim.txt']) expect((await get(url)).body, url).not.toBe('geheim');
    expect((await new Browser(server).get('/api/session')).status).toBe(200);
  });
});
