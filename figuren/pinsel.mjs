/** Pixelpinsel für Figuren: feste Handpaletten, Haarsträhnen mit Verlauf, gezeichnete Schattenflächen, Pixelstempel. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { PNG } = createRequire(new URL('../prototyp/package.json', import.meta.url))('pngjs');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function curve(P, n = 60) { // Catmull-Rom durch alle Punkte
  const o = [], m = P.length - 1; for (let i = 0; i <= n; i++) { const g = (i / n) * m, k = Math.min(m - 1, Math.floor(g)), t = g - k, [a, b, c, d] = [P[Math.max(0, k - 1)], P[k], P[k + 1], P[Math.min(m, k + 2)]];
    o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } return o; }
export class Bild {
  constructor(w, h, pal) { Object.assign(this, { w, h, pal, mat: Array(w * h).fill(''), lvl: new Int8Array(w * h), fix: new Uint8Array(w * h), dx: 0, dy: 0 }); }
  set(x, y, m, l, o = {}) { x = Math.round(x + this.dx); y = Math.round(y + this.dy); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (o.on && !o.on.includes(this.mat[i])) return; if (m) this.mat[i] = m; if (this.mat[i]) { this.lvl[i] = Math.max(0, Math.min(this.pal[this.mat[i]].length - 1, l)); this.fix[i] = o.fix ? 1 : 0; } }
  rel(x, y, d, on) { x = Math.round(x + this.dx); y = Math.round(y + this.dy); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (this.mat[i] && (!on || on.includes(this.mat[i])) && this.lvl[i] > 0) this.lvl[i] = Math.max(1, Math.min(this.pal[this.mat[i]].length - 1, this.lvl[i] + d)); }
  /** Fläche. Punkte werden weich verbunden, [x, y, 1] ist eine Ecke. line = Konturstufe, d = relative Abdunklung statt Farbe */
  flat(m, P, l, o = {}) {
    const n = P.length, q = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]], A = b[2] ? b : a, D = c[2] ? c : d; for (let k = 0; k < 10; k++) { const t = k / 10; q.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - A[z]) * t + (2 * A[z] - 5 * b[z] + 4 * c[z] - D[z]) * t * t + (3 * b[z] - A[z] - 3 * c[z] + D[z]) * t ** 3))); } }
    const ins = (x, y) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < ((q[j][0] - q[i][0]) * (y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) r = !r; return r; };
    const X = q.map((p) => p[0]), Y = q.map((p) => p[1]); for (let y = Math.floor(Math.min(...Y)); y <= Math.max(...Y); y++) for (let x = Math.floor(Math.min(...X)); x <= Math.max(...X); x++) { if (!ins(x, y)) continue; if (o.d) { if (!o.dither || (x + y) % 2) this.rel(x, y, o.d, o.on); continue; }
      const edge = o.line !== undefined && !(ins(x - 1, y) && ins(x + 1, y) && ins(x, y - 1) && ins(x, y + 1)); this.set(x, y, m, edge ? o.line : typeof l === 'function' ? l(x, y) : l, o); } return this; }
  /** Strähne entlang einer Linie: Querwölbung, Glanzband, feine Haarlinien und Kontur */
  strand(m, P, W, o = {}) {
    const S = curve(P, 90), n = S.length, top = this.pal[m].length - 1, ph = o.ph ?? P[0][0] * 1.7 + P.at(-1)[1], [r0, r1] = o.taper ?? [0.55, 0.12];
    const X = S.map((p) => p[0]), Y = S.map((p) => p[1]); for (let y = Math.floor(Math.min(...Y) - W); y <= Math.max(...Y) + W; y++) for (let x = Math.floor(Math.min(...X) - W); x <= Math.max(...X) + W; x++) {
      let b = 1e9, k = 0; for (let i = 0; i < n; i++) { const d = (S[i][0] - x) ** 2 + (S[i][1] - y) ** 2; if (d < b) { b = d; k = i; } } const t = k / (n - 1), a = S[Math.max(0, k - 1)], c = S[Math.min(n - 1, k + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / L, ny = (c[0] - a[0]) / L, s = (x - S[k][0]) * nx + (y - S[k][1]) * ny;
      const pr = t < 0.35 ? r0 + (1 - r0) * Math.sin((t / 0.35) * 1.5708) : r1 + (1 - r1) * Math.max(0, Math.cos(((t - 0.35) / 0.65) * 1.5708)) ** 0.8, h = (W / 2) * pr, dist = Math.sqrt(b); if (dist > Math.max(0.55, h)) continue;
      const u = h > 0.6 ? s / h : 0, lit = -(nx * 0.6 + ny * 0.8), g = o.hi === undefined ? 0.35 : o.hi, gl = Math.exp(-(((t - g) / (o.hw ?? 0.2)) ** 2));
      let v = (o.base ?? 2.5) + gl * (o.shine ?? 1.6) + u * lit * 1.1 - (t > 0.8 ? (t - 0.8) * 4 : 0) - (t < 0.12 ? (0.12 - t) * 9 : 0) + Math.sin(u * (o.f ?? 5.5) + ph + Math.sin(t * 4 + ph) * 0.8) * (o.amp ?? 0.75);
      v = Math.max(1, Math.min(top, Math.round(v))); if (h - dist < 0.95 && h > 0.9 && !o.soft) v = u * lit > 0.2 ? 1 : 0; if (h <= 0.9) v = o.tip ?? 1; this.set(x, y, m, v, o); } return this; }
  /** Rundes Körperglied mit wechselnder Breite: W[i] ist die Breite am Punkt P[i] */
  limb(m, P, W, o = {}) {
    const S = curve(P, 48), n = S.length, B = Math.max(...W) / 2 + 1, X = S.map((q) => q[0]), Y = S.map((q) => q[1]), base = o.base ?? 3, top = this.pal[m].length - 1;
    for (let y = Math.floor(Math.min(...Y) - B); y <= Math.max(...Y) + B; y++) for (let x = Math.floor(Math.min(...X) - B); x <= Math.max(...X) + B; x++) {
      let b = 1e9, k = 0; for (let i = 0; i < n; i++) { const d = (S[i][0] - x) ** 2 + (S[i][1] - y) ** 2; if (d < b) { b = d; k = i; } } const g = (k / (n - 1)) * (W.length - 1), j = Math.min(W.length - 2, Math.floor(g)), h = (W[j] + (W[j + 1] - W[j]) * (g - j)) / 2, d = Math.sqrt(b); if (d > h) continue;
      if (o.cut && (k === 0 || k === n - 1) && d > 0.8) { const e = k ? [S[k][0] - S[k - 1][0], S[k][1] - S[k - 1][1]] : [S[0][0] - S[1][0], S[0][1] - S[1][1]]; if ((x - S[k][0]) * e[0] + (y - S[k][1]) * e[1] > 0.7 * Math.hypot(...e)) continue; }
      const q = d > 0 ? -((x - S[k][0]) * 0.75 + (y - S[k][1]) * 0.5) / h : 0; let v = base + (q > 0.32 ? 1 : q < -0.42 ? -1 : 0); v = Math.max(1, Math.min(top, v)); if (h - d < 0.95 && !o.open) v = o.line ?? 0; this.set(x, y, m, v, o); } return this; }
  line(m, P, l, w = 1, o = {}) { for (const [x, y] of curve(P, Math.ceil(P.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0) * 2) + 2)) for (let i = 0; i < w; i++) for (let j = 0; j < (o.h ?? w); j++) o.d ? this.set(x + i, y + j, '', l, o) : this.set(x + i, y + j, m, l, o); return this; }
  stamp(x, y, rows, key) { rows.forEach((r, j) => [...r].forEach((c, i) => { const e = key[c]; if (e) this.set(x + i, y + j, e[0], e[1], { fix: 1 }); })); return this; }
  /** Einzelne verirrte Pixel entfernen und Außenkontur ziehen */
  fertig(o = {}) {
    const { w, h, mat, lvl, fix, pal } = this, id = (i) => mat[i] + lvl[i]; for (let r = 0; r < (o.clean ?? 1); r++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!mat[i] || fix[i]) continue; const N = [i - 1, i + 1, i - w, i + w], D = [i - w - 1, i - w + 1, i + w - 1, i + w + 1]; if (N.concat(D).some((q) => id(q) === id(i))) continue; const c = {}; N.filter((q) => mat[q] === mat[i]).forEach((q) => (c[q] = N.filter((z) => id(z) === id(q)).length)); const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (best) lvl[i] = lvl[best[0]]; }
    const px = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let c; if (mat[i]) c = pal[mat[i]][lvl[i]]; else if (o.outline !== false) { const q = [y < h - 1 && i + w, x < w - 1 && i + 1, x && i - 1, y && i - w].find((q) => q !== false && mat[q]); if (q !== undefined) c = pal[mat[q]][0]; } if (c) px.set([...hex(c), 255], i * 4); } return { w, h, px }; }
}
export const png = ({ w, h, px }) => { const p = new PNG({ width: w, height: h }); p.data = Buffer.from(px); return PNG.sync.write(p); };
export function gross({ w, h, px }, k, bg) { const o = Buffer.alloc(w * h * k * k * 4), b = bg && hex(bg); for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const i = (Math.floor(y / k) * w + Math.floor(x / k)) * 4, j = (y * w * k + x) * 4; if (px[i + 3]) px.copy(o, j, i, i + 4); else if (b) o.set([...b, 255], j); } return { w: w * k, h: h * k, px: o }; }
export const save = (f, img) => fs.writeFileSync(new URL(f, import.meta.url), png(img));
