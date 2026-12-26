/** Wald, See, Steinbruch, Festwiese und Festschmuck. */
import type { Season } from '@fl/shared';
import { Model, T, type Tex } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, rot, sph, torus, uni, type Shape } from '../sdf';
import { boards, grain, leaves, planks, speckle, stones, stripes } from '../tex';
import { sunHead } from './crops';
import { bush, tree } from './nature';

const WOOD = '#9a6a42', DARK = '#6f4a33', LIGHT = '#c99a66', CREAM = '#fdf3df', STONE = '#a9a39a', IRON = '#5a5566', GREEN = '#5f9a4c', GOLD = '#f2c14e', RED = '#d9544a', BLUE = '#5b8bc9', PINK = '#f29ac0', SNOW = '#f4f8fc', MOSS = '#7cae52';
const BUNT = [RED, GOLD, BLUE, '#7dbb4e', PINK, '#f0953c'];
const snowy = (m: Model, base: Tex, winter: boolean): Tex => { if (!winter) return base; const s = m.mat(SNOW), l = leaves(0, 0.1, s); return (x, y, z, a, b, c) => base(x, y, z, a, b, c) + (c > 0.55 ? l(x, y, z, a, b, c) : 0); };

// ---------- Sammelstellen ----------
export function log(empty: boolean, winter: boolean): Model {
  const m = new Model(), bark = snowy(m, grain, winter);
  if (empty) { for (let i = 0; i < 9; i++) { const a = h3(i, 1, 2) * 6.28, r = 0.1 + h3(i, 2, 2) * 0.3; m.add(i % 3 ? '#e0b884' : DARK, undefined, ell(Math.cos(a) * r, Math.sin(a) * r, 0.02, 0.07, 0.045, 0.025)); } if (winter) m.add(SNOW, undefined, ell(-0.1, 0.05, 0, 0.3, 0.22, 0.04)); return m; }
  m.add('#7d5a40', bark, lumpy(cap([-0.4, -0.12, 0.2], [0.34, -0.12, 0.2], 0.19, 0.17), 0.03, 6), lumpy(cap([-0.3, 0.2, 0.13], [0.36, 0.22, 0.13], 0.13), 0.02, 7), cap([-0.02, -0.12, 0.3], [0.08, -0.2, 0.56], 0.055, 0.03));
  m.add('#edcb96', (_x, y, z) => (Math.floor(Math.hypot(y + 0.12, z - 0.2) / 0.05) % 2 ? -0.7 : 0.2), ell(0.5, -0.12, 0.2, 0.03, 0.155, 0.155)); m.add('#edcb96', undefined, ell(0.48, 0.22, 0.13, 0.025, 0.11, 0.11));
  if (!winter) m.add(MOSS, leaves(1.3, 0.05), lumpy(ell(-0.25, -0.1, 0.37, 0.18, 0.12, 0.05), 0.03, 9));
  m.add('#f0a35a', undefined, ell(-0.18, 0.1, 0.24, 0.07, 0.05, 0.025), ell(-0.05, 0.09, 0.2, 0.055, 0.04, 0.02));
  return m;
}
export function mushrooms(empty: boolean, winter: boolean): Model {
  const m = new Model();
  m.add(winter ? SNOW : MOSS, leaves(1.1, 0.05), lumpy(ell(0, 0, 0, 0.36, 0.32, 0.06), 0.03, 7));
  if (empty) { if (!winter) for (const [x, y] of [[-0.12, 0], [0.14, 0.1], [0.02, -0.14]]) m.add('#f3e3c4', undefined, cap([x, y, 0], [x, y, 0.09], 0.03, 0.035)); return m; }
  [[-0.16, 0.02, 0.27, 0.16, 0], [0.12, 0.16, 0.2, 0.13, 1], [0.15, -0.14, 0.33, 0.15, 0], [-0.05, 0.27, 0.12, 0.09, 1], [-0.28, 0.2, 0.13, 0.09, 0]].forEach(([x, y, h, r, k]) => {
    m.add('#f7ead0', undefined, cap([x, y, 0], [x, y, h], r * 0.36, r * 0.3)); m.add(k ? '#c98a4a' : '#d8433c', undefined, cut(ell(x, y, h, r, r, r * 0.8), box(x, y, h - r, 1, 1, r * 0.92)));
    if (!k) for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.2, e = i % 2 ? 0.45 : 0.85; m.add('#fffaf0', undefined, sph(x + Math.cos(a) * r * Math.cos(e), y + Math.sin(a) * r * Math.cos(e), h + Math.sin(e) * r * 0.78, 0.024)); }
  });
  return m;
}
export function berrybush(season: Season, empty: boolean): Model {
  const m = bush(season); m.prims = m.prims.filter((p) => m.mats[p.m] !== '#e0453f'); if (empty) return m;
  for (let i = 0; i < 18; i++) { const a = h3(i, 1, 4) * 3.2 - 0.8, z = 0.1 + h3(i, 2, 2) * 0.36, r = 0.36 - Math.max(0, z - 0.25) * 0.55; m.add(i % 3 ? '#4a5fc4' : '#7a4fb0', undefined, sph(Math.cos(a) * r, Math.sin(a) * r, z, 0.045)); }
  return m;
}
const CROWN = { cherry: { spring: '#f7b9cf', summer: '#5fa84e', autumn: '#d0683c', winter: '#8c7a6a' }, apple: { spring: '#fbe0e4', summer: '#7ab84c', autumn: '#c2a63c', winter: '#8c7a6a' }, plum: { spring: '#efe6f6', summer: '#4f9560', autumn: '#a8763f', winter: '#8c7a6a' } } as const;
const FRUIT = { cherry: ['#d92f45', '#ff8f94', 24, 0.055], apple: ['#e0453f', '#ffd27a', 13, 0.088], plum: ['#6b4bb0', '#b9a2ea', 17, 0.07] } as const;
const BOUGH = [[0, 0, 1.38, 0.5], [0.36, 0.1, 1.16, 0.36], [-0.36, 0.14, 1.2, 0.36], [0.06, 0.38, 1.08, 0.33], [0.05, -0.32, 1.22, 0.36]];
/** Obstbaum: blüht im Frühling, trägt je nach Sorte und ruht im Winter. */
export function fruitTree(kind: keyof typeof CROWN, season: Season, empty: boolean): Model {
  const m = tree('apple', season, 0); if (season === 'winter') return m;
  m.prims = m.prims.filter((p) => !['#fff0f4', '#e0453f'].includes(m.mats[p.m])); m.mats = m.mats.map((c) => (['#f4b6cc', '#6cae4b', '#c9a63c'].includes(c) ? CROWN[kind][season] : c));
  const on = (i: number, k: number, r2 = 1.02): [number, number, number] => { const [x, y, z, r] = BOUGH[i % 5], a = h3(i, 7, k) * 2.4 - 0.4, e = h3(i, 8, k) * 1.15 - 0.4; return [x + Math.cos(a) * Math.cos(e) * r * r2, y + Math.sin(a) * Math.cos(e) * r * r2, z + Math.sin(e) * r * r2]; };
  if (season === 'spring') for (let i = 0; i < 24; i++) m.add(i % 3 ? '#fffaf6' : '#f59ab8', undefined, sph(...on(i, 2), 0.045));
  const [c, shine, n, r] = FRUIT[kind];
  if (!empty) for (let i = 0; i < n; i++) { const [x, y, z] = on(i, 5, 1.05); m.add(c, undefined, sph(x, y, z, r)); if (r > 0.06 || i % 2) m.add(shine, undefined, sph(x + r * 0.35, y + r * 0.45, z + r * 0.6, r * 0.36)); }
  // Fallobst zeigt auch von Weitem, was hier wächst
  if (!empty) for (const [x, y] of [[0.34, 0.2], [0.12, 0.42]]) m.add(c, undefined, sph(x, y, r * 0.8, r)); m.add('#7a5238', undefined, box(-0.24, 0.28, 0.24, 0.02, 0.02, 0.24)); m.add(CREAM, undefined, box(-0.22, 0.3, 0.42, 0.13, 0.02, 0.09, 0.015)); m.add(c, undefined, sph(-0.21, 0.32, 0.42, 0.055));
  return m;
}
/** Bienenkasten mit zwei Zargen. Voll fließt der Honig, und die Bienen schwirren. */
export function hive(season: Season, empty: boolean): Model {
  const m = new Model(), winter = season === 'winter'; for (const [x, y] of [[-0.24, 0.24], [0.24, 0.24], [0.24, -0.24], [-0.24, -0.24]]) m.add(DARK, undefined, cyl(x, y, 0, 0.18, 0.045));
  m.add('#f3d08a', planks(0.12), box(0, 0, 0.36, 0.32, 0.3, 0.18, 0.02)); m.add('#7cb8c9', planks(0.12), box(0, 0, 0.68, 0.32, 0.3, 0.13, 0.02)); m.add(CREAM, undefined, box(0, 0, 0.545, 0.335, 0.315, 0.018)); m.add(winter ? SNOW : '#b9654f', undefined, box(0, 0, 0.85, 0.38, 0.36, winter ? 0.06 : 0.04, 0.02));
  m.add('#4a3438', undefined, box(0, 0.305, 0.25, 0.15, 0.015, 0.03)); m.add(WOOD, undefined, box(0, 0.36, 0.2, 0.2, 0.08, 0.015)); m.add(CREAM, undefined, box(0.325, 0, 0.68, 0.012, 0.09, 0.045), box(0, 0.305, 0.68, 0.09, 0.012, 0.045));
  if (!empty) { m.add('#f2a92e', undefined, cap([-0.14, 0.32, 0.82], [-0.14, 0.32, 0.6], 0.045, 0.055), cap([0.02, 0.32, 0.82], [0.02, 0.32, 0.72], 0.04, 0.05), cap([0.33, 0.14, 0.82], [0.33, 0.14, 0.58], 0.04, 0.055)); m.add('#ffe08a', undefined, sph(-0.12, 0.37, 0.64, 0.02), sph(0.38, 0.16, 0.62, 0.02)); }
  if (!winter) for (const [x, y, z] of empty ? [[0.36, 0.42, 0.5]] : [[0.42, 0.34, 0.66], [0.02, 0.52, 0.42], [-0.3, 0.44, 0.9], [0.5, 0, 0.98]]) { m.add('#f6c945', undefined, ell(x, y, z, 0.055, 0.04, 0.04)); m.add('#3b2a26', undefined, ell(x + 0.025, y, z, 0.018, 0.043, 0.043)); m.add('#eaf6fb', undefined, ell(x - 0.01, y, z + 0.05, 0.03, 0.045, 0.02)); }
  return m;
}
export function crate(): Model {
  const m = new Model(); m.add('#c08a56', planks(0.12), cut(box(0, 0, 0.17, 0.38, 0.3, 0.16, 0.01), box(0, 0, 0.3, 0.33, 0.25, 0.12))); for (const x of [-0.37, 0.37]) for (const y of [-0.29, 0.29]) m.add(DARK, undefined, box(x, y, 0.19, 0.03, 0.03, 0.18));
  for (let i = 0; i < 15; i++) m.add(['#e0453f', '#e8a13c', '#e0453f', '#9cc24a', '#6b4bb0'][i % 5], undefined, sph(-0.25 + (i % 5) * 0.125, -0.17 + Math.floor(i / 5) * 0.17, 0.32 + h3(i, 1, 1) * 0.07, 0.085)); return m;
}
/** Alte Obstpresse mit Spindel, Holzkorb und Saftfass. */
export function press(): Model {
  const m = new Model(); m.add(STONE, stones(0.24), box(-0.15, -0.1, 0.1, 0.66, 0.62, 0.1, 0.03)); m.add(WOOD, planks(0.1), box(-0.15, -0.1, 0.28, 0.56, 0.52, 0.08, 0.02));
  m.add('#c08a56', (x, y) => (Math.floor((Math.atan2(y + 0.1, x + 0.15) / Math.PI) * 11) % 2 ? -1 : 0.3), cyl(-0.15, -0.1, 0.36, 0.86, 0.4)); m.add(IRON, undefined, torus(-0.15, -0.1, 0.46, 0.41, 0.03), torus(-0.15, -0.1, 0.76, 0.41, 0.03)); m.add('#c9483f', speckle(2, 0.06), ell(-0.15, -0.1, 0.86, 0.35, 0.35, 0.08)); m.add(WOOD, grain, cyl(-0.15, -0.1, 0.94, 1.04, 0.3));
  for (const s of [-1, 1]) m.add(DARK, grain, box(-0.15 + s * 0.56, -0.1, 0.92, 0.07, 0.08, 0.74)); m.add(DARK, grain, box(-0.15, -0.1, 1.68, 0.7, 0.1, 0.1, 0.02)); m.add(IRON, (_x, _y, z) => (Math.floor(z / 0.05) % 2 ? -1 : 0.4), cyl(-0.15, -0.1, 1.04, 2.02, 0.06)); m.add(WOOD, grain, cap([-0.55, -0.35, 1.98], [0.25, 0.15, 1.98], 0.045)); m.add(WOOD, undefined, sph(-0.55, -0.35, 1.98, 0.07), sph(0.25, 0.15, 1.98, 0.07));
  m.add(WOOD, undefined, cap([0.05, 0.4, 0.34], [0.16, 0.6, 0.3], 0.05)); m.add('#b07c4f', planks(0.12), cyl(0.2, 0.7, 0, 0.26, 0.2, 0.17)); m.add('#e8a13c', undefined, cyl(0.2, 0.7, 0.24, 0.265, 0.16)); m.add('#b07c4f', planks(0.14), cyl(0.72, 0.4, 0, 0.6, 0.24, 0.24)); m.add(IRON, undefined, torus(0.72, 0.4, 0.14, 0.235, 0.025), torus(0.72, 0.4, 0.46, 0.235, 0.025)); m.add('#d9a869', undefined, cyl(0.72, 0.4, 0.6, 0.62, 0.21)); return m;
}
export function boulder(kind: 'stone' | 'ore', empty: boolean, winter: boolean): Model {
  const m = new Model(), c = kind === 'ore' ? '#7d7a8c' : '#aeaaa8', tex = snowy(m, speckle(1, 0.08), winter);
  if (empty) { for (let i = 0; i < 9; i++) { const a = h3(i, 4, 2) * 6.28, r = 0.08 + h3(i, 5, 2) * 0.32; m.add(c, tex, lumpy(sph(Math.cos(a) * r, Math.sin(a) * r, 0.04, 0.055 + h3(i, 6, 1) * 0.05), 0.02, 8, i)); } return m; }
  m.add(c, tex, lumpy(box(-0.05, -0.05, 0.27, 0.32, 0.3, 0.27, 0.12), 0.07, 3.4, kind === 'ore' ? 5 : 1), lumpy(box(0.26, 0.24, 0.12, 0.16, 0.15, 0.13, 0.06), 0.04, 5));
  if (kind === 'ore') {
    for (const [x, y, z, a, b, h] of [[0.18, 0.18, 0.42, 0.5, 0.4, 0.3], [0.28, 0.02, 0.3, 0.8, 0, 0.24], [-0.05, 0.27, 0.28, 0, 0.8, 0.25], [0.02, 0.05, 0.56, 0.1, 0.2, 0.26], [0.34, 0.34, 0.2, 0.5, 0.5, 0.18]]) m.add(h > 0.25 ? '#ffc93f' : '#f5a53a', undefined, cap([x, y, z], [x + a * h, y + b * h, z + h * 0.75], 0.07, 0.015));
    m.lights.push([0.2, 0.2, 0.45, 22]);
  } else m.add('#6f6a70', undefined, cap([0.26, 0.05, 0.5], [0.3, 0.12, 0.3], 0.018), cap([0.3, 0.12, 0.3], [0.27, -0.06, 0.16], 0.016), cap([-0.2, 0.28, 0.42], [-0.12, 0.29, 0.22], 0.018));
  return m;
}
export function find(season: Season): Model {
  const m = new Model();
  if (season === 'spring') { m.add(GREEN, leaves(1.4, 0.05), torus(0, 0, 0.08, 0.24, 0.06)); for (let i = 0; i < 9; i++) { const a = i * 0.698; m.add([PINK, '#fff4e8', GOLD][i % 3], undefined, ell(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.14, 0.08, 0.08, 0.05)); } }
  else if (season === 'summer') { m.add('#e6cf9c', speckle(0.8), ell(0, 0, 0, 0.34, 0.3, 0.05)); for (let i = -3; i < 4; i++) m.add(i % 2 ? '#fbd3a6' : '#f5a978', undefined, cap([0.1, 0.1, 0.08], [0.1 - 0.26 * Math.cos(i * 0.36) + i * 0.05, 0.1 - 0.26 * Math.cos(i * 0.36) - i * 0.05, 0.3 - Math.abs(i) * 0.05], 0.05, 0.06)); m.add('#fffaf0', undefined, sph(0.14, 0.14, 0.1, 0.06)); }
  else if (season === 'autumn') pumpkin(m, 0, 0, 0.2, 0.24);
  else { m.add(SNOW, undefined, ell(0, 0, 0, 0.34, 0.3, 0.07)); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * 1.2566, k = Math.cos(a) * 0.26; m.add('#ffdf6e', undefined, cap([0, 0, 0.32], [k * 0.7, -k * 0.7, 0.32 + Math.sin(a) * 0.26], 0.1, 0.025)); } m.lights.push([0, 0, 0.32, 30]); }
  return m;
}
const pumpkin = (m: Model, x: number, y: number, z: number, r: number) => { for (let i = 0; i < 7; i++) { const a = i * 0.8976; m.add(i % 2 ? '#ee8a30' : '#f29a3e', undefined, ell(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, z, r * 0.62, r * 0.62, r * 0.85)); } m.add('#6f8a3c', undefined, cap([x, y, z + r * 0.7], [x + r * 0.2, y, z + r * 1.25], r * 0.14, r * 0.09)); };

