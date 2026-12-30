/**
 * Boden im Frühling: Gras in drei Helligkeiten, Hoferde, Steinplatten, Ufer und Wasser. 16er-Raster, im Spiel vierfach vergrößert.
 *
 * Jede Bodenart liegt auf den Ecken der Kacheln (1 = links oben, 2 = rechts oben, 4 = links unten, 8 = rechts unten).
 * So reichen 16 Formen für jeden Verlauf. Alle Muster hängen nur von der Stelle in der Welt ab und wiederholen sich
 * nach 4 Kacheln, deshalb gibt es keine Nähte.
 */
import { BERG, DICKICHT, ERDE, FELS, GRAS, HAIN, HOLZ, JAHR, LICHTGRAS, misch, MOOR, PLATTE, SAND, SCHATTENGRAS, STEIN, UFER, WASSER } from './farben.mjs';
import { Blatt, hash, rausch, zellen } from './leinwand.mjs';

export const T = 16, P = 64, LUPE = 4;
export const mod = (a, b) => ((a % b) + b) % b;
const R = T / 2, rau = (x, y, z, s) => rausch(x, y, z, s, P), ecke = [[0, 0], [T, 0], [0, T], [T, T]];
/** Abstand zum Rand der Bodenart, innen positiv. An gemeinsamen Kachelkanten gleich, egal welche Form daneben liegt. */
export function abstand(mask, x, y) {
  const inn = ecke.filter((_, i) => mask & (1 << i)), out = ecke.filter((_, i) => !(mask & (1 << i))), to = (c) => Math.hypot(x - c[0], y - c[1]);
  if (!inn.length) return -R; if (!out.length) return R; if (inn.length === 1) return R - to(inn[0]); if (out.length === 1) return to(out[0]) - R;
  if (mask === 3) return R - y; if (mask === 12) return y - R; if (mask === 5) return R - x; if (mask === 10) return x - R; return Math.max(R - to(inn[0]), R - to(inn[1]));
}
export function richtung(mask, x, y) { const e = 0.5, gx = abstand(mask, x + e, y) - abstand(mask, x - e, y), gy = abstand(mask, x, y + e) - abstand(mask, x, y - e), l = Math.hypot(gx, gy) || 1; return [gx / l, gy / l]; }
function rand(mask, x, y, wx, wy, s, wob = 4) { const [nx, ny] = richtung(mask, x + 0.5, y + 0.5); return { nx, ny, d: abstand(mask, x + 0.5, y + 0.5) + (rau(wx, wy, 16, s) - 0.5) * wob + (rau(wx, wy, 8, s + 1) - 0.5) * wob * 0.5 }; }

