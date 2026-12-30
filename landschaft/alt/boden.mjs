/**
 * Boden im Frühling: Gras, helle Wiese, Erdweg, Pflaster, Ufer und Wasser.
 *
 * Jede Bodenart liegt auf den Ecken der Kacheln, nicht auf den Kacheln selbst. Eine Kachel wird durch ihre vier Ecken
 * bestimmt (1 = links oben, 2 = rechts oben, 4 = links unten, 8 = rechts unten). So reichen 16 Formen für jeden Verlauf.
 * Alle Muster hängen nur von der Stelle in der Welt ab und wiederholen sich erst nach 4 Kacheln, deshalb gibt es keine Nähte.
 */
import { Blatt, hash, rausch, zellen } from '../leinwand.mjs';

export const T = 32, P = 128;
export const GRAS = ['#24584a', '#33774a', '#4a9648', '#62b04a', '#80c653', '#aede6c'], WIESE = '#6bb74c';
export const ERDE = ['#6d3b3f', '#955a48', '#bd8656', '#d6a768', '#e5bf80', '#f3d8a0'];
export const STEIN = ['#51455f', '#776d82', '#9a93a0', '#b9b3b7', '#d2cdc8', '#eae5d8'];
export const UFER = ['#47283c', '#6b3d42', '#925d48', '#b58256', '#d0a56c'];
export const WASSER = ['#1d4a78', '#2a6a9e', '#3683b2', '#4798c0', '#6db7d1', '#aedde4', '#f0faf4'];

const mod = (a, b) => ((a % b) + b) % b;
const corner = [[0, 0], [T, 0], [0, T], [T, T]];
/** Abstand zum Rand der Bodenart, innen positiv. An gemeinsamen Kachelkanten gleich, egal welche Form daneben liegt. */
export function abstand(mask, x, y) {
  const inn = corner.filter((_, i) => mask & (1 << i)), out = corner.filter((_, i) => !(mask & (1 << i))), to = (c) => Math.hypot(x - c[0], y - c[1]);
  if (!inn.length) return -16; if (!out.length) return 16;
  if (inn.length === 1) return 16 - to(inn[0]); if (out.length === 1) return to(out[0]) - 16;
  if (mask === 3) return 16 - y; if (mask === 12) return y - 16; if (mask === 5) return 16 - x; if (mask === 10) return x - 16;
  return Math.max(16 - to(inn[0]), 16 - to(inn[1]));
}
export function richtung(mask, x, y) { const e = 0.5, gx = abstand(mask, x + e, y) - abstand(mask, x - e, y), gy = abstand(mask, x, y + e) - abstand(mask, x, y - e), l = Math.hypot(gx, gy) || 1; return [gx / l, gy / l]; }

