/** Zeigt eine Gruppe: node figuren/grob/zeigen.mjs gruppe-1 → docs/bilder/grob-gruppe-1.png (alle Bilder) und grob-gruppe-1-bewegt.png (Szene) */
import fs from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { png } from '../pinsel.mjs';
import { haus, hausschatten } from '../../landschaft/haus.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { baum, BAEUME } from '../../landschaft/pflanzen.mjs';
import { karte } from '../../landschaft/szene.mjs';
import { levke } from './levke.mjs';
const name = process.argv[2] ?? 'gruppe-1', { GRUPPE } = await import(`./${name}.mjs`), L = Object.values(GRUPPE), A = ['vorn', 'hinten', 'links', 'rechts'];
const mal = (b, k) => { const o = new Blatt(b.w * k, b.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4; b.px.copy(o.px, (y * o.w + x) * 4, i, i + 4); } return o; }, ziel = (n) => new URL(`../../docs/bilder/grob-${n}.png`, import.meta.url);
// Bogen: je Person eine Zeile, erst Stand in vier Ansichten und Blinzeln, dann vorn, hinten und links laufend
const bogen = new Blatt(25 * 17 + 1, 37 * L.length + 1); bogen.rect(0, 0, bogen.w, bogen.h, '#66be2a');
L.forEach((z, j) => [...A.map((a) => z(a)), z('vorn', -1, true), ...['vorn', 'hinten', 'links'].flatMap((a) => [0, 1, 2, 3].map((f) => z(a, f)))].forEach((q, i) => bogen.blit(q, i * 25 + 1, j * 37 + 1)));
fs.writeFileSync(ziel(name), png(mal(bogen, 4)));
if (process.argv[3]) { L.forEach((z, j) => { const q = new Blatt(24 * 8, 36 * 2); q.rect(0, 0, q.w, q.h, '#66be2a'); [...A.map((a) => z(a)), ...[0, 1, 2, 3].map((f) => z('vorn', f))].forEach((b, i) => q.blit(b, i * 24, 0)); [...[0, 1, 2, 3].map((f) => z('links', f)), z('hinten', 0), z('hinten', 2), z('rechts', 0), z('rechts', 2)].forEach((b, i) => q.blit(b, i * 24, 36)); fs.writeFileSync(`${process.argv[3]}/nah-${Object.keys(GRUPPE)[j]}.png`, png(mal(q, 8))); }); if (process.argv[4]) process.exit(); }
function apng(bilder, ms) { const teil = (t, d) => { const k = Buffer.alloc(8), e = Buffer.alloc(4), r = Buffer.concat([Buffer.from(t), d]); k.writeUInt32BE(d.length); r.copy(k, 4, 0, 4); e.writeUInt32BE(crc32(r) >>> 0); return Buffer.concat([k, d, e]); }, { w, h } = bilder[0], u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32BE(v, i * 4)); return b; }; let nr = 0; const T = [Buffer.from('89504e470d0a1a0a', 'hex'), teil('IHDR', Buffer.concat([u32(w, h), Buffer.from([8, 6, 0, 0, 0])])), teil('acTL', u32(bilder.length, 0))]; bilder.forEach((b, i) => { const roh = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) b.px.copy(roh, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); const d = deflateSync(roh); T.push(teil('fcTL', Buffer.concat([u32(nr++, w, h, 0, 0), Buffer.from([ms >> 8, ms & 255, 3, 232, 0, 0])])), i ? teil('fdAT', Buffer.concat([u32(nr++), d])) : teil('IDAT', d)); }); T.push(teil('IEND', Buffer.alloc(0))); return Buffer.concat(T); }
const W = 20, H = 13, grund = karte(W, H, [['erde', (x, y) => (y >= 8 && y <= 11) || (x >= 4 && x <= 5 && y >= 7)]]); grund.blit(hausschatten(), 10, 4).blit(haus(), 10, 4);
const setz = (s, a, x, y) => { const q = baum(a, 0), p = BAEUME[a]; s.blit(q.schatten, x - p.ox, y - p.oy).blit(q.bild, x - p.ox, y - p.oy); }; setz(grund, 'eiche', 186, 100); setz(grund, 'birke', 262, 116);
// Alle laufen dieselbe Runde, gleichmäßig verteilt; Levke geht als Vergleich mit
const S = 3, r = (n) => [...Array(n).keys()], X0 = 24, X1 = 294, Y0 = 145, Y1 = 184, weg = [...r((X1 - X0) / S).map((i) => [X0 + i * S, Y0, 'rechts']), ...r((Y1 - Y0) / S).map((i) => [X1, Y0 + i * S, 'vorn']), ...r((X1 - X0) / S).map((i) => [X1 - i * S, Y1, 'links']), ...r((Y1 - Y0) / S).map((i) => [X0, Y1 - i * S, 'hinten'])];
const alle = [levke, ...L], n = weg.length, bilder = r(Math.floor(n / 2)).map((q) => { const t = q * 2, s = new Blatt(grund.w, grund.h); grund.px.copy(s.px); alle.map((z, k) => [z, ...weg[(t + Math.round((k * n) / alle.length)) % n]]).sort((a, b) => a[2] - b[2]).forEach(([z, x, y, a]) => { for (let j = -2; j <= 2; j++) for (let i = -7; i <= 7; i++) if ((i / 7.4) ** 2 + (j / 2.5) ** 2 <= 1) s.set(x + i, y - 1 + j, '#2c1c14', 90); s.blit(z(a, q % 4), x - 12, y - 35); }); return mal(s, 3); });
fs.writeFileSync(ziel(`${name}-bewegt`), apng(bilder, 140)); fs.writeFileSync(ziel(`${name}-szene`), png(bilder[Number(process.env.BILD ?? 8)])); console.log(bilder.length, 'Bilder', (fs.statSync(ziel(`${name}-bewegt`)).size / 1e6).toFixed(1), 'MB');
// Vergleich: oben die feine Figur, darunter die grobe, je von vorn, hinten, links und rechts
const { createRequire } = await import('node:module'), { PNG } = createRequire(import.meta.url)('pngjs'), N = Object.keys(GRUPPE), V = new Blatt(48 * 4 * 2 + 24, 76 * 2 * Math.ceil(N.length / 2)); V.rect(0, 0, V.w, V.h, '#66be2a');
if (!N.every((k) => fs.existsSync(new URL(`../assets/${k}-stehen.png`, import.meta.url)))) process.exit();
N.forEach((k, j) => { const q = PNG.sync.read(fs.readFileSync(new URL(`../assets/${k}-stehen.png`, import.meta.url))), alt = new Blatt(q.width, q.height), X = (j % 2) * 216, Y = (j >> 1) * 152; q.data.copy(alt.px); A.forEach((a, i) => V.blit(alt.teil(0, i * 72, 48, 72), X + i * 48, Y + 2).blit(mal(GRUPPE[k](a), 2), X + i * 48, Y + 78)); });
fs.writeFileSync(ziel(`${name}-vergleich`), png(mal(V, 4)));
