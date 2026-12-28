import { BIG_LAKE, duneY, shoreY } from '@fl/shared';
import { hexRgb, ramp, type RGB } from '@fl/shared/pixel';
import { hash, type Season } from '@fl/shared';
import type { Sprite } from './render';
import { noise } from './sdf';

const blend = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
/** Weiche Rampe: Boden soll ruhig wirken, damit Figuren und Objekte auffallen. */
const soft = (hex: string, k: number) => ramp(hex).map((c) => blend(c, hexRgb(hex), k));
const mod = (a: number, b: number) => ((a % b) + b) % b;
const img = (w: number, h: number, ox = 0, oy = 0): Sprite => ({ w, h, ox, oy, px: new Uint8Array(w * h * 4) });
const set = (s: Sprite, x: number, y: number, c: RGB, a = 255) => { if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.px.set([c[0], c[1], c[2], a], (y * s.w + x) * 4); };

/** Rauschen, das sich nach (pw, ph) wiederholt. */
function tileNoise(x: number, y: number, pw: number, ph: number, cell: number, seed: number) {
  const nx = pw / cell, ny = ph / cell, gx = (x / pw) * nx, gy = (y / ph) * ny, X = Math.floor(gx), Y = Math.floor(gy), s = (t: number) => t * t * (3 - 2 * t), a = s(gx - X), b = s(gy - Y);
  const g = (i: number, j: number) => hash(mod(X + i, nx), mod(Y + j, ny), seed);
  return (g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b;
}
const GRASS: Record<Season, string> = { spring: '#8fc95a', summer: '#7fbd50', autumn: '#b9b45a', winter: '#e4ebf4' };
/** Nahtlos kachelbare Wiese, 512 x 256. */
export function grass(season: Season): Sprite {
  const s = img(512, 256), c = soft(GRASS[season], 0.45), W = 512, H = 256;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = tileNoise(x, y * 2, W, H * 2, 64, 1) * 0.6 + tileNoise(x, y * 2, W, H * 2, 32, 2) * 0.28 + tileNoise(x, y * 2, W, H * 2, 16, 3) * 0.12;
    const v = 4 + (n - 0.5) * 3.4 + ((x + y) % 2 ? 0.1 : -0.1);
    set(s, x, y, c[Math.max(3, Math.min(5, Math.round(v)))]);
  }
  const wrap = (x: number, y: number, col: RGB) => set(s, mod(x, W), mod(y, H), col);
  for (let i = 0; i < 1050; i++) {
    const x = Math.floor(hash(i, 1) * W), y = Math.floor(hash(i, 2) * H), k = hash(i, 3), dark = c[2], light = c[6];
    if (k < 0.55) { wrap(x, y, dark); wrap(x, y - 1, dark); wrap(x + 1, y - 2, c[3]); wrap(x + 2, y, dark); wrap(x + 2, y - 1, c[3]); }
    else if (k < 0.9) { wrap(x, y, light); wrap(x, y - 1, light); wrap(x - 1, y - 2, light); }
    else { wrap(x, y, dark); wrap(x + 1, y, dark); wrap(x, y - 1, light); wrap(x + 1, y - 1, light); }
  }
  const spots: Record<Season, [string[], number]> = { spring: [['#fffdf2', '#fff0a8', '#f7bfd3'], 70], summer: [['#fffdf2', '#ffe37a'], 42], autumn: [['#d9803a', '#c4553c', '#e9b84a'], 85], winter: [['#ffffff', '#c3d2e8'], 80] };
  const [cols, n] = spots[season];
  for (let i = 0; i < n; i++) {
    const x = Math.floor(hash(i, 11) * W), y = Math.floor(hash(i, 12) * H), col = hexRgb(cols[i % cols.length]);
    if (season === 'spring' || season === 'summer') { for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) wrap(x + a, y + b, col); wrap(x, y, hexRgb('#f2b53c')); wrap(x, y + 2, c[2]); }
    else { wrap(x, y, col); wrap(x + 1, y, col); if (i % 2) wrap(x, y - 1, col); }
  }
  return s;
}
/** Weg-Kachel mit Verbindungen: 1 = -y, 2 = +x, 4 = +y, 8 = -x. */
export function path(kind: 'dirt' | 'stone' | 'brick', mask: number): Sprite {
  const s = img(64, 32, 32, 0), base = soft('#d8b384', 0.35), st = soft('#bdb8b2', 0.2), br = soft('#cb8a6c', 0.25);
  for (let py = 0; py < 32; py++) for (let px = 0; px < 64; px++) {
    const sx = (px + 0.5 - 32) / 32, sy = (py + 0.5) / 16, u = (sy + sx) / 2, v = (sy - sx) / 2;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const wob = (noise(px * 0.23, py * 0.4, mask) - 0.5) * 0.1, m = 0.09 + wob;
    const E = [mask & 8 ? 9 : u - m, mask & 2 ? 9 : 1 - u - m, mask & 1 ? 9 : v - m, mask & 4 ? 9 : 1 - v - m];
    let d = Math.min(...E);
    const R = 0.2;
    for (const [a, b] of [[E[0], E[2]], [E[0], E[3]], [E[1], E[2]], [E[1], E[3]]]) if (a < R && b < R) d = Math.min(d, R - Math.hypot(R - a, R - b));
    if (d < 0) continue;
    const top = Math.min(E[0], E[2]); // Oberkanten liegen im Schatten der Grasnarbe
    if (kind === 'dirt') {
      let l = 4 + (tileNoise(px, py * 2, 64, 64, 16, 5) - 0.5) * 2.2; const h = hash(px >> 1, py, 4);
      if (h > 0.965) l = 6; else if (h < 0.03) l = 2;
      if (top < 0.06) l = 2.4; else if (d < 0.05) l = 3;
      set(s, px, py, base[Math.round(Math.max(2, Math.min(6, l)))]);
    } else if (kind === 'stone') {
      const n = 3, X = u * n, Y = v * n; let a = 9, b = 9, id = 0;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const cx = Math.floor(X) + i, cy = Math.floor(Y) + j, q = [mod(cx, n), mod(cy, n)], e = Math.hypot(cx + 0.2 + 0.6 * hash(q[0], q[1], 1) - X, cy + 0.2 + 0.6 * hash(q[0], q[1], 2) - Y); if (e < a) { b = a; a = e; id = hash(q[0], q[1], 3); } else if (e < b) b = e; }
      const g = b - a;
      set(s, px, py, g < 0.13 || d < 0.03 ? base[2 + (hash(px, py) > 0.7 ? 1 : 0)] : st[g < 0.24 ? 3 : Math.round(4 + (id - 0.4) * 1.6)]);
    } else {
      const r = Math.floor(v * 6), w = u * 3 + (r % 2) * 0.5, fv = v * 6 - r, fu = w - Math.floor(w), id = hash(mod(Math.floor(w), 3), r, 8);
      set(s, px, py, fv < 0.16 || fu < 0.09 || d < 0.03 ? base[2] : br[Math.round(4 + (id - 0.5) * 2.4 + (fv < 0.36 ? 0.5 : 0))]);
    }
  }
  return s;
}
/** Teichform wie in shared/map.ts: Wert < 1 liegt im Wasser. */
const pondField = (x: number, y: number) => {
  const e = (cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
  const a = e(24.5, 21, 3.1, 3.3), b = e(22.6, 23.5, 2.7, 2.2), k = 0.25, h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const POND_ORIGIN = [24, 22] as const;
/** Spiegelsee, siehe BIG_LAKE in shared/map.ts */
const lakeField = (x: number, y: number) => {
  const [a, b] = BIG_LAKE.map(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry)), k = 0.12, h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const pond = (frame: number, season: Season) => water(frame, season, 470, 230, 24, 22, pondField, 1.08, 1);
export const lake = (frame: number, season: Season) => water(frame, season, 970, 410, 16.5, 17.5, lakeField, 1.03, 0.4);
/** `E` ist die Uferlinie im Feld, `k` die Breite des Strands. */
function water(frame: number, season: Season, W: number, H: number, cx: number, cy: number, field: (x: number, y: number) => number, E: number, k: number): Sprite {
  const s = img(W, H, W / 2, H / 2), frozen = season === 'winter';
  const wet = soft(frozen ? '#b9dcec' : '#5fb4d6', 0.15), earth = ramp('#a9794f'), sand = soft('#dcbd8a', 0.3), rk = ramp('#aaa6a6');
  const at = (px: number, py: number) => { const sx = (px + 0.5 - W / 2) / 32, sy = (py + 0.5 - H / 2) / 16, x = cx + (sx + sy) / 2, y = cy + (sy - sx) / 2; return field(x, y) + (noise(x * 2.2, y * 2.2, 3) - 0.5) * 0.09 * k; };
  const t = (frame / 4) * Math.PI * 2;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const f = at(px, py);
    if (f > E + 0.1 * k) continue;
    if (f > E) { const h = noise(px * 0.16, py * 0.3, 8); set(s, px, py, h > 0.68 ? rk[h > 0.74 ? 5 : 3] : sand[f > E + 0.075 * k ? 3 : 4 + (hash(px, py) > 0.8 ? 1 : 0)]); continue; }
    const wall = [1, 2, 3, 4, 5, 6].find((k) => at(px, py - k) > E);
    if (wall) { set(s, px, py, wall > 5 ? wet[6] : earth[wall === 1 ? 4 : hash(px >> 1, py) > 0.6 ? 3 : 2]); continue; }
    let l = 4.6 - Math.max(0, 0.95 - f) * 2.6 * k;
    if (frozen) { const c = Math.abs(noise(px * 0.05, py * 0.1, 2) - 0.5); l = c < 0.012 ? 6 : 4 + (noise(px * 0.03, py * 0.06, 5) > 0.55 ? 1 : 0); }
    else {
      const n = noise(px * 0.055 + Math.cos(t) * 0.55, py * 0.21 + Math.sin(t) * 0.3, 4 + Math.sin(t) * 0.25);
      if (Math.abs(n - 0.5) < 0.022) l += 1.5; else if (n > 0.72) l += 0.6;
      if (hash(px >> 1, py, frame) > 0.9975) l = 6;
    }
    set(s, px, py, wet[Math.max(3, Math.min(6, Math.round(l)))]);
  }
  return s;
}
/** Wellen auf dem Meer. Wiederholen sich alle 8 Kacheln in beide Richtungen und nach 4 Bildern. */
const SEA = soft('#4fa9cf', 0.15), SHALLOW = soft('#7fd0d2', 0.2);
function swell(px: number, py: number, frame: number): number {
  const t = (frame / 4) * Math.PI * 2, n = tileNoise(px, py * 4, 256, 512, 32, 21) * 0.7 + tileNoise(px, py * 4, 256, 512, 16, 22) * 0.3, p = tileNoise(px, py * 2, 256, 256, 64, 23) * 6.28;
  const l = Math.abs(n - 0.5 + 0.05 * Math.sin(t + p));
  return (l < 0.016 ? 1.5 : l < 0.03 ? 0.7 : n > 0.68 ? 0.45 : n < 0.3 ? -0.5 : 0) + (tileNoise(px, py * 2, 256, 256, 64, 24) - 0.5) * 0.9;
}
const dither = (px: number, py: number) => (((px & 1) * 2 + (py & 1) * 3) % 4) / 4 - 0.375;
/** Ein Stück offenes Meer, 8 x 8 Kacheln. Die Rauten schließen ohne Lücke aneinander. */
export function sea(frame: number): Sprite {
  const s = img(512, 256, 256, 0);
  for (let py = 0; py < 256; py++) for (let px = 0; px < 512; px++) {
    const sx = (px + 0.5 - 256) / 32, sy = (py + 0.5) / 16, u = (sx + sy) / 2, v = (sy - sx) / 2;
    if (u < 0 || v < 0 || u >= 8 || v >= 8) continue;
    set(s, px, py, SEA[Math.max(3, Math.min(6, Math.round(4.1 + swell(px, py, frame))))]);
  }
  return s;
}
/** Dünenkante, Sand und Brandung über 16 Kacheln Küste. Zeilen `SHORE_Y0` bis `SHORE_Y1`, danach beginnt das offene Meer. */
export const SHORE_Y0 = 8, SHORE_Y1 = 24;
export function shore(frame: number): Sprite {
  const N = 16, D = SHORE_Y1 - SHORE_Y0, W = (N + D) * 32, H = (N + D) * 16, s = img(W, H, D * 32, 0), t = (frame / 4) * Math.PI * 2;
  const sand = soft('#ecd5a3', 0.3), wet = soft('#cfae7c', 0.3), foam = hexRgb('#f6fdfb'), pale = hexRgb('#c9eeee');
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const sx = (px + 0.5 - D * 32) / 32, sy = (py + 0.5) / 16, x = (sx + sy) / 2, v = (sy - sx) / 2;
    if (x < 0 || v < 0 || x >= N || v >= D) continue;
    // Weltpixel, damit das Muster an die Nachbarstücke und ans offene Meer passt
    const wx = px - D * 32 - SHORE_Y0 * 32, wy = py + SHORE_Y0 * 16, y = v + SHORE_Y0;
    const wob = (tileNoise(wx, wy * 2, 512, 512, 16, 31) - 0.5) * 0.5 + (tileNoise(wx, wy * 2, 512, 512, 8, 32) - 0.5) * 0.3, d = y - duneY(x) + wob;
    if (d < 0) continue;
    const reach = shoreY(x) - 0.5 + 0.28 * Math.cos(t) + (tileNoise(wx, wy * 2, 512, 512, 64, 33) - 0.5) * 0.7 + wob * 0.25, w = y - reach, high = shoreY(x) - 0.78 + (tileNoise(wx, wy * 2, 512, 512, 64, 33) - 0.5) * 0.7;
    if (w < 0) {
      const damp = y > high - 0.35, k = damp ? wet : sand; let l = 4.4 + (tileNoise(wx, wy * 2, 512, 512, 64, 34) - 0.5) * 2 + (tileNoise(wx, wy * 4, 512, 1024, 16, 35) - 0.5) * 1.3;
      const h = hash(((wx % 512) + 512) % 512, ((wy % 256) + 256) % 256, 36);
      if (d < 0.1) l = 2.6; else if (d < 0.2) l = 3.4; else if (h > 0.992) l = 6; else if (h < 0.012) l = 2.6;
      if (damp) l = 4 + (l - 4) * 0.5;
      set(s, px, py, k[Math.max(2, Math.min(6, Math.round(l)))]); continue;
    }
    // Zwei Schaumkämme laufen auf den Strand zu
    const roll = ((frame / 4 + 0.25) % 1), crest = 1.9 - roll * 1.1 + wob * 0.5, gap = tileNoise(wx, wy * 2, 512, 512, 32, 37);
    if (w < 0.1 || (w < 0.2 && gap > 0.5)) { set(s, px, py, foam); continue; }
    if (w < 0.32 && gap > 0.42) { set(s, px, py, pale); continue; }
    if (Math.abs(w - crest) < 0.07 && gap > 0.36) { set(s, px, py, foam); continue; }
    if (w > crest && w < crest + 0.16 && gap > 0.36) { set(s, px, py, pale); continue; }
    const deep = (w - 0.6) / 2.4 + dither(px, py) * 0.35, c = deep > 0.5 ? SEA : SHALLOW, fade = deep > 0.5 ? Math.max(0, 1 - (w - 1.4) / 2) * 0.9 : 0.3;
    set(s, px, py, c[Math.max(3, Math.min(6, Math.round(4.1 + swell(wx, wy, frame) + fade)))]);
  }
  return s;
}
/** Rahmen für die Oberfläche, als 9-Teile-Grafik. Ringe von außen nach innen: [Farbe, Lichtkante, Schattenkante]. */
export function frame(size: number, rings: [string, string, string][], fill: string, cutc = 2): Sprite {
  const s = img(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const ex = Math.min(x, size - 1 - x), ey = Math.min(y, size - 1 - y), k = Math.min(ex, ey, ex + ey - cutc);
    if (k < 0) continue;
    if (k >= rings.length) { set(s, x, y, hexRgb(fill)); continue; }
    const tl = Math.min(x, y) <= Math.min(size - 1 - x, size - 1 - y);
    set(s, x, y, hexRgb(rings[k][ey <= ex ? (y < size / 2 ? 1 : 2) : tl ? 0 : 0]));
  }
  return s;
}

