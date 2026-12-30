/**
 * Bäume im Frühling: Eiche, Birke, Fichte und blühender Apfelbaum, je zwei Wuchsformen.
 * Laub entsteht aus runden Büscheln. Jedes Blatt nimmt den Farbton seiner Mitte an, dadurch bleiben die Flächen klar.
 */
import { GRAS } from './boden.mjs';
import { Blatt, hash, zellen } from '../leinwand.mjs';

export const LAUB = {
  eiche: ['#1c3f47', '#25594c', '#37784a', '#559a48', '#82bb4e', '#b9d96a'], birke: ['#2b5248', '#417448', '#639a46', '#8fbd4c', '#bcd95e', '#e4ee92'],
  fichte: ['#142e3e', '#1a4348', '#245a4e', '#357454', '#55935a', '#8ab96c'], apfel: ['#2a5049', '#3c724b', '#5a944a', '#85b750', '#b3d463', '#dcec98'],
};
export const RINDE = { eiche: ['#33203a', '#4e3340', '#6d4b4a', '#8f6a58', '#b08c6c'], birke: ['#453650', '#8f8296', '#c3bcc4', '#e6e0dc', '#fbf7ec'], fichte: ['#33192e', '#532c35', '#74433c', '#966242', '#bb8a55'], apfel: ['#35203a', '#553440', '#795048', '#9b6e55', '#bd9269'] };
export const BLUETE = ['#a8517f', '#dd85ac', '#f7bcd0', '#ffe3ea', '#ffffff'];
const SCHATTEN = '#173a46';

/** `B` = Büschel [x, y, rx, ry] von hinten nach vorn. Ergebnis: Höhe des Farbtons 0 bis 5 oder -1. */
function krone(b, B, F, seed, o = {}) {
  const x0 = Math.min(...B.map((q) => q[0] - q[2])), x1 = Math.max(...B.map((q) => q[0] + q[2])), y0 = Math.min(...B.map((q) => q[1] - q[3])), y1 = Math.max(...B.map((q) => q[1] + q[3])), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, cw = o.cw ?? 6.4, ch = o.ch ?? 5.12;
  const ton = (cx, cy, id) => {
    let hit = null; for (const q of B) { const nx = (cx - q[0]) / q[2], ny = (cy - q[1]) / q[3], r = nx * nx + ny * ny; if (r < 1) hit = [nx, ny, r]; } if (!hit) return -1;
    const [nx, ny, r] = hit, licht = -0.5 * nx - 0.72 * ny + 0.42 * Math.sqrt(1 - r), g = -0.3 * (cx - mx) / hw - 0.55 * (cy - my) / hh;
    return Math.max(0, Math.min(5, Math.floor(2.35 + licht * 1.75 + g * 1.15 + (id - 0.5) * 0.7)));
  };
  for (let y = Math.floor(y0) - 4; y <= y1 + 4; y++) for (let x = Math.floor(x0) - 4; x <= x1 + 4; x++) {
    const k = zellen(x + 0.5, y + 0.5, cw, ch, seed, { P: 512 * cw, jitter: 1 }); let l = ton(x + 0.5 - k.dx, y + 0.5 - k.dy, k.id); if (l < 0) continue;
    if (k.rand < 0.16 && k.dy + k.dx * 0.5 > 0.4 && l > 0) l--; else if (l > 2 && l < 5 && k.id > 0.72 && k.dy + k.dx * 0.6 < -1) l++;
    b.set(x, y, F[l]);
  }
}
/** Stamm mit Wurzelanlauf. `breite(t)` von 0 oben bis 1 unten, `mitte(t)` seine Biegung. */
function stamm(b, x, y0, y1, breite, mitte, F, seed, birke) {
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0), w = breite(t), m = x + mitte(t), l = Math.round(m - w / 2), r = Math.round(m + w / 2);
    for (let i = l; i < r; i++) { const u = (i - l) / Math.max(1, r - l - 1), g = hash(Math.floor((i - m) / 2) + 50, Math.floor((y + hash(Math.floor((i - m) / 2) + 50, 0, seed) * 9) / 7), seed); let c = u < 0.18 ? 3 : u < 0.45 ? 4 : u < 0.7 ? 3 : u < 0.9 ? 2 : 1; if (!birke && g > 0.66) c = Math.max(1, c - 1); if (y < y0 + (y1 - y0) * 0.22) c = Math.max(1, c - 1); b.set(i, y, F[Math.min(4, c)]); }
    if (birke && hash(y >> 1, 3, seed) > 0.62) { const s = hash(y >> 1, 4, seed), a = s > 0.5 ? l : l + Math.floor(w * 0.45), n = 2 + Math.floor(s * w * 0.5); for (let i = 0; i < n; i++) b.set(Math.min(r - 1, a + i), y, F[0]); }
  }
}
const ast = (b, x0, y0, x1, y1, w, F) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, k = Math.max(1, Math.round(w * (1 - t * 0.5))); for (let j = 0; j < k; j++) b.set(x + j, y, F[j === 0 ? 3 : j === k - 1 ? 1 : 2]); } };
const gras = (b, x, y, w, s) => { for (let i = -w; i <= w; i++) { const h = Math.floor(hash(i, s, 1) * 5) - (Math.abs(i) > w - 3 ? 2 : 0); for (let j = 0; j < h; j++) b.set(x + i, y - j, GRAS[j === h - 1 ? 4 : 1]); } };
function fertig(b, F, R, fuss) { const o = new Blatt(b.w, b.h).blit(b, 0, 0); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { if (b.voll(x, y)) continue; for (const [i, j] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) if (b.voll(x + i, y + j)) { const k = ((y + j) * b.w + x + i) * 4, c = '#' + b.px.toString('hex', k, k + 3); o.set(x, y, y > fuss - 5 && GRAS.includes(c) ? null : R.includes(c) ? R[0] : F[0]); break; } } return o; }
function schatten(w, h, ox, oy, rx, ry) { const b = new Blatt(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x - ox - rx * 0.28) / rx, v = (y - oy - 1) / ry; if (u * u + v * v < 1 + (hash(x >> 2, y >> 1, 9) - 0.5) * 0.16) b.set(x, y, SCHATTEN, 95); } return b; }