/** Grashalme am Rand: Büschel aus drei Halmen, der mittlere am längsten */
export const halme = (t, s) => { const b = Math.floor(t / 5), r = mod(t, 5), h = hash(mod(b, 25), 0, s); return t >= 125 ? 0.6 : [0.2, 0.7, 1, 0.55, 0][Math.floor(r)] * (1 + h * 3); };
function rand(mask, x, y, wx, wy, s, wob = 3.4) {
  const [nx, ny] = richtung(mask, x + 0.5, y + 0.5), d = abstand(mask, x + 0.5, y + 0.5) + (rausch(wx, wy, 16, s) - 0.5) * wob * 1.6 + (rausch(wx, wy, 8, s + 1) - 0.5) * wob * 0.7;
  return { nx, ny, d, e: d - halme(mod(wx, P), s) * Math.abs(ny) - halme(mod(wy, P), s + 5) * Math.abs(nx) * 0.6 };
}
/** Ein- bis zweipixliger Grassaum über dem Rand: dunkle Kante, dahinter helle Spitzen */
export function saum(e, ny, wx, wy) {
  if (e >= 0) return null; const lit = hash(Math.floor(wx / 2), Math.floor(wy / 3), 31);
  if (e > -1.1) return GRAS[ny > 0.35 ? 1 : 2]; if (e > -2.6) return lit > 0.45 ? GRAS[4] : null; if (e > -3.8 && lit > 0.86) return GRAS[4]; return null;
}
/** Erde ohne Kiesel: Die liegen als eigene Aufsätze darauf, sonst würde sich ihr Muster auf langen Wegen wiederholen. */
export function erdfarbe(wx, wy) {
  const n = rausch(wx, wy, 16, 40) * 0.6 + rausch(wx, wy, 8, 41) * 0.4; let l = n > 0.62 ? 4 : n < 0.31 ? 2.5 : 3;
  if (l === 2.5) return wy % 4 === 1 && hash(Math.floor(wx / 4), wy, 45) > 0.72 ? ERDE[2] : ERDE[3]; return l === 4 ? '#dcb173' : ERDE[l];
}
export function pflasterfarbe(wx, wy) {
  const z = zellen(wx, wy, 12.8, 10.666666666666666, 60, { jitter: 0.5, stagger: true }); // 10 x 12 Steine auf 128 Pixel
  if (z.rand < 0.13) return hash(Math.floor(wx / 3), Math.floor(wy / 3), 7) > 0.7 ? GRAS[1] : ERDE[1];
  const tone = z.id > 0.8 ? 1 : z.id < 0.25 ? -1 : 0, edge = z.rand < 0.3; let l = 3 + tone; if (edge && z.dx + z.dy * 1.3 < -1.5) l += 1; if (edge && z.dx + z.dy * 1.3 > 2) l -= 1;
  return STEIN[Math.max(1, Math.min(5, l))];
}
const erdweg = (mask, x, y, wx, wy) => {
  const { nx, ny, e } = rand(mask, x, y, wx, wy, 10); if (e < 0) return saum(e, ny, wx, wy);
  const tief = 0.9 + Math.max(0, ny) * 2.6 + Math.max(0, nx) * 1.2; // Das Gras steht höher als der Weg und wirft oben und links Schatten.
  return e < tief * 0.45 ? ERDE[1] : e < tief ? ERDE[2] : erdfarbe(wx, wy);
};
/** Pflaster liegt immer auf Erdweg. Der bringt den Grasrand mit, zwischen Steinen und Gras bleibt ein Streifen Erde. */
const pflaster = (mask, x, y, wx, wy) => { const { nx, ny, d } = rand(mask, x, y, wx, wy, 10), k = d - 4.6; if (k < -1) return null; if (k < 0) return nx + ny < -0.3 ? ERDE[1] : ERDE[2]; return pflasterfarbe(wx, wy); };
const wiese = (mask, x, y, wx, wy) => { const { ny, e } = rand(mask, x, y, wx, wy, 20, 6); return e < 0 ? null : e < 1 && ny > 0 && hash(wx, Math.floor(wy / 2), 3) > 0.4 ? GRAS[4] : WIESE; };
/** Ufer: Nach Süden sieht man die Böschung, nach Norden nur die Graskante. `f` ist das Bild der Wasserbewegung, 0 bis 3. */
export const BOESCHUNG = 12;
const ufer = (mask, x, y, wx, wy, f) => {
  const { nx, ny, d, e } = rand(mask, x, y, wx, wy, 80, 2.6); if (e < 0) return saum(e, ny, wx, wy);
  // Die Wasserlinie folgt dem Ufer ruhig, ohne die Zacken der Halme.
  const vorn = Math.max(0, ny), H = 2 + vorn * vorn * (BOESCHUNG - 2) + Math.max(0, -ny) * 0.4, wave = Math.sin((f / 4) * 6.2832 + Math.sin(wx * 0.0982) * 2.2 + wy * 0.0982) * 0.55, w = d - H - wave;
  if (w < 0 || d < 2) {
    if (e < 1.4) return UFER[0]; if (H < 4.5) return UFER[1];
    const t = d / H; if (t > 0.86) return UFER[0];
    const k = zellen(wx, wy, 12.8, 8, 95, { jitter: 0.7 }), q = Math.hypot(k.dx * 0.8, k.dy * 1.1), r = 2 + k.id * 1.3; // einzelne Feldsteine in der Böschung
    if (k.id > 0.6 && e > 3) { if (q < r) return k.dy + k.dx * 0.6 < -0.8 ? STEIN[4] : k.dy + k.dx * 0.4 > 1 ? STEIN[1] : STEIN[3]; if (q < r + 1) return UFER[1]; }
    const n = rausch(wx, wy, 8, 96); return t < 0.3 || e < 3 ? UFER[1] : t < 0.62 ? (n > 0.68 ? UFER[4] : UFER[3]) : UFER[2];
  }
  if (w < 1) return hash(Math.floor((wx + f * 4) / 6), Math.floor(wy / 6), 12) > 0.22 ? WASSER[6] : WASSER[5];
  if (vorn > 0.4) { if (w < 5 && (w < 2.6 || (Math.floor(wx / 3) + f) % 5 > 1)) return WASSER[1]; return null; } // Spiegelung der Böschung
  if (w < 2) return WASSER[4]; if (w < 5 + rausch(wx, wy, 8, 97) * 3) return WASSER[3]; return null;
};
export const ARTEN = { wiese: { form: wiese, bilder: 1 }, erdweg: { form: erdweg, bilder: 1 }, pflaster: { form: pflaster, bilder: 1 }, ufer: { form: ufer, bilder: 4 } };

