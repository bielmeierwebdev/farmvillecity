/** Musterstück für Phase 4: Boden, Wege, Ufer und ein Haus. Levke steht nur als Größenvergleich dabei. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { crc32, deflateSync } from 'node:zlib';
import { gross, png } from '../../figuren/pinsel.mjs';
import { T } from './boden.mjs';
import { HAUS, haus, hausschatten } from './haus.mjs';
import { Blatt } from '../leinwand.mjs';
import { karte } from './szene.mjs';
const { PNG } = createRequire(new URL('../../prototyp/package.json', import.meta.url))('pngjs');

const W = 22, H = 14, HX = 2, HY = 8; // Hausecke links unten, in Kacheln
const oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1, eins = (...f) => (x, y) => f.some((g) => g(x, y));
const hof = (x, y) => y >= 9 && y <= 10 && x >= 4 && x <= 5;
const strasse = (x, y) => (x < 11 ? y === 11 || y === 12 : x < 14 ? y >= 10 && y <= 12 : y === 10 || y === 11) || hof(x, y);
const REIHEN = { 2: [16, 19], 3: [14, 20], 4: [13, 22], 5: [13, 22], 6: [13, 21], 7: [15, 18] }, see = (x, y) => !!REIHEN[y] && x >= REIHEN[y][0] && x <= REIHEN[y][1];
const hell = eins(oval(12, 3, 2.3, 2.2), oval(18, 13, 3, 1.4), oval(0.5, 10, 1.6, 2.2), oval(9, 1, 3, 1.2));
export function musterstueck(bild = 0) {
  const b = karte(W, H, [['wiese', hell], ['erdweg', strasse], ['pflaster', hof], ['ufer', see]], { bild, frei: (x, y) => x >= HX && x < HX + 8 && y > 2 && y < 9 });
  const x = HX * T + 4 - 20, y = HY * T - 200; b.blit(hausschatten(), x, y).blit(haus(), x, y);
  const q = PNG.sync.read(fs.readFileSync(new URL('../../figuren/assets/levke-stehen.png', import.meta.url))), l = new Blatt(q.width, q.height); q.data.copy(l.px);
  const lx = Math.round(8.4 * T), ly = Math.round(10.1 * T); for (let j = -3; j <= 3; j++) for (let i = -11; i <= 11; i++) if ((i / 11) ** 2 + (j / 3.2) ** 2 < 1) b.set(lx + i, ly + j, '#173a46', 95);
  return b.blit(l.teil(0, 0, 48, 72), lx - 24, ly - 69);
}
/** Bewegtes PNG: Der Browser spielt die Bilder nacheinander ab. */
function bewegt(bilder, ms) {
  const chunk = (typ, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length, 0); b.write(typ, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; }, u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32BE(v, i * 4)); return b; };
  const { w, h } = bilder[0], daten = ({ px }) => { const r = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) px.copy(r, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); return deflateSync(r, { level: 9 }); }, out = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', Buffer.concat([u32(w, h), Buffer.from([8, 6, 0, 0, 0])])), chunk('acTL', u32(bilder.length, 0))]; let n = 0;
  bilder.forEach((b, i) => { out.push(chunk('fcTL', Buffer.concat([u32(n++, w, h, 0, 0), Buffer.from([ms >> 8, ms & 255, 1000 >> 8, 1000 & 255, 0, 0])]))); out.push(i ? chunk('fdAT', Buffer.concat([u32(n++), daten(b)])) : chunk('IDAT', daten(b))); });
  return Buffer.concat([...out, chunk('IEND', Buffer.alloc(0))]);
}
if (process.argv[1]?.endsWith('musterstueck.mjs')) {
  const ziel = (f) => new URL(`../../docs/bilder/${f}`, import.meta.url), bilder = [0, 1, 2, 3].map((f) => gross(musterstueck(f), 2));
  fs.writeFileSync(ziel('muster-landschaft.png'), png(bilder[0])); fs.writeFileSync(ziel('muster-landschaft-bewegt.png'), bewegt(bilder, 260));
  fs.writeFileSync(ziel('muster-haus.png'), png(gross(new Blatt(HAUS.w, HAUS.h).rect(0, 0, HAUS.w, HAUS.h, '#62b04a').blit(hausschatten(), 0, 0).blit(haus(), 0, 0), 4)));
}
