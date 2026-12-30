/** Zeichenfläche und Bausteine für Porträts im Stil von Levkes Porträt B: klare Farbflächen, Licht von links oben. */
import { Bild, curve } from './pinsel.mjs';
import { KEY } from './koerper.mjs';
const c = 1;
export class Blatt extends Bild {
  constructor(pal) { super(96, 96, pal); this.k = 1; this.cx = 46; this.cy = 40; }
  m(P) { return P.map(([x, y, e]) => [this.cx + (x - this.cx) * this.k, this.cy + (y - this.cy) * this.k, e]); }
  f(m, P, l, o) { return this.flat(m, this.m(P), l, o); }
  z(m, P, l, w, o) { return this.line(m, this.m(P), l, w, o); }
  s(x, y, rows, K = KEY) { const [[X, Y]] = this.m([[x, y]]); return this.stamp(Math.round(X), Math.round(Y), rows, K); }
  /** Haarlocke: Grundton g, eine Schattenkante, schmaler Glanz, wenige Haarlinien */
  locke(m, P0, W0, o = {}) {
    const P = this.m(P0), W = W0 * this.k, S = curve(P, 90), n = S.length, [r0, r1] = o.t ?? [0.6, 0.15], [a, b] = o.glanz ?? [0.2, 0.5], X = S.map((q) => q[0]), Y = S.map((q) => q[1]), g = o.g ?? 3, top = this.pal[m].length - 1;
    for (let y = Math.floor(Math.min(...Y) - W); y <= Math.max(...Y) + W; y++) for (let x = Math.floor(Math.min(...X) - W); x <= Math.max(...X) + W; x++) {
      let d2 = 1e9, k = 0; for (let i = 0; i < n; i++) { const d = (S[i][0] - x) ** 2 + (S[i][1] - y) ** 2; if (d < d2) { d2 = d; k = i; } } const t = k / (n - 1), p = S[Math.max(0, k - 1)], q = S[Math.min(n - 1, k + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L;
      const pr = t < 0.3 ? r0 + (1 - r0) * Math.sin((t / 0.3) * 1.5708) : r1 + (1 - r1) * Math.max(0, Math.cos(((t - 0.3) / 0.7) * 1.5708)) ** 0.75, h = (W / 2) * pr, d = Math.sqrt(d2); if (d > Math.max(0.6, h)) continue;
      const u = h > 0.6 ? ((x - S[k][0]) * nx + (y - S[k][1]) * ny) / h : 0, e = u * Math.sign(-(nx * 0.6 + ny * 0.8) || 1), zack = Math.abs(((u * 1.5 + 9) % 1) - 0.5) * 0.16;
      let v = g; if (e < -0.3 || t > 0.84 || t < 0.07) v = g - 1; if (e < -0.68 && h > 2.4) v = g - 2; if (t > a + zack && t < b - zack && e > -0.02 && e < 0.62) v = g + 1; for (const z of o.linien ?? []) if (Math.abs(u - z) * h < 0.5 && t > 0.1 && t < 0.92) v = g - 2;
      v = Math.max(1, Math.min(top, v)); if (h - d < 0.95 && h > 0.9) v = e > 0.25 ? 1 : 0; if (h <= 0.9) v = 1; this.set(x, y, m, v, o); } return this; }
  /** Einzelner Lockenkringel */
  kringel(x, y, r, g = 2) { const [[X, Y]] = this.m([[x, y]]); this.limb('haar', [[X - 0.4, Y], [X + 0.4, Y]], [2 * r, 2 * r], { base: g }); this.line('haar', [[X - r * 0.55, Y - r * 0.1], [X - r * 0.3, Y - r * 0.55], [X + r * 0.25, Y - r * 0.6]], g + 2); this.line('haar', [[X - r * 0.1, Y + r * 0.1], [X + r * 0.3, Y - r * 0.1], [X + r * 0.35, Y + r * 0.35], [X - r * 0.2, Y + r * 0.55]], Math.max(0, g - 1)); return this; }
}
/** Lockenkopf als eine Masse: welliger Umriss, innen weiche Büschel. L = Umriss [x, y, r], C = Büschel [x, y, r, 2 = Glanz] */
export function lockenkopf(p, L, C, o = {}) {
  const g = o.g ?? 2, H = 'haar'; for (const [x, y, r] of L) p.limb(H, [[x - 0.3, y], [x + 0.3, y]], [2 * r, 2 * r], { base: g, line: 0, open: 0 });
  for (const [x, y, r] of L) p.limb(H, [[x - 0.3, y], [x + 0.3, y]], [2 * r - 2.2, 2 * r - 2.2], { base: g, open: 1 }); for (const [x, y, r] of L) p.limb(H, [[x - 0.3, y], [x + 0.3, y]], [1.3 * r, 1.3 * r], { base: g, open: 1 });
  if (o.bis) for (let i = 0; i < o.bis * p.w; i++) if (p.mat[i] === H && p.lvl[i] > 0) p.lvl[i] = g; // ruhige Grundfläche unter den Locken
  // Locken als runde Büschel ohne Außenlinie: Licht oben links, Schatten unten rechts, einzelne mit Glanz
  C.forEach(([x, y, r, hell]) => { p.limb(H, [[x - 0.5, y], [x + 0.5, y]], [2 * r, 2 * r], { base: g, open: 1, on: [H] }); p.line(H, [[x + r * 0.9, y - r * 0.2], [x + r * 0.6, y + r * 0.7], [x - r * 0.3, y + r]], g - 2, 1, { on: [H] }); if (hell > 1) p.line(H, [[x - r * 0.6, y - r * 0.1], [x - r * 0.4, y - r * 0.6], [x + r * 0.1, y - r * 0.7]], g + 2, 1, { on: [H] }); });
}
/** Grundfläche des Gesichts mit Schattenseite. vorn: Nasenachse bei 46, halb: leicht nach links gedreht */
export function flaeche(p, F, art, o = {}) {
  p.f('haut', F, 4, { line: 1 });
  if (art === 'vorn') { const k = o.kinn ?? 67.4; p.f('haut', [[65, 34], [60, 43], [59, 53], [53, 60], [50, k], [57, 62], [63, 54]], 3, { on: ['haut'] }); p.f('haut', [[64.6, 45], [61, 54], [56, 61], [53, 66], [57.4, 62.4], [62.6, 54]], 2, { on: ['haut'] }); p.f('haut', [[27, 26], [46, 18], [65, 26], [64.6, 34.6], [54, 31], [40, 31], [27.4, 34.6]], 3, { on: ['haut'] }); p.f('haut', [[48, 37], [50.4, 37], [48.8, 43], [49, 49], [47, 50], [47.4, 43]], 3); }
  else { p.f('haut', [[62, 34], [58, 43], [56.4, 52], [50, 59], [45, 68], [52, 64], [59, 54]], 3, { on: ['haut'] }); p.f('haut', [[62, 44], [59.4, 52], [54, 60], [49, 66], [53, 63], [59, 55]], 2, { on: ['haut'] }); p.f('haut', [[26, 26], [44, 19], [61, 26], [60, 34], [53, 31], [40, 31], [27, 34]], 3, { on: ['haut'] }); p.f('haut', [[39.4, 36], [42, 37], [41, 42], [42, 49], [39.6, 50], [39.4, 42]], 3); }
  const n = F.length, tief = F.filter((q) => q[1] > 50); p.z('haut', tief.map((q) => [q[0], q[1] - 0.4]), 1);
}
export const ohr = (p, x, y) => { p.f('haut', [[x, y, c], [x + 4, y - 2], [x + 8, y + 1], [x + 7, y + 8], [x + 3, y + 13], [x, y + 12, c]], 4, { line: 0 }); p.z('haut', [[x + 3, y + 2], [x + 6, y + 3], [x + 4, y + 7]], 2); p.z('haut', [[x + 3, y + 8], [x + 3, y + 10]], 3); };
export const hals = (p, a, b, tief = 74) => { p.f('haut', [[a, 54, c], [b, 54, c], [b + 1, 72], [b + 7, 86, c], [a - 7, 86, c], [a - 1, 72]], 3, { line: 0 }); p.f('haut', [[a, 56, c], [b, 56, c], [b + 0.6, tief - 3], [(a + b) / 2, tief + 1], [a - 0.6, tief - 3]], 2); };
/** Schultern: s = Höhe, w = Breite */
export const schultern = (p, m, o = {}) => { const s = o.s ?? 0, w = o.w ?? 0, g = o.g ?? 2; p.f(m, [[2 - w, 101, c], [6 - w, 90 + s], [17 - w * 0.6, 82 + s], [33, 77], [48, 81], [64, 77], [80 + w * 0.6, 81 + s], [90 + w, 90 + s], [94 + w, 101, c]], g, { line: 0 }); p.f(m, [[6 - w, 100, c], [9 - w, 91 + s], [17 - w * 0.6, 85 + s], [27, 81.6], [20, 89 + s], [13 - w, 93 + s], [11 - w, 100, c]], g + 1); p.f(m, [[84 + w, 100, c], [85 + w, 92 + s], [90 + w, 92 + s], [92 + w, 100, c]], g - 1); };
/** Altersfalten als schmale Farbflächen, keine harten Linien. k = 1 leicht, 2 deutlich */
export const falten = (p, art, k = 1) => {
  const L = art === 'vorn' ? [[[[39, 51], [36.8, 54], [36.4, 58]], 3], [[[53, 51], [55.2, 54], [55.6, 58]], 2], [[[31, 45], [34, 46.4], [39, 45.6]], 3], [[[53, 45.6], [58, 46.4], [61, 45]], 2], [[[28.6, 41], [30, 42]], 3], [[[62, 42], [63.4, 41]], 2]] : [[[[43, 51], [46, 54], [46.6, 58.6]], 3], [[[44, 45], [48, 46.4], [54, 44.4]], 3], [[[28, 45.6], [31, 46.2], [34, 45.4]], 3], [[[55.6, 39.6], [58, 38.6]], 3], [[[55.6, 41.6], [58, 42.4]], 3]];
  for (const [P, l] of L) p.z('haut', P, l, 1, { on: ['haut'] }); if (k < 2) return; const S = art === 'vorn' ? [[[38, 24], [46, 23.4], [54, 24]], [[36, 28], [46, 27.4], [56, 28]], [[45, 33], [45, 36]], [[48, 33], [48, 36]]] : [[[32, 25], [40, 23.6], [50, 24]], [[31, 28.6], [40, 27.4], [51, 28]]]; for (const P of S) p.z('haut', P, 2, 1, { on: ['haut'] });
};
const bahn = (P, n, i) => { const S = curve(P, n * 4), k = i * 4 + 2, a = S[k], b = S[Math.max(0, k - 1)], d = S[Math.min(S.length - 1, k + 1)], L = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1, t = [(d[0] - b[0]) / L, (d[1] - b[1]) / L]; return (l, q) => [a[0] + t[0] * l - t[1] * q, a[1] + t[1] * l + t[0] * q]; };
const laenge = (P) => curve(P, 60).reduce((s, q, i, S) => s + (i ? Math.hypot(q[0] - S[i - 1][0], q[1] - S[i - 1][1]) : 0), 0);
/** Dünner Flechtzopf für Porträt und Figur: runde Schnur mit wechselnden Schlaufen. n = Zahl der Schlaufen */
export function schnur(p, m, P, w, n, g = 3) {
  p.limb(m, P, [w * 0.94, w, w * 0.8], { base: g - 1 }); const h = laenge(P) / n;
  for (let i = 0; i < n; i++) { const Q = bahn(P, n, i), s = i % 2 ? 1 : -1; p.line(m, [Q(h * 0.3, s * w * 0.4), Q(h * 0.62, -s * w * 0.12)], Math.max(0, g - 2), 1, { on: [m] }); p.line(m, [Q(-h * 0.26, s * w * 0.26), Q(h * 0.14, -s * w * 0.06)], g + 1, 1, { on: [m] }); }
}
/** Dicker Zopf fürs Porträt entlang einer Linie, aus einzelnen Haarschlaufen */
export function zopf(p, P, n, w, g = 3, o = {}) {
  const h = laenge(P) / n; for (let i = n - 1; i >= 0; i--) { const Q = bahn(P, n, i), s = i % 2 ? 1 : -1, k = w * (1 - i * (o.duenner ?? 0)); p.locke('haar', [Q(-h * 0.7, s * k * 0.62), Q(h * 0.3, s * k * 0.36), Q(h * 1.1, -s * k * 0.3)], k, { t: [0.7, 0.45], g: s < 0 ? g : g - 1 + (i % 4 === 1 ? 1 : 0), glanz: [0.2, 0.55] }); }
}
/** Flechtzopf für die kleine Figur: glatter Strang mit gleichmäßigen Knoten */
export function strang(p, m, P, w, g = 2) { p.limb(m, P, [w, w, w * 0.9], { base: g }); const n = Math.max(2, Math.round(laenge(P) / 3)); for (let i = 0; i < n; i++) { const Q = bahn(P, n, i), a = Q(0, 0); p.set(a[0] - 0.5, a[1], m, g + 2, { fix: 1 }); p.set(a[0] + 0.5, a[1], m, g + 1, { fix: 1 }); const b = Q(1.5, 0); p.set(b[0] - 0.5, b[1], m, g - 1, { fix: 1 }); p.set(b[0] + 0.5, b[1], m, g - 1, { fix: 1 }); } }
/** Glatter Flechtzopf fürs Porträt: runder Strang mit regelmäßigem Fischgrätmuster, Licht auf der linken Hälfte */
export function geflecht(p, m, P, w, g = 2, schritt = 4.4) {
  p.limb(m, P, [w, w, w * 0.88], { base: g }); const n = Math.max(3, Math.round(laenge(P) / schritt)), h = laenge(P) / n, o = { on: [m] };
  for (let i = 0; i < n; i++) { const Q = bahn(P, n, i); for (const s of [-1, 1]) { const licht = Q(0, s)[0] < Q(0, 0)[0] || (Math.abs(Q(0, s)[0] - Q(0, 0)[0]) < 0.5 && Q(0, s)[1] < Q(0, 0)[1]); p.line(m, [Q(-h * 0.05, s * w * 0.32), Q(h * 0.3, s * w * 0.1)], g + (licht ? 2 : 1), w > 8 ? 2 : 1, o); p.line(m, [Q(-h * 0.5, s * w * 0.46), Q(-h * 0.02, 0)], Math.max(0, g - 2), 1, o); } }
}
