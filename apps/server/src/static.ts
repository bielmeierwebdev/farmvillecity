import { createHash } from 'node:crypto';
import fs from 'node:fs';
import type { RequestListener } from 'node:http';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const PACKED = new Set(['.html', '.js', '.css', '.json', '.svg']), HASHED = /-[\w-]{8}\.(js|css|woff2)$/, HEAD = { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin', 'X-Robots-Tag': 'noindex' };
const zip = promisify(gzip);
interface Entry { mtime: number; etag: string; zipped?: Buffer }
/**
 * Liefert den gebauten Client aus, wenn es ihn gibt. In der Entwicklung übernimmt das Vite.
 * Dateien mit Prüfsumme im Namen bleiben im Browser gespeichert. Bei allen anderen fragt er nach und bekommt nur Geändertes neu.
 */
export const serveStatic = (dir?: string): RequestListener => {
  const known = new Map<string, Entry>();
  const load = async (f: string) => {
    const mtime = (await fs.promises.stat(f)).mtimeMs, old = known.get(f); if (old?.mtime === mtime) return old;
    const b = await fs.promises.readFile(f), e: Entry = { mtime, etag: `"${createHash('sha1').update(b).digest('base64url')}"`, zipped: PACKED.has(path.extname(f)) ? await zip(b) : undefined };
    known.set(f, e); return e;
  };
  return (req, res) => {
    const url = decodeURIComponent((req.url ?? '/').split('?')[0].replace(/%(?![0-9a-f]{2})/gi, '%25'));
    if (url === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end('ok'); return; }
    if (!dir || (req.method !== 'GET' && req.method !== 'HEAD')) { res.writeHead(404).end(); return; }
    let f = path.join(dir, path.normalize(url));
    if (f !== dir && !f.startsWith(dir + path.sep)) { res.writeHead(403).end(); return; }
    if (!path.extname(f)) f = path.join(dir, 'index.html');
    load(f).then(async (e) => {
      const head: Record<string, string | number> = { ...HEAD, ETag: e.etag, 'Cache-Control': HASHED.test(f) ? 'public, max-age=31536000, immutable' : 'no-cache', ...(e.zipped && { Vary: 'Accept-Encoding' }) };
      // Zwischenstationen dürfen die Marke beim Packen als schwach kennzeichnen (W/)
      if (req.headers['if-none-match']?.split(',').some((t) => t.trim().replace(/^W\//, '') === e.etag)) { res.writeHead(304, head).end(); return; }
      const packed = e.zipped && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? '')) ? e.zipped : undefined, b = packed ?? await fs.promises.readFile(f);
      res.writeHead(200, { ...head, 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'Content-Length': b.length, ...(packed && { 'Content-Encoding': 'gzip' }) }).end(b);
    }).catch(() => { if (!res.headersSent) res.writeHead(404); res.end(); });
  };
};