/** Eine Kachel an der Stelle (px, py) des Musters, je 0 bis 3 */
export function kachel(art, mask, px, py, f = 0) {
  const b = new Blatt(T, T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const c = ARTEN[art].form(mask, x, y, px * T + x, py * T + y, f); if (c) b.set(x, y, c); } return b;
}
const BUESCHEL = [
  ['..l..', 'd.d.l', '.ddd.'], ['l..d', 'd.d.', '.dd.'], ['d.d', '.d.'], ['.d', 'd.'],
  ['...l....', '.l.d..l.', '.d.dl.d.', '..dddd.d', '..Dddd..', '...DD...'], ['..l...', 'l.d.l.', 'd.dd.d', '.dDdd.', '..DD..'],
];
const BLUETEN = { gaense: { w: '#ffffff', g: '#ffd23c', s: '#d9cfe6' }, dotter: { w: '#ffe14a', g: '#f0a02c', s: '#e8b832' }, nelke: { w: '#ff9ec2', g: '#fff0b0', s: '#dd6a9c' } };
/** Grasboden, 4 x 4 Kacheln, nahtlos. Die Büschel sind eine eigene Lage, damit sie auch auf der hellen Wiese stehen. */
export function gras() {
  const b = new Blatt(P, P);
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const n = rausch(x, y, 32, 1) * 0.6 + rausch(x, y, 16, 2) * 0.4; b.set(x, y, n > 0.64 ? '#67b44b' : n < 0.33 ? '#5ba949' : GRAS[3]); }
  return b;
}
export function bueschel() {
  const b = new Blatt(P, P), key = { l: GRAS[4], d: GRAS[2], D: GRAS[1] };
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const h = hash(i, j, 5), s = BUESCHEL[h < 0.2 ? 4 : h < 0.36 ? 5 : h < 0.55 ? 0 : h < 0.72 ? 1 : h < 0.88 ? 2 : 3]; if (hash(i, j, 6) < 0.18) continue; const x = Math.floor((i + hash(i, j, 7) * 0.8) * P / 9), y = Math.floor((j + hash(i, j, 8) * 0.8) * P / 9); s.forEach((r, q) => [...r].forEach((c, p) => key[c] && b.set(mod(x + p, P), mod(y + q, P), key[c]))); }
  return b;
}
/** Kleine Aufsätze, die der Karte die Gleichförmigkeit nehmen: Blumen, Klee, Kiesel */
export function streu() {
  const out = [], neu = (f) => { const b = new Blatt(T, T); f(b); out.push(b); };
  const blume = (b, x, y, k) => b.stamp(x, y, ['.w.', 'wgw', '.w.', '.d.', 'dd.'], { ...BLUETEN[k], d: GRAS[1] }), klein = (b, x, y, k) => b.stamp(x, y, ['wg', 'd.'], { ...BLUETEN[k], d: GRAS[1] });
  neu((b) => { blume(b, 6, 8, 'gaense'); blume(b, 14, 14, 'gaense'); klein(b, 11, 6, 'gaense'); klein(b, 20, 11, 'gaense'); });
  neu((b) => { blume(b, 9, 12, 'dotter'); klein(b, 16, 9, 'dotter'); klein(b, 18, 18, 'dotter'); });
  neu((b) => { blume(b, 12, 9, 'nelke'); blume(b, 19, 15, 'nelke'); klein(b, 8, 18, 'nelke'); });
  neu((b) => { for (const [x, y] of [[8, 9], [13, 12], [9, 15], [17, 8], [18, 16]]) b.stamp(x, y, ['.l.', 'lml', '.d.'], { l: GRAS[4], m: GRAS[5], d: GRAS[1] }); });
  neu((b) => { b.stamp(8, 11, ['.ab.', 'abbc', 'cccd', 'dddd'], { a: STEIN[5], b: STEIN[4], c: STEIN[2], d: GRAS[1] }); b.stamp(16, 15, ['ab', 'cc', 'dd'], { a: STEIN[5], b: STEIN[4], c: STEIN[2], d: GRAS[1] }); });
  return out;
}
/** Kiesel für Erdwege, sechs Anordnungen */
export function kiesel() {
  const F = [['.ab.', 'abbc', '.cd.'], ['ab', 'cd'], ['.aab.', 'abbbc', 'bbccd', '.ddd.'], ['ab.', 'dcd']], key = { a: ERDE[5], b: STEIN[4], c: STEIN[2], d: ERDE[1] };
  return [[[7, 9, 1], [19, 20, 0]], [[14, 6, 0]], [[22, 12, 1], [8, 22, 3]], [[12, 15, 2], [20, 18, 1]], [[5, 5, 3], [24, 8, 1], [13, 25, 1]], [[18, 24, 0], [9, 13, 1]]].map((r) => { const b = new Blatt(T, T); for (const [x, y, n] of r) b.stamp(x, y, F[n], key); return b; });
}
/** Kleine Wellen in vier Lebensstufen: auftauchen, wachsen, wandern, vergehen */
const WELLEN = [['..aa..'], ['..abba..', 'aa....aa'], ['...abbba...', '.aa.....aa.', 'a.........a'], ['aa.......aa']];
/** Wasserfläche, 4 x 4 Kacheln, Bild f von 0 bis 3 */
export function wasser(f) {
  const b = new Blatt(P, P);
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const n = rausch(x, y, 32, 101) * 0.55 + rausch(x, y * 2, 16, 102) * 0.45; b.set(x, y, n > 0.63 ? '#3f8eb9' : n < 0.34 ? '#307aaa' : WASSER[2]); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { if (hash(i, j, 103) < 0.3) continue; const s = WELLEN[(f + Math.floor(hash(i, j, 104) * 4)) % 4], hell = hash(i, j, 105) > 0.72, x = Math.round((i + (j % 2) / 2 + hash(i, j, 106) * 0.5) * P / 6) - (s[0].length >> 1), y = Math.round((j + hash(i, j, 107) * 0.6) * P / 8); s.forEach((r, q) => [...r].forEach((c, p) => c !== '.' && b.set(mod(x + p, P), mod(y + q, P), c === 'b' && hell ? WASSER[5] : WASSER[c === 'b' ? 4 : 3]))); }
  return b;
}
ARTEN.ufer.innen = (mask, x, y, wx, wy) => rand(mask, x, y, wx, wy, 80).e >= 0;
