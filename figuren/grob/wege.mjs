/** Zwei Wege zu einem einheitlichen Stil, gleiche Szene: node figuren/grob/wege.mjs → docs/bilder/stil-weg-1.png und stil-weg-2.png */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { png } from '../pinsel.mjs';
import * as N from '../../landschaft/farben.mjs';
import { haus, hausschatten } from '../../landschaft/haus.mjs';
import { Blatt, hash } from '../../landschaft/leinwand.mjs';
import { baum, BAEUME, DINGE, ding } from '../../landschaft/pflanzen.mjs';
import { karte } from '../../landschaft/szene.mjs';
import * as ab from '../../landschaft/alt/boden.mjs';
import * as ah from '../../landschaft/alt/haus.mjs';
import * as at from '../../landschaft/alt/baeume.mjs';
import { karte as altkarte } from '../../landschaft/alt/szene.mjs';
import { levke } from './levke.mjs';
const { PNG } = createRequire(import.meta.url)('pngjs'), lies = (f) => { const q = PNG.sync.read(fs.readFileSync(new URL(f, import.meta.url))), b = new Blatt(q.width, q.height); q.data.copy(b.px); return b; };
const mal = (b, k) => { const o = new Blatt(b.w * k, b.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4; b.px.copy(o.px, (y * o.w + x) * 4, i, i + 4); } return o; };
const schatten = (b, x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if ((i / r) ** 2 + (j / (r * 0.34)) ** 2 <= 1) b.set(x + i, y + j, '#2c1c14', 90); };
const W = 16, H = 12, weg = (x, y) => (y >= 8 && y <= 10) || (x >= 4 && x <= 5 && y >= 7) || (x >= 12 && x <= 14 && y >= 9), F = [[6.8, 9.6], [9, 10.2], [11.2, 9.7]], sicher = (b, name) => fs.writeFileSync(new URL(`../../docs/bilder/${name}.png`, import.meta.url), png(b));
// Weg 1: heutige Landschaft, Figur im groben Raster
{ const s = karte(W, H, [['erde', weg]]); s.blit(hausschatten(), 10, 4).blit(haus(), 10, 4); const setz = (a, x, y) => { const q = baum(a, 0), p = BAEUME[a]; s.blit(q.schatten, x - p.ox, y - p.oy).blit(q.bild, x - p.ox, y - p.oy); }; setz('eiche', 182, 96); setz('birke', 232, 124); F.forEach(([x, y]) => schatten(s, Math.round(x * 16), Math.round(y * 16) - 1, 7));
  const b = mal(s, 4); F.forEach(([x, y], i) => b.blit(mal(levke(['vorn', 'hinten', 'links'][i]), 4), Math.round(x * 16) * 4 - 48, Math.round(y * 16) * 4 - 140)); sicher(b, 'stil-weg-1'); }
// Weg 2: feines Raster der Figuren, dazu die kräftigen Farben der heutigen Landschaft
const paare = [[ab.GRAS, N.GRAS], [ab.ERDE, N.ERDE], [ab.STEIN, N.STEIN], [ah.DACH, N.DACH], [ah.PUTZ, N.PUTZ], [ah.HOLZ, N.HOLZ], [ah.GRUEN, N.TUER], [[ab.WIESE], [N.GRAS[3]]]].flatMap(([a, b]) => a.map((c, i) => [c, b[Math.min(i, b.length - 1)]]));
const laub = at.LAUB.eiche.map ? at.LAUB : {}; const zahl = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), P = paare.map(([a, b]) => [zahl(a), zahl(b)]);
function kraeftig(b, staerke = 0.7, P0 = P) { const o = new Blatt(b.w, b.h); b.px.copy(o.px); const c = new Map(); for (let i = 0; i < o.px.length; i += 4) { if (o.px[i + 3] < 200) continue; const k = o.px.readUIntBE(i, 3); if (!c.has(k)) { const v = [o.px[i], o.px[i + 1], o.px[i + 2]]; let d = 1e9, q; for (const [a, z] of P0) { const e = (a[0] - v[0]) ** 2 + (a[1] - v[1]) ** 2 + (a[2] - v[2]) ** 2; if (e < d) { d = e; q = [a, z]; } } c.set(k, d > 900 ? v : v.map((n, j) => Math.max(0, Math.min(255, Math.round(n + (q[1][j] - q[0][j]) * staerke))))); } o.px.set(c.get(k), i); } return o; }
{ const bunt = (b) => kraeftig(b), s = bunt(altkarte(W, H, [['wiese', (x, y) => ((x - 11) / 3.2) ** 2 + ((y - 5) / 2) ** 2 < 1], ['erdweg', weg]], { frei: (x, y) => x < 10 && y < 8 })), X = 20 + ah.HAUS.ox - 20, Y = 8 + ah.HAUS.oy; s.blit(ah.hausschatten(), X - ah.HAUS.ox, Y - ah.HAUS.oy).blit(bunt(ah.haus()), X - ah.HAUS.ox, Y - ah.HAUS.oy);
  const L = Object.values(at.LAUB).flatMap((l) => (Array.isArray(l) ? l : [])), satt = (b) => { const o = new Blatt(b.w, b.h); b.px.copy(o.px); for (let i = 0; i < o.px.length; i += 4) if (o.px[i + 3]) { const v = [o.px[i], o.px[i + 1], o.px[i + 2]], g = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; for (let j = 0; j < 3; j++) o.px[i + j] = Math.max(0, Math.min(255, Math.round(g + (v[j] - g) * 1.35))); } return o; };
  const setz = (a, x, y) => { const q = at.baum(a, 0), p = at.BAEUME[a]; s.blit(q.schatten, x - p.ox, y - p.oy).blit(satt(q.bild), x - p.ox, y - p.oy); }; setz('eiche', 364, 192); setz('birke', 464, 248);
  F.forEach(([x, y]) => schatten(s, Math.round(x * 32), Math.round(y * 32) - 2, 13)); const A = lies('../assets/levke-stehen.png'); F.forEach(([x, y], i) => s.blit(A.teil(0, i * 72, 48, 72), Math.round(x * 32) - 24, Math.round(y * 32) - 69)); sicher(mal(s, 2), 'stil-weg-2'); }