export const BAEUME = { eiche: { w: 176, h: 184, ox: 82, oy: 168 }, birke: { w: 112, h: 176, ox: 48, oy: 162 }, fichte: { w: 128, h: 192, ox: 56, oy: 176 }, apfel: { w: 144, h: 144, ox: 66, oy: 130 } };
const ART = {
  eiche(b, x, y, v) {
    const F = LAUB.eiche, R = RINDE.eiche; stamm(b, x, y - 74, y, (t) => 17 + Math.pow(t, 6) * 15 + Math.pow(1 - t, 3) * 6, (t) => Math.sin(t * 3 + v) * 2, R, 400 + v);
    b.poly([[x - 16, y + 1], [x - 9, y - 9], [x - 4, y + 1]], R[3]).poly([[x + 6, y + 2], [x + 9, y - 9], [x + 19, y + 1]], R[1]); ast(b, x - 4, y - 48, x - 34, y - 72, 7, R); ast(b, x + 3, y - 50, x + 36, y - 74, 7, R);
    if (!v) { b.stamp(x - 4, y - 35, ['..abba..', '.abDDba.', '.bDDDDc.', 'abDDDDc.', 'abDDDDc.', '.bDDDcd.', '.acccd..', '..add...'], { a: R[1], b: R[1], c: R[2], d: R[4], D: R[0] }); } // Astloch
    krone(b, v ? [[x, y - 118, 42, 34], [x - 34, y - 100, 32, 27], [x + 38, y - 104, 30, 27], [x - 6, y - 128, 30, 25], [x + 20, y - 90, 32, 24], [x - 20, y - 82, 34, 22], [x + 46, y - 82, 20, 16], [x - 50, y - 82, 18, 15], [x + 6, y - 72, 26, 15]] : [[x, y - 116, 44, 34], [x + 32, y - 112, 32, 28], [x - 38, y - 104, 30, 27], [x - 8, y - 126, 34, 27], [x + 44, y - 88, 24, 21], [x - 18, y - 90, 32, 25], [x + 18, y - 84, 32, 22], [x - 48, y - 80, 20, 17], [x - 8, y - 70, 22, 13]], F, 410 + v); return [54, 13, 13];
  },
  birke(b, x, y, v) {
    const F = LAUB.birke, R = RINDE.birke, s = v ? -1 : 1, bg = (t) => (1 - t) * (1 - t) * 9 * s; stamm(b, x, y - 128, y, (t) => 4 + t * 6 + Math.pow(t, 9) * 5, bg, R, 420 + v, true);
    ast(b, x + 3 * s, y - 66, x + 22 * s, y - 88, 3, R); ast(b, x, y - 58, x - 20 * s, y - 78, 3, R); const m = x + 5 * s;
    krone(b, [[m, y - 136, 17, 19], [m - 12, y - 118, 19, 17], [m + 13, y - 112, 19, 18], [m - 19, y - 96, 18, 17], [m + 4, y - 98, 21, 17], [m + 23, y - 92, 16, 17], [m - 12, y - 78, 19, 14], [m + 13, y - 76, 19, 14], [m - 27, y - 78, 11, 13]].map(([a, c, p, q], i) => [a + (hash(i, v, 5) - 0.5) * 5, c + (hash(i, v, 6) - 0.5) * 5, p, q]), F, 430 + v, { cw: 4.8, ch: 5.12 });
    for (let i = 0; i < 12; i++) { // hängende Zweige: oben breit, unten spitz, mit einzelnen Blättchen
      const a = Math.round(m - 34 + i * 5.8 + hash(i, v, 7) * 2), n = 9 + Math.floor(hash(i, v, 8) * 13), c = Math.round(y - 74 - Math.abs(i - 5.5) * 1.5 + hash(i, v, 9) * 4), k = a > m + 8 ? 1 : 2;
      for (let j = 0; j < n; j++) { const w = j < n * 0.45 ? 4 : j < n * 0.75 ? 3 : j < n - 2 ? 2 : 1; for (let e = 0; e < w; e++) b.set(a + e - (w >> 1) + (j > n * 0.6 ? 1 : 0), c + j, F[Math.max(0, k + (e === 0 ? 1 : e === w - 1 && w > 1 ? -1 : 0) + (hash(e, j >> 1, 40 + i) > 0.7 ? 1 : 0))]); }
    }
    return [32, 9, 8];
  },
  fichte(b, x, y, v) {
    const F = LAUB.fichte, R = RINDE.fichte; stamm(b, x, y - 30, y, (t) => 11 + Math.pow(t, 5) * 7, () => 0, R, 440 + v); const n = v ? 9 : 8, H = 146;
    for (let i = n - 1; i >= 0; i--) { // Astkränze von unten nach oben, jeder überdeckt den unteren
      const t = i / (n - 1), top = y - 12 - H + t * (H - 36) - 4, hw = 8 + Math.pow(t, 0.85) * 36 + (hash(i, v, 11) - 0.5) * 5, hg = 24 + t * 12, m = 7 + Math.round(t * 8), sch = (hash(i, v, 12) - 0.5) * 4;
      for (let a = -hw; a <= hw; a++) { const u = a / hw, z = Math.abs((((a + hw) / (2 * hw)) * m + hash(i, v, 13)) % 1 - 0.5) * 2, ya = top + Math.pow(Math.abs(u), 1.25) * hg * 0.74, yb = top + hg - (1 - Math.abs(u)) * -2 - z * (6 + t * 3) + Math.abs(u) * -3; for (let c = Math.floor(ya); c < yb; c++) { const q = (c - ya) / Math.max(1, yb - ya), na = hash(Math.floor((a + (c - top) * 0.35 * Math.sign(a || 1)) / 2) + 90, Math.floor(c / 3), 14 + i); let l = 2.8 - u * 1.25 - (q < 0.3 ? 1.5 : 0) + (yb - c < 4 ? 1.1 : 0) - (yb - c < 1.2 ? 1.6 : 0) + (na - 0.5) * 1.5 + (1 - t) * 0.35; b.set(x + a + sch, c, F[Math.max(0, Math.min(5, Math.floor(l)))]); } }
    }
    b.poly([[x - 0.6, y - H - 22], [x + 0.8, y - H - 22], [x + 5, y - H - 6], [x - 5, y - H - 6]], (a, c) => F[a < x - 1 ? 4 : a < x + 1 ? 3 : 2]);
    return [44, 11, 9];
  },
  apfel(b, x, y, v) {
    const F = LAUB.apfel, R = RINDE.apfel, s = v ? -1 : 1; stamm(b, x, y - 50, y, (t) => 11 + Math.pow(t, 6) * 10 + Math.pow(1 - t, 3) * 5, (t) => Math.sin(t * 3.1) * 5 * s, R, 450 + v); ast(b, x + 2 * s, y - 34, x - 28 * s, y - 56, 6, R); ast(b, x + 4 * s, y - 38, x + 30 * s, y - 60, 6, R);
    const B = [[x, y - 84, 32, 25], [x - 28, y - 74, 25, 21], [x + 30, y - 76, 24, 21], [x - 6, y - 92, 25, 19], [x + 14, y - 66, 27, 18], [x - 16, y - 60, 27, 17], [x + 38, y - 60, 15, 13], [x - 40, y - 58, 14, 12]].map(([a, c, p, q], i) => [a + (hash(i, v, 15) - 0.5) * 7, c + (hash(i, v, 16) - 0.5) * 5, p, q]); krone(b, B, F, 460 + v);
    const f = (i, j) => b.voll(i, j) && b.voll(i - 3, j - 2) && b.voll(i + 3, j + 3) && j < y - 44; // Blütendolden, oben links am dichtesten
    for (let j = 0; j < 17; j++) for (let i = 0; i < 20; i++) { const a = Math.round(x - 56 + (i + hash(i, j, 17 + v) * 0.9) * 5.8), c = Math.round(y - 114 + (j + hash(i, j, 19 + v) * 0.9) * 4.6), k = hash(i, j, 21 + v); if (!f(a, c) || k < 0.3 + (a - x) * 0.002 + (c - y + 80) * 0.004) continue; const d = c > y - 66 || a > x + 30; b.stamp(a - 2, c - 1, k > 0.72 ? ['.de.', 'dedc', 'cgdb', '.cb.'] : k > 0.5 ? ['.d.', 'dgc', '.b.'] : ['dc', 'cb'], d ? { b: BLUETE[0], c: BLUETE[1], d: BLUETE[2], e: BLUETE[3], g: '#f3c65a' } : { b: BLUETE[1], c: BLUETE[2], d: BLUETE[3], e: BLUETE[4], g: '#f3c65a' }); }
    return [44, 11, 10];
  },
};
/** Ein Baum mit Schatten. `v` = Wuchsform 0 oder 1. Der Fußpunkt steht in BAEUME. */
export function baum(art, v = 0) {
  const { w, h, ox, oy } = BAEUME[art], b = new Blatt(w, h), [rx, ry, g] = ART[art](b, ox, oy, v); gras(b, ox, oy + 2, g, v + ox); const s = schatten(w, h, ox, oy, rx, ry);
  if (art === 'apfel') for (let i = 0; i < 30; i++) { const a = hash(i, v, 23) * 6.28, q = Math.sqrt(hash(i, v, 24)); s.rect(Math.round(ox + 6 + Math.cos(a) * q * 48), Math.round(oy + 2 + Math.sin(a) * q * 11), hash(i, v, 25) > 0.5 ? 2 : 1, 1, BLUETE[hash(i, v, 26) > 0.5 ? 3 : 2]); } // Blütenblätter am Boden
  return { bild: fertig(b, LAUB[art], RINDE[art], oy), schatten: s };
}
