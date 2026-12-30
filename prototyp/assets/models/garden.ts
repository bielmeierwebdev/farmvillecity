/** Zäune aus Stein und Grün, Beetblumen und Schmuck für den Garten. */
import type { Season } from '@fl/shared';
import { Model, T } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, rot, sph, torus, uni, type Shape } from '../sdf';
import { boards, grain, leaves, planks, shingles, speckle, stones } from '../tex';

const WOOD = '#c08a56', DARK = '#6f4a33', STONE = '#a9a39a', IRON = '#5a5566', GREEN = '#5f9a4c', SNOW = '#f4f8fc', CREAM = '#fdf3df', GOLD = '#f2c14e';
/** Bauteile vom Pfosten in der Mitte zu den verbundenen Seiten, Maske wie beim Zaun. */
const arms = (mask: number, half: number, z: number, hz: number, r = 0.02): Shape[] => [[0, -1], [1, 0], [0, 1], [-1, 0]].flatMap(([a, b], i) => (mask & (1 << i) ? [box(a * 0.26, b * 0.26, z, a ? 0.27 : half, b ? 0.27 : half, hz, r)] : []));
export function stoneWall(mask: number): Model {
  const m = new Model();
  m.add(STONE, stones(0.17), box(0, 0, 0.19, 0.17, 0.17, 0.19, 0.03), ...arms(mask, 0.13, 0.16, 0.16)); m.add('#c3bdb2', speckle(0.8, 0.06), box(0, 0, 0.4, 0.2, 0.2, 0.04, 0.02), ...arms(mask, 0.16, 0.345, 0.03));
  if (mask % 3 === 1) m.add('#7cae52', leaves(1.2, 0.05), lumpy(ell(0.1, 0.12, 0.05, 0.1, 0.08, 0.07), 0.02, 9));
  return m;
}
export function hedge(mask: number, s: 'spring' | 'autumn' | 'winter'): Model {
  const m = new Model(), body = uni(0.05, box(0, 0, 0.27, 0.2, 0.2, 0.27, 0.07), ...arms(mask, 0.18, 0.26, 0.24, 0.06));
  m.add(s === 'autumn' ? '#b58a3f' : s === 'winter' ? '#6d8f68' : '#5a9a4a', leaves(1.7, 0.06), lumpy(body, 0.035, 8));
  if (s === 'winter') m.add(SNOW, speckle(0.4, 0.08), lumpy(uni(0.05, box(0, 0, 0.54, 0.17, 0.17, 0.03, 0.02), ...arms(mask, 0.14, 0.51, 0.03)), 0.02, 7));
  else for (let i = 0; i < 4; i++) m.add(s === 'autumn' ? '#d9803a' : '#8fc46a', undefined, sph((h3(i, mask, 1) - 0.5) * 0.34, (h3(i, mask, 2) - 0.5) * 0.34, 0.5 + h3(i, mask, 3) * 0.06, 0.035));
  return m;
}
const cold = (m: Model) => m.add(SNOW, undefined, ell(0, 0, 0, 0.36, 0.32, 0.06));
export function bed(kind: 'sun' | 'lavender' | 'rose', season: Season): Model {
  const m = new Model(), w = season === 'winter'; if (w) cold(m);
  const n = kind === 'sun' ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 0.5, r = kind === 'sun' ? 0.24 : 0.08 + 0.26 * Math.sqrt(i / n), x = Math.cos(a) * r, y = Math.sin(a) * r, h = (kind === 'sun' ? 0.62 + h3(i, 1, 7) * 0.22 : 0.3 + h3(i, 1, 7) * 0.1) * (w ? 0.45 : 1);
    m.add(w ? '#8f8a66' : '#5f9f4a', undefined, cap([x, y, 0], [x + 0.02, y, h], 0.022)); if (w) continue;
    if (kind === 'sun') { m.add('#6fae4c', undefined, ell(x + 0.09, y, h * 0.5, 0.09, 0.05, 0.025), ell(x - 0.07, y + 0.05, h * 0.38, 0.09, 0.05, 0.025)); m.add(season === 'autumn' ? '#e0a02e' : '#f7c62f', undefined, ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => sph(x + 0.05 + Math.cos(k * 0.785) * 0.085 * 0.7, y + 0.05 - Math.cos(k * 0.785) * 0.085 * 0.7, h + Math.sin(k * 0.785) * 0.1, 0.045))); m.add('#6f4a33', speckle(1, 0.03), sph(x + 0.075, y + 0.075, h + 0.005, 0.065)); }
    else if (kind === 'lavender') m.add(i % 2 ? '#9a7fd0' : '#b59ae0', speckle(1.6, 0.03), cap([x + 0.02, y, h * 0.62], [x + 0.03, y, h + 0.08], 0.042, 0.022));
    else { m.add('#4f8a45', leaves(1.4, 0.05), ell(x, y, h * 0.55, 0.13, 0.13, 0.12)); m.add(['#d8435a', '#f29ac0', '#f7e8d4'][i % 3], undefined, sph(x + 0.03, y + 0.03, h + 0.02, 0.062)); m.add(['#a8304a', '#d9709c', '#e6cfae'][i % 3], undefined, sph(x + 0.055, y + 0.055, h + 0.05, 0.025)); }
  }
  return m;
}
/** Rasensprenger: Fuß, Rohr und drehbare Arme mit Düsen. Je besser, desto mehr Arme. */
const sprinkler = (metal: string, light: string, arms: number) => () => {
  const m = new Model(); m.add(STONE, stones(0.2), cyl(0, 0, 0, 0.09, 0.27, 0.23)); m.add(metal, undefined, cyl(0, 0, 0.09, 0.15, 0.15, 0.12), cyl(0, 0, 0.12, 0.5, 0.05)); m.add(light, undefined, torus(0, 0, 0.3, 0.06, 0.022), sph(0, 0, 0.56, 0.085));
  for (let i = 0; i < arms; i++) { const a = i * Math.PI * 2 / arms + (arms === 2 ? -0.7 : 0.4), u = Math.cos(a), v = Math.sin(a); m.add(metal, undefined, cap([0, 0, 0.53], [u * 0.25, v * 0.25, 0.58], 0.034)); m.add(light, undefined, cap([u * 0.25, v * 0.25, 0.58], [u * 0.28, v * 0.28, 0.67], 0.045, 0.032)); }
  return m;
};
export const GARDEN: Record<string, () => Model> = {
  sprinkler: sprinkler('#c4713f', '#f0a56c', 2), sprinkler_steel: sprinkler('#7f93ab', '#d3e0ea', 3), sprinkler_gold: sprinkler('#d99a2b', '#ffdf7a', 4),
  bird_bath: () => { const m = new Model(); m.add(STONE, speckle(0.8, 0.06), cyl(0, 0, 0, 0.08, 0.24), cyl(0, 0, 0.08, 0.5, 0.1, 0.07), cut(cyl(0, 0, 0.5, 0.64, 0.16, 0.32), cyl(0, 0, 0.58, 0.9, 0.26))); m.add('#6fc0dc', undefined, cyl(0, 0, 0.56, 0.6, 0.27)); m.add('#5b8bc9', undefined, ell(0.2, -0.16, 0.73, 0.1, 0.075, 0.075), sph(0.27, -0.1, 0.81, 0.055), cap([0.13, -0.22, 0.74], [0.02, -0.32, 0.8], 0.03, 0.015)); m.add('#f0a35a', undefined, cap([0.31, -0.06, 0.8], [0.35, -0.02, 0.79], 0.018, 0.006), ell(0.25, -0.1, 0.71, 0.06, 0.055, 0.05)); return m; },
  windwheel: () => { const m = new Model(); m.add(CREAM, undefined, cyl(0, 0, 0, 1.05, 0.028)); const C = ['#d9544a', GOLD, '#5b8bc9', '#7dbb4e', '#f29ac0', '#f0953c']; C.forEach((c, i) => { const a = i * 1.047 + 0.2, u = Math.cos(a), v = Math.sin(a), p = (r: number, k: number): [number, number, number] => [0.05 + r * (u * 0.7 - v * k * 0.7), 0.05 - r * (u * 0.7 - v * k * 0.7), 1.05 + r * (v + u * k)]; m.add(c, undefined, cap(p(0.08, 0), p(0.27, 0.12), 0.03, 0.085)); }); m.add(GOLD, undefined, sph(0.09, 0.09, 1.05, 0.05)); return m; },
  log_pile: () => { const m = new Model(); for (const x of [-0.4, 0.4]) m.add(DARK, grain, box(x, 0, 0.3, 0.03, 0.05, 0.3)); [[0, 4], [1, 3], [2, 2]].forEach(([r, n]) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.19, z = 0.1 + r * 0.165; m.add('#8a5f42', grain, cap([x, -0.2, z], [x, 0.2, z], 0.092)); m.add('#edcb96', (a, _b, c) => (Math.floor(Math.hypot(a - x, c - z) / 0.03) % 2 ? -0.7 : 0.2), ell(x, 0.28, z, 0.08, 0.025, 0.08)); } }); return m; },
  rooster: () => { const m = new Model(); m.add(STONE, stones(0.2), box(0, 0, 0.12, 0.26, 0.26, 0.12, 0.02)); m.add(STONE, undefined, box(0, 0, 0.27, 0.2, 0.2, 0.03, 0.01)); const G = '#e0ab3c'; m.add(G, undefined, uni(0.06, ell(0, 0, 0.58, 0.2, 0.13, 0.15), cap([0.12, 0, 0.66], [0.19, 0, 0.86], 0.075, 0.055)), cap([0, 0, 0.3], [0, 0, 0.46], 0.03), sph(0.2, 0, 0.92, 0.075)); for (const [a, z] of [[-0.3, 0.95], [-0.38, 0.8], [-0.36, 0.63]]) m.add(G, undefined, cap([-0.13, 0, 0.64], [a, 0, z], 0.05, 0.035)); m.add('#d2574c', undefined, sph(0.16, 0, 1.0, 0.035), sph(0.21, 0, 1.02, 0.035), sph(0.26, 0.01, 0.84, 0.028)); m.add('#f0a35a', undefined, cap([0.26, 0, 0.92], [0.33, 0, 0.9], 0.028, 0.008)); m.add('#3b3546', undefined, sph(0.225, 0.065, 0.94, 0.017)); return m; },
  picnic: () => { const m = new Model(), cream = m.mat(CREAM); for (const x of [-0.55, 0.55]) m.add(WOOD, grain, cap([x, -0.42, 0], [x, 0.2, 0.52], 0.04), cap([x, 0.42, 0], [x, -0.2, 0.52], 0.04), box(x, 0, 0.27, 0.035, 0.66, 0.035)); m.add(WOOD, planks(0.16), box(0, 0, 0.55, 0.8, 0.34, 0.03), box(0, -0.62, 0.31, 0.8, 0.12, 0.025), box(0, 0.62, 0.31, 0.8, 0.12, 0.025)); m.add('#d9544a', (x, y) => { if ((Math.floor(x / 0.11) + Math.floor(y / 0.11)) % 2) T.m = cream; return 0; }, box(0, 0, 0.59, 0.42, 0.36, 0.014)); m.add('#c99a62', boards(0.05), cut(cyl(-0.12, 0, 0.6, 0.74, 0.12, 0.15), cyl(-0.12, 0, 0.66, 1, 0.12))); m.add('#7dbb4e', undefined, sph(-0.16, 0.02, 0.73, 0.055)); m.add('#d8433c', undefined, sph(-0.07, -0.03, 0.73, 0.055)); m.add('#f0a04b', undefined, sph(-0.1, 0.06, 0.74, 0.05)); m.add('#8ccfdc', undefined, cyl(0.2, 0.05, 0.6, 0.76, 0.05, 0.04)); m.add(CREAM, undefined, cyl(0.12, -0.18, 0.6, 0.62, 0.1), cyl(0.3, 0.22, 0.6, 0.62, 0.1)); return m; },
  swing: () => { const m = new Model(); for (const x of [-0.84, 0.84]) m.add(WOOD, grain, cap([x, -0.32, 0], [x, -0.04, 1.42], 0.04), cap([x, 0.3, 0], [x, -0.04, 1.42], 0.04)); m.add(WOOD, grain, cap([-0.86, -0.04, 1.42], [0.86, -0.04, 1.42], 0.04)); for (const x of [-0.6, 0.6]) m.add(IRON, undefined, cap([x, 0.14, 0.36], [x, -0.02, 1.4], 0.014), cap([x, -0.18, 0.62], [x, -0.05, 1.4], 0.014)); m.add(WOOD, boards(0.09), box(0, 0, 0.33, 0.64, 0.19, 0.025), box(0, -0.2, 0.55, 0.64, 0.025, 0.15)); m.add(CREAM, undefined, box(0, 0.01, 0.37, 0.58, 0.16, 0.025, 0.02)); m.add('#ef8a4e', shingles('x', 0.5, 0.05), rot(box(0, -0.2, 1.52, 0.98, 0.24, 0.02), 'x', 0.3, [0, -0.04, 1.56]), rot(box(0, 0.12, 1.52, 0.98, 0.24, 0.02), 'x', -0.3, [0, -0.04, 1.56])); return m; },
  // Räder an den Längsseiten, Deichsel nach rechts
};
export function flowerCart(s: Season): Model {
  const m = new Model(), w = s === 'winter';
  m.add(WOOD, planks(0.12), cut(box(-0.1, 0, 0.42, 0.62, 0.3, 0.15), box(-0.1, 0, 0.5, 0.56, 0.24, 0.15))); m.add(WOOD, grain, cap([0.5, 0.2, 0.34], [0.92, 0.2, 0.44], 0.028), cap([0.5, -0.2, 0.34], [0.92, -0.2, 0.44], 0.028), cap([0.88, -0.22, 0.43], [0.88, 0.22, 0.43], 0.025), box(0.42, 0.2, 0.14, 0.025, 0.025, 0.14));
  for (const y of [-0.35, 0.35]) { const t = rot(torus(0, 0, 0, 0.22, 0.035), 'x', Math.PI / 2); m.add(DARK, undefined, { ...t, c: [-0.32, y, 0.25] as [number, number, number], f: (a, b, c) => t.f(a + 0.32, b - y, c - 0.25) }, cap([-0.5, y, 0.25], [-0.14, y, 0.25], 0.02), cap([-0.32, y, 0.07], [-0.32, y, 0.43], 0.02), sph(-0.32, y, 0.25, 0.05)); }
  m.add(w ? SNOW : GREEN, w ? speckle(0.4, 0.08) : leaves(1.4, 0.06), lumpy(ell(-0.1, 0, 0.56, 0.54, 0.23, 0.12), 0.03, 8));
  if (!w) { const C = s === 'autumn' ? ['#e0803a', '#c4553c', GOLD, '#a8567a'] : ['#e8708a', GOLD, '#8a7fd0', '#fff3e0']; for (let i = 0; i < 16; i++) m.add(C[i % 4], undefined, sph(-0.55 + (i % 8) * 0.13, (i < 8 ? 0.12 : -0.08) + (h3(i, 1, 9) - 0.5) * 0.1, 0.67 + h3(i, 2, 9) * 0.06, 0.055)); }
  return m;
}
export function roseArch(s: Season): Model {
  const m = new Model(), w = s === 'winter', arc: Shape[] = [], P = (a: number): [number, number, number] => [Math.cos(a) * 0.4, -Math.cos(a) * 0.4, 0.85 + Math.sin(a) * 0.5];
  for (const k of [-1, 1]) for (const d of [-0.09, 0.09]) m.add(CREAM, undefined, cyl(k * 0.4 + d, -k * 0.4 + d, 0, 0.88, 0.026));
  for (let i = 0; i < 10; i++) for (const d of [-0.09, 0.09]) { const a = P((i / 10) * Math.PI), b = P(((i + 1) / 10) * Math.PI); m.add(CREAM, undefined, cap([a[0] + d, a[1] + d, a[2]], [b[0] + d, b[1] + d, b[2]], 0.026)); }
  for (const k of [-1, 1]) for (const z of [0.25, 0.5, 0.75]) m.add(CREAM, undefined, cap([k * 0.4 - 0.09, -k * 0.4 - 0.09, z], [k * 0.4 + 0.09, -k * 0.4 + 0.09, z], 0.018));
  for (let i = 0; i <= 12; i++) { const [x, y, z] = P((i / 12) * Math.PI); arc.push(sph(x, y, z, w ? 0.05 : 0.11)); } for (const k of [-1, 1]) for (let i = 0; i < 5; i++) arc.push(sph(k * 0.4, -k * 0.4, 0.1 + i * 0.17, w ? 0.045 : 0.1));
  m.add(w ? SNOW : s === 'autumn' ? '#a8944a' : '#4f8f45', w ? undefined : leaves(1.6, 0.05), lumpy(uni(0.05, ...arc), 0.03, 8));
  if (!w) for (let i = 0; i < 17; i++) { const top = i < 9, [x, y, z] = top ? P(((i + 0.5) / 9) * Math.PI) : [i % 2 ? 0.4 : -0.4, i % 2 ? -0.4 : 0.4, 0.12 + (i - 9) * 0.09]; m.add(['#d8435a', '#f29ac0', '#f7e8d4'][i % 3], undefined, sph(x + 0.07 + (h3(i, 1, 4) - 0.5) * 0.08, y + 0.07 + (h3(i, 2, 4) - 0.5) * 0.08, z + 0.03, 0.05)); }
  return m;
}
