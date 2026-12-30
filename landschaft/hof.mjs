/** Der ganze Hof im Frühling als Schaubild. Noch keine Spielkarte. Levke dient als Größenvergleich. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { crc32, deflateSync } from 'node:zlib';
import { gross, png } from '../figuren/pinsel.mjs';
import { acker, duenger, mulde, nass } from './acker.mjs';
import { T } from './boden.mjs';
import { felssaum, felsschatten, felswand, treppe } from './fels.mjs';
import { HAUS, haus, hausschatten } from './haus.mjs';
import { Blatt, hash, rausch } from './leinwand.mjs';
import { BAEUME, baum, DINGE, ding } from './pflanzen.mjs';
import { STALL, stall, stallschatten } from './stall.mjs';
import { karte } from './szene.mjs';
import { TOR, tor, torschatten, ZAUN, zaun, zaunschatten } from './zaun.mjs';
const { PNG } = createRequire(new URL('../prototyp/package.json', import.meta.url))('pngjs');
const W = 44, H = 30, feld = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1, eins = (...f) => (x, y) => f.some((g) => g(x, y));
// Der Hof liegt tiefer als der Wald: oben eine Felswand, seitlich und unten schmale Kanten
const L = 2, R = 42, U = 28, OBEN = (x) => (x < 15 ? 2 : x < 31 ? 1 : 2), STUFEN = 20, innen = (x, y) => x > L && x < R && y > OBEN(x) + 1 && y < U;
const AUSGANG = feld(20, 27, 22, 31), WEGOST = feld(41, 15, 45, 17), PFAD = feld(20, -1, 22, 2), GARTEN = eins(oval(8.4, 7, 6.8, 5.2), oval(3, 9.6, 3.6, 4)), WEIDE = eins(oval(35, 10, 7.8, 3), oval(41, 9, 3.6, 5)), ECKE = eins(oval(3, 27.6, 5.6, 2.6), oval(41, 27.6, 4, 2.4));
const HOFWEG = eins(oval(8, 11.4, 2.6, 1.8), oval(35, 11.8, 4, 2)), ERDE = (x, y) => (innen(x, y) && !(eins(GARTEN, WEIDE, ECKE)(x, y) && !HOFWEG(x, y))) || AUSGANG(x, y) || WEGOST(x, y) || PFAD(x, y);
const SEE = eins(oval(33, 22, 5.6, 2.9), oval(30.4, 23.4, 4, 2)), TIEF = oval(32.6, 22.8, 2.8, 1.4), WALD = eins((x, y) => y <= OBEN(x) - 1, (x) => x <= 0 || x >= 44, (x, y) => y >= 30, oval(3.4, 5.4, 2.6, 2), oval(40.6, 5.6, 2.6, 2), oval(12.4, 5, 2.4, 1.6));
const beet = feld(6, 16, 13, 20), feucht = (x, y) => beet(x, y) && (y <= 17 || x <= 8), gestreut = (x, y) => beet(x, y) && y === 20 && x > 8;
const TORE = [[9, 14, true]], ring = (x0, y0, x1, y1) => (x, y) => feld(x0, y0, x1, y1)(x, y) && (x === x0 || x === x1 || y === y0 || y === y1) && !TORE.some(([a, b]) => y === b && (x === a || x === a + 1)), ZAEUNE = [ring(4, 14, 15, 22)];
const nachbarn = (F, x, y) => (F(x, y - 1) ? 1 : 0) | (F(x + 1, y) ? 2 : 0) | (F(x, y + 1) ? 4 : 0) | (F(x - 1, y) ? 8 : 0), amTor = (x, y) => TORE.reduce((m, [a, b]) => m | (y === b && x === a - 1 ? 2 : 0) | (y === b && x === a + 2 ? 8 : 0), 0);
const WIESEN = eins(oval(24.6, 8.4, 3, 2.2), oval(20.4, 24.4, 2.6, 2.2), oval(38.6, 18, 2.4, 1.9), oval(10, 25.6, 3, 1.2));
const BAUM = [['eiche', 1, 2.2, 0], ['fichte', 3.6, 1.2, 0], ['kirsche', 7, 1.3, 0], ['eiche', 10.4, 1.4, 1], ['fichte', 13.4, 1, 1], ['eiche', 16.4, 0.4, 0], ['birke', 24.4, 0.6, 0], ['eiche', 27.4, 0.4, 1], ['kirsche', 31.4, 1.2, 1], ['fichte', 34.8, 1.4, 0], ['eiche', 37.6, 1.2, 0], ['fichte', 40.4, 1.6, 1], ['eiche', 43.2, 3, 0],
  ['kirsche', 0.2, 7, 1], ['eiche', 0.6, 11.6, 1], ['fichte', 1, 15.4, 0], ['kirsche', 0, 20, 0], ['eiche', 0.8, 25, 0], ['fichte', 43.4, 8, 0], ['kirsche', 43.8, 12.6, 0], ['eiche', 43.4, 22, 1], ['kirsche', 43.9, 25.6, 1], ['fichte', 43, 28.6, 0],
  ['kirsche', 3.4, 31, 0], ['eiche', 8, 31.6, 0], ['kirsche', 12.4, 31, 1], ['fichte', 16, 31.4, 0], ['eiche', 25.4, 31.6, 1], ['kirsche', 28.8, 31.4, 0], ['fichte', 33.6, 31.6, 1], ['eiche', 37, 31.4, 0], ['kirsche', 40.6, 31.2, 0],
  ['eiche', 16.4, 7.6, 0], ['fichte', 19, 9.4, 0], ['eiche', 27.4, 7.4, 1], ['birke', 17, 12.6, 0], ['fichte', 28.4, 11.4, 1], ['eiche', 25.2, 13.4, 0], ['eiche', 29.8, 15.6, 1], ['fichte', 26.8, 17.4, 0], ['birke', 33.6, 17, 1], ['fichte', 23.8, 19.4, 1], ['eiche', 18, 18.4, 1], ['fichte', 40.4, 20.8, 0], ['eiche', 25.6, 25.6, 0], ['fichte', 17.4, 26.8, 0], ['eiche', 38.2, 26.4, 1], ['fichte', 4.4, 26, 1], ['apfel', 13.6, 8.6, 0], ['apfel', 13.2, 12.6, 1], ['eiche', 36.8, 17.4, 0]];
const KLEIN = [['busch', 3.6, 6.4], ['beerenbusch', 2.8, 9.4], ['hasel', 14.4, 5.4], ['busch', 30.6, 6.6], ['beerenbusch', 40, 6.8], ['hasel', 41, 11], ['busch', 5, 1.5], ['hasel', 12, 1.6], ['beerenbusch', 18.2, 0.6], ['busch', 29.4, 0.8], ['hasel', 33.2, 1.6], ['busch', 39, 1.7], ['beerenbusch', 2.6, 12.6], ['hasel', 6, 29.4], ['beerenbusch', 14.6, 29.4], ['busch', 18, 29.5], ['hasel', 24, 29.4], ['busch', 31.4, 29.6], ['beerenbusch', 35.4, 29.5], ['findling', 23.2, 16], ['findling', 39.6, 16.2], ['findling', 13, 26.8], ['stumpf', 20.4, 13], ['stumpf', 31.6, 13.6], ['stumpf', 17.6, 22.4], ['stumpf', 40, 23.8], ['stamm', 24.2, 22.4], ['stamm', 31.4, 27], ['stamm', 38.8, 13.6], ['seerose', 30.4, 21.4], ['seerose', 36.2, 22.8], ['seebluete', 34.8, 21], ['seerose', 29.4, 24]];

export function hof(bild = 0) {
  const platz = feld(7, 11, 8, 12), b = karte(W, H, [['schattengras', WALD], ['erde', ERDE], ['platten', platz], ['ufer', SEE], ['tief', TIEF]], bild), D = duenger(), sh = new Blatt(b.w, b.h), liste = [], setz = (g, q, x, y) => { x = Math.round(x) - q.ox; y = Math.round(y) - q.oy; sh.blit(g.schatten, x, y); liste.push([g.bild, x, y, y + q.oy]); };
  // Felswand, Kanten und Treppe
  const treppenfeld = (x) => x === STUFEN || x === STUFEN + 1; for (let x = L; x < R; x++) { const y = OBEN(x), ende = (n) => n < L || n >= R || treppenfeld(n) || OBEN(n) !== y; sh.blit(felsschatten(), x * T, y * T + 38); if (!treppenfeld(x)) b.blit(felswand(x, ende(x - 1), ende(x + 1)), x * T, y * T); } b.blit(treppe(), STUFEN * T, OBEN(STUFEN) * T);
  for (let y = 2; y < U; y++) { b.blit(felssaum('l', y % 4), (L - 1) * T, y * T); if (y !== 15 && y !== 16) b.blit(felssaum('r', y % 4), R * T, y * T); } for (let x = L; x < R; x++) if (x < 20 || x > 21) b.blit(felssaum('u', x % 4), x * T, (U - 1) * T + 4);
  const an = (F, x, y) => F(x, y) || F(x + 1, y) || F(x, y + 1) || F(x + 1, y + 1), erd = (x, y) => ERDE(x, y) && ERDE(x + 1, y) && ERDE(x, y + 1) && ERDE(x + 1, y + 1), weg = eins((x, y) => Math.abs(x - 21 + Math.sin(y * 0.5) * 1.4) < 1.2, (x, y) => Math.abs(y - 12.6 - (x > 24 ? 2 : 0)) < 1 && x > 5, oval(8, 11.6, 3.4, 1.6), oval(35, 11.6, 3.4, 1.4)), haus1 = feld(4, 5, 11, 10), stall1 = feld(31, 4, 39, 10);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (beet(x, y)) { b.blit(acker(nachbarn(beet, x, y), x % 4, y % 4), x * T, y * T); if (feucht(x, y)) b.blit(nass(nachbarn(feucht, x, y), x % 4, y % 4), x * T, y * T); if (gestreut(x, y)) b.blit(D[x % 4], x * T, y * T); if (y < 19) { b.blit(mulde(feucht(x, y)), x * T, y * T); setz(ding('setzling'), DINGE.setzling, x * T + 8, y * T + 12); } }
    for (const z of ZAEUNE) if (z(x, y)) { const m = nachbarn(z, x, y) | amTor(x, y); sh.blit(zaunschatten(m), x * T, y * T - ZAUN.ueber); liste.push([zaun(m, Math.floor(hash(x, y, 91) * 4)), x * T, y * T - ZAUN.ueber, y * T + 11]); }
    if (feld(4, 14, 15, 22)(x, y) || haus1(x, y) || stall1(x, y) || an(SEE, x, y)) continue; const k = hash(x, y, 95), art = hash(x, y, 96), dicht = rausch(x, y, 8, 97, 64);
    if (WIESEN(x + 0.5, y + 0.5) && erd(x, y)) { setz(ding(['hochgras', 'hochgras2', 'hochgras3'][Math.floor(art * 3)]), DINGE.hochgras, x * T + 8, y * T + 13); continue; }
    let was = null; if (erd(x, y)) { if (y > OBEN(x) + 2 && !weg(x, y) && k < 0.14 + dicht * 0.62) was = ['loewenzahn', 'brennnessel', 'klee', 'brennnessel', 'ast', 'zweig', 'geroell', 'stein', 'loewenzahn', 'kraut'][Math.floor(art * 10)]; } else if (!an(ERDE, x, y) && k < 0.2 && !(y >= OBEN(x) && y < OBEN(x) + 3 && x >= L && x < R) && x !== L - 1 && x !== R && y !== U - 1) was = ['margerite', 'butterblume', 'nelke', 'kraut', 'kraut'][Math.floor(art * 5)];
    if (was) setz(ding(was), DINGE[was], x * T + 8, y * T + 12);
  }
  for (const [x, y, o] of TORE) { sh.blit(torschatten(o), x * T, y * T - TOR.ueber); liste.push([tor(o), x * T, y * T - TOR.ueber, y * T + 11]); }
  setz({ bild: haus(), schatten: hausschatten() }, HAUS, 8 * T + 7, 10 * T + 6); setz({ bild: stall(), schatten: stallschatten() }, STALL, 35 * T, 10.4 * T);
  for (const [art, x, y, v] of BAUM) setz(baum(art, v), BAEUME[art], x * T, y * T); for (const [art, x, y] of KLEIN) setz(ding(art), DINGE[art], x * T, y * T);
  b.blit(sh, 0, 0); for (const [q, x, y] of liste.sort((a, c) => a[3] - c[3])) b.blit(q, x, y);
  // Levke bleibt unverändert: Ihre Pixel sind halb so groß, deshalb kommt sie erst in der doppelten Auflösung dazu.
  const g2 = gross(b, 2), g = new Blatt(g2.w, g2.h); g.px = Buffer.from(g2.px); const p = PNG.sync.read(fs.readFileSync(new URL('../figuren/assets/levke-stehen.png', import.meta.url))), l = new Blatt(p.width, p.height); p.data.copy(l.px); const lx = 350, ly = 420; for (let j = -3; j <= 3; j++) for (let i = -12; i <= 12; i++) if ((i / 12) ** 2 + (j / 3.4) ** 2 < 1) g.set(lx + i, ly + j, '#2c1c14', 105); return g.blit(l.teil(0, 0, 48, 72), lx - 24, ly - 69);
}
/** Bewegtes PNG: Der Browser spielt die Bilder nacheinander ab. */
function bewegt(bilder, ms) {
  const chunk = (typ, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length, 0); b.write(typ, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; }, u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32BE(v, i * 4)); return b; };
  const { w, h } = bilder[0], daten = ({ px }) => { const r = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) px.copy(r, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); return deflateSync(r, { level: 9 }); }, out = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', Buffer.concat([u32(w, h), Buffer.from([8, 6, 0, 0, 0])])), chunk('acTL', u32(bilder.length, 0))]; let n = 0;
  bilder.forEach((b, i) => { out.push(chunk('fcTL', Buffer.concat([u32(n++, w, h, 0, 0), Buffer.from([ms >> 8, ms & 255, 1000 >> 8, 1000 & 255, 0, 0])]))); out.push(i ? chunk('fdAT', Buffer.concat([u32(n++), daten(b)])) : chunk('IDAT', daten(b))); }); return Buffer.concat([...out, chunk('IEND', Buffer.alloc(0))]);
}
if (process.argv[1]?.endsWith('hof.mjs')) { const B = [0, 1, 2, 3].map((f) => gross(hof(f), 2)), ziel = (f) => new URL(`../docs/bilder/${f}`, import.meta.url); fs.writeFileSync(ziel('muster-hof.png'), png(B[0])); fs.writeFileSync(ziel('muster-hof-bewegt.png'), bewegt(B, 260)); }
