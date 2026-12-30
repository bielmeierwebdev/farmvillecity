/** Laufbilder zeigen: node figuren/grob/lauf.mjs → docs/bilder/muster-lauf.png (Bogen) und muster-lauf-bewegt.png (bewegte Szene) */
import fs from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { png } from '../pinsel.mjs';
import { haus, hausschatten } from '../../landschaft/haus.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { baum, BAEUME } from '../../landschaft/pflanzen.mjs';
import { karte } from '../../landschaft/szene.mjs';
import { levke } from './levke.mjs';
const mal = (b, k) => { const o = new Blatt(b.w * k, b.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4; b.px.copy(o.px, (y * o.w + x) * 4, i, i + 4); } return o; };
const ziel = (n) => new URL(`../../docs/bilder/${n}.png`, import.meta.url), A = ['vorn', 'hinten', 'links', 'rechts'];
const bogen = new Blatt(24 * 6, 36 * 4); bogen.rect(0, 0, bogen.w, bogen.h, '#66be2a'); A.forEach((a, j) => { [0, 1, 2, 3].forEach((f) => bogen.blit(levke(a, f), f * 24, j * 36)); bogen.blit(levke(a), 96, j * 36).blit(levke(a, -1, true), 120, j * 36); }); fs.writeFileSync(ziel('muster-lauf'), png(mal(bogen, 8)));
/** Bewegtes PNG */
function apng(bilder, ms) { const teil = (t, d) => { const k = Buffer.alloc(8), e = Buffer.alloc(4), r = Buffer.concat([Buffer.from(t), d]); k.writeUInt32BE(d.length); r.copy(k, 4, 0, 4); e.writeUInt32BE(crc32(r) >>> 0); return Buffer.concat([k, d, e]); }, { w, h } = bilder[0], u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32BE(v, i * 4)); return b; }; let nr = 0; const T = [Buffer.from('89504e470d0a1a0a', 'hex'), teil('IHDR', Buffer.concat([u32(w, h), Buffer.from([8, 6, 0, 0, 0])])), teil('acTL', u32(bilder.length, 0))]; bilder.forEach((b, i) => { const roh = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) b.px.copy(roh, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); const d = deflateSync(roh); T.push(teil('fcTL', Buffer.concat([u32(nr++, w, h, 0, 0), Buffer.from([ms >> 8, ms & 255, 3, 232, 0, 0])])), i ? teil('fdAT', Buffer.concat([u32(nr++), d])) : teil('IDAT', d)); }); T.push(teil('IEND', Buffer.alloc(0))); return Buffer.concat(T); }
const W = 16, H = 12, grund = karte(W, H, [['erde', (x, y) => (y >= 8 && y <= 10) || (x >= 4 && x <= 5 && y >= 7) || (x >= 12 && x <= 14 && y >= 9)]]); grund.blit(hausschatten(), 10, 4).blit(haus(), 10, 4);
const setz = (s, a, x, y) => { const q = baum(a, 0), p = BAEUME[a]; s.blit(q.schatten, x - p.ox, y - p.oy).blit(q.bild, x - p.ox, y - p.oy); }; setz(grund, 'eiche', 182, 96); setz(grund, 'birke', 232, 124);
// Rundgang: nach rechts, nach unten, nach links, nach oben. 3 Pixel je Bild
const S = 3, r = (n) => [...Array(n).keys()], X0 = 70, X1 = 214, Y0 = 146, Y1 = 170, weg = [...r((X1 - X0) / S).map((i) => [X0 + i * S, Y0, 'rechts']), ...r((Y1 - Y0) / S).map((i) => [X1, Y0 + i * S, 'vorn']), ...r((X1 - X0) / S).map((i) => [X1 - i * S, Y1, 'links']), ...r((Y1 - Y0) / S).map((i) => [X0, Y1 - i * S, 'hinten'])];
const bilder = weg.map(([x, y, a], n) => { const s = new Blatt(grund.w, grund.h); grund.px.copy(s.px); for (let j = -2; j <= 2; j++) for (let i = -7; i <= 7; i++) if ((i / 7.4) ** 2 + (j / 2.5) ** 2 <= 1) s.set(x + i, y - 1 + j, '#2c1c14', 90); return mal(s.blit(levke(a, Math.floor(n / 2) % 4), x - 12, y - 35), 3); });
fs.writeFileSync(ziel('muster-lauf-bewegt'), apng(bilder, 75)); console.log(bilder.length, 'Bilder', (fs.statSync(ziel('muster-lauf-bewegt')).size / 1e6).toFixed(1), 'MB');
