/** Der Hof im Frühling als Schaubild: Haus, Stall, Acker, Koppel, Obstwiese. Noch keine Spielkarte. Levke dient als Größenvergleich. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { gross, png } from '../../figuren/pinsel.mjs';
import { acker, duenger, nass } from './acker.mjs';
import { BAEUME, baum } from './baeume.mjs';
import { T } from './boden.mjs';
import { haus, hausschatten } from './haus.mjs';
import { Blatt, hash } from '../leinwand.mjs';
import { STALL, stall, stallschatten } from './stall.mjs';
import { karte } from './szene.mjs';
import { TOR, tor, torschatten, ZAUN, zaun, zaunschatten } from './zaun.mjs';
const { PNG } = createRequire(new URL('../../prototyp/package.json', import.meta.url))('pngjs');

const W = 38, H = 25, oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const eins = (...f) => (x, y) => f.some((g) => g(x, y)), feld = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
// Boden (Ecken)
const platz = feld(6, 9, 7, 10), weg = eins(platz, feld(0, 11, 25, 12), feld(24, 10, 27, 12), feld(17, 11, 18, 25), feld(25, 9, 26, 12));
const REIHEN = { 18: [31, 38], 19: [29, 38], 20: [28, 38], 21: [27, 38], 22: [27, 38], 23: [28, 38], 24: [28, 38], 25: [29, 38] }, see = (x, y) => !!REIHEN[y] && x >= REIHEN[y][0] && x <= REIHEN[y][1];
const hell = eins(oval(17, 5, 4, 3), oval(34, 14, 3.2, 2.4), oval(21, 23, 3.5, 2), oval(2, 8, 2, 3));
// Felder
const beet = feld(3, 15, 13, 20), gegossen = (x, y) => beet(x, y) && (x <= 6 || (x <= 8 && y <= 17)), gestreut = (x, y) => beet(x, y) && x >= 10 && y >= 18;
const ring = (x0, y0, x1, y1, tore) => (x, y) => feld(x0, y0, x1, y1)(x, y) && (x === x0 || x === x1 || y === y0 || y === y1) && !tore.some(([a, b]) => y === b && (x === a || x === a + 1));
const TORE = [[8, 13, true], [31, 15, false]], z1 = ring(1, 13, 15, 22, TORE), z2 = ring(28, 9, 36, 15, TORE), ZAEUNE = [z1, z2];
const nachbarn = (F, x, y) => (F(x, y - 1) ? 1 : 0) | (F(x + 1, y) ? 2 : 0) | (F(x, y + 1) ? 4 : 0) | (F(x - 1, y) ? 8 : 0), amTor = (x, y) => TORE.reduce((m, [a, b]) => m | (y === b && x === a - 1 ? 2 : 0) | (y === b && x === a + 2 ? 8 : 0), 0);
const WALD = [['fichte', 0.7, 3.4, 0], ['birke', 3.2, 2.6, 1], ['eiche', 14.6, 4.1, 0], ['birke', 17.9, 3.3, 0], ['fichte', 20.4, 4.4, 1], ['eiche', 34.2, 4.6, 1], ['fichte', 37.1, 7.2, 0], ['fichte', 31.5, 3.2, 1], ['apfel', 21.2, 16.8, 0], ['apfel', 25, 17.4, 1], ['apfel', 21.6, 20.6, 1], ['apfel', 24.7, 20.9, 0], ['birke', 0.4, 12.2, 0], ['eiche', 11.5, 27.2, 1], ['birke', 24.2, 26.4, 1]];

export function hof(bild = 0) {
  const b = karte(W, H, [['wiese', hell], ['erdweg', weg], ['pflaster', platz], ['ufer', see]], { bild, frei: (x, y) => beet(x, y) || feld(4, 1, 12, 8)(x, y) || feld(23, 1, 30, 8)(x, y) || ZAEUNE.some((z) => z(x, y)) });
  const D = duenger(), sh = new Blatt(b.w, b.h), dinge = [], ding = (q, x, y, fuss) => dinge.push({ q, x: Math.round(x), y: Math.round(y), fuss });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (beet(x, y)) b.blit(acker(nachbarn(beet, x, y), x % 4, y % 4), x * T, y * T); if (gegossen(x, y)) b.blit(nass(nachbarn(gegossen, x, y), x % 4, y % 4), x * T, y * T); if (gestreut(x, y)) b.blit(D[Math.floor(hash(x, y, 90) * 4)], x * T, y * T);
    for (const z of ZAEUNE) if (z(x, y)) { const m = nachbarn(z, x, y) | amTor(x, y); sh.blit(zaunschatten(m), x * T, y * T - ZAUN.ueber); ding(zaun(m, Math.floor(hash(x, y, 91) * 4)), x * T, y * T - ZAUN.ueber, y * T + 21); }
  }
  for (const [x, y, offen] of TORE) { sh.blit(torschatten(offen), x * T, y * T - TOR.ueber); ding(tor(offen), x * T, y * T - TOR.ueber, y * T + 21); }
  const hx = 4 * T + 4, hy = 8 * T, sx = 25 * T + 16, sy = Math.round(8.6 * T);
  sh.blit(hausschatten(), hx - 20, hy - 200); ding(haus(), hx - 20, hy - 200, hy + 8); sh.blit(stallschatten(), sx - STALL.ox, sy - STALL.oy); ding(stall(), sx - STALL.ox, sy - STALL.oy, sy);
  const blueten = [];
  for (const [art, x, y, v] of WALD) { const q = BAEUME[art], g = baum(art, v), X = Math.round(x * T) - q.ox, Y = Math.round(y * T) - q.oy; (art === 'apfel' ? blueten : []).push([g.schatten, X, Y]); if (art !== 'apfel') sh.blit(g.schatten, X, Y); ding(g.bild, X, Y, y * T); }
  const p = PNG.sync.read(fs.readFileSync(new URL('../../figuren/assets/levke-stehen.png', import.meta.url))), l = new Blatt(p.width, p.height); p.data.copy(l.px); const lx = 362, ly = 330;
  for (let j = -3; j <= 3; j++) for (let i = -11; i <= 11; i++) if ((i / 11) ** 2 + (j / 3.2) ** 2 < 1) sh.set(lx + i, ly + j, '#173a46', 95); ding(l.teil(0, 0, 48, 72), lx - 24, ly - 69, ly);
  for (const q of blueten) sh.blit(...q); b.blit(sh, 0, 0); for (const d of dinge.sort((a, c) => a.fuss - c.fuss)) b.blit(d.q, d.x, d.y); return b;
}
if (process.argv[1]?.endsWith('hof.mjs')) fs.writeFileSync(new URL('../../docs/bilder/muster-hof.png', import.meta.url), png(gross(hof(), 2)));