// ---------- Ausstattung ----------
export function signpost(): Model {
  const m = new Model(); m.add(DARK, grain, cyl(0, 0, 0, 1.36, 0.07, 0.055)); m.add(DARK, undefined, sph(0, 0, 1.38, 0.08));
  const arrow = (z: number, s: number, c: string, dir: 1 | -1): Shape[] => { const p = (u: number, dz: number, o = 0.09): [number, number, number] => [u * 0.7 + o, -u * 0.7 + o, z + dz]; m.add(c, grain, rot(box(0.08 + dir * 0.05, 0.08 - dir * 0.05, z, s, 0.035, 0.11, 0.015), 'z', -Math.PI / 4, [0.08, 0.08, z])); return [cap(p(dir * s * 1.28, 0), p(dir * s * 0.95, 0), 0.03, 0.1)]; };
  m.add('#d9a869', undefined, ...arrow(1.12, 0.4, '#d9a869', 1), ...arrow(0.82, 0.36, '#c9935a', -1));
  m.add(MOSS, leaves(1.2, 0.05), lumpy(ell(0.02, 0.02, 0.02, 0.2, 0.18, 0.07), 0.03, 8)); return m;
}
export function campfire(): Model {
  const m = new Model(); for (let i = 0; i < 9; i++) { const a = i * 0.698; m.add(i % 2 ? '#a5a3a6' : '#8f8d92', speckle(0.9), lumpy(sph(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.06, 0.1), 0.02, 7, i)); }
  m.add('#4a3438', undefined, ell(0, 0, 0.01, 0.28, 0.28, 0.05)); for (const a of [0.3, 1.35, 2.4]) m.add('#8a5a3c', grain, cap([Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0.06], [-Math.cos(a) * 0.2, -Math.sin(a) * 0.2, 0.2], 0.05));
  m.add('#f0743a', undefined, uni(0.06, cap([0, 0, 0.16], [0.02, 0, 0.6], 0.17, 0.02), cap([0.1, -0.08, 0.14], [0.17, -0.12, 0.42], 0.1, 0.015), cap([-0.1, 0.08, 0.14], [-0.15, 0.1, 0.46], 0.1, 0.015))); m.add('#ffd76a', undefined, cap([0.1, 0.1, 0.16], [0.09, 0.1, 0.4], 0.1, 0.015));
  m.lights.push([0, 0, 0.35, 90]); m.smoke = [0, 0, 0.75]; return m;
}
export function tent(): Model {
  const m = new Model(), c2 = m.mat(CREAM);
  for (const s of [-1, 1]) m.add('#6fa58c', stripes('y', 0.5, () => c2), rot(box(s * 0.4, 0, 0.62, 0.035, 0.82, 0.78), 'y', -s * 0.56, [s * 0.4, 0, 0.62]));
  m.add('#3f3548', undefined, cut(rot(box(0, 0.74, 0.32, 0.52, 0.03, 0.52), 'y', Math.PI / 4, [0, 0.74, 0.32]), box(0, 0.74, -0.5, 1, 1, 0.5))); m.add('#7fb59c', undefined, cap([-0.34, 0.83, 0.75], [-0.62, 0.86, 0.06], 0.07, 0.12), cap([0.34, 0.83, 0.75], [0.62, 0.86, 0.06], 0.07, 0.12));
  m.add(DARK, grain, cap([0, -0.92, 1.28], [0, 0.95, 1.28], 0.045), cap([0, 0.86, 0], [0, 0.86, 1.4], 0.04)); m.add('#d9a066', undefined, cap([0, 0.86, 1.28], [0.1, 1.0, 0], 0.012)); m.add(RED, undefined, cap([0, 0.86, 1.42], [0.24, 0.8, 1.38], 0.07, 0.01)); m.add('#e8a94e', undefined, box(0, 0.85, 0.05, 0.3, 0.12, 0.05, 0.03)); m.lights.push([0, 0.8, 0.4, 44]); return m;
}
export function boat(): Model {
  const m = new Model(); m.noShadow = true; const hull = cut(ell(0, 0, 0.12, 0.92, 0.4, 0.34), box(0, 0, 0.62, 2, 2, 0.4), ell(0, 0, 0.24, 0.82, 0.31, 0.3), box(0, 0, -0.42, 2, 2, 0.38));
  m.add('#c9604a', boards(0.1), hull); m.add(CREAM, undefined, cut(ell(0, 0, 0.12, 0.95, 0.43, 0.36), box(0, 0, 0.62, 2, 2, 0.4), box(0, 0, -0.4, 2, 2, 0.54), ell(0, 0, 0.24, 0.84, 0.33, 0.6))); m.add(LIGHT, grain, box(-0.3, 0, 0.14, 0.1, 0.3, 0.03), box(0.25, 0, 0.14, 0.1, 0.3, 0.03), ell(0, 0, 0.0, 0.76, 0.27, 0.05));
  m.add(WOOD, grain, cap([-0.6, 0.12, 0.26], [0.5, 0.3, 0.27], 0.028), ell(0.6, 0.32, 0.27, 0.16, 0.06, 0.025)); return m;
}
export function cliff(winter: boolean, mine = false): Model {
  const m = new Model(), tex = snowy(m, (x, y, z, a, b, c) => stones(0.5)(x, y, z * 1.5, a, b, c) * 0.8 + (Math.floor(z / 0.36 + h3(x * 1.2, y * 1.2, 1) * 0.6) % 2 ? -0.35 : 0.25), winter), c = '#a89d94';
  const rocks = [[-1.0, -0.2, 0.75, 0.5, 0.72, 0.8], [-0.1, -0.35, 1.0, 0.62, 0.6, 1.02], [0.95, -0.25, 0.85, 0.54, 0.68, 0.88], [-0.55, 0.5, 0.35, 0.5, 0.42, 0.4], [0.6, 0.48, 0.42, 0.55, 0.44, 0.45]].map(([x, y, z, a, b, h], i) => lumpy(box(x, y, z, a, b, h, 0.14), 0.12, 1.9, i * 4));
  const hole = [box(0, 0.8, 0.5, 0.42, 0.9, 0.52), cap([0, -0.2, 0.95], [0, 1.8, 0.95], 0.42)];
  m.add(c, tex, ...(mine ? [...rocks.slice(0, 3), lumpy(box(0, 0.25, 0.85, 1.2, 0.6, 0.88, 0.14), 0.09, 2, 7)].map((r) => cut(r, ...hole)) : rocks));
  if (!winter) for (const [x, y, z] of mine ? [[-0.9, 0.3, 1.72], [0.9, 0.4, 1.7]] : [[-0.6, 0.55, 0.82], [0.7, 0.55, 0.95], [-0.1, -0.2, 2.06], [1.0, -0.1, 1.78]]) m.add(MOSS, leaves(1.3, 0.06), lumpy(ell(x, y, z, 0.32, 0.22, 0.08), 0.05, 6));
  for (const [x, y, r] of [[-1.3, 0.78, 0.13], [1.28, 0.8, 0.16], [mine ? 0.75 : 0.05, 0.9, 0.12]]) m.add(c, snowy(m, speckle(1), winter), lumpy(sph(x, y, r * 0.6, r), 0.03, 6));
  if (mine) {
    m.add('#33293a', undefined, box(0, 0.12, 0.6, 0.44, 0.04, 0.8)); for (const x of [-0.46, 0.46]) m.add(WOOD, grain, box(x, 0.9, 0.62, 0.075, 0.075, 0.62)); m.add(WOOD, grain, box(0, 0.92, 1.3, 0.64, 0.09, 0.09)); m.add(LIGHT, grain, box(0, 1.02, 1.3, 0.3, 0.03, 0.07));
    for (const x of [-0.2, 0.2]) m.add(IRON, undefined, box(x, 0.6, 0.05, 0.025, 0.42, 0.03)); for (const y of [0.3, 0.55, 0.8]) m.add(DARK, grain, box(0, y, 0.02, 0.32, 0.05, 0.025)); m.add(GOLD, undefined, ell(0.46, 1.03, 1.0, 0.07, 0.06, 0.1)); m.add(IRON, undefined, box(0.46, 1.03, 1.12, 0.06, 0.05, 0.02)); m.lights.push([0.46, 1.05, 1.0, 60]);
  }
  return m;
}
export function cart(): Model {
  const m = new Model(); for (const y of [-0.17, 0.17]) m.add(IRON, undefined, box(0, y, 0.03, 0.48, 0.02, 0.02)); for (const x of [-0.3, 0, 0.3]) m.add(DARK, grain, box(x, 0, 0.012, 0.045, 0.28, 0.02));
  m.add('#7d7889', boards(0.17), cut(box(0, 0, 0.38, 0.36, 0.25, 0.2, 0.03), box(0, 0, 0.58, 0.31, 0.2, 0.12))); m.add('#6a6577', undefined, box(0, 0, 0.56, 0.39, 0.28, 0.025)); for (const x of [-0.2, 0.2]) for (const y of [-0.2, 0.2]) m.add('#4a4452', undefined, rot(cyl(x, y, 0.1, 0.16, 0.1), 'x', Math.PI / 2, [x, y, 0.13]));
  for (let i = 0; i < 8; i++) m.add(i % 3 ? '#a5a0a8' : '#ffc93f', speckle(1), lumpy(sph(-0.22 + (i % 4) * 0.15, i < 4 ? -0.08 : 0.1, 0.6 + (i % 2) * 0.05, 0.1), 0.02, 8, i)); return m;
}
export function marker(): Model {
  const m = new Model(); m.add(STONE, stones(0.3), box(0, 0, 0.12, 0.24, 0.24, 0.13, 0.04)); m.add(CREAM, speckle(0.6), box(0, 0, 0.45, 0.13, 0.13, 0.26, 0.03)); m.add(RED, undefined, box(0, 0, 0.55, 0.137, 0.137, 0.06)); m.add(STONE, undefined, box(0, 0, 0.72, 0.17, 0.17, 0.035), sph(0, 0, 0.8, 0.09)); return m;
}

