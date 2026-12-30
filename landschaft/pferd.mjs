/** Das Pferd. Reihen: 0 vorn, 1 hinten, 2 rechts, 3 bis 5 dasselbe gesattelt zum Reiten. Vier Schritte je Reihe, Fußpunkt (25, 46). */
import { Blatt } from './leinwand.mjs';
import { umriss } from './bauteile.mjs';
export const PFERD = [50, 48], AUSSEN = '#2b1018';
/** dunkel → hell */
const F = ['#6e2c1c', '#96431f', '#bf6529', '#e08c40', '#f6b868'], M = ['#38161c', '#5a2824', '#80402c'], W = ['#c8a890', '#efe0c8', '#fffaf0'], H = ['#3a2a34', '#5e4a52'], D = ['#7c1c34', '#b42c40', '#dc5450'], G = '#f8c848', L = ['#4c2018', '#7c3c20', '#a85c2c'];
/** Weiche Kurve durch die Punkte, geschlossen */
export const kurve = (P) => { const o = [], n = P.length; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => P[(i + k + n) % n]); for (let t = 0; t < 1; t += 0.125) o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } return o; };
/** Form mit Licht von oben links: helle Oberkante, dunkle Unterkante, ruhige Fläche dazwischen */
export function form(b, P, C, { o = 2, u = 3, rund = true } = {}) {
  const m = new Blatt(b.w, b.h).poly(rund ? kurve(P) : P, '#000000'), v = (x, y) => m.voll(x, y), [d, n, h] = C.length > 3 ? [C[1], C[2], C[3]] : C;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (v(x, y)) b.set(x, y, !v(x, y + u) || !v(x + 1, y + 1) ? d : !v(x, y - o) || !v(x - 1, y - 1) ? h : n);
  return m;
}
/** Bein von (x, y0) bis zum Boden: Oberschenkel, Knie, weiße Fessel, Huf. s = Schritt nach vorn, hoch = angehoben */
function bein(b, x, y0, s, hoch, fern) {
  const C = fern ? [F[0], F[0], F[1]] : [F[1], F[2], F[3]], y1 = 46 - hoch, k = 38 - (hoch ? 1 : 0), kx = x + s * 0.5 + (hoch ? 1 : 0), fx = x + s - (hoch ? 1 : 0);
  for (let y = y0; y <= y1; y++) { const t = y < k ? (y - y0) / (k - y0) : (y - k) / (y1 - k), X = Math.round(y < k ? x + (kx - x) * t : kx + (fx - kx) * t), w = y < y0 + 4 ? 6 : y < k - 1 ? 5 : 4, huf = y > y1 - 3, sock = y > y1 - 7; for (let i = 0; i < w; i++) b.set(X + i - (w >> 1) + (huf && i === w - 1 ? 0 : 0), y, huf ? H[i < 2 && !fern ? 1 : 0] : sock ? (fern ? W[0] : W[i === 0 ? 2 : i === w - 1 ? 0 : 1]) : C[i === 0 ? 2 : i >= w - 1 ? 0 : 1]); if (huf) b.set(X + w - (w >> 1), y, H[0]); }
}
const TAKT = [0, 1, 0, -1];
function seite(b, f, sattel) {
  const s = TAKT[f], hop = f % 2, y = (P) => P.map(([a, c]) => [a, c - hop]);
  bein(b, 14 - s * 3, 30, 0, s < 0 ? 2 : 0, true); bein(b, 34 + s * 3, 30, 0, s > 0 ? 2 : 0, true);
  // Schweif hinter der Kruppe
  form(b, y([[11, 19], [6, 20], [3, 26], [2, 34], [4, 39], [7, 35], [8, 29], [11, 25]]), M, { o: 3, u: 3 });
  bein(b, 12 + s * 3, 29, 0, s > 0 ? 2 : 0, false); bein(b, 32 - s * 3, 29, 0, s < 0 ? 2 : 0, false);
  // Rumpf und Hals als eine Form, damit kein Absatz entsteht
  form(b, y([[8, 23], [11, 18.4], [17, 17.6], [23, 19], [28, 17], [32, 11], [35, 6], [40, 7], [41, 13], [38, 20], [37, 27], [33, 33], [25, 34], [17, 33.4], [10, 32]]), F, { o: 2, u: 4 });
  // Kopf: Stirn, Ganasche, Maul
  const kopf = form(b, y([[34, 5], [38, 4], [42, 7], [46.4, 12.4], [47.4, 16], [45, 18.4], [41.6, 17.4], [39, 16], [35, 14]]), F, { o: 2, u: 2 });
  for (let j = 0; j < 48; j++) for (let i = 43; i < 50; i++) if (kopf.voll(i, j) && i + j > 58 - hop) b.set(i, j, W[i + j > 62 - hop ? 0 : 1]);
  b.set(46, 14 - hop, AUSSEN).rect(44, 17 - hop, 2, 1, F[0]); b.rect(40, 9 - hop, 2, 3, AUSSEN).set(40, 9 - hop, W[2]); b.rect(39, 8 - hop, 3, 1, F[1]);
  form(b, y([[35, 6], [35, 0.6], [37, 0], [39, 5]]), [F[0], F[2], F[3]], { o: 1, u: 1, rund: false });
  // Mähne fällt in Strähnen über den Hals
  form(b, y([[37, 3], [33, 4], [30, 8], [27, 13], [24.6, 18], [28, 20], [30.4, 19], [31, 22], [33.6, 18], [34, 15], [36, 13], [35.6, 9], [38.4, 8]]), M, { o: 2, u: 2 }); for (const [i, j] of [[31, 9], [30, 11], [33, 10], [29, 14], [32, 14], [28, 17], [31, 18]]) b.rect(i, j - hop, 1, 3, M[2]);
  if (sattel) { b.poly(y([[16, 17], [28, 17], [29, 28], [15, 28]]), (X, Y) => (Y >= 26 - hop ? G : X < 17 ? D[2] : X > 26 ? D[0] : D[1])); form(b, y([[17, 15], [19, 18], [24, 18], [26, 14.6], [28, 16], [27, 21], [18, 21]]), L, { o: 1, u: 1 }); b.rect(22, 28 - hop, 2, 6, L[0]); b.line(41, 14 - hop, 27, 18 - hop, L[0]).line(42, 9 - hop, 41, 16 - hop, L[1]); }
}
function gerade(b, f, hinten, sattel) {
  const s = TAKT[f], hop = f % 2, y = (P) => P.map(([a, c]) => [a, c - hop]), auf = (k) => (s * k > 0 ? 2 : 0);
  if (hinten && !sattel) { // Hals, Mähne und Ohren, von der Kruppe halb verdeckt
    for (const k of [-1, 1]) form(b, y([[25 + k * 1.4, 9], [25 + k * 5, 0.6], [25 + k * 6.6, 5], [25 + k * 5, 11]]), [F[1], F[2], F[3]], { o: 1, u: 1, rund: false });
    form(b, y([[20.6, 9], [25, 6], [29.4, 9], [29.8, 14], [32, 24], [18, 24], [20.2, 14]]), F, { o: 1, u: 2 }); form(b, y([[23, 5], [27, 5], [28, 12], [27.6, 21], [22.4, 21], [22, 12]]), M, { o: 2, u: 2 }); b.rect(24, 9 - hop, 1, 8, M[2]);
  }
  for (const k of [-1, 1]) bein(b, 25 + k * 5, 29, 0, auf(k), false);
  form(b, y([[16.4, 23], [19, 18.4], [25, 17], [31, 18.4], [33.6, 23], [33.4, 30], [30, 34.4], [25, 35], [20, 34.4], [16.6, 30]]), F, { o: 2, u: 3 });
  if (sattel) { for (const k of [-1, 1]) b.rect(k < 0 ? 16 : 31, 21 - hop, 3, 9, (X, Y, i, j) => (j > 6 ? G : D[k < 0 ? 2 : 0])); }
  if (hinten) { // Kruppe mit Mittellinie und langem Schweif
    form(b, y([[23, 19], [27, 19], [29, 25], [29.6, 33], [28, 39], [25, 42], [22, 39], [20.4, 33], [21, 25]]), M, { o: 3, u: 3 }); for (const [i, j, h] of [[23, 23, 8], [25, 27, 10], [27, 24, 6], [22, 32, 5]]) b.rect(i, j - hop, 1, h, M[2]);
  } else { // Kopf leicht gesenkt vor der Brust, beim Reiten noch etwas tiefer, damit das Gesicht der Figur frei bleibt
    const B = b; b = new Blatt(B.w, B.h);
    for (const k of [-1, 1]) { form(b, y([[25 + k * 2, 15], [25 + k * 6.4, 8.6], [25 + k * 7.2, 13], [25 + k * 5, 18]]), [F[1], F[2], F[3]], { o: 1, u: 1, rund: false }); b.set(25 + k * 5 - (k > 0 ? 1 : 0), 13 - hop, W[0]); }
    form(b, y([[20, 14], [25, 12], [30, 14], [31, 19], [29.6, 25], [30, 30], [28, 33.4], [22, 33.4], [20, 30], [20.4, 25], [19, 19]]), F, { o: 2, u: 2 });
    form(b, y([[20.4, 28], [25, 26.6], [29.6, 28], [29.8, 31], [28, 33.4], [22, 33.4], [20.2, 31]]), W, { o: 1, u: 2 }); b.rect(22, 29 - hop, 1, 2, AUSSEN).rect(27, 29 - hop, 1, 2, AUSSEN).rect(24, 32 - hop, 2, 1, F[0]);
    b.poly(y([[24, 16], [26, 16], [27, 21], [26, 27], [24, 27], [23, 21]]), W[2]); for (const k of [20, 28]) b.rect(k, 19 - hop, 2, 3, AUSSEN).set(k + (k < 25 ? 0 : 0), 19 - hop, W[2]);
    form(b, y([[22, 11], [25, 9.6], [28, 11], [28.4, 15], [26, 19], [24, 17.6], [22, 17]]), M, { o: 2, u: 1 }); b.rect(24, 12 - hop, 1, 4, M[2]);
    if (sattel) { b.rect(20, 26 - hop, 10, 1, L[1]); for (const k of [19, 30]) b.line(k, 26 - hop, k + (k < 25 ? -2 : 2), 20 - hop, L[0]); }
    B.blit(b, 0, sattel ? 4 : 0);
  }
}
export function pferdblatt() {
  const [w, h] = PFERD, b = new Blatt(w * 4, h * 6);
  for (let r = 0; r < 6; r++) for (let f = 0; f < 4; f++) { const c = new Blatt(w, h), t = r % 3; if (t === 2) seite(c, f, r > 2); else gerade(c, f, t === 1, r > 2); b.blit(umriss(c, AUSSEN), f * w, r * h); }
  return b;
}