/** Grasbüschel am Rand, je vier Pixel breit. Ergebnis: Farbe oder null, dazu der Abstand hinter den Halmen. */
function halme(d, nx, ny, wx, wy, s, F = GRAS) {
  if (d < -0.5) return { c: null, weit: -9 }; const quer = Math.abs(ny) > 0.5, t = quer ? wx : wy, b = mod(Math.floor(t / 4), 16), u = mod(t, 4), L = Math.max(0.6, [0.6, 2.4, 3.4, 1.6][u] + (hash(b, quer ? 1 : 2, s) - 0.5) * 2.4) * (quer ? 1 : 0.55), r = L - d;
  if (r > 0) return { c: r <= 1 ? F[u === 1 || u === 2 ? (ny > 0.3 ? 3 : 5) : 3] : F[u === 0 ? 1 : u === 3 ? 2 : ny > 0.3 ? 3 : 4], weit: 0 }; if (r > -1) return { c: F[ny > 0.3 ? 0 : 1], weit: 0 }; return { c: null, weit: d - 1.6 };
}
/** Goldene Hoferde mit feinen, flachen Sandwellen */
export const erdfarbe = (wx, wy, ERDE_ = ERDE) => { const ERDE = ERDE_; const f = rau(wx, wy, 4, 709) * 0.45 + rau(wx, wy * 2, 8, 710) * 0.55; return f > 0.66 ? misch(ERDE[3], ERDE[4], 0.6) : f < 0.34 ? misch(ERDE[3], ERDE[2], 0.6) : ERDE[3]; };
const erde = (mask, x, y, wx, wy) => { const { nx, ny, d } = rand(mask, x, y, wx, wy, 10), g = halme(d, nx, ny, wx, wy, 11); if (g.c) return g.c; if (d < 0) return null; const tief = ny > 0.3 ? 2.2 : nx > 0.3 ? 1.2 : 0; return g.weit < tief * 0.5 ? ERDE[1] : g.weit < tief ? ERDE[2] : erdfarbe(wx, wy); };
/** Steinplatten, liegen immer auf Hoferde */
export function plattenfarbe(wx, wy) { const z = zellen(wx, wy, 8, 6.4, 60, { P, jitter: 0.35, stagger: true }); if (z.rand < 0.17) return PLATTE[0]; const v = z.id > 0.75 ? 1 : z.id < 0.3 ? -1 : 0, k = z.dx + z.dy * 1.3; return PLATTE[Math.max(1, Math.min(5, 3 + v + (k < -2.4 ? 1 : k > 2.6 ? -1 : 0)))]; }
const platten = (mask, x, y, wx, wy) => { const { nx, ny, d } = rand(mask, x, y, wx, wy, 10), k = d - 3; if (k < -1) return null; if (k < 0) return nx + ny < -0.3 ? ERDE[0] : ERDE[1]; return plattenfarbe(wx, wy); };
/** Ufer: Oben liegt eine Kante aus orangen Brocken über grauem Fels, seitlich ein schmaler Saum, unten läuft der Sand flach ins Wasser. `f` = Bild der Bewegung. */
const ufer = (mask, x, y, wx, wy, f) => {
  const { nx, ny, d } = rand(mask, x, y, wx, wy, 80, 2), vorn = Math.max(0, ny), naß = Math.sin((f / 4) * 6.2832 + wx * 0.3927) * 0.4;
  if (vorn > 0.35) {
    const k = Math.min(1, (vorn - 0.2) * 1.4), u = mod(wx, 8) - 3.5, v = mod(wx + 4, 8) - 3.5, i = mod(Math.floor(wx / 8), 8), oben = -5.4 * k + u * u * 0.1, mitte = 0.4 + v * v * 0.03, unten = 6 * k - v * v * 0.07 + naß;
    if (d < oben - 1) return null; if (d < oben) return UFER[1]; if (d < mitte) { const t = (d - oben) / (mitte - oben); return Math.abs(u) > 3 && t > 0.2 ? UFER[1] : t > 0.8 ? UFER[1] : t < 0.4 && u < 2 ? UFER[4] : UFER[t < 0.6 && hash(i, 1, 84) > 0.3 ? 3 : 2]; }
    if (d < mitte + 1) return WASSER[5]; if (d < unten) { const t = (d - mitte) / (unten - mitte); return Math.abs(v) > 3 ? STEIN[1] : t > 0.8 ? STEIN[1] : v < 0 && t < 0.55 ? STEIN[3] : STEIN[2]; } return d < unten + 1 ? WASSER[1] : null;
  }
  if (d < -1) return null; if (d < 0) return ny < -0.5 ? ERDE[4] : UFER[1]; if (d < 1) return ny < -0.5 ? WASSER[4] : WASSER[mod(Math.floor(wy / 2) + f, 5) ? 6 : 3]; return d < 2.2 && mod(Math.floor((wx + wy) / 3) + f, 4) > 1 ? WASSER[5] : null;
};
/** Dunkle Tiefe in der Teichmitte, wird durchscheinend über das Wasser gelegt */
const tief = (mask, x, y, wx, wy) => (rand(mask, x, y, wx, wy, 88, 5).d > 0 ? WASSER[0] : null);
/** Grasboden, 4 x 4 Kacheln, nahtlos. Alle drei Helligkeiten haben dieselben Halme, damit die Übergänge passen. */
export function gras(F = GRAS) {
  const b = new Blatt(P, P), hell = misch(F[2], F[3], 0.6), dunkel = misch(F[1], F[2], 0.45); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) b.set(x, y, rau(x, y, 16, 702) * 0.5 + rau(x, y, 32, 703) * 0.5 > 0.55 ? misch(F[2], F[3], 0.25) : F[2]);
  // Kurze, dichte Halme: je zwei Pixel breit, versetzt, links Licht und rechts Schatten
  for (let i = 0; i < 32; i++) for (let j = 0; j < 16; j++) { const k = hash(i, j, 707), x = i * 2 + (hash(i, j, 704) > 0.75 ? 1 : 0), y = j * 4 + (i % 2) * 2 + Math.floor(hash(i, j, 705) * 2), n = 2 + Math.floor(hash(i, j, 706) * 2); for (let q = 0; q < n; q++) { b.set(mod(x, P), mod(y + q, P), k > 0.93 ? F[4] : k > 0.45 ? (q ? hell : F[3]) : hell); if (k < 0.6) b.set(mod(x + 1, P), mod(y + q + 1, P), dunkel); } }
  return b;
}
const bilder = new Map(), grasart = (F, s) => (mask, x, y, wx, wy) => { if (!bilder.has(F)) bilder.set(F, gras(F)); const { d } = rand(mask, x, y, wx, wy, s, 8); if (d + (hash(mod(wx, P), mod(wy >> 1, P / 2), s) - 0.5) * 2.4 < 0) return null; const i = (mod(wy, P) * P + mod(wx, P)) * 4; return '#' + bilder.get(F).px.toString('hex', i, i + 3); };
/** Lose Böden ohne Halme: Strandsand und Kies der Berge */
const lose = (F, s, kies) => (mask, x, y, wx, wy) => { const { d, ny } = rand(mask, x, y, wx, wy, s, 5); if (d < 0) return null; if (d < 1.2) return ny < -0.3 ? F[1] : F[4]; const k = hash(mod(wx, P), mod(wy, P), s + 5); return kies && k > 0.965 ? F[5] : kies && k < 0.03 ? F[1] : erdfarbe(wx, wy, F); };
/** Oberseite der Berge */
const gipfel = (mask, x, y, wx, wy) => { const { d } = rand(mask, x, y, wx, wy, 54, 3); if (d < 0) return null; if (d < 1.5) return FELS[5]; const z = zellen(wx, wy, 16, 10.666666666666666, 55, { P, jitter: 0.8, stagger: true }), k = z.dx + z.dy * 1.5; return FELS[z.rand < 0.1 ? 1 : k < -5 ? 4 : k > 5 ? 2 : 3]; };
export const ARTEN = { sand: { form: lose(SAND, 30), bilder: 1 }, berg: { form: lose(BERG, 34, true), bilder: 1 }, moor: { form: grasart(MOOR, 36), bilder: 1 }, hain: { form: grasart(HAIN, 38), bilder: 1 }, dickicht: { form: grasart(DICKICHT, 50), bilder: 1 }, gipfel: { form: gipfel, bilder: 1 },  lichtgras: { form: grasart(LICHTGRAS, 20), bilder: 1 }, schattengras: { form: grasart(SCHATTENGRAS, 24), bilder: 1 }, erde: { form: erde, bilder: 1 }, platten: { form: platten, bilder: 1 }, ufer: { form: ufer, bilder: 4 }, tief: { form: tief, bilder: 1, deckung: 105 } };
ARTEN.ufer.innen = (mask, x, y, wx, wy) => rand(mask, x, y, wx, wy, 80, 2).d >= 0;
/** Eine Kachel an der Stelle (px, py) des Musters, je 0 bis 3 */
export function kachel(art, mask, px, py, f = 0) { const b = new Blatt(T, T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const c = ARTEN[art].form(mask, x, y, px * T + x, py * T + y, f); if (c) b.set(x, y, c, ARTEN[art].deckung ?? 255); } return b; }
/** Kleine Aufsätze für die Hoferde: Kiesel, Krümel, Mulden. Acht Anordnungen, manche fast leer */
export function krumen() {
  const F = [['ab', 'bc'], ['d', 'f'], ['gg'], ['.gg.', 'g..g', '.dd.'], ['dg']], key = { a: STEIN[4], b: STEIN[2], c: ERDE[0], d: ERDE[5], f: ERDE[1], g: ERDE[2] };
  return [[[4, 5, 1], [11, 10, 2]], [[8, 3, 2]], [[3, 9, 0], [6, 11, 0], [9, 8, 1]], [[6, 6, 3]], [[12, 4, 4], [3, 12, 2]], [], [[10, 11, 1], [5, 4, 4]], [[2, 3, 2], [12, 12, 0]]].map((r) => { const b = new Blatt(T, T); for (const [x, y, n] of r) b.stamp(x, y, F[n], key); return b; });
}
/** Wellen in vier Lebensstufen: auftauchen, wachsen, brechen, vergehen */
const WELLEN = [['.aaa.'], ['.abba', 'a....'], ['..bcb.', 'aa...a'], ['aa..a']];
/** Holzsteg und Brücke: Bretter quer zum Weg. `mask` = Nachbarn wie beim Acker, offene Seiten bekommen eine Kante. */
export function steg(quer, mask, p) {
  const b = new Blatt(T, T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const u = quer ? x : y, v = quer ? y : x, i = Math.floor(u / 4) + p * 4, j = u % 4; b.set(x, y, j === 3 ? HOLZ[0] : j === 0 ? HOLZ[4] : hash(i, v >> 2, 97) > 0.8 ? HOLZ[2] : HOLZ[3]); if (j === 1 && (v === 2 || v === 13)) b.set(x, y, HOLZ[1]); }
  if (!(mask & 1)) b.rect(0, 0, T, 2, (x, y, i, k) => HOLZ[k ? 1 : 0]); if (!(mask & 4)) b.rect(0, 13, T, 3, (x, y, i, k) => HOLZ[[2, 1, 0][k]]); if (!(mask & 8)) b.rect(0, 0, 2, T, (x, y, i) => HOLZ[i]); if (!(mask & 2)) b.rect(14, 0, 2, T, (x, y, i) => HOLZ[1 - i]); return b;
}
/** Im Winter liegt Eis auf Fluss und See */
function eis() { const b = new Blatt(P, P); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const n = rau(x, y, 16, 111), z = zellen(x, y, 32, 21.333333333333332, 112, { P, jitter: 0.8 }); b.set(x, y, z.rand < 0.025 ? WASSER[5] : mod(x + y * 2, 32) < 3 && n > 0.45 ? WASSER[4] : n > 0.6 ? WASSER[3] : WASSER[2]); } return b; }
export function wasser(f, meer) { if (JAHR === 'winter' && !meer) return eis();
  const b = new Blatt(P, P), key = { a: WASSER[3], b: WASSER[4], c: WASSER[5] }; for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const n = rau(x * 1 + f, y * 2, 8, 101) * 0.6 + rau(x, y * 2 + f * 2, 4, 102) * 0.4; b.set(x, y, n > 0.62 ? misch(WASSER[2], WASSER[3], 0.7) : n < 0.36 ? misch(WASSER[2], WASSER[1], 0.6) : WASSER[2]); }
  for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const k = hash(i, j, 103), X = i * 8 + (j % 2) * 4 + Math.floor(hash(i, j, 106) * 4), Y = j * 4 + Math.floor(hash(i, j, 107) * 2); if (k < 0.5) continue; if (k < 0.62) { const n = 3 + Math.floor(hash(i, j, 108) * 4); for (let q = 0; q < n; q++) b.set(mod(X + q + (f >> 1), P), mod(Y, P), WASSER[1]); continue; } WELLEN[(f + Math.floor(hash(i, j, 104) * 4)) % 4].forEach((r, q) => [...r].forEach((c, p) => key[c] && b.set(mod(X + p, P), mod(Y + q, P), key[c]))); }
  return b;
}