// ---------- Festwiese ----------
const lamp = (m: Model, x: number, y: number, z: number, c: string, r = 0.09) => { m.add(c, (_x, _y, zz) => (Math.floor((zz - z) / 0.04 + 50) % 2 ? -0.4 : 0.3), ell(x, y, z, r, r, r * 1.15)); m.add(DARK, undefined, cyl(x, y, z + r, z + r * 1.5, r * 0.45)); m.lights.push([x, y, z, 26]); };
const chain = (m: Model, a: [number, number, number], b: [number, number, number], n: number, lights = true) => { const p = (t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(t * Math.PI) * 0.18]; for (let i = 0; i < 6; i++) m.add(DARK, undefined, cap(p(i / 6), p((i + 1) / 6), 0.014)); for (let i = 0; i < n; i++) { const [x, y, z] = p((i + 0.5) / n), c = BUNT[i % 6]; if (lights) lamp(m, x, y, z - 0.1, c, 0.065); else m.add(c, undefined, cap([x, y, z - 0.02], [x, y, z - 0.16], 0.065, 0.008)); } };
export function festCenter(season: Season, rest: boolean): Model {
  const m = new Model(); m.add(STONE, stones(0.24), cyl(0, 0, 0, 0.16, 0.92, 0.88)); m.add('#cfc4b2', stones(0.3), cyl(0, 0, 0.16, 0.24, 0.72));
  if (rest) { m.add(WOOD, grain, cyl(0, 0, 0.2, 1.5, 0.08, 0.06)); m.add(GOLD, undefined, sph(0, 0, 1.55, 0.09)); m.add(GREEN, leaves(1.4, 0.07, season === 'winter' ? m.mat(SNOW) : 0), lumpy(torus(0, 0, 0.3, 0.42, 0.13), 0.04, 6)); if (season !== 'winter') for (let i = 0; i < 10; i++) m.add(BUNT[i % 6], undefined, sph(Math.cos(i * 0.628) * 0.45, Math.sin(i * 0.628) * 0.45, 0.43, 0.06)); return m; }
  if (season === 'spring') {
    m.add(CREAM, (x, y, z) => (Math.floor(z / 0.16 + Math.atan2(y, x) / 6.28) % 2 ? -1 : 0.2), cyl(0, 0, 0.2, 3.0, 0.075, 0.06)); m.add(GREEN, leaves(1.5, 0.06), lumpy(torus(0, 0, 2.62, 0.4, 0.1), 0.03, 7), lumpy(sph(0, 0, 3.05, 0.2), 0.04, 7));
    for (let i = 0; i < 12; i++) { const a = i * 0.5236; m.add(BUNT[i % 6], undefined, sph(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 2.66, 0.07)); if (i % 2) { const c = BUNT[(i >> 1) % 6], q = (t: number): [number, number, number] => [Math.cos(a + t * 0.5) * (0.4 + t * 0.48), Math.sin(a + t * 0.5) * (0.4 + t * 0.48), 2.55 - t * 2.3 + Math.sin(t * 3.14) * 0.1]; for (let k = 0; k < 6; k++) m.add(c, undefined, cap(q(k / 6), q((k + 1) / 6), 0.03)); } }
  } else if (season === 'summer') {
    m.add(WOOD, grain, cyl(0, 0, 0.2, 2.1, 0.09, 0.07)); sunHead(m, 0.1, 0.1, 2.2, 4.6, '#f9c735'); chain(m, [0, 0, 1.7], [0.95, -0.7, 0.75], 4); chain(m, [0, 0, 1.7], [-0.7, 0.95, 0.75], 4); for (let i = 0; i < 9; i++) m.add('#f6cf4a', undefined, sph(Math.cos(i * 0.698) * 0.6, Math.sin(i * 0.698) * 0.6, 0.28, 0.09));
  } else if (season === 'autumn') {
    m.add('#e3bd58', (x, y, z) => speckle(1.6, 0.05)(x, y, z, 0, 0, 0) + (Math.floor(z / 0.16) % 3 ? 0 : -0.8), box(-0.3, 0.05, 0.46, 0.36, 0.3, 0.24, 0.05), box(0.33, -0.25, 0.46, 0.3, 0.34, 0.24, 0.05), box(0, -0.1, 0.92, 0.34, 0.3, 0.22, 0.05)); for (const [x, y, z, r] of [[0.42, 0.38, 0.4, 0.24], [-0.1, 0.62, 0.34, 0.17], [0.66, 0.05, 0.34, 0.16], [0.02, -0.02, 1.32, 0.24], [-0.4, 0.1, 0.83, 0.15]]) pumpkin(m, x, y, z, r);
    for (let i = -2; i < 3; i++) for (let k = 0; k < 3; k++) m.add('#f0cd62', undefined, cap([i * 0.05 - 0.3, -0.35 - i * 0.03, 0.9], [i * 0.16 - 0.3, -0.4 - i * 0.1, 1.75 + k * 0.1], 0.03, 0.055)); m.add(RED, undefined, torus(-0.3, -0.36, 1.2, 0.12, 0.04));
  } else {
    const snow = m.mat(SNOW); for (let i = 0; i < 5; i++) { const z = 0.35 + i * 0.5, r = 0.84 - i * 0.15; m.add('#3f7f58', leaves(1.6, 0.08, snow), lumpy(cyl(0, 0, z, z + 0.75, r, 0.05), 0.07, 6, i * 3)); for (let k = 0; k < 7; k++) { const a = k * 0.9 + i * 0.4 - 0.6; m.add(BUNT[(k + i) % 6], undefined, sph(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, z + 0.08, 0.06)); if ((k + i) % 2) m.lights.push([Math.cos(a) * r, Math.sin(a) * r, z + 0.08, 18]); } }
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * 1.2566, k = Math.cos(a) * 0.24; m.add('#ffdf6e', undefined, cap([0, 0, 3.2], [k * 0.7, -k * 0.7, 3.2 + Math.sin(a) * 0.24], 0.09, 0.025)); } m.lights.push([0, 0, 3.2, 70]);
  }
  return m;
}
export function festStall(season: Season): Model {
  const m = new Model(), cream = m.mat(CREAM), c = { spring: '#e88fb0', summer: '#f0a53c', autumn: '#c9583f', winter: '#4f7fb8' }[season];
  m.add(WOOD, planks(0.2), box(0, 0.42, 0.42, 1.3, 0.3, 0.4)); m.add(LIGHT, grain, box(0, 0.45, 0.85, 1.38, 0.38, 0.045)); m.add(DARK, planks(0.22), box(0, -0.72, 0.85, 1.3, 0.05, 0.85)); for (const x of [-1.3, 1.3]) for (const y of [-0.7, 0.72]) m.add(DARK, grain, cyl(x, y, 0, 1.72, 0.055));
  m.add(c, stripes('x', 0.46, () => cream), rot(box(0, 0.05, 1.86, 1.48, 0.98, 0.05), 'x', -0.3, [0, 0.05, 1.86])); for (let i = 0; i < 13; i++) m.add(i % 2 ? c : CREAM, undefined, cap([-1.38 + i * 0.23, 0.98, 1.57], [-1.38 + i * 0.23, 1.0, 1.44], 0.11, 0.07)); chain(m, [-1.35, 1.05, 1.42], [1.35, 1.05, 1.42], 7);
  m.add('#8f5b3c', undefined, box(-0.9, 0.46, 0.93, 0.26, 0.24, 0.07)); for (const [x, y] of [[-1, 0.4], [-0.84, 0.52], [-0.98, 0.58], [-0.8, 0.36]]) m.add(RED, undefined, sph(x, y, 1.03, 0.09)); m.add('#d08c42', undefined, cap([-0.35, 0.5, 0.97], [-0.1, 0.42, 0.97], 0.1), cap([-0.3, 0.68, 0.96], [-0.05, 0.62, 0.96], 0.085)); m.add(GOLD, undefined, cyl(0.4, 0.5, 0.88, 1.12, 0.12)); m.add(CREAM, undefined, cyl(0.4, 0.5, 1.12, 1.17, 0.13)); pumpkin(m, 0.95, 0.5, 1.02, 0.17);
  m.add(CREAM, undefined, box(0, 0.74, 0.45, 0.34, 0.03, 0.2, 0.02)); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * 1.2566; m.add(GOLD, undefined, cap([0, 0.79, 0.45], [Math.cos(a) * 0.14, 0.79, 0.45 + Math.sin(a) * 0.14], 0.055, 0.015)); } return m;
}
export function stage(): Model {
  const m = new Model(); m.add(WOOD, planks(0.24), box(0, 0.1, 0.2, 1.9, 1.3, 0.2)); m.add(LIGHT, (x, y) => (Math.floor(y / 0.18 + 9) !== Math.floor((y + 0.025) / 0.18 + 9) ? -1 : (h3(Math.floor(y / 0.18), 1, 1) - 0.5) * 0.9) + x * 0, box(0, 0.1, 0.42, 1.95, 1.35, 0.04)); m.add(STONE, stones(0.2), box(1.2, 1.44, 0.1, 0.4, 0.08, 0.1));
  for (const x of [-1.8, 1.8]) m.add(DARK, grain, box(x, -1.15, 1.5, 0.08, 0.08, 1.1), box(x, 1.2, 1.35, 0.06, 0.06, 0.9)); m.add('#a8404e', (x) => Math.sin(x * 16) * 0.9, box(0, -1.18, 1.5, 1.72, 0.05, 1.0)); m.add('#c75560', undefined, box(0, -1.08, 2.42, 1.85, 0.08, 0.16)); for (let i = 0; i < 9; i++) m.add('#c75560', undefined, cap([-1.6 + i * 0.4, -1.05, 2.3], [-1.6 + i * 0.4, -1.05, 2.2], 0.19, 0.1)); m.add(GOLD, undefined, box(0, -0.99, 2.55, 1.85, 0.03, 0.03));
  chain(m, [-1.8, -1.1, 2.5], [-1.8, 1.2, 2.22], 5); chain(m, [1.8, -1.1, 2.5], [1.8, 1.2, 2.22], 5); chain(m, [-1.8, 1.2, 2.22], [1.8, 1.2, 2.22], 8, false);
  m.add('#c9773f', undefined, ell(-0.9, -0.5, 0.75, 0.26, 0.13, 0.26), ell(-0.9, -0.5, 1.08, 0.19, 0.11, 0.19)); m.add(DARK, undefined, cap([-0.9, -0.46, 1.1], [-0.9, -0.46, 1.75], 0.035)); m.add('#d9544a', undefined, cyl(0.9, -0.4, 0.46, 0.85, 0.26)); m.add(CREAM, undefined, cyl(0.9, -0.4, 0.85, 0.89, 0.27)); m.add(LIGHT, undefined, box(0, -0.3, 0.62, 0.2, 0.16, 0.16, 0.02)); return m;
}
export function garland(): Model {
  const m = new Model(); m.add(DARK, grain, cyl(0, 0, 0, 1.9, 0.065, 0.05)); m.add(WOOD, grain, cap([-0.34, 0.34, 1.75], [0.34, -0.34, 1.75], 0.04)); m.add(GOLD, undefined, sph(0, 0, 1.95, 0.07)); for (const [i, u] of [-0.34, -0.13, 0.13, 0.34].entries()) { m.add(DARK, undefined, cap([u, -u, 1.72], [u, -u, 1.5], 0.01)); lamp(m, u, -u, 1.4 - (i % 3 ? 0.08 : 0), BUNT[i], 0.095); } m.add(GREEN, leaves(1.4, 0.05), lumpy(torus(0, 0, 0.1, 0.13, 0.08), 0.03, 7)); return m;
}
export function festTable(): Model {
  const m = new Model(); m.add(LIGHT, grain, box(0, 0, 0.5, 0.9, 0.26, 0.04)); m.add(CREAM, undefined, box(0, 0, 0.54, 0.92, 0.16, 0.015)); for (const x of [-0.7, 0.7]) m.add(WOOD, grain, box(x, 0, 0.25, 0.05, 0.18, 0.25)); for (const y of [-0.42, 0.42]) { m.add(WOOD, grain, box(0, y, 0.26, 0.88, 0.09, 0.03)); for (const x of [-0.65, 0.65]) m.add(DARK, grain, box(x, y, 0.12, 0.04, 0.07, 0.12)); }
  m.add('#d08c42', undefined, cap([-0.62, 0.02, 0.62], [-0.45, -0.02, 0.62], 0.075)); m.add('#7fcadb', undefined, cyl(-0.15, 0, 0.55, 0.72, 0.065)); m.add(PINK, undefined, sph(-0.15, 0, 0.82, 0.07)); m.add(GOLD, undefined, sph(-0.08, 0.05, 0.78, 0.05)); m.add('#f3e3c4', undefined, cyl(0.2, 0, 0.55, 0.57, 0.14)); m.add(RED, undefined, sph(0.17, 0, 0.6, 0.05), sph(0.25, 0.03, 0.6, 0.05)); m.add('#e8a94e', undefined, cyl(0.58, 0.04, 0.55, 0.7, 0.055), cyl(0.7, -0.08, 0.55, 0.7, 0.055)); m.add('#fffaf0', undefined, sph(0.58, 0.04, 0.72, 0.05), sph(0.7, -0.08, 0.72, 0.05)); return m;
}