// ---------- Gelände: Wasser, Böden und Brücken aus einzelnen Kacheln ----------
/** Wasser liegt auf einem um eine halbe Kachel versetzten Raster. Jede Kachel mischt vier Nachbarn, so wird jedes Ufer von selbst rund. `mask`: 1 = hinten, 2 = rechts, 4 = vorne, 8 = links. `v` wählt eins von 2 x 2 Mustern, Bild 4 ist Eis. */
export const RIM = 7;
export function waterTile(mask: number, v: number, frame: number): Sprite {
  const s = img(64, 32 + RIM, 32, 0), ice = frame > 3, wet = soft(ice ? '#b9dcec' : '#5fb4d6', 0.15), earth = ramp('#a9794f'), sand = soft('#dcbd8a', 0.3), rk = ramp('#aaa6a6');
  const c = [1, 2, 4, 8].map((b) => (mask & b ? 1 : 0)), t = (frame / 4) * Math.PI * 2, X = ((v & 1) - (v >> 1)) * 32, Y = ((v & 1) + (v >> 1)) * 16;
  const uv = (px: number, py: number) => { const sx = (px + 0.5 - 32) / 32, sy = (py + 0.5) / 16; return [(sy + sx) / 2, (sy - sx) / 2]; };
  const inside = ([a, b]: number[]) => a >= 0 && b >= 0 && a < 1 && b < 1, lap = (a: number, n: number) => mod(a, n);
  const f = (px: number, py: number) => {
    const [a, b] = uv(px, py).map((e) => Math.max(0, Math.min(1, e))), base = (c[0] * (1 - a) + c[1] * a) * (1 - b) + (c[3] * (1 - a) + c[2] * a) * b, edge = Math.min(1, 5 * Math.min(a, 1 - a, b, 1 - b) + 0.35);
    return base + (tileNoise(lap(px, 64), lap(py * 2, 64), 64, 64, 8, 41) - 0.5) * 0.16 * edge + (tileNoise(lap(px, 64), lap(py * 2, 64), 64, 64, 16, 42 + v) - 0.5) * 0.12 * (edge - 0.35);
  };
  for (let py = 0; py < s.h; py++) for (let px = 0; px < 64; px++) {
    const q = uv(px, py), own = inside(q), e = f(px, py);
    if (own && e <= 0.5) { if (e > 0.37) { const h = hash(px >> 1, py >> 1, 43 + v); set(s, px, py, h > 0.8 ? rk[h > 0.9 ? 5 : 3] : sand[e < 0.4 ? 3 : 4 + (hash(px, py) > 0.8 ? 1 : 0)]); } continue; }
    const wall = [1, 2, 3, 4, 5, 6].find((k) => inside(uv(px, py - k)) && f(px, py - k) <= 0.5);
    if (wall && e > 0.5) { set(s, px, py, wall > 5 ? wet[6] : earth[wall === 1 ? 4 : hash(px >> 1, py, v) > 0.6 ? 3 : 2]); continue; }
    if (!own) continue;
    const wx = lap(px + X, 128), wy = lap((py + Y) * 2, 128); let l = 4.7 - Math.min(1, (e - 0.5) * 2) * 0.55;
    if (ice) { const n = Math.abs(tileNoise(wx, wy, 128, 128, 32, 44) - 0.5); l = n < 0.012 ? 6 : 4 + (tileNoise(wx, wy, 128, 128, 64, 45) > 0.55 ? 1 : 0); }
    else {
      const n = tileNoise(wx, lap(wy * 2, 256), 128, 256, 32, 46) * 0.7 + tileNoise(wx, lap(wy * 2, 256), 128, 256, 16, 47) * 0.3, d = Math.abs(n - 0.5 + 0.06 * Math.sin(t + tileNoise(wx, wy, 128, 128, 64, 48) * 6.28));
      if (d < 0.018) l += 1.4; else if (n > 0.68) l += 0.5;
      if (hash(wx >> 1, wy, frame) > 0.997) l = 6;
    }
    set(s, px, py, wet[Math.max(3, Math.min(6, Math.round(l)))]);
  }
  return s;
}
export type Soil = 'sand' | 'gravel' | 'slab' | 'deck' | 'lawn' | 'water';
/** Bodenkachel mit Verbindungen wie bei Wegen. `lawn` und `water` sind nur Bilder für Katalog und Vorschau. */
export function soil(kind: Soil, mask: number): Sprite {
  const s = img(64, 32, 32, 0), hard = kind === 'slab' || kind === 'deck', c = soft({ sand: '#ecd5a3', gravel: '#c4bdb6', slab: '#c9c2b8', deck: '#c9965f', lawn: '#8fc95a', water: '#5fb4d6' }[kind], 0.3);
  for (let py = 0; py < 32; py++) for (let px = 0; px < 64; px++) {
    const sx = (px + 0.5 - 32) / 32, sy = (py + 0.5) / 16, u = (sy + sx) / 2, v = (sy - sx) / 2; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const m = hard ? 0.03 : 0.07 + (noise(px * 0.23, py * 0.4, mask) - 0.5) * 0.12, E = [mask & 8 ? 9 : u - m, mask & 2 ? 9 : 1 - u - m, mask & 1 ? 9 : v - m, mask & 4 ? 9 : 1 - v - m]; let d = Math.min(...E);
    if (!hard) for (const [a, b] of [[E[0], E[2]], [E[0], E[3]], [E[1], E[2]], [E[1], E[3]]]) if (a < 0.25 && b < 0.25) d = Math.min(d, 0.25 - Math.hypot(0.25 - a, 0.25 - b));
    if (d < 0) continue;
    const top = Math.min(E[0], E[2]), h = hash(px, py, 51), n = tileNoise(px, py * 2, 64, 64, 16, 52); let l = 4;
    if (kind === 'sand') l = d < 0.04 ? 2.8 : h > 0.975 ? 6 : h < 0.02 ? 3 : 4 + (n - 0.5) * 0.9;
    else if (kind === 'gravel') { const g = hash(px >> 1, py, 53); l = d < 0.04 ? 2.4 : g > 0.82 ? 5.4 : g < 0.2 ? 2.6 : g < 0.34 ? 3 : 4; }
    else if (kind === 'slab') { const a = u * 2, b = v * 2, fa = a - Math.floor(a), fb = b - Math.floor(b), id = hash(Math.floor(a), Math.floor(b), 54); l = fa < 0.07 || fb < 0.07 ? 2 : fa < 0.14 || fb < 0.14 ? 5.4 : 4 + (id - 0.5) * 0.7 + (h > 0.97 ? -1 : 0); }
    else if (kind === 'deck') { const b = v * 5, r = Math.floor(b), fb = b - r, seam = Math.abs(u - (r % 2 ? 0.3 : 0.75)) < 0.012; l = fb < 0.16 || seam ? 2 : 4 + (hash(r, 1, 55) - 0.5) * 1.6 + (fb < 0.34 ? 0.7 : 0) + (tileNoise(px, py * 2, 64, 64, 8, 56) > 0.7 ? -0.6 : 0); }
    else if (kind === 'lawn') l = h > 0.93 ? 6 : h < 0.07 ? 3 : 4 + (n - 0.5) * 1.6; else l = Math.abs(n - 0.5) < 0.05 ? 6 : 4 + (n - 0.5);
    if (hard && d < 0.03) l = 2; if (top < 0.05 && !hard) l = Math.min(l, 2.8);
    set(s, px, py, c[Math.round(Math.max(2, Math.min(6, l)))]);
  }
  return s;
}
/** Holzbrücke. `mask` nennt offene Seiten, an den anderen steht ein Geländer. */
export function bridge(mask: number): Sprite {
  const UP = 12, s = img(64, 32 + UP + 8, 32, UP), w = soft('#c9965f', 0.2), dark = ramp('#8f5b3c'), along = (mask & 5 ? 1 : 0) >= (mask & 10 ? 1 : 0) && !((mask & 10) === 10 && (mask & 5) !== 5);
  const at = (u: number, v: number, z: number) => [Math.round(32 + (u - v) * 32), Math.round(UP + (u + v) * 16 - z)], dot = (u: number, v: number, z: number, c: RGB) => { const [x, y] = at(u, v, z); set(s, Math.min(63, x), y, c); };
  for (let py = 0; py < 32; py++) for (let px = 0; px < 64; px++) {
    const sx = (px + 0.5 - 32) / 32, sy = (py + 0.5) / 16, u = (sy + sx) / 2, v = (sy - sx) / 2; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const b = (along ? v : u) * 5, r = Math.floor(b), f = b - r; set(s, px, py + UP, w[Math.round(f < 0.17 ? 2 : 4 + (hash(r, 2, 57) - 0.5) * 1.5 + (f < 0.36 ? 0.8 : 0) + (hash(px >> 2, py, 58) > 0.93 ? -1 : 0))]);
  }
  // Balken an den vorderen Kanten, dann Geländer von hinten nach vorne
  for (let i = 0; i <= 64; i++) { const t = i / 64; for (let z = 1; z < 6; z++) { if (!(mask & 4)) dot(t, 1, -z, dark[z > 4 ? 2 : 4]); if (!(mask & 2)) dot(1, t, -z, dark[z > 4 ? 1 : 3]); } }
  const rail = (p: (t: number) => [number, number], h: number) => {
    for (let i = 0; i <= 64; i++) { const [u, v] = p(i / 64); dot(u, v, h, w[6]); dot(u, v, h - 1, w[4]); dot(u, v, h - 2, dark[2]); }
    for (const t of [0.06, 0.5, 0.94]) for (let z = 0; z <= h + 1; z++) { const [u, v] = p(t), [x, y] = at(u, v, z); for (const k of [-1, 0]) if (x + k >= 0 && x + k < 64) set(s, x + k, y, z > h ? w[6] : dark[k ? 4 : 3]); }
  };
  if (!(mask & 1)) rail((t) => [t, 0.02], 9); if (!(mask & 8)) rail((t) => [0.02, t], 9); if (!(mask & 4)) rail((t) => [t, 0.98], 4); if (!(mask & 2)) rail((t) => [0.98, t], 4);
  return s;
}
