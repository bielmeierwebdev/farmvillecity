import { BIG_LAKE, duneY, shoreY } from '@fl/shared';
import { hexRgb, ramp, vivid, type RGB } from '@fl/shared/pixel';
import { hash, type Season } from '@fl/shared';
import type { Sprite } from './render';
import { noise } from './sdf';

const blend = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
/** Weiche Rampe: Boden soll ruhig wirken, damit Figuren und Objekte auffallen. */
const soft = (hex: string, k: number) => ramp(hex).map((c) => blend(c, vivid(hexRgb(hex)), k));
const mod = (a: number, b: number) => ((a % b) + b) % b;
const img = (w: number, h: number, ox = 0, oy = 0): Sprite => ({ w, h, ox, oy, px: new Uint8Array(w * h * 4) });
const set = (s: Sprite, x: number, y: number, c: RGB, a = 255) => { if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.px.set([c[0], c[1], c[2], a], (y * s.w + x) * 4); };

/** Rauschen, das sich nach (pw, ph) wiederholt. */
function tileNoise(x: number, y: number, pw: number, ph: number, cell: number, seed: number) {
  const nx = pw / cell, ny = ph / cell, gx = (x / pw) * nx, gy = (y / ph) * ny, X = Math.floor(gx), Y = Math.floor(gy), s = (t: number) => t * t * (3 - 2 * t), a = s(gx - X), b = s(gy - Y);
  const g = (i: number, j: number) => hash(mod(X + i, nx), mod(Y + j, ny), seed);
  return (g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b;
}
/** Eine Raute ist 32 x 16 Zeichenpixel groß. `uv` rechnet einen Bildpunkt in die Kachel um, 0 bis 1 in beide Richtungen. */
const TW = 32, TH = 16;
const uv = (px: number, py: number) => { const sx = (px + 0.5 - TW / 2) / (TW / 2), sy = (py + 0.5) / (TH / 2); return [(sy + sx) / 2, (sy - sx) / 2]; };
const inside = ([u, v]: number[]) => u >= 0 && v >= 0 && u < 1 && v < 1;
/** Rauschen, das sich alle `P` Punkte wiederholt. In der Höhe halb so groß, wie der Boden im Bild liegt. */
const lay = (x: number, y: number, P: number, cell: number, seed: number) => tileNoise(mod(x, P), mod(y * 2, P), P, P, cell, seed);
/** Von dunkel nach hell */
const GRASS: Record<Season, string[]> = { spring: ['#2f9a2c', '#45b535', '#58c93f', '#74dc50'], summer: ['#2a8f2e', '#3aa835', '#4cbb3a', '#66cf48'], autumn: ['#7d9a2c', '#96ad35', '#a9bd40', '#c0cd55'], winter: ['#b4c8e2', '#d3e0f0', '#e6eef8', '#f8fbff'] };
/** Nahtlos kachelbare Wiese, 8 x 8 Kacheln im Bild. */
export function grass(season: Season): Sprite {
  const W = 256, H = 128, s = img(W, H), c = GRASS[season].map(hexRgb), wrap = (x: number, y: number, col: RGB) => set(s, mod(x, W), mod(y, H), col);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = lay(x, y, W, 32, 1) * 0.6 + lay(x, y, W, 16, 2) * 0.4; set(s, x, y, c[n > 0.68 ? 3 : n < 0.33 ? 1 : 2]); }
  for (let i = 0; i < 95; i++) { const x = Math.floor(hash(i, 1) * W), y = Math.floor(hash(i, 2) * H); wrap(x, y, c[0]); wrap(x + 1, y + 1, c[0]); wrap(x + 2, y, c[0]); wrap(x + 3, y - 1, c[1]); }
  const spots: Record<Season, [string[], number]> = { spring: [['#ffffff', '#ffe23c', '#ffffff', '#ff9ac4'], 13], summer: [['#ffffff', '#ffe23c'], 9], autumn: [['#e0641e', '#c63a22', '#f2a62c'], 20], winter: [['#ffffff', '#a9c0de'], 20] }, [cols, n] = spots[season];
  for (let i = 0; i < n; i++) {
    const x = Math.floor(hash(i, 11) * W), y = Math.floor(hash(i, 12) * H), col = hexRgb(cols[i % cols.length]);
    if (season === 'spring' || season === 'summer') for (const [a, b] of [[0, 0], [5, 2], [1, 4]]) { wrap(x + a, y + b, col); wrap(x + a + 1, y + b, col); wrap(x + a, y + b + 1, col); wrap(x + a, y + b + 2, c[0]); wrap(x + a + 1, y + b + 2, c[0]); }
    else { wrap(x, y, col); wrap(x + 1, y, col); if (i % 2) wrap(x, y - 1, col); }
  }
  return s;
}
/** Abstand zum Rand einer Kachel mit Verbindungen: 1 = -y, 2 = +x, 4 = +y, 8 = -x. Freie Ecken sind rund. */
function rim(u: number, v: number, mask: number, m: number, R: number) {
  const E = [mask & 8 ? 9 : u - m, mask & 2 ? 9 : 1 - u - m, mask & 1 ? 9 : v - m, mask & 4 ? 9 : 1 - v - m]; let d = Math.min(...E);
  if (R) for (const [a, b] of [[E[0], E[2]], [E[0], E[3]], [E[1], E[2]], [E[1], E[3]]]) if (a < R && b < R) d = Math.min(d, R - Math.hypot(R - a, R - b));
  return d;
}
const fringe = (s: Sprite, px: number, py: number) => set(s, px, py, [24, 70, 30], 110);
/** Mauersteine: Fuge oder Stein mit eigener Helligkeit. `n` Reihen je Kachel, Steine doppelt so lang wie hoch. */
const block = (u: number, v: number, n: number, seed: number) => { const r = Math.floor(v * n), w = (u * n) / 2 + (r % 2) * 0.5, f = v * n - r, g = w - Math.floor(w); return { joint: f > 0.78 || g > 0.88, top: f < 0.28, id: hash(mod(Math.floor(w), n / 2), r, seed) }; };
/** Weg-Kachel mit Verbindungen. */
export function path(kind: 'dirt' | 'stone' | 'brick', mask: number): Sprite {
  const s = img(TW, TH, TW / 2, 0), E = ['#c99a4e', '#e3bd6c', '#f0d186', '#f9e3a4'].map(hexRgb), st = soft('#bdb8b2', 0.2), br = soft('#cb7a5c', 0.25);
  for (let py = 0; py < TH; py++) for (let px = 0; px < TW; px++) {
    const [u, v] = uv(px, py); if (!inside([u, v])) continue;
    const d = rim(u, v, mask, 0.08 + (noise(px * 0.3, py * 0.6, mask) - 0.5) * 0.12, 0.25), h = hash(px, py, 4);
    if (d < -0.045) continue; if (d < 0) { fringe(s, px, py); continue; }
    if (kind === 'dirt') { const n = lay(px, py, 32, 8, 5) * 0.5 + h * 0.5; set(s, px, py, E[d < 0.05 ? 0 : d < 0.11 ? 1 : n > 0.76 ? 3 : n < 0.2 ? 1 : 2]); continue; }
    const b = block(u, v, 4, kind === 'stone' ? 1 : 8); if (kind === 'stone') set(s, px, py, b.joint || d < 0.04 ? st[2] : st[b.top ? 5 : Math.round(4 + (b.id - 0.5) * 1.4)]); else set(s, px, py, b.joint || d < 0.04 ? E[1] : br[b.top ? 5 : Math.round(4 + (b.id - 0.5) * 1.6)]);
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
export const pond = (frame: number, season: Season) => water(frame, season, 236, 116, 24, 22, pondField, 1.08, 1);
export const lake = (frame: number, season: Season) => water(frame, season, 486, 206, 16.5, 17.5, lakeField, 1.03, 0.4);
const WET = ['#1f5fc0', '#2f7fdc', '#469cf0', '#62b4fa', '#a6e0ff', '#eafaff'].map(hexRgb), ICE = ['#8fbfe0', '#a9d3ec', '#bfe2f5', '#d3edfa', '#eaf8ff', '#ffffff'].map(hexRgb), EARTH = ['#6e4424', '#94602f', '#b87e42'].map(hexRgb), BANK = ['#c99a4e', '#e3bd6c', '#f0d186'].map(hexRgb);
/** Farbe des Wassers an einer Stelle: ruhige Fläche mit kurzen, wandernden Glanzstrichen. Wiederholt sich alle 64 x 32 Punkte. */
function ripple(x: number, y: number, frame: number, ice: boolean): RGB {
  if (ice) { const n = Math.abs(lay(x, y, 64, 32, 44) - 0.5); return ICE[n < 0.02 ? 5 : lay(x, y, 64, 32, 45) > 0.55 ? 3 : 2]; }
  const X = mod(x, 64), Y = mod(y, 32), r = Y >> 2, q = mod(X + (r % 2) * 8 + [0, 1, 2, 1][frame % 4], 64), k = q >> 4, at = q & 15, h = hash(k, r, 46), l = 3 + Math.floor(hash(k, r, 48) * 5), o = Math.floor(hash(k, r, 49) * 7);
  if (h > 0.66) { if (Y % 4 === 1 && at >= o && at < o + l) return WET[h > 0.9 ? 5 : 4]; if (Y % 4 === 2 && at > o && at <= o + l) return WET[1]; }
  return WET[2];
}
/** Böschung unter der hinteren Uferkante, `wall` = Punkte unter der Kante */
const bank = (wall: number) => (wall > 4 ? WET[5] : EARTH[wall === 1 ? 2 : wall === 4 ? 0 : 1]);
/** `E` ist die Uferlinie im Feld, `k` die Breite des Strands. */
function water(frame: number, season: Season, W: number, H: number, cx: number, cy: number, field: (x: number, y: number) => number, E: number, k: number): Sprite {
  const s = img(W, H, W / 2, H / 2), frozen = season === 'winter';
  const at = (px: number, py: number) => { const sx = (px + 0.5 - W / 2) / 16, sy = (py + 0.5 - H / 2) / 8, x = cx + (sx + sy) / 2, y = cy + (sy - sx) / 2; return field(x, y) + (noise(x * 2.2, y * 2.2, 3) - 0.5) * 0.07 * k; };
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const f = at(px, py); if (f > E + 0.12 * k) continue;
    if (f > E) { set(s, px, py, BANK[f > E + 0.09 * k ? 0 : hash(px, py) > 0.75 ? 2 : 1]); continue; }
    const wall = [1, 2, 3, 4, 5].find((q) => at(px, py - q) > E);
    set(s, px, py, wall ? bank(wall) : at(px, py + 1) > E || at(px - 2, py) > E || at(px + 2, py) > E ? (frozen ? ICE[4] : WET[4]) : ripple(px, py, frame, frozen));
  }
  return s;
}
/** Ein Stück offenes Meer, 8 x 8 Kacheln. Die Rauten schließen ohne Lücke aneinander. */
export function sea(frame: number): Sprite {
  const s = img(256, 128, 128, 0);
  for (let py = 0; py < 128; py++) for (let px = 0; px < 256; px++) { const sx = (px + 0.5 - 128) / 16, sy = (py + 0.5) / 8, u = (sx + sy) / 2, v = (sy - sx) / 2; if (u >= 0 && v >= 0 && u < 8 && v < 8) set(s, px, py, ripple(px, py, frame, false)); }
  return s;
}
/** Dünenkante, Sand und Brandung über 16 Kacheln Küste. Zeilen `SHORE_Y0` bis `SHORE_Y1`, danach beginnt das offene Meer. */
export const SHORE_Y0 = 8, SHORE_Y1 = 24;
export function shore(frame: number): Sprite {
  const L = 16, D = SHORE_Y1 - SHORE_Y0, W = (L + D) * 16, H = (L + D) * 8, s = img(W, H, D * 16, 0), t = (frame / 4) * Math.PI * 2, sand = ['#d9b264', '#ecca7e', '#f6dc98', '#fdeab6'].map(hexRgb), damp = ['#c79c58', '#d9b06a', '#e0ba76'].map(hexRgb), pale = hexRgb('#7fd6f4'), foam = hexRgb('#ffffff'), mid = hexRgb('#5fc4f2');
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const sx = (px + 0.5 - D * 16) / 16, sy = (py + 0.5) / 8, x = (sx + sy) / 2, v = (sy - sx) / 2; if (x < 0 || v < 0 || x >= L || v >= D) continue;
    // Weltpunkte, damit das Muster an die Nachbarstücke und ans offene Meer passt
    const wx = px - D * 16 - SHORE_Y0 * 16, wy = py + SHORE_Y0 * 8, y = v + SHORE_Y0, wob = (lay(wx, wy, 256, 16, 31) - 0.5) * 0.5 + (lay(wx, wy, 256, 8, 32) - 0.5) * 0.3, d = y - duneY(x) + wob; if (d < -0.06) continue; if (d < 0) { fringe(s, px, py); continue; }
    const wide = (lay(wx, wy, 256, 64, 33) - 0.5) * 0.7, w = y - (shoreY(x) - 0.5 + 0.28 * Math.cos(t) + wide + wob * 0.25), high = shoreY(x) - 1.1 + wide;
    if (w < 0) { const n = lay(wx, wy, 256, 16, 35) * 0.5 + hash(px, py, 36) * 0.5; set(s, px, py, y > high ? damp[n > 0.7 ? 2 : n < 0.25 ? 0 : 1] : sand[d < 0.12 ? 0 : d < 0.24 ? 1 : n > 0.72 ? 3 : n < 0.2 ? 1 : 2]); continue; }
    const roll = (frame / 4 + 0.25) % 1, crest = 1.9 - roll * 1.1 + wob * 0.5, gap = lay(wx, wy, 256, 32, 37);
    if (w < 0.13 || (w < 0.24 && gap > 0.5) || (Math.abs(w - crest) < 0.07 && gap > 0.36)) { set(s, px, py, foam); continue; }
    if (w < 0.36 || (w > crest && w < crest + 0.16 && gap > 0.36)) { set(s, px, py, pale); continue; }
    const q = ((px + py) & 1) * 0.22; set(s, px, py, w + q < 0.95 ? mid : w + q < 1.6 ? WET[3] : ripple(wx, wy, frame, false));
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


/** Rahmen mit runden Ecken, ein Ring je Farbe. Oben fällt Licht darauf, unten liegt Schatten. */
export function rounded(size: number, r: number, rings: string[], fill: string): Sprite {
  const s = img(size, size), c = size / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const qx = Math.max(0, Math.abs(x + 0.5 - c) - (c - r)), qy = Math.max(0, Math.abs(y + 0.5 - c) - (c - r)), k = Math.floor(qx && qy ? r - Math.hypot(qx, qy) + 0.25 : r - Math.max(qx, qy) - 0.01);
    if (k < 0) continue;
    const low = x + y > size && k > 0 && k < rings.length - 1; set(s, x, y, hexRgb(k >= rings.length ? fill : rings[low ? rings.length - 1 - k : k]));
  }
  return s;
}
// ---------- Gelände: Wasser, Böden und Brücken aus einzelnen Kacheln ----------
/** Wasser liegt auf einem um eine halbe Kachel versetzten Raster. Jede Kachel mischt vier Nachbarn, so wird jedes Ufer von selbst rund. `mask`: 1 = hinten, 2 = rechts, 4 = vorne, 8 = links. `v` wählt eins von 4 x 4 Mustern, Bild 4 ist Eis. */
export function waterTile(mask: number, v: number, frame: number): Sprite {
  const s = img(TW, TH + 4, TW / 2, 0), ice = frame > 3, c = [1, 2, 4, 8].map((b) => (mask & b ? 1 : 0)), a = v & 3, b = v >> 2, X = (a - b) * 16, Y = (a + b) * 8;
  const f = (px: number, py: number) => { const [p, q] = uv(px, py).map((e) => Math.max(0, Math.min(1, e))), edge = Math.min(1, 5 * Math.min(p, 1 - p, q, 1 - q)); return (c[0] * (1 - p) + c[1] * p) * (1 - q) + (c[3] * (1 - p) + c[2] * p) * q + (lay(px, py, 32, 8, 41) - 0.5) * 0.14 * edge; };
  for (let py = 0; py < s.h; py++) for (let px = 0; px < TW; px++) {
    const own = inside(uv(px, py)), e = f(px, py), wall = [1, 2, 3, 4].find((k) => inside(uv(px, py - k)) && f(px, py - k) <= 0.5);
    if (wall && e > 0.5) { set(s, px, py, bank(wall === 4 ? 5 : wall)); continue; } if (!own) continue;
    if (e <= 0.5) { if (e > 0.39) set(s, px, py, BANK[e < 0.43 ? 0 : hash(px, py, 43) > 0.75 ? 2 : 1]); else if (e > 0.35) fringe(s, px, py); continue; }
    set(s, px, py, e < 0.6 ? (ice ? ICE[4] : WET[4]) : ripple(px + X, py + Y, frame, ice));
  }
  return s;
}
export type Soil = 'earth' | 'earth.winter' | 'sand' | 'gravel' | 'slab' | 'deck' | 'lawn' | 'water';
/** Bodenkachel mit Verbindungen wie bei Wegen. `lawn` und `water` sind nur Bilder für Katalog und Vorschau. */
export function soil(kind: Soil, mask: number): Sprite {
  const s = img(TW, TH, TW / 2, 0), hard = kind === 'slab' || kind === 'deck', c = soft({ earth: '#d9b878', 'earth.winter': '#cdb79a', sand: '#ecd08c', gravel: '#c4bdb6', slab: '#c9c2b8', deck: '#c98f52', lawn: '#58c93f', water: '#469cf0' }[kind], 0.3);
  for (let py = 0; py < TH; py++) for (let px = 0; px < TW; px++) {
    const [u, v] = uv(px, py); if (!inside([u, v])) continue;
    if (kind === 'lawn' || kind === 'water') { set(s, px, py, kind === 'lawn' ? hexRgb(GRASS.spring[hash(px, py, 51) > 0.92 ? 1 : 2]) : ripple(px, py, 0, false)); continue; }
    const d = rim(u, v, mask, hard ? 0 : 0.07 + (noise(px * 0.3, py * 0.6, mask) - 0.5) * 0.12, hard ? 0 : 0.25); if (d < -0.045) continue; if (d < 0) { fringe(s, px, py); continue; }
    const h = hash(px, py, 51); let l = 4;
    if (kind === 'earth' || kind === 'earth.winter') { const n = lay(px, py, 32, 8, 61); l = d < 0.05 ? 2.6 : (py % 4 === 1 && (px + (py >> 2) * 6) % 12 < 3) ? 3 : h > 0.95 ? 5.2 : n > 0.72 ? 4.6 : 4; }
    else if (kind === 'sand') l = d < 0.05 ? 2.6 : h > 0.95 ? 6 : h < 0.05 ? 3 : 4;
    else if (kind === 'gravel') { const g = hash(px >> 1, py, 53); l = d < 0.05 ? 2 : g > 0.75 ? 5.4 : g < 0.25 ? 2.8 : 4; }
    else if (kind === 'slab') { const a = (u * 2) % 1, b = (v * 2) % 1; l = a > 0.9 || b > 0.9 ? 2 : a < 0.1 || b < 0.1 ? 5.5 : 4 + (hash(Math.floor(u * 2), Math.floor(v * 2), 54) - 0.5) + (h > 0.96 ? -1 : 0); }
    else { const r = Math.floor(v * 4), g = v * 4 - r; l = g > 0.78 || Math.abs(u - (r % 2 ? 0.3 : 0.75)) < 0.03 ? 2 : g < 0.25 ? 5.3 : 4 + (hash(r, 1, 55) - 0.5) * 1.4; }
    if (hard && d < 0.045) l = 2;
    set(s, px, py, c[Math.round(Math.max(2, Math.min(6, l)))]);
  }
  return s;
}
/** Holzbrücke. `mask` nennt offene Seiten, an den anderen steht ein Geländer. */
export function bridge(mask: number): Sprite {
  const UP = 7, s = img(TW, TH + UP + 4, TW / 2, UP), w = soft('#c98f52', 0.2), dark = ramp('#8a5634'), along = (mask & 5 ? 1 : 0) >= (mask & 10 ? 1 : 0) && !((mask & 10) === 10 && (mask & 5) !== 5);
  const at = (u: number, v: number, z: number) => [Math.min(TW - 1, Math.round(16 + (u - v) * 16)), Math.round(UP + (u + v) * 8 - z)], dot = (u: number, v: number, z: number, c: RGB) => { const [x, y] = at(u, v, z); set(s, x, y, c); };
  for (let py = 0; py < TH; py++) for (let px = 0; px < TW; px++) { const [u, v] = uv(px, py); if (!inside([u, v])) continue; const b = (along ? v : u) * 4, r = Math.floor(b), f = b - r; set(s, px, py + UP, w[f > 0.78 ? 2 : f < 0.25 ? 5 : Math.round(4 + (hash(r, 2, 57) - 0.5) * 1.3)]); }
  // Balken an den vorderen Kanten, dann Geländer von hinten nach vorne
  for (let i = 0; i <= 32; i++) { const t = i / 32; for (let z = 1; z < 4; z++) { if (!(mask & 4)) dot(t, 1, -z, dark[z > 2 ? 1 : 3]); if (!(mask & 2)) dot(1, t, -z, dark[z > 2 ? 0 : 2]); } }
  const rail = (p: (t: number) => [number, number], h: number) => {
    for (let i = 0; i <= 32; i++) { const [u, v] = p(i / 32); dot(u, v, h, w[6]); dot(u, v, h - 1, dark[3]); }
    for (const t of [0.06, 0.94]) for (let z = 0; z <= h + 1; z++) { const [u, v] = p(t), [x, y] = at(u, v, z); for (const k of [-1, 0]) if (x + k >= 0) set(s, x + k, y, z > h ? w[6] : dark[k ? 4 : 2]); }
  };
  if (!(mask & 1)) rail((t) => [t, 0.02], 5); if (!(mask & 8)) rail((t) => [0.02, t], 5); if (!(mask & 4)) rail((t) => [t, 0.98], 3); if (!(mask & 2)) rail((t) => [0.98, t], 3);
  return s;
}