// ---------- Festschmuck ----------
export const DECO: Record<string, () => Model> = {
  blossom_arch: () => { const m = new Model(), arc: Shape[] = []; for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, u = Math.cos(a) * 0.4; arc.push(sph(u * 0.98, -u * 0.98, 0.75 + Math.sin(a) * 0.62, 0.13)); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) arc.push(sph(s * 0.39, -s * 0.39, 0.08 + i * 0.2, 0.12)); m.add(GREEN, leaves(1.6, 0.06), lumpy(uni(0.08, ...arc), 0.04, 7)); arc.forEach((s, i) => { for (let k = 0; k < 2; k++) m.add([PINK, '#fff4f0', '#f7c0d8'][(i + k) % 3], undefined, sph(s.c[0] + 0.09 + (h3(i, k, 1) - 0.5) * 0.12, s.c[1] + 0.09 + (h3(i, k, 2) - 0.5) * 0.12, s.c[2] + (h3(i, k, 3) - 0.4) * 0.16, 0.055)); }); return m; },
  beehive: () => { const m = new Model(); m.add(WOOD, grain, box(0, 0, 0.26, 0.32, 0.32, 0.03)); for (const [x, y] of [[-0.24, 0.24], [0.24, 0.24], [0.24, -0.24]]) m.add(DARK, undefined, cyl(x, y, 0, 0.26, 0.04)); for (let i = 0; i < 6; i++) m.add('#e9b94e', grain, torus(0, 0, 0.35 + i * 0.1, [0.21, 0.24, 0.23, 0.2, 0.14, 0.06][i], 0.07)); m.add('#e9b94e', undefined, ell(0, 0, 0.55, 0.22, 0.22, 0.34)); m.add('#4a3438', undefined, ell(0.2, 0.2, 0.36, 0.08, 0.08, 0.07)); for (const [x, y, z] of [[0.4, 0.1, 0.62], [0.05, 0.42, 0.85], [0.42, 0.36, 0.45]]) { m.add('#f6c945', undefined, ell(x, y, z, 0.05, 0.035, 0.035)); m.add('#3b2a26', undefined, ell(x + 0.03, y, z, 0.02, 0.037, 0.037)); m.add('#eaf4fb', undefined, ell(x, y, z + 0.05, 0.03, 0.03, 0.03)); } return m; },
  parasol: () => { const m = new Model(), cream = m.mat(CREAM); m.add(CREAM, undefined, cyl(0, 0, 0, 1.35, 0.03)); m.add('#ef8a4e', (x, y) => { if (Math.floor((Math.atan2(y, x) / 6.283 + 1) * 8) % 2) { T.m = cream; } return 0; }, cut(cyl(0, 0, 1.12, 1.5, 0.62, 0.03), cyl(0, 0, 1.05, 1.42, 0.58, 0.0))); m.add(GOLD, undefined, sph(0, 0, 1.53, 0.05)); m.add('#5fb4c9', undefined, rot(box(0.1, 0.24, 0.2, 0.34, 0.16, 0.03, 0.02), 'y', -0.25, [0.1, 0.24, 0.2])); m.add(LIGHT, undefined, box(-0.12, 0.24, 0.08, 0.03, 0.14, 0.08), box(0.3, 0.24, 0.1, 0.03, 0.14, 0.1)); m.add(RED, undefined, sph(0.32, -0.26, 0.11, 0.11)); m.add(CREAM, undefined, ell(0.36, -0.22, 0.17, 0.05, 0.05, 0.05)); return m; },
  lampion: () => { const m = new Model(); m.add(DARK, grain, cyl(0, 0, 0, 1.55, 0.055, 0.045)); m.add(DARK, undefined, cap([0, 0, 1.5], [0.28, -0.28, 1.56], 0.03), cap([0, 0, 1.3], [-0.26, 0.26, 1.36], 0.03)); lamp(m, 0.28, -0.28, 1.28, RED, 0.19); lamp(m, -0.26, 0.26, 1.08, GOLD, 0.17); lamp(m, 0.05, 0.05, 0.75, '#7dbb4e', 0.12); m.add(STONE, stones(0.2), cyl(0, 0, 0, 0.1, 0.17)); return m; },
  pumpkins: () => { const m = new Model(); pumpkin(m, -0.16, -0.1, 0.24, 0.26); pumpkin(m, 0.24, 0.08, 0.17, 0.19); pumpkin(m, -0.06, 0.3, 0.12, 0.14); pumpkin(m, 0.02, -0.02, 0.54, 0.16); m.add(GREEN, leaves(1.2, 0.05), ell(-0.34, 0.2, 0.05, 0.12, 0.1, 0.05), ell(0.3, -0.24, 0.06, 0.12, 0.1, 0.05)); return m; },
  harvest_crown: () => { const m = new Model(); m.add(WOOD, grain, cyl(0, 0, 0, 1.5, 0.06, 0.05)); m.add('#e9b949', leaves(1.6, 0.05), lumpy(torus(0, 0, 0.95, 0.36, 0.09), 0.03, 8)); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; for (let k = 0; k < 4; k++) { const q = (t: number): [number, number, number] => [Math.cos(a) * 0.36 * Math.cos(t), Math.sin(a) * 0.36 * Math.cos(t), 0.95 + 0.52 * Math.sin(t)]; m.add('#f0cd62', leaves(1.4, 0.05), cap(q(k * 0.39), q((k + 1) * 0.39), 0.055)); } } for (let i = 0; i < 8; i++) m.add([RED, '#ee8a30', '#7a4fb0'][i % 3], undefined, sph(Math.cos(i * 0.785) * 0.42, Math.sin(i * 0.785) * 0.42, 0.98, 0.055)); for (const s of [-1, 1]) m.add(RED, undefined, cap([0.26 + s * 0.05, 0.26 - s * 0.05, 0.9], [0.27 + s * 0.09, 0.27 - s * 0.09, 0.5], 0.035)); return m; },
  snowman: () => { const m = new Model(); m.add(SNOW, speckle(0.5, 0.08), sph(0, 0, 0.24, 0.29), sph(0, 0, 0.62, 0.21), sph(0, 0, 0.93, 0.16)); m.add('#3b3546', undefined, cyl(0, 0, 1.03, 1.07, 0.18), cyl(0, 0, 1.05, 1.26, 0.12), sph(0.14, 0.05, 0.97, 0.026), sph(0.05, 0.14, 0.97, 0.026), sph(0.15, 0.15, 0.68, 0.028), sph(0.155, 0.155, 0.57, 0.028)); m.add('#ee8a30', undefined, cap([0.1, 0.1, 0.92], [0.23, 0.23, 0.9], 0.03, 0.008)); m.add(RED, undefined, torus(0, 0, 0.8, 0.15, 0.045), cap([0.13, 0.1, 0.78], [0.19, 0.14, 0.58], 0.045)); m.add(DARK, undefined, cap([0.14, -0.14, 0.66], [0.36, -0.36, 0.84], 0.02), cap([-0.14, 0.14, 0.66], [-0.36, 0.36, 0.8], 0.02)); return m; },
  fairy_tree: () => { const m = new Model(), snow = m.mat(SNOW); m.add('#b5564a', undefined, cyl(0, 0, 0, 0.24, 0.17, 0.21)); for (let i = 0; i < 4; i++) { const z = 0.24 + i * 0.3, r = 0.44 - i * 0.09; m.add('#3f7f58', leaves(1.6, 0.07, snow), lumpy(cyl(0, 0, z, z + 0.46, r, 0.04), 0.05, 7, i * 3)); for (let k = 0; k < 5; k++) { const a = k * 0.8 + i * 0.5 - 0.7; m.add(k % 2 ? '#ffe07a' : BUNT[(k + i) % 6], undefined, sph(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, z + 0.05, 0.042)); if (k % 2) m.lights.push([Math.cos(a) * r, Math.sin(a) * r, z + 0.05, 14]); } } m.add('#ffdf6e', undefined, sph(0, 0, 1.6, 0.08)); m.lights.push([0, 0, 1.6, 34]); return m; },
};
