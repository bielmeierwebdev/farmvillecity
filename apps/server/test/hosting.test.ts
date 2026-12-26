import fs from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { addressOf } from '../src/server';
import { serveStatic } from '../src/static';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-web-')); let http: Server, url = '';
beforeAll(async () => {
  fs.writeFileSync(path.join(dir, 'index.html'), '<p>Spiel</p>'); fs.writeFileSync(path.join(dir, 'index-AbCd_123.js'), 'let a = 1;'.repeat(500)); fs.writeFileSync(path.join(dir, 'world.png'), 'eins');
  http = createServer(serveStatic(dir)); await new Promise<void>((r) => http.listen(0, r)); url = `http://localhost:${(http.address() as AddressInfo).port}`;
});
afterAll(() => { http.close(); fs.rmSync(dir, { recursive: true }); });
describe('Auslieferung', () => {
  it('meldet sich gesund, packt Texte und merkt sich Unverändertes', async () => {
    expect(await (await fetch(`${url}/healthz`)).text()).toBe('ok');
    const js = await fetch(`${url}/index-AbCd_123.js`); expect(js.headers.get('cache-control')).toContain('immutable'); expect(js.headers.get('content-encoding')).toBe('gzip'); expect((await js.text()).length).toBe(5000);
    const png = await fetch(`${url}/world.png`), tag = png.headers.get('etag')!; expect(png.headers.get('cache-control')).toBe('no-cache'); expect(png.headers.get('content-encoding')).toBeNull(); await png.text();
    expect((await fetch(`${url}/world.png`, { headers: { 'If-None-Match': `W/${tag}` } })).status).toBe(304);
    fs.writeFileSync(path.join(dir, 'world.png'), 'zwei!'); fs.utimesSync(path.join(dir, 'world.png'), 5, 5); const neu = await fetch(`${url}/world.png`, { headers: { 'If-None-Match': tag } }); expect(neu.status).toBe(200); expect(await neu.text()).toBe('zwei!');
    expect(await (await fetch(`${url}/irgendwo`)).text()).toContain('Spiel'); expect((await fetch(`${url}/fehlt.png`)).status).toBe(404); expect([403, 404]).toContain((await fetch(`${url}/..%2f..%2fpackage.json`)).status); expect((await fetch(url, { method: 'POST' })).status).toBe(404);
  });
  it('glaubt Adressen aus Kopfzeilen nur hinter einem Hoster', () => {
    const h = { address: '10.0.0.1', headers: { 'cf-connecting-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9, 1.2.3.4' } };
    expect(addressOf(h, false)).toBe('10.0.0.1'); expect(addressOf(h, true)).toBe('1.2.3.4'); expect(addressOf({ ...h, headers: { 'x-forwarded-for': '5.6.7.8, 10.1.1.1' } }, true)).toBe('5.6.7.8'); expect(addressOf({ ...h, headers: {} }, true)).toBe('10.0.0.1');
  });
});
