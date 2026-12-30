/** Zeichenfläche für Landschaft und Gebäude: feste Handpaletten, Flächen, Linien, Stempel. */
import { png } from '../figuren/pinsel.mjs';
import fs from 'node:fs';

export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mod = (a, b) => ((a % b) + b) % b;
/** Feste Pseudozufallszahl von 0 bis unter 1. Dieselbe Eingabe gibt immer dasselbe Bild. */
export const hash = (x, y = 0, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Weiches Rauschen von 0 bis 1, das sich alle `P` Pixel wiederholt */
export function rausch(x, y, cell, seed, P = 128) {
  const n = P / cell, gx = x / cell, gy = y / cell, X = Math.floor(gx), Y = Math.floor(gy), s = (t) => t * t * (3 - 2 * t), a = s(gx - X), b = s(gy - Y), g = (i, j) => hash(mod(X + i, n), mod(Y + j, n), seed);
  return (g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b;
}
/** Zellmuster, das sich alle `P` Pixel wiederholt: nächster Mittelpunkt, Abstand zur Nachbarzelle und feste Nummer. `move` verschiebt die Mittelpunkte. */
export function zellen(x, y, cw, ch, seed, o = {}) {
  const P = o.P ?? 128, nx = P / cw, ny = P / ch, X = Math.floor(x / cw), Y = Math.floor(y / ch); let a = [1e9], b = [1e9];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const cx = mod(X + i, nx), cy = mod(Y + j, ny), J = o.jitter ?? 0.7, shift = o.stagger ? (mod(Y + j, 2) * 0.5) : 0, m = o.move?.(cx, cy) ?? [0, 0];
    const px = (X + i + 0.5 + shift + (hash(cx, cy, seed) - 0.5) * J + m[0]) * cw, py = (Y + j + 0.5 + (hash(cx, cy, seed + 1) - 0.5) * J + m[1]) * ch, dx = (x - px) / cw, dy = (y - py) / ch, d = Math.hypot(dx, dy);
    if (d < a[0]) { b = a; a = [d, x - px, y - py, hash(cx, cy, seed + 2)]; } else if (d < b[0]) b = [d];
  }
  return { d: a[0], rand: b[0] - a[0], dx: a[1], dy: a[2], id: a[3] };
}
export class Blatt {
  constructor(w, h) { this.w = w; this.h = h; this.px = Buffer.alloc(w * h * 4); }
  set(x, y, c, a = 255) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return this; const i = (y * this.w + x) * 4, v = rgb(c); if (a === 255 || !this.px[i + 3]) this.px.set([...v, a], i); else for (let k = 0; k < 3; k++) this.px[i + k] = Math.round(this.px[i + k] + (v[k] - this.px[i + k]) * a / 255); return this; }
  voll(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.px[(y * this.w + x) * 4 + 3] > 0; }
  /** Fläche mit geraden Kanten. `c` ist eine Farbe oder (x, y) => Farbe; ohne Farbe bleibt der Pixel. */
  poly(P, c, a) { const Y = P.map((p) => p[1]), X = P.map((p) => p[0]); for (let y = Math.floor(Math.min(...Y)); y <= Math.ceil(Math.max(...Y)); y++) for (let x = Math.floor(Math.min(...X)); x <= Math.ceil(Math.max(...X)); x++) { const u = x + 0.5, v = y + 0.5; let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > v !== P[j][1] > v && u < ((P[j][0] - P[i][0]) * (v - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; if (r) this.set(x, y, typeof c === 'function' ? c(x, y) : c, a); } return this; }
  rect(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, typeof c === 'function' ? c(x + i, y + j, i, j) : c, a); return this; }
  line(x0, y0, x1, y1, c, w = 1, h = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), w, h, c); return this; }
  stamp(x, y, rows, key) { rows.forEach((r, j) => [...r].forEach((c, i) => key[c] && this.set(x + i, y + j, key[c]))); return this; }
  blit(s, x, y) { if (!Number.isInteger(x) || !Number.isInteger(y)) throw new Error(`Bild auf halbem Pixel: ${x}, ${y}`); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const o = (j * s.w + i) * 4, a = s.px[o + 3]; if (!a) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; const q = (Y * this.w + X) * 4; for (let k = 0; k < 3; k++) this.px[q + k] = Math.round(this.px[q + k] + (s.px[o + k] - this.px[q + k]) * a / 255); this.px[q + 3] = Math.max(this.px[q + 3], a); } return this; }
  teil(x, y, w, h) { const r = new Blatt(w, h); for (let j = 0; j < h; j++) this.px.copy(r.px, j * w * 4, ((y + j) * this.w + x) * 4, ((y + j) * this.w + x + w) * 4); return r; }
  /** Pfad ab landschaft/ */
  save(f) { fs.writeFileSync(new URL(f, import.meta.url), png(this)); return this; }
}
