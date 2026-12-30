import { h3, noise } from './sdf';
import { T, type Tex } from './render';

const fr = (v: number) => v - Math.floor(v);
/** Senkrechte Bretter entlang x bzw. y (automatisch nach Wandrichtung). */
export const planks = (w = 0.2, amt = 1): Tex => (x, y, z, nx, ny) => {
  const u = (Math.abs(nx) > Math.abs(ny) ? y : x) / w;
  return (fr(u) < 0.14 ? -1 : 0) * amt + (h3(u, 3, 1) - 0.5) * 0.9 * amt + (h3(u * 3, z * 5, 2) > 0.93 ? -0.6 : 0);
};
/** Waagerechte Bretter. */
export const boards = (w = 0.16): Tex => (_x, _y, z) => (fr(z / w) < 0.18 ? -1 : 0) + (h3(1, 2, z / w) - 0.5) * 0.8;
/** Maserung entlang der langen Achse. */
export const grain: Tex = (x, y, z) => (noise(x * 9, y * 9, z * 2.5) - 0.5) * 1.6;
export const shingles = (axis: 'x' | 'y', row = 0.17, len = 0.26): Tex => (x, y, z) => {
  const v = z / row, r = Math.floor(v), u = (axis === 'x' ? x : y) / len + (r % 2) * 0.5;
  return (fr(v) < 0.2 ? -1.1 : fr(v) > 0.82 ? 0.5 : 0) + (fr(u) < 0.1 ? -0.8 : 0) + (h3(u, r, 5) - 0.5) * 1.1;
};
export const bricks = (len = 0.2, h = 0.09): Tex => (x, y, z, nx, ny) => {
  const v = z / h, r = Math.floor(v), u = (Math.abs(nx) > Math.abs(ny) ? y : x) / len + (r % 2) * 0.5;
  return (fr(v) < 0.24 || fr(u) < 0.13 ? 1 : 0) + (h3(u, r, 9) - 0.5) * 1.3;
};
export const stones = (s = 0.22): Tex => (x, y, z) => {
  // Voronoi-Fugen
  const X = x / s, Y = y / s, Z = z / (s * 0.75); let a = 9, b = 9, id = 0;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const cx = Math.floor(X) + i, cy = Math.floor(Y) + j, cz = Math.floor(Z) + k, d = Math.hypot(cx + h3(cx, cy, cz) - X, cy + h3(cy, cz, cx + 50) - Y, cz + h3(cz, cx, cy + 90) - Z);
    if (d < a) { b = a; a = d; id = h3(cx, cy, cz + 7); } else if (d < b) b = d;
  }
  return b - a < 0.13 ? -1.3 : (id - 0.5) * 1.6;
};
/** Blattwerk aus kleinen Büscheln. `snow` legt Schnee auf die Oberseite. */
export const leaves = (amt = 1.5, s = 0.085, snow = 0): Tex => (x, y, z, _nx, _ny, nz) => {
  const c = h3(x / s, y / s, z / s);
  if (snow && nz > 0.35 && c < 0.85) { T.m = snow; return 0.3 + (c - 0.5) * 0.5; }
  return (c - 0.5) * amt + (noise(x * 5, y * 5, z * 5) - 0.5) * 1.2;
};
export const speckle = (amt = 1.2, s = 0.06): Tex => (x, y, z) => (h3(x / s, y / s, z / s) - 0.5) * amt;
/** Fensterglas mit schrägem Glanzstreifen. */
export const glass: Tex = (x, y, z) => { const v = fr((x - y + z * 1.2) * 1.7); return v < 0.22 ? 1.8 : v > 0.32 && v < 0.4 ? 1.2 : 0; };
export const stripes = (axis: 'x' | 'y', w: number, other: () => number): Tex => (x, y) => { if (fr((axis === 'x' ? x : y) / w) < 0.5) T.m = other(); return 0; };
export const furrows: Tex = (x, y, z) => (Math.sin((y - 0.02) * Math.PI * 2 * 4) < -0.35 ? -1 : 0) + (h3(x / 0.05, y / 0.05, z / 0.05) - 0.5) * 1.3;
