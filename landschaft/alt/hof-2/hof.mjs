/** Der ganze Hof im Frühling als Schaubild. Noch keine Spielkarte. Levke dient als Größenvergleich. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { crc32, deflateSync } from 'node:zlib';
import { gross, png } from '../figuren/pinsel.mjs';
import { acker, duenger, mulde, nass } from './acker.mjs';
import { T } from './boden.mjs';
import { HAUS, haus, hausschatten } from './haus.mjs';
import { Blatt, hash, rausch } from './leinwand.mjs';
import { BAEUME, baum, DINGE, ding } from './pflanzen.mjs';
import { STALL, stall, stallschatten } from './stall.mjs';
import { karte } from './szene.mjs';
import { TOR, tor, torschatten, ZAUN, zaun, zaunschatten } from './zaun.mjs';
const { PNG } = createRequire(new URL('../prototyp/package.json', import.meta.url))('pngjs');
const W = 38, H = 25, feld = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, reihen = (R) => (x, y) => !!R[y] && x >= R[y][0] && x <= R[y][1];
const ERDE = reihen({ 8: [4, 11], 9: [3, 29], 10: [1, 30], 11: [0, 31], 12: [0, 32], 13: [15, 33], 14: [16, 19], 15: [16, 19], 16: [15, 19], 17: [15, 18], 18: [15, 18], 19: [16, 18], 20: [16, 19], 21: [16, 19], 22: [15, 19], 23: [15, 18], 24: [15, 18], 25: [15, 18] });
const SEE = reihen({ 20: [31, 37], 21: [28, 38], 22: [27, 38], 23: [27, 38], 24: [28, 38], 25: [28, 38] }), oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1, eins = (...f) => (x, y) => f.some((g) => g(x, y));
const WALD = eins((x, y) => y <= 2 + rausch(x, 0, 4, 5, 64) * 2.4, oval(0, 6, 2.6, 3), oval(38, 7, 3, 5), oval(17, 3.5, 4, 2.4), oval(1, 24.5, 4, 1.8), oval(11, 25, 3, 1.3)), LICHT = eins(oval(32.5, 16, 3, 2), oval(23, 23.5, 2.5, 1.2), oval(7, 21.5, 5, 1.4));
const beet = feld(3, 16, 12, 20), feucht = (x, y) => beet(x, y) && (y <= 17 || x <= 5), gestreut = (x, y) => beet(x, y) && y === 20 && x > 6;
const TORE = [[7, 14, true], [31, 14, false]], ring = (x0, y0, x1, y1) => (x, y) => feld(x0, y0, x1, y1)(x, y) && (x === x0 || x === x1 || y === y0 || y === y1) && !TORE.some(([a, b]) => y === b && (x === a || x === a + 1)), ZAEUNE = [ring(1, 14, 14, 22), ring(28, 14, 36, 18)];
const nachbarn = (F, x, y) => (F(x, y - 1) ? 1 : 0) | (F(x + 1, y) ? 2 : 0) | (F(x, y + 1) ? 4 : 0) | (F(x - 1, y) ? 8 : 0), amTor = (x, y) => TORE.reduce((m, [a, b]) => m | (y === b && x === a - 1 ? 2 : 0) | (y === b && x === a + 2 ? 8 : 0), 0);
const BAUM = [['fichte', 1.2, 3.2, 0], ['eiche', 3.4, 2, 1], ['eiche', 0.6, 6.8, 0], ['birke', 7, 1.4, 0], ['fichte', 12.4, 3.4, 1], ['eiche', 15, 2.4, 0], ['eiche', 16.4, 5.3, 1], ['birke', 19.2, 4.6, 0], ['fichte', 18, 2, 0], ['eiche', 21.6, 3.2, 0], ['fichte', 24, 2, 1], ['eiche', 27, 1.6, 1], ['birke', 31.4, 3, 1], ['eiche', 33.6, 4.4, 0], ['fichte', 36, 3, 0], ['eiche', 37.2, 7.4, 1], ['fichte', 34.8, 8.4, 1], ['birke', 37, 11.6, 0], ['apfel', 21.4, 17.2, 0], ['apfel', 25.2, 17.6, 1], ['apfel', 21.8, 21.2, 1], ['apfel', 25.4, 21.4, 0], ['eiche', 1.2, 26.2, 0], ['fichte', 4.6, 27, 1], ['eiche', 11.4, 26.6, 1], ['birke', 21, 27, 0], ['eiche', 24.6, 27.4, 0], ['fichte', 13.6, 27.4, 0]];
const KLEIN = [['busch', 2.6, 5], ['beerenbusch', 1.6, 9.2], ['hasel', 13.8, 5.6], ['beerenbusch', 18.6, 7.4], ['busch', 14.4, 8], ['hasel', 21.2, 7.6], ['busch', 22.4, 5.4], ['beerenbusch', 32.6, 7.4], ['busch', 31, 5.6], ['hasel', 36, 12.9], ['busch', 33.6, 11.6], ['hasel', 7.4, 24.4], ['busch', 13.4, 24.4], ['beerenbusch', 26.4, 24.6], ['busch', 20.2, 24.8], ['findling', 17, 8.2], ['findling', 26.8, 20.2], ['stumpf', 12.8, 9.4], ['stumpf', 23.4, 19.4], ['stein', 3, 10.2], ['stein', 20.8, 12.6], ['stein', 26.6, 13.2], ['stein', 14.4, 11.4], ['kraut', 16.6, 9.8], ['kraut', 2.2, 12.2], ['kraut', 10.2, 12.4], ['kraut', 21.6, 10.2], ['kraut', 24.2, 13], ['kraut', 28.8, 12.6], ['kraut', 16.8, 15.4], ['kraut', 18, 19.6], ['kraut', 16.4, 22.6], ['kraut', 32.6, 12.4], ['kraut', 7.6, 10.8]];

export function hof(bild = 0) {
  const platz = feld(6, 9, 7, 10), b = karte(W, H, [['lichtgras', LICHT], ['schattengras', WALD], ['erde', ERDE], ['platten', platz], ['ufer', SEE]], bild), D = duenger(), sh = new Blatt(b.w, b.h), liste = [], setz = (g, q, x, y) => { x = Math.round(x) - q.ox; y = Math.round(y) - q.oy; sh.blit(g.schatten, x, y); liste.push([g.bild, x, y, y + q.oy]); };
  const belegt = (x, y) => beet(x, y) || ERDE(x, y) || ERDE(x + 1, y + 1) || ERDE(x + 1, y) || ERDE(x, y + 1) || SEE(x, y) || SEE(x + 1, y + 1) || SEE(x + 1, y) || SEE(x, y + 1) || ZAEUNE.some((z) => z(x, y));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (beet(x, y)) { b.blit(acker(nachbarn(beet, x, y), x % 4, y % 4), x * T, y * T); if (feucht(x, y)) b.blit(nass(nachbarn(feucht, x, y), x % 4, y % 4), x * T, y * T); if (gestreut(x, y)) b.blit(D[x % 4], x * T, y * T); if (y < 19) { b.blit(mulde(feucht(x, y)), x * T, y * T); setz(ding('setzling'), DINGE.setzling, x * T + 8, y * T + 12); } }
    for (const z of ZAEUNE) if (z(x, y)) { const m = nachbarn(z, x, y) | amTor(x, y); sh.blit(zaunschatten(m), x * T, y * T - ZAUN.ueber); liste.push([zaun(m, Math.floor(hash(x, y, 91) * 4)), x * T, y * T - ZAUN.ueber, y * T + 11]); }
    const k = hash(x, y, 95); if (!belegt(x, y) && y > 4 && k < 0.2) setz(ding(['margerite', 'butterblume', 'nelke', 'kraut', 'kraut'][Math.floor(k * 25)]), DINGE[['margerite', 'butterblume', 'nelke', 'kraut', 'kraut'][Math.floor(k * 25)]], x * T + 8, y * T + 10);
  }
  for (const [x, y, o] of TORE) { sh.blit(torschatten(o), x * T, y * T - TOR.ueber); liste.push([tor(o), x * T, y * T - TOR.ueber, y * T + 11]); }
  setz({ bild: haus(), schatten: hausschatten() }, HAUS, 7 * T + 7, 8 * T + 2); setz({ bild: stall(), schatten: stallschatten() }, STALL, 27 * T, 8.6 * T);
  for (const [art, x, y, v] of BAUM) setz(baum(art, v), BAEUME[art], x * T, y * T); for (const [art, x, y] of KLEIN) setz(ding(art), DINGE[art], x * T, y * T);
  b.blit(sh, 0, 0); for (const [q, x, y] of liste.sort((a, c) => a[3] - c[3])) b.blit(q, x, y);
  // Levke bleibt unverändert: Ihre Pixel sind halb so groß, deshalb kommt sie erst in der doppelten Auflösung dazu.
  const g2 = gross(b, 2), g = new Blatt(g2.w, g2.h); g.px = Buffer.from(g2.px); const p = PNG.sync.read(fs.readFileSync(new URL('../figuren/assets/levke-stehen.png', import.meta.url))), l = new Blatt(p.width, p.height); p.data.copy(l.px); const lx = 372, ly = 376; for (let j = -3; j <= 3; j++) for (let i = -12; i <= 12; i++) if ((i / 12) ** 2 + (j / 3.4) ** 2 < 1) g.set(lx + i, ly + j, '#0c2c40', 120); return g.blit(l.teil(0, 0, 48, 72), lx - 24, ly - 69);
}
/** Bewegtes PNG: Der Browser spielt die Bilder nacheinander ab. */
function bewegt(bilder, ms) {
  const chunk = (typ, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length, 0); b.write(typ, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; }, u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32BE(v, i * 4)); return b; };
  const { w, h } = bilder[0], daten = ({ px }) => { const r = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) px.copy(r, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); return deflateSync(r, { level: 9 }); }, out = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', Buffer.concat([u32(w, h), Buffer.from([8, 6, 0, 0, 0])])), chunk('acTL', u32(bilder.length, 0))]; let n = 0;
  bilder.forEach((b, i) => { out.push(chunk('fcTL', Buffer.concat([u32(n++, w, h, 0, 0), Buffer.from([ms >> 8, ms & 255, 1000 >> 8, 1000 & 255, 0, 0])]))); out.push(i ? chunk('fdAT', Buffer.concat([u32(n++), daten(b)])) : chunk('IDAT', daten(b))); }); return Buffer.concat([...out, chunk('IEND', Buffer.alloc(0))]);
}
if (process.argv[1]?.endsWith('hof.mjs')) { const B = [0, 1, 2, 3].map((f) => gross(hof(f), 2)), ziel = (f) => new URL(`../docs/bilder/${f}`, import.meta.url); fs.writeFileSync(ziel('muster-hof.png'), png(B[0])); fs.writeFileSync(ziel('muster-hof-bewegt.png'), bewegt(B, 260)); }
