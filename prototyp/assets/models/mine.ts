/** Der Alte Stollen: vier Höhlenarten, Gestein, Schätze und Einrichtung. */
import { Model, T, type Tex } from '../render';
import { box, cap, cyl, ell, h3, lumpy, noise, uni, type Shape } from '../sdf';
import { boards, grain, planks, speckle } from '../tex';

const WOOD = '#a8703f', DARK = '#6f4a33', IRON = '#6a6478', GOLD = '#f6c945', CREAM = '#fff0c0';
/** Fels, Boden und Zierde je Tiefe: Stollen, Kristallhöhle, Pilzgrotte, Sternentiefe */
export const THEMES = [
  { rock: '#a98a72', floor: '#c9a988', gem: '#d99a5c' }, { rock: '#8583b8', floor: '#a9a6d2', gem: '#c78cf0' }, { rock: '#6f9a8c', floor: '#96bfa6', gem: '#6ff0c0' }, { rock: '#5c6496', floor: '#8088bc', gem: '#ffe58a' },
] as const;
const facets: Tex = (x, y, z, nx, ny, nz) => (noise(x * 3.1, y * 3.1, z * 3.1) - 0.5) * 1.5 + (h3(x / 0.09, y / 0.09, z / 0.09) - 0.5) * 0.7 - (nz < 0.3 ? 0.25 : 0) + (nx + ny) * 0.05;
/** Bodenkachel mit Kieseln und feinen Rissen */
export function floor(t: number, v: number): Model {
  const m = new Model(), c = THEMES[t]; m.noShadow = true; m.aoScale = 0;
  const peb = m.mat(c.rock); m.add(c.floor, (x, y) => { const n = noise((x + v * 7) * 2.2, (y + v * 3) * 2.2, v), k = h3((x + 9) / 0.07, (y + 9) / 0.07, v + t * 5); if (k > 0.975) { T.m = peb; return 0; } return (n - 0.5) * 0.9 + (k < 0.03 ? -0.8 : 0); }, box(0, 0, -0.1, 0.8, 0.8, 0.1));
  return m;
}
/** Felsblock. `low` steht vorn und gibt den Blick frei. */
export function wall(t: number, low: boolean, v: number): Model {
  const m = new Model(), c = THEMES[t], h = low ? 0.34 : 1.75 + h3(v, 1, t) * 0.35; m.noShadow = true; m.aoScale = 0.5;
  m.add(c.rock, facets, lumpy(box(0, 0, h / 2, 0.56, 0.56, h / 2 + 0.02, 0.12), low ? 0.05 : 0.09, 2.6, v * 3 + t));
  if (!low) {
    m.add(c.rock, facets, lumpy(ell(0.3 - v * 0.2, 0.46, 0.16, 0.26, 0.2, 0.22), 0.05, 4, v), lumpy(ell(0.46, 0.26 - v * 0.2, 0.2, 0.2, 0.24, 0.26), 0.05, 4, v + 2));
    if (v === 1) for (const [a, b, z, r] of [[0.54, 0.1, 0.9, 0.09], [0.55, 0.22, 0.72, 0.06], [0.12, 0.55, 1.1, 0.07]]) m.add(c.gem, undefined, ell(a, b, z, r, r, r * 1.3));
  }
  return m;
}
const base = (m: Model, t: number, v = 0, k = 1) => m.add(THEMES[t].rock, facets, lumpy(uni(0.05, box(-0.05, -0.04, 0.2 * k, 0.32, 0.3, 0.24 * k, 0.13), box(0.24, 0.22, 0.1, 0.15, 0.14, 0.13, 0.07)), 0.06, 3.6, v * 4 + 1));
export function rock(t: number, v: number): Model { const m = base(new Model(), t, v, 1.15); m.add(THEMES[t].floor, speckle(1), ell(-0.32, 0.26, 0.04, 0.09, 0.07, 0.06), ell(0.05, 0.4, 0.03, 0.07, 0.06, 0.05)); return m; }
const veins = (m: Model, color: string, glint: string) => {
  [[0.27, 0.02, 0.3, 0.08], [0.25, -0.18, 0.18, 0.06], [0.05, 0.27, 0.32, 0.08], [-0.18, 0.25, 0.2, 0.07], [-0.05, -0.02, 0.5, 0.1], [0.14, 0.12, 0.45, 0.06]].forEach(([x, y, z, r], i) => { m.add(color, speckle(1.4, 0.05), lumpy(ell(x, y, z, r, r, r * 0.9), 0.02, 9, i)); m.add(glint, undefined, ell(x + 0.02, y + 0.03, z + r * 0.75, r * 0.35, r * 0.35, r * 0.3)); });
  return m;
};
export const ore = (t: number): Model => veins(base(new Model(), t, 1, 1.1), '#d9803c', '#ffd08a');
export function silver(t: number): Model { const m = veins(base(new Model(), t, 2, 1.1), '#cfdcf0', '#ffffff'); m.lights.push([0, 0.1, 0.4, 26]); return m; }
const shard = (x: number, y: number, z: number, h: number, r: number, lx = 0, ly = 0): Shape => cap([x, y, z], [x + lx, y + ly, z + h], r, r * 0.35);
export function crystal(t: number): Model {
  const m = new Model(); m.add(THEMES[t].rock, facets, lumpy(ell(0, 0, 0.05, 0.38, 0.36, 0.14), 0.05, 5));
  m.add('#b06af0', (x, y) => (Math.sin(Math.atan2(y, x) * 5) > 0.2 ? 0.9 : -0.4), shard(0, -0.05, 0.05, 0.66, 0.15, 0.02, -0.02), shard(-0.2, 0.08, 0.05, 0.4, 0.1, -0.12, 0.04), shard(0.05, 0.22, 0.04, 0.28, 0.08, 0.02, 0.1)); m.add('#e0a8ff', undefined, shard(0.2, 0.06, 0.05, 0.46, 0.11, 0.12, 0.02), shard(-0.05, -0.24, 0.05, 0.34, 0.08, -0.04, -0.08)); m.add('#ffffff', undefined, ell(0.05, 0.04, 0.55, 0.03, 0.03, 0.09), ell(0.31, 0.12, 0.4, 0.025, 0.025, 0.06));
  m.lights.push([0, 0, 0.4, 54]); return m;
}
export function star(t: number): Model {
  const m = base(new Model(), t, 3, 0.75), pts: Shape[] = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5, u = Math.cos(a) * 0.27, w = -Math.sin(a) * 0.27; pts.push(cap([0.1, 0.1, 0.56], [0.1 + u * 0.7, 0.1 - u * 0.7, 0.56 + w], 0.12, 0.045)); }
  m.add(GOLD, undefined, ...pts); m.add('#fffbe0', undefined, ell(0.17, 0.17, 0.62, 0.05, 0.05, 0.06)); m.lights.push([0.1, 0.1, 0.55, 70]); return m;
}
export function glowcap(v: number): Model {
  const m = new Model(), L: [number, number, number, number][] = [[-0.02, -0.06, 0.34, 0.17], [0.2, 0.1, 0.2, 0.12], [-0.2, 0.14, 0.24, 0.13], [0.03, 0.27, 0.12, 0.08]];
  L.forEach(([x, y, h, r]) => { m.add('#e8fff0', undefined, cap([x, y, 0], [x, y, h], r * 0.3, r * 0.26)); m.add(v ? '#5fe0d0' : '#7af0a0', undefined, ell(x, y, h, r, r, r * 0.72)); m.add('#f4fff0', undefined, ell(x + r * 0.45, y + r * 0.3, h + r * 0.45, r * 0.2, r * 0.2, r * 0.14), ell(x - r * 0.2, y + r * 0.6, h + r * 0.35, r * 0.16, r * 0.16, r * 0.12)); });
  m.lights.push([0, 0.05, 0.3, 48]); return m;
}
export function spike(t: number): Model { const m = new Model(), c = THEMES[t].rock; m.add(c, facets, lumpy(cap([0, 0, 0], [0.02, 0, 0.92], 0.24, 0.05), 0.03, 6), lumpy(cap([0.26, 0.14, 0], [0.28, 0.14, 0.42], 0.14, 0.035), 0.02, 7), lumpy(cap([-0.2, 0.24, 0], [-0.21, 0.25, 0.3], 0.11, 0.03), 0.02, 7)); return m; }
/** Leiter an der Rückwand, sie führt ins Licht. */
export function up(): Model {
  const m = new Model(); for (const x of [-0.2, 0.2]) m.add(WOOD, grain, cap([x, 0.12, 0], [x, -0.34, 1.85], 0.05)); for (let i = 1; i < 8; i++) { const z = i * 0.23, y = 0.12 - (z / 1.85) * 0.46; m.add('#d9a466', undefined, cap([-0.22, y + 0.02, z], [0.22, y + 0.02, z], 0.035)); }
  m.lights.push([0, -0.3, 1.7, 60]); return m;
}
/** Schacht mit Holzrahmen und Leiter nach unten */
export function down(): Model {
  const m = new Model(); m.noShadow = true; m.add('#1c1628', undefined, box(0, 0, 0.015, 0.36, 0.36, 0.02)); for (const s of [-1, 1]) m.add(WOOD, planks(0.2, 0.6), box(s * 0.4, 0, 0.07, 0.07, 0.47, 0.08, 0.02), box(0, s * 0.4, 0.07, 0.47, 0.07, 0.08, 0.02));
  for (const x of [-0.16, 0.16]) m.add('#d9a466', grain, cap([x, -0.26, 0.02], [x, -0.36, 0.62], 0.045)); for (const z of [0.2, 0.36, 0.52]) m.add('#d9a466', undefined, cap([-0.16, -0.29 - z * 0.1, z], [0.16, -0.29 - z * 0.1, z], 0.035)); return m;
}
export function lift(): Model {
  const m = new Model(); m.add(DARK, boards(0.2), box(0, 0, 0.05, 0.44, 0.44, 0.06, 0.02)); for (const x of [-0.4, 0.4]) for (const y of [-0.4, 0.4]) m.add(IRON, undefined, cap([x, y, 0], [x, y, 1.5], 0.045)); m.add(WOOD, planks(0.18), box(0, 0, 1.54, 0.5, 0.5, 0.07, 0.03)); m.add('#8a5a38', planks(0.16), box(0, -0.42, 0.45, 0.4, 0.03, 0.38), box(-0.42, 0, 0.45, 0.03, 0.4, 0.38));
  m.add(IRON, undefined, cyl(0, 0, 1.6, 1.76, 0.13), cap([0, 0, 1.7], [0, 0, 2.2], 0.03)); m.add(CREAM, undefined, ell(0.3, 0.3, 1.36, 0.09, 0.09, 0.11)); m.add('#d9544a', undefined, box(0.4, 0.4, 0.72, 0.06, 0.06, 0.09, 0.02)); m.lights.push([0.3, 0.3, 1.3, 66]); return m;
}
export function chest(open: boolean): Model {
  const m = new Model(); m.add(WOOD, planks(0.17), box(0, 0, 0.19, 0.4, 0.27, 0.19, 0.03)); m.add(GOLD, undefined, ...[-0.36, 0.36].map((x) => box(x, 0, 0.2, 0.05, 0.285, 0.21, 0.02)), box(0, 0, 0.36, 0.42, 0.29, 0.03, 0.01));
  if (open) { m.add(WOOD, planks(0.17), box(0, -0.31, 0.62, 0.4, 0.08, 0.2, 0.05)); m.add(GOLD, undefined, box(0, -0.31, 0.83, 0.42, 0.09, 0.03, 0.02)); m.add('#3a2630', undefined, box(0, 0, 0.385, 0.34, 0.21, 0.02)); }
  else { m.add(WOOD, planks(0.17), ell(0, 0, 0.38, 0.4, 0.28, 0.24)); m.add(GOLD, undefined, ...[-0.3, 0.3].map((x) => ell(x, 0, 0.38, 0.055, 0.295, 0.255)), box(0, 0.28, 0.38, 0.08, 0.04, 0.09, 0.02)); m.lights.push([0, 0.2, 0.4, 44]); }
  return m;
}
export function lamp(): Model {
  const m = new Model(); m.add(DARK, grain, cap([-0.05, 0, 0], [-0.05, 0, 1.15], 0.055)); m.add(DARK, grain, cap([-0.05, 0, 1.1], [0.2, 0.12, 1.16], 0.04)); m.add(IRON, undefined, cyl(0.2, 0.12, 0.7, 0.77, 0.11), cyl(0.2, 0.12, 1.0, 1.07, 0.11), cap([0.2, 0.12, 1.04], [0.2, 0.12, 1.16], 0.02)); m.add('#ffd76a', undefined, ell(0.2, 0.12, 0.89, 0.095, 0.095, 0.14)); m.add('#fffbe0', undefined, ell(0.26, 0.18, 0.9, 0.04, 0.04, 0.07));
  m.lights.push([0.2, 0.12, 0.88, 120]); return m;
}
// ---------- Andenken der Wesen ----------
export function moonLamp(): Model {
  const m = new Model(); m.add('#8a7ab0', speckle(0.8), cyl(0, 0, 0, 0.1, 0.24, 0.2)); m.add('#6a5a96', grain, cap([0, 0, 0.08], [0, 0, 0.86], 0.05)); m.add('#6a5a96', undefined, cap([0, 0, 0.84], [0.1, -0.1, 1.2], 0.04), cap([0.1, -0.1, 1.2], [0.24, -0.24, 1.24], 0.035));
  const c: [number, number, number] = [0.1, -0.1, 0.92]; m.add('#fff0b0', undefined, { c, r: 0.26, f: (x, y, z) => { const u = (x - c[0] - (y - c[1])) / Math.SQRT2, w = z - c[2], d = (x - c[0] + y - c[1]) / Math.SQRT2; return Math.max(Math.hypot(u, w, d * 1.6) - 0.23, 0.19 - Math.hypot(u - 0.12, w - 0.06)); } }); for (const s of [-1, 1]) m.add('#cdb8f2', undefined, ell(s * 0.085, -s * 0.085, 0.4, 0.1, 0.1, 0.07)); m.lights.push([0.1, -0.05, 0.95, 120]); return m;
}
export function mistBowl(): Model {
  const m = new Model(); m.add('#8fa6b4', speckle(0.9), cyl(0, 0, 0, 0.1, 0.24, 0.17), cyl(0, 0, 0.08, 0.36, 0.1), cyl(0, 0, 0.34, 0.52, 0.18, 0.36)); m.add('#7fd6d0', undefined, cyl(0, 0, 0.5, 0.535, 0.31)); m.add('#f4fbff', undefined, ell(0.05, -0.05, 0.62, 0.2, 0.18, 0.1), ell(-0.14, 0.1, 0.58, 0.14, 0.14, 0.09), ell(0.2, 0.17, 0.5, 0.13, 0.13, 0.08), ell(0.02, -0.02, 0.76, 0.11, 0.1, 0.09), ell(-0.05, 0.03, 0.9, 0.06, 0.06, 0.07), ell(0.32, 0.2, 0.32, 0.08, 0.08, 0.07)); m.add('#ffd3e2', undefined, ell(-0.2, -0.16, 0.57, 0.07, 0.07, 0.05)); m.lights.push([0, 0, 0.6, 60]); return m;
}
export function heartCrystal(): Model {
  const m = new Model(); m.add('#8583b8', facets, lumpy(ell(0, 0, 0.08, 0.36, 0.34, 0.16), 0.05, 5)); const p = (u: number, z: number): [number, number, number] => [u / Math.SQRT2, -u / Math.SQRT2, z];
  m.add('#f27ad8', (x, y) => (x - y > 0 ? 0.6 : -0.4), uni(0.03, cap(p(0, 0.3), p(0.17, 0.72), 0.06, 0.17), cap(p(0, 0.3), p(-0.17, 0.72), 0.06, 0.17))); m.add('#ffd6f6', undefined, ell(0.02, 0.2, 0.78, 0.05, 0.05, 0.06)); m.add('#8ad8ff', undefined, shard(0.24, 0.12, 0.08, 0.28, 0.07, 0.06, 0.02), shard(-0.12, 0.26, 0.08, 0.22, 0.06, -0.03, 0.05)); m.add('#c78cff', undefined, shard(-0.24, 0.02, 0.08, 0.3, 0.07, -0.07, 0)); m.lights.push([0, 0, 0.65, 90]); return m;
}
export function starRod(): Model {
  const m = new Model(); m.add('#d8b98a', speckle(0.8), ell(0, 0, 0.03, 0.36, 0.34, 0.09)); m.add('#8a6cc0', grain, cap([-0.18, 0.02, 0.05], [0.02, -0.12, 1.3], 0.04, 0.02), cap([0.02, -0.12, 1.3], [0.22, -0.05, 1.42], 0.02, 0.014)); m.add('#eef0ff', undefined, cap([0.22, -0.05, 1.42], [0.24, -0.04, 0.88], 0.013));
  const c = [0.25, -0.03, 0.74], pts = Array.from({ length: 5 }, (_, i) => { const a = Math.PI / 2 + (i * 2 * Math.PI) / 5, u = (Math.cos(a) * 0.19) / Math.SQRT2; return cap([c[0], c[1], c[2]], [c[0] + u, c[1] - u, c[2] + Math.sin(a) * 0.19], 0.095, 0.03); }); m.add(GOLD, undefined, ...pts); m.add('#fffbe0', undefined, ell(c[0] + 0.06, c[1] + 0.06, c[2] + 0.03, 0.04, 0.04, 0.05)); m.add('#ffb8a0', undefined, ell(-0.12, 0.24, 0.09, 0.08, 0.07, 0.05)); m.lights.push([0.25, 0, 0.74, 90]); return m;
}
