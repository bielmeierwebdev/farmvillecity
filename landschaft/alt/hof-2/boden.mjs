/**
 * Boden im Frühling: Gras in drei Helligkeiten, Hoferde, Steinplatten, Ufer und Wasser. 16er-Raster, im Spiel vierfach vergrößert.
 *
 * Jede Bodenart liegt auf den Ecken der Kacheln (1 = links oben, 2 = rechts oben, 4 = links unten, 8 = rechts unten).
 * So reichen 16 Formen für jeden Verlauf. Alle Muster hängen nur von der Stelle in der Welt ab und wiederholen sich
 * nach 4 Kacheln, deshalb gibt es keine Nähte.
 */
import { ERDE, GRAS, LICHTGRAS, misch, PLATTE, SCHATTENGRAS, STEIN, UFER, WASSER } from './farben.mjs';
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
export const erdfarbe = (wx, wy) => { const f = rau(wx, wy, 16, 709) * 0.6 + rau(wx, wy, 8, 710) * 0.4; return f > 0.7 ? misch(ERDE[3], ERDE[4], 0.5) : f < 0.28 ? misch(ERDE[3], ERDE[2], 0.5) : ERDE[3]; };
const erde = (mask, x, y, wx, wy) => { const { nx, ny, d } = rand(mask, x, y, wx, wy, 10), g = halme(d, nx, ny, wx, wy, 11); if (g.c) return g.c; if (d < 0) return null; const tief = ny > 0.3 ? 2.2 : nx > 0.3 ? 1.2 : 0; return g.weit < tief * 0.5 ? ERDE[1] : g.weit < tief ? ERDE[2] : erdfarbe(wx, wy); };
/** Steinplatten, liegen immer auf Hoferde */
export function plattenfarbe(wx, wy) { const z = zellen(wx, wy, 8, 6.4, 60, { P, jitter: 0.35, stagger: true }); if (z.rand < 0.17) return PLATTE[0]; const v = z.id > 0.75 ? 1 : z.id < 0.3 ? -1 : 0, k = z.dx + z.dy * 1.3; return PLATTE[Math.max(1, Math.min(5, 3 + v + (k < -2.4 ? 1 : k > 2.6 ? -1 : 0)))]; }
const platten = (mask, x, y, wx, wy) => { const { nx, ny, d } = rand(mask, x, y, wx, wy, 10), k = d - 3; if (k < -1) return null; if (k < 0) return nx + ny < -0.3 ? ERDE[0] : ERDE[1]; return plattenfarbe(wx, wy); };
/** Ufer: Nach Süden sieht man die Böschung, nach Norden nur die Halme. `f` ist das Bild der Wasserbewegung, 0 bis 3. */
const ufer = (mask, x, y, wx, wy, f) => {
  const { nx, ny, d } = rand(mask, x, y, wx, wy, 80, 3), g = halme(d, nx, ny, wx, wy, 82); if (g.c) return g.c; if (d < 0) return null;
  const vorn = Math.max(0, ny), H = 2 + vorn * vorn * 7, w = d - H - Math.sin((f / 4) * 6.2832 + Math.sin(wx * 0.19635) * 2 + wy * 0.19635) * 0.45;
  if (w < 0) { if (H < 4) return UFER[0]; const t = d / H; if (t > 0.88) return UFER[0]; const k = zellen(wx, wy, 8, 5.333333333333333, 95, { P, jitter: 0.5, stagger: true }); if (k.rand < 0.2) return UFER[t < 0.45 ? 0 : 1]; const l = k.dy + k.dx * 0.5 < -0.9 ? 1 : k.dy + k.dx * 0.4 > 1 ? -1 : 0; return k.id > 0.7 ? STEIN[3 + l] : UFER[Math.min(4, 3 + l - (t < 0.35 ? 1 : 0))]; }
  if (w < 1) return WASSER[6]; if (w < 2 && mod(Math.floor((wx + wy) / 3) + f, 4) > 0) return WASSER[5]; if (vorn > 0.4) return w < 3.4 && mod(Math.floor(wx / 3) + f, 4) > 0 ? WASSER[1] : null; return w < 3.4 ? WASSER[3] : null;
};
/** Grasboden, 4 x 4 Kacheln, nahtlos. Alle drei Helligkeiten haben dieselben Halme, damit die Übergänge passen. */
const HALME = [['a', 'b', 'c'], ['.a', 'b.', 'c.'], ['a.', '.b', '.c'], ['a.a', '.b.', '.c.'], ['a', 'c'], ['a.', 'bb', 'c.']];
export function gras(F = GRAS) {
  const b = new Blatt(P, P); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const n = rau(x, y, 16, 702) * 0.55 + rau(x, y, 32, 703) * 0.45; b.set(x, y, n > 0.6 ? misch(F[2], F[3], 0.45) : F[2]); }
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = i * 4 + (j % 2) * 2 + Math.floor(hash(i, j, 704) * 2), y = j * 4 + Math.floor(hash(i, j, 705) * 2), k = hash(i, j, 707); if (k < 0.12) continue; const n = rau(mod(x, P), mod(y, P), 32, 703) > 0.55 ? 1 : 0, key = k > 0.9 ? { a: F[5], b: F[4], c: F[1] } : k > 0.5 ? { a: F[4], b: F[3], c: F[1] } : { a: F[2 + n], b: F[1 + n], c: F[1] }; HALME[Math.floor(hash(i, j, 708) * 6)].forEach((r, q) => [...r].forEach((c, p) => key[c] && b.set(mod(x + p, P), mod(y + q, P), key[c]))); }
  return b;
}
const bilder = new Map(), grasart = (F, s) => (mask, x, y, wx, wy) => { if (!bilder.has(F)) bilder.set(F, gras(F)); const { d } = rand(mask, x, y, wx, wy, s, 8); if (d + (hash(mod(wx, P), mod(wy >> 1, P / 2), s) - 0.5) * 2.4 < 0) return null; const i = (mod(wy, P) * P + mod(wx, P)) * 4; return '#' + bilder.get(F).px.toString('hex', i, i + 3); };
export const ARTEN = { lichtgras: { form: grasart(LICHTGRAS, 20), bilder: 1 }, schattengras: { form: grasart(SCHATTENGRAS, 24), bilder: 1 }, erde: { form: erde, bilder: 1 }, platten: { form: platten, bilder: 1 }, ufer: { form: ufer, bilder: 4 } };
ARTEN.ufer.innen = (mask, x, y, wx, wy) => rand(mask, x, y, wx, wy, 80, 3).d >= 0;
/** Eine Kachel an der Stelle (px, py) des Musters, je 0 bis 3 */
export function kachel(art, mask, px, py, f = 0) { const b = new Blatt(T, T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const c = ARTEN[art].form(mask, x, y, px * T + x, py * T + y, f); if (c) b.set(x, y, c); } return b; }
/** Kleine Aufsätze für die Hoferde: Kiesel, Krümel, Mulden. Acht Anordnungen, manche fast leer */
export function krumen() {
  const F = [['ab', 'bc'], ['d', 'f'], ['gg'], ['.gg.', 'g..g', '.dd.'], ['dg']], key = { a: STEIN[4], b: STEIN[2], c: ERDE[0], d: ERDE[5], f: ERDE[1], g: ERDE[2] };
  return [[[4, 5, 1], [11, 10, 2]], [[8, 3, 2]], [[3, 9, 0], [6, 11, 0], [9, 8, 1]], [[6, 6, 3]], [[12, 4, 4], [3, 12, 2]], [], [[10, 11, 1], [5, 4, 4]], [[2, 3, 2], [12, 12, 0]]].map((r) => { const b = new Blatt(T, T); for (const [x, y, n] of r) b.stamp(x, y, F[n], key); return b; });
}
/** Wellen in vier Lebensstufen: auftauchen, wachsen, brechen, vergehen */
const WELLEN = [['.aaa.'], ['.abba', 'a....'], ['..bcb.', 'aa...a'], ['aa..a']];
export function wasser(f) {
  const b = new Blatt(P, P), key = { a: WASSER[3], b: WASSER[4], c: WASSER[5] }; for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) b.set(x, y, WASSER[2]);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const k = hash(i, j, 103), X = i * 8 + (j % 2) * 4 + Math.floor(hash(i, j, 106) * 4), Y = j * 4 + Math.floor(hash(i, j, 107) * 2); if (k < 0.15) continue; if (k < 0.55) { const n = 3 + Math.floor(hash(i, j, 108) * 4); for (let q = 0; q < n; q++) b.set(mod(X + q + (f >> 1), P), mod(Y, P), WASSER[1]); continue; } WELLEN[(f + Math.floor(hash(i, j, 104) * 4)) % 4].forEach((r, q) => [...r].forEach((c, p) => key[c] && b.set(mod(X + p, P), mod(Y + q, P), key[c]))); }
  return b;
}
