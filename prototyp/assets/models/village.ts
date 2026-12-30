import { Model, T, type Tex } from '../render';
import { box, cap, cut, cyl, ell, lumpy, profile, rot, sph, torus, uni, type Shape } from '../sdf';
import { h3 } from '../sdf';
import { bricks, glass, grain, leaves, planks, shingles, speckle, stones, stripes } from '../tex';
import { gable, window_ } from './buildings';

const WOOD = '#9a6a42', DARK = '#6f4a33', WHITE = '#fbf4e4', STONE = '#a9a39a', IRON = '#5a5566', GREEN = '#5f9a4c', GOLD = '#f2c14e', GLASS = '#8ccfdc';

interface HouseOpts { hw: number; hd: number; wall: number; color: string; tex: Tex; roof: string; rise: number; trim: string; door: number; doorColor: string; beams?: boolean }
/** Grundkörper mit Satteldach. Die Vorderseite zeigt nach +y, die Traufe zum Betrachter. */
export function shell(o: HouseOpts): { m: Model; f: number; top: number } {
  const m = new Model(), { hw, hd, wall, rise } = o, z0 = 0.26;
  m.add(STONE, stones(0.24), box(0, 0, 0.13, hw + 0.07, hd + 0.07, 0.15, 0.02));
  m.add(o.color, o.tex, box(0, 0, z0 + wall / 2, hw, hd, wall / 2), profile('x', 0, 0, hw - 0.01, [[-hd, z0 + wall - 0.4], [-hd, z0 + wall], [0, z0 + wall + rise], [hd, z0 + wall], [hd, z0 + wall - 0.4]]));
  if (o.beams) {
    for (const x of [-hw + 0.04, hw - 0.04]) m.add(WOOD, grain, box(x, hd, z0 + wall / 2, 0.055, 0.05, wall / 2));
    m.add(WOOD, grain, box(hw, -hd + 0.05, z0 + wall / 2, 0.05, 0.055, wall / 2), box(0, hd, z0 + wall - 0.06, hw, 0.05, 0.055), box(hw, 0, z0 + wall - 0.06, 0.05, hd, 0.055), box(hw, 0, z0 + wall + rise * 0.42, 0.045, 0.045, rise * 0.4));
  }
  gable(m, 'x', 0, 0, hw + 0.26, hd + 0.4, z0 + wall - (0.4 * rise) / hd, rise + (0.4 * rise) / hd, 0.13, o.roof, o.trim);
  // Tür mit Stufe
  m.add(DARK, undefined, box(o.door, hd + 0.01, 0.78, 0.35, 0.05, 0.55)); m.add(o.doorColor, planks(0.15), box(o.door, hd + 0.05, 0.76, 0.28, 0.045, 0.49)); m.add(GLASS, glass, box(o.door, hd + 0.09, 1.0, 0.15, 0.03, 0.13)); m.add(GOLD, undefined, sph(o.door + 0.19, hd + 0.12, 0.7, 0.04));
  m.add(STONE, stones(0.2), box(o.door, hd + 0.22, 0.09, 0.45, 0.2, 0.1));
  m.lights.push([o.door, hd + 0.2, 1.0, 38]);
  return { m, f: hd, top: z0 + wall + rise };
}
/** Große Tafel über der Tür, von vorn lesbar. */
const board = (m: Model, x: number, f: number, z: number, hw: number, color: string) => { m.add(WOOD, grain, box(x, f + 0.05, z, hw + 0.05, 0.05, 0.21, 0.02)); m.add(color, undefined, box(x, f + 0.09, z, hw, 0.04, 0.16, 0.02)); };
export const chimney = (m: Model, x: number, y: number, z0: number, z1: number) => { m.add('#b9654f', bricks(), box(x, y, (z0 + z1) / 2, 0.2, 0.18, (z1 - z0) / 2)); m.add(STONE, undefined, box(x, y, z1, 0.26, 0.24, 0.05)); m.smoke = [x, y, z1 + 0.25]; };
export const bushes = (m: Model, ...at: [number, number, number, string][]) => at.forEach(([x, y, r, c], i) => { m.add(GREEN, leaves(1.4, 0.06), lumpy(ell(x, y, r * 0.8, r, r * 0.8, r), 0.03, 8, i)); for (let k = 0; k < 4; k++) m.add(c, undefined, sph(x + Math.cos(k * 1.9) * r * 0.7, y + Math.abs(Math.sin(k * 1.9)) * r * 0.75, r * (0.9 + (k % 2) * 0.55), 0.045)); });

export function bakery(): Model {
  const { m, f } = shell({ hw: 1.72, hd: 1.55, wall: 1.45, color: '#f6dcb4', tex: speckle(0.7, 0.09), roof: '#c9784a', rise: 1.25, trim: DARK, door: 1.15, doorColor: '#c25a4a', beams: true });
  // Schaufenster mit Broten und Markise
  m.add(WOOD, grain, box(-0.45, f + 0.02, 0.92, 0.86, 0.05, 0.4)); m.add(GLASS, glass, box(-0.45, f + 0.05, 0.94, 0.78, 0.04, 0.32)); m.add(WHITE, undefined, box(-0.45, f + 0.08, 0.94, 0.025, 0.03, 0.32));
  for (let i = 0; i < 5; i++) m.add(i % 2 ? '#d99a4a' : '#c47f38', undefined, ell(-1.0 + i * 0.28, f + 0.12, 0.7, 0.12, 0.06, 0.08));
  m.add(WOOD, grain, box(-0.45, f + 0.14, 0.6, 0.88, 0.12, 0.04)); m.lights.push([-0.45, f, 0.95, 52]);
  const cream = m.mat('#fdf3df');
  m.add('#dd5f52', stripes('x', 0.4, () => cream), rot(box(-0.45, f + 0.26, 1.42, 0.98, 0.32, 0.03), 'x', -0.5, [-0.45, f + 0.26, 1.42]));
  // Brezel als Ladenschild auf dem Dach
  const P = (a: number, b: number): [number, number, number] => [-0.45 + a, f + 0.42, 2.02 + b];
  m.add(WOOD, grain, box(-0.45, f + 0.36, 2.02, 0.4, 0.04, 0.34, 0.06)); m.add('#fdf3df', undefined, box(-0.45, f + 0.39, 2.02, 0.34, 0.03, 0.28, 0.05));
  const br: [number, number][] = [[0, -0.18], [-0.2, -0.05], [-0.22, 0.12], [-0.1, 0.18], [0, 0.05], [0.1, 0.18], [0.22, 0.12], [0.2, -0.05], [0, -0.18]];
  m.add('#b06a2c', undefined, ...br.slice(1).map((q, i) => cap(P(...br[i]), P(...q), 0.045)), cap(P(0, 0.05), P(-0.12, -0.16), 0.04), cap(P(0, 0.05), P(0.12, -0.16), 0.04));
  window_(m, 's', 0.55, 1.72, 1.05, 0.24, 0.26, '#c25a4a', true); window_(m, 's', -0.7, 1.72, 1.05, 0.24, 0.26, '#c25a4a');
  chimney(m, 0.8, -0.6, 2.2, 3.5); m.add('#e8c98c', speckle(1.2, 0.05), lumpy(ell(-1.55, f + 0.28, 0.22, 0.2, 0.17, 0.24), 0.02, 7));
  return m;
}
export function smithy(): Model {
  const { m, f } = shell({ hw: 1.72, hd: 1.55, wall: 1.4, color: '#a59d98', tex: stones(0.3), roof: '#5d6478', rise: 1.05, trim: DARK, door: -1.1, doorColor: '#7a5238' });
  // Offenes Tor mit Glut im Inneren
  m.add(DARK, grain, box(0.5, f + 0.02, 0.86, 0.82, 0.05, 0.62)); m.add('#3a2a30', undefined, box(0.5, f + 0.05, 0.82, 0.72, 0.03, 0.56)); m.add('#f08a3c', speckle(2, 0.07), ell(0.5, f + 0.08, 0.44, 0.42, 0.05, 0.16)); m.add('#ffd76a', undefined, ell(0.5, f + 0.12, 0.4, 0.22, 0.04, 0.08)); m.lights.push([0.5, f + 0.2, 0.6, 72]);
  for (let i = 0; i < 4; i++) m.add('#b9bccb', undefined, cap([-0.02 + i * 0.34, f + 0.12, 1.28], [-0.02 + i * 0.34, f + 0.12, 1.02 - (i % 2) * 0.1], 0.025)); m.add(DARK, grain, box(0.5, f + 0.1, 1.32, 0.76, 0.05, 0.04));
  board(m, 0.4, f + 0.34, 1.92, 0.44, '#f7e8c9'); m.add(DARK, undefined, cap([0.12, f + 0.49, 1.92], [0.6, f + 0.49, 1.92], 0.035)); m.add(IRON, undefined, box(0.62, f + 0.49, 1.92, 0.08, 0.04, 0.13, 0.02));
  window_(m, 's', 0.3, 1.72, 1.02, 0.28, 0.22); chimney(m, 0.75, -0.3, 2.1, 3.65); m.add('#b9654f', bricks(), box(0.75, -0.3, 2.3, 0.36, 0.34, 0.35));
  m.add(WOOD, grain, ...[0, 1, 2].map((i) => cap([1.9, -0.9 + i * 0.05, 0.12 + i * 0.17], [1.9, 0.0 - i * 0.05, 0.12 + i * 0.17], 0.09)));
  const wheel = rot(torus(0, 0, 0, 0.26, 0.035), 'x', Math.PI / 2); m.add(WOOD, undefined, { c: [-1.6, f + 0.14, 0.34], r: 0.32, f: (x, y, z) => wheel.f(x + 1.6, y - f - 0.14, z - 0.34) }, cap([-1.6, f + 0.14, 0.1], [-1.6, f + 0.14, 0.58], 0.022), cap([-1.84, f + 0.14, 0.34], [-1.36, f + 0.14, 0.34], 0.022));
  return m;
}
export function post(): Model {
  const { m, f } = shell({ hw: 1.72, hd: 1.12, wall: 1.45, color: '#f4e4b8', tex: planks(0.22, 0.6), roof: '#4f7fb5', rise: 1.0, trim: WHITE, door: 1.1, doorColor: '#3f6fa8' });
  window_(m, 'f', -0.95, f, 1.02, 0.3, 0.28, '#4f7fb5', true); window_(m, 'f', 0.08, f, 1.02, 0.26, 0.28, '#4f7fb5', true); window_(m, 's', 0, 1.72, 1.02, 0.28, 0.28, '#4f7fb5');
  // Briefschild auf dem Dach
  m.add(WOOD, grain, box(-0.4, f + 0.3, 1.98, 0.5, 0.04, 0.3, 0.04)); m.add(WHITE, undefined, box(-0.4, f + 0.34, 1.98, 0.42, 0.03, 0.22, 0.02)); m.add('#d9544d', undefined, cap([-0.8, f + 0.38, 2.18], [-0.4, f + 0.38, 1.94], 0.025), cap([0, f + 0.38, 2.18], [-0.4, f + 0.38, 1.94], 0.025), sph(-0.4, f + 0.38, 1.94, 0.06));
  // Pakete neben der Tür
  m.add('#c99a62', undefined, box(1.62, f + 0.26, 0.17, 0.18, 0.17, 0.16), box(1.6, f + 0.24, 0.43, 0.13, 0.13, 0.1)); m.add('#e0453f', undefined, box(1.62, f + 0.26, 0.17, 0.03, 0.18, 0.165), box(1.6, f + 0.24, 0.43, 0.135, 0.02, 0.105));
  chimney(m, -1.0, -0.4, 1.9, 2.9); return m;
}
export function cottage(): Model {
  const { m, f } = shell({ hw: 1.7, hd: 1.12, wall: 1.4, color: '#f3d3d6', tex: speckle(0.6, 0.09), roof: '#8a6bb0', rise: 1.15, trim: WHITE, door: 0.5, doorColor: '#6f9a5a', beams: true });
  window_(m, 'f', -0.75, f, 1.02, 0.34, 0.28, WHITE, true); window_(m, 'f', 1.3, f, 1.02, 0.17, 0.26, undefined, true); window_(m, 's', 0, 1.7, 1.02, 0.3, 0.28, WHITE, true);
  // Rosenbogen
  const rose: Shape[] = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return sph(0.5 + Math.cos(a) * 0.48, f + 0.16, 0.95 + Math.sin(a) * 0.52, 0.12); });
  m.add(GREEN, leaves(1.5, 0.06), ...rose, sph(0.02, f + 0.16, 0.7, 0.11), sph(0.98, f + 0.16, 0.7, 0.11), sph(0.02, f + 0.16, 0.45, 0.11), sph(0.98, f + 0.16, 0.45, 0.11)); for (let i = 0; i < 8; i++) { const a = Math.PI * (i / 7); m.add(i % 2 ? '#ef6f8c' : '#fbd0dc', undefined, sph(0.5 + Math.cos(a) * 0.5, f + 0.28, 0.95 + Math.sin(a) * 0.54, 0.055)); }
  bushes(m, [-1.45, f + 0.22, 0.22, '#f7c548'], [1.55, f + 0.22, 0.2, '#ef6f8c']); chimney(m, -0.9, -0.4, 1.9, 3.0); return m;
}
/** Tierarztpraxis mit Pfotenschild, Hundehütte und Wassernapf. */
export function vet(): Model {
  const { m, f } = shell({ hw: 1.7, hd: 1.12, wall: 1.42, color: '#d7ead2', tex: planks(0.24, 0.5), roof: '#c96a5c', rise: 1.05, trim: WHITE, door: 0.5, doorColor: '#4e9c94' });
  window_(m, 'f', -0.75, f, 1.02, 0.34, 0.28, '#4e9c94', true); window_(m, 'f', 1.28, f, 1.02, 0.17, 0.26, '#4e9c94'); window_(m, 's', -0.1, 1.7, 1.02, 0.3, 0.28, '#4e9c94', true);
  // Schild mit Pfote
  const y = f + 0.4, z = 2.0; m.add(WOOD, grain, box(-0.5, f + 0.32, z, 0.46, 0.05, 0.38, 0.06)); m.add(WHITE, undefined, box(-0.5, f + 0.36, z, 0.39, 0.04, 0.31, 0.05));
  m.add('#e0534a', undefined, ell(-0.5, y, z - 0.09, 0.15, 0.035, 0.12), ...[[-0.2, 0.05], [-0.075, 0.15], [0.075, 0.15], [0.2, 0.05]].map(([a, b]) => ell(-0.5 + a, y, z + b, 0.058, 0.035, 0.075)));
  // Hundehütte neben der Tür
  m.add('#d99a5a', planks(0.12), box(1.45, f + 0.3, 0.2, 0.22, 0.2, 0.18)); for (const s of [-1, 1]) m.add('#4e9c94', undefined, rot(box(1.45 + s * 0.13, f + 0.3, 0.46, 0.2, 0.25, 0.03), 'y', s * 0.7, [1.45 + s * 0.13, f + 0.3, 0.46])); m.add('#4a3438', undefined, ell(1.45, f + 0.5, 0.17, 0.11, 0.03, 0.14));
  m.add('#5b8bc9', undefined, cyl(-0.1, f + 0.3, 0, 0.09, 0.13, 0.15)); m.add('#bfe6f5', undefined, cyl(-0.1, f + 0.3, 0.085, 0.1, 0.1));
  bushes(m, [-1.45, f + 0.22, 0.22, '#fbf4e4']); chimney(m, -0.9, -0.4, 1.9, 2.95); return m;
}
export function fisherHut(): Model {
  const { m, f } = shell({ hw: 1.7, hd: 1.12, wall: 1.3, color: '#7fa8a8', tex: planks(0.2), roof: '#8a7a66', rise: 1.0, trim: WHITE, door: 0.5, doorColor: '#e0a84a' });
  window_(m, 'f', -0.75, f, 0.98, 0.3, 0.26, WHITE); window_(m, 's', 0, 1.7, 0.98, 0.26, 0.26, WHITE);
  // Rettungsring, Netz und Ruder
  const ring = rot(torus(0, 0, 0, 0.17, 0.055), 'x', Math.PI / 2), at = (x: number, z: number): Shape => ({ c: [x, f + 0.08, z], r: 0.25, f: (a, b, c) => ring.f(a - x, b - f - 0.08, c - z) });
  m.add('#e0534a', (x, _y, z) => (Math.abs(Math.sin(2 * Math.atan2(z - 1.0, x - 1.28))) < 0.4 ? 2 : 0), at(1.28, 1.0));
  m.add('#c9b48a', (x, _y, z) => ((Math.floor((x + z) / 0.08) + Math.floor((x - z) / 0.08)) % 2 ? -1.2 : 0.3), box(-1.4, f + 0.05, 0.8, 0.24, 0.03, 0.36, 0.03)); m.add(WOOD, grain, cap([-1.12, f + 0.12, 0.1], [-1.2, f + 0.1, 1.45], 0.03), ell(-1.2, f + 0.1, 1.5, 0.07, 0.03, 0.18));
  m.add(WOOD, planks(0.12), cyl(1.45, f + 0.26, 0, 0.32, 0.17, 0.2)); m.add('#a9c4d8', undefined, ell(1.42, f + 0.24, 0.34, 0.14, 0.06, 0.05), ell(1.5, f + 0.3, 0.36, 0.06, 0.13, 0.05)); chimney(m, -0.9, -0.4, 1.8, 2.75); return m;
}
export function townhall(): Model {
  const { m, f } = shell({ hw: 2.68, hd: 1.95, wall: 1.95, color: '#f2dfae', tex: speckle(0.6, 0.09), roof: '#4f8f86', rise: 1.35, trim: WHITE, door: -1.9, doorColor: '#7a5238' });
  for (const x of [-2.62, 2.62]) m.add(WHITE, bricks(0.3, 0.2), box(x, f, 1.2, 0.09, 0.05, 0.95));
  m.add(WHITE, undefined, box(0, f + 0.02, 2.14, 2.72, 0.07, 0.06), box(2.7, 0, 2.14, 0.07, 1.98, 0.06));
  // Vorbau mit Säulen und Turm
  m.add(STONE, stones(0.24), box(0, f + 0.3, 0.12, 1.0, 0.42, 0.14, 0.02), box(0, f + 0.68, 0.05, 1.12, 0.16, 0.06));
  m.add(DARK, undefined, box(0, f + 0.02, 0.92, 0.56, 0.05, 0.68)); m.add('#7a5238', planks(0.14), box(-0.25, f + 0.06, 0.9, 0.23, 0.04, 0.62), box(0.25, f + 0.06, 0.9, 0.23, 0.04, 0.62)); m.add(GOLD, undefined, sph(-0.07, f + 0.12, 0.88, 0.04), sph(0.07, f + 0.12, 0.88, 0.04));
  for (const x of [-0.86, 0.86]) m.add(WHITE, undefined, cyl(x, f + 0.56, 0.24, 1.72, 0.1, 0.08), box(x, f + 0.56, 0.3, 0.13, 0.13, 0.05), box(x, f + 0.56, 1.72, 0.13, 0.13, 0.05));
  gable(m, 'y', 0, f + 0.32, 0.44, 1.12, 1.78, 0.55, 0.1, '#4f8f86', WHITE); m.add(WHITE, undefined, profile('y', 0, f + 0.62, 0.05, [[-0.98, 1.8], [0, 2.28], [0.98, 1.8]])); m.add(GOLD, undefined, ell(0, f + 0.7, 1.98, 0.13, 0.03, 0.13));
  const T = 0.55, z = 4.05; m.add('#f2dfae', speckle(0.6, 0.09), box(0, 0.2, 3.3, T, T, 0.85)); m.add(WHITE, undefined, box(0, 0.2, z + 0.1, T + 0.09, T + 0.09, 0.06), box(0, 0.2, 2.98, T + 0.06, T + 0.06, 0.04));
  m.add('#4f8f86', shingles('x', 0.14, 0.2), cyl(0, 0.2, z + 0.14, z + 1.15, 0.86, 0.03)); m.add(GOLD, undefined, sph(0, 0.2, z + 1.2, 0.08), cap([0, 0.2, z + 1.2], [0, 0.2, z + 1.45], 0.02));
  // Turmuhr auf beiden sichtbaren Seiten
  const cy = 0.2 + T; m.add(WOOD, undefined, ell(0, cy + 0.02, 3.55, 0.36, 0.05, 0.36), ell(T + 0.02, 0.2, 3.55, 0.05, 0.36, 0.36)); m.add(WHITE, undefined, ell(0, cy + 0.05, 3.55, 0.29, 0.05, 0.29), ell(T + 0.05, 0.2, 3.55, 0.05, 0.29, 0.29));
  m.add(IRON, undefined, cap([0, cy + 0.11, 3.55], [0, cy + 0.11, 3.75], 0.022), cap([0, cy + 0.11, 3.55], [0.13, cy + 0.11, 3.5], 0.022), cap([T + 0.11, 0.2, 3.55], [T + 0.11, 0.2, 3.75], 0.022), cap([T + 0.11, 0.2, 3.55], [T + 0.11, 0.07, 3.5], 0.022)); m.lights.push([0, cy, 3.55, 40], [T, 0.2, 3.55, 40]);
  for (const x of [-1.3, 1.3, 2.1]) window_(m, 'f', x, f, 1.2, 0.24, 0.36, undefined, true); for (const y of [-1.1, 0, 1.1]) window_(m, 's', y, 2.68, 1.2, 0.24, 0.36);
  bushes(m, [-2.4, f + 0.3, 0.2, '#f7c548'], [2.4, f + 0.28, 0.22, '#ef6f6c'], [1.35, f + 0.26, 0.18, '#f29ac0']);
  return m;
}
export function breadStand(): Model {
  const m = new Model(); m.add('#c08a56', planks(0.2), box(0, 0, 0.3, 0.86, 0.3, 0.3)); m.add(WHITE, undefined, box(0, 0.02, 0.63, 0.94, 0.38, 0.045, 0.02)); m.add('#dd5f52', undefined, box(0, 0.39, 0.55, 0.9, 0.02, 0.09));
  for (let i = 0; i < 4; i++) m.add(i % 2 ? '#d99a4a' : '#c47f38', (_x, _y, z) => (z > 0.79 ? 0.8 : 0), ell(-0.66 + i * 0.24, 0.02, 0.75, 0.1, 0.24, 0.09));
  m.add('#c99a62', planks(0.06), cut(cyl(0.5, 0, 0.66, 0.82, 0.24, 0.28), cyl(0.5, 0, 0.72, 1, 0.23))); for (let i = 0; i < 5; i++) m.add('#e0a850', undefined, sph(0.5 + Math.cos(i * 1.26) * 0.13, Math.sin(i * 1.26) * 0.13, 0.84, 0.085)); m.add('#e0a850', undefined, sph(0.5, 0, 0.92, 0.085)); return m;
}
export function anvil(): Model {
  const m = new Model(); m.add(WOOD, (x, y) => (Math.floor(Math.hypot(x, y) / 0.06) % 2 ? -0.6 : 0.2), cyl(0, 0, 0, 0.3, 0.27, 0.25));
  m.add('#6b6880', undefined, box(0, 0, 0.35, 0.17, 0.11, 0.05), box(0, 0, 0.44, 0.09, 0.07, 0.07), box(0.02, 0, 0.55, 0.22, 0.11, 0.06, 0.02), cap([-0.18, 0, 0.56], [-0.38, 0, 0.59], 0.075, 0.02)); m.add('#f08a3c', undefined, cap([0.0, 0, 0.63], [0.2, 0.02, 0.63], 0.028)); m.lights.push([0.1, 0, 0.6, 22]); return m;
}
export function forge(): Model {
  const m = new Model(); m.add('#a8604e', bricks(0.2, 0.1), box(0, 0, 0.32, 0.42, 0.42, 0.32, 0.02)); m.add(STONE, undefined, cut(box(0, 0, 0.67, 0.46, 0.46, 0.06, 0.02), box(0, 0, 0.72, 0.33, 0.33, 0.06)));
  m.add('#4a3438', speckle(1.5, 0.06), lumpy(box(0, 0, 0.66, 0.32, 0.32, 0.05), 0.03, 9)); m.add('#f0743a', speckle(2.2, 0.06), lumpy(ell(0, 0, 0.72, 0.22, 0.22, 0.08), 0.03, 9)); m.add('#ffd76a', undefined, uni(0.03, cap([-0.05, 0.03, 0.76], [-0.08, 0.02, 0.98], 0.07, 0.01), cap([0.07, -0.04, 0.76], [0.09, -0.02, 0.92], 0.06, 0.01)));
  m.add('#a8604e', bricks(0.2, 0.1), box(0, -0.34, 1.0, 0.4, 0.09, 0.34)); m.add(IRON, undefined, cyl(0, -0.3, 1.32, 1.75, 0.28, 0.12)); m.lights.push([0, 0, 0.8, 64]); m.smoke = [0, -0.3, 1.9]; return m;
}
export function jetty(): Model {
  const m = new Model(); m.noShadow = true; for (const x of [-0.4, 0.4]) for (const y of [-0.42, 0.42]) m.add(DARK, grain, cyl(x, y, -0.2, 0.1, 0.05));
  for (let i = 0; i < 4; i++) m.add('#b98a5c', grain, box(-0.375 + i * 0.25, 0, 0.0, 0.112, 0.47, 0.035, 0.01)); return m;
}

/** Das Glashaus aus Kapitel 1: überwuchert, freigeräumt, im Bau und fertig. */
export function glasshouse(look: 'ruin' | 'clear' | 'frame' | 'done'): Model {
  const m = new Model(), hw = 1.24, hd = 1.16, z0 = 0.46, wall = 1.34, top = 2.12, ruin = look === 'ruin', old = ruin || look === 'clear', done = look === 'done', F = old ? '#8d8372' : done ? '#fbf6ea' : '#d9a566', R = 0.052;
  const fr = (v: number) => v - Math.floor(v), beam = (a: [number, number, number], b: [number, number, number], r = R) => m.add(F, done ? undefined : grain, cap(a, b, r));
  // Sockel und Boden
  const base = old ? '#a67a66' : '#c07a5c', W = 0.09;
  m.add('#b9795f', bricks(0.24, 0.12), box(0, 0, 0.03, hw, hd, 0.05));
  const wallAt = (x: number, y: number, hx: number, hy: number) => m.add(base, bricks(0.24, 0.12), box(x, y, z0 / 2, hx, hy, z0 / 2));
  wallAt(0, -hd, hw, W); wallAt(-hw, 0, W, hd); if (look !== 'clear') wallAt(hw, 0, W, hd); else { wallAt(hw, -0.5, W, 0.62); m.add(base, bricks(0.24, 0.12), box(hw, 0.62, 0.12, W, 0.5, 0.12)); }
  wallAt(-0.8, hd, 0.44, W); wallAt(0.8, hd, 0.44, W);
  if (!old) m.add(STONE, undefined, box(0, -hd, z0, hw + 0.04, W + 0.03, 0.03), box(-hw, 0, z0, W + 0.03, hd, 0.03), box(hw, 0, z0, W + 0.03, hd, 0.03), box(-0.8, hd, z0, 0.46, W + 0.03, 0.03), box(0.8, hd, z0, 0.46, W + 0.03, 0.03));
  m.add(STONE, stones(0.2), box(0, hd + 0.2, 0.06, 0.42, 0.18, 0.07));
  // Rahmen: Pfosten, Traufe, First und Sparren
  const xs = [-hw, -hw / 2, 0, hw / 2, hw];
  const posts: [number, number][] = [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd], [-0.36, hd], [0.36, hd], [-hw, 0], [hw, 0]];
  posts.forEach(([x, y], i) => { const h = look === 'clear' ? [1.3, 0.95, 1.2, 0.7, 1.05, 0.62, 1.32, 0.55][i] : wall; m.add(F, done ? undefined : grain, box(x, y, (z0 + h) / 2, R, R, (h - z0) / 2 + 0.02)); });
  if (look !== 'clear') {
    for (const y of [-hd, hd]) beam([-hw, y, wall], [hw, y, wall]); for (const x of [-hw, hw]) beam([x, -hd, wall], [x, hd, wall]);
    beam([-hw, 0, top], [hw, 0, ruin ? top - 0.22 : top]);
    for (const x of xs) for (const s of [-1, 1]) if (!(ruin && s > 0 && x === hw / 2)) beam([x, s * hd, wall], [x, 0, ruin ? top - 0.11 - (x / hw) * 0.11 : top]);
  }
  // Scheiben. Dahinter schimmern Pflanzen durch.
  const leaf = m.mat('#5fa24c'), leaf2 = m.mat('#87bf5a'), berry = m.mat('#e0534a'), bar = m.mat(F), sky = m.mat('#d3f0ee');
  const pane = (axis: 'x' | 'y'): Tex => (x, y, z) => {
    const u = axis === 'x' ? x : y; if (fr((u + 9) / 0.41) < 0.11 || Math.abs(z - 0.92) < 0.025) { T.m = bar; return 0.4; }
    const h = 0.86 + Math.sin(u * 7.3) * 0.13 + Math.sin(u * 17) * 0.07, n = h3(u / 0.055, z / 0.055, 4);
    if (z < h) { T.m = n > 0.93 ? berry : n > 0.5 ? leaf2 : leaf; return (n - 0.5) * 1.1; }
    return glass(x, y, z, 0, 0, 0);
  };
  const roofTex: Tex = (x, y, z) => { if (fr((x + 9) / 0.41) < 0.1) { T.m = bar; return 0.4; } if (fr((x * 0.8 + y * 1.3 + 9) / 1.15) < 0.16) { T.m = sky; return 1; } return glass(x, y, z, 0, 0, 0) * 0.6; };
  const holes: Tex = (x, y, z) => { const n = h3(Math.floor((x + 9) / 0.41), Math.floor((y + 9) / 0.41), Math.floor(z / 0.5)); return (n - 0.5) * 2.2; };
  const mid = (z0 + wall) / 2, hh = (wall - z0) / 2, slope = Math.hypot(hd, top - wall), ang = Math.atan2(top - wall, hd);
  if (done) {
    m.add(GLASS, pane('x'), box(-0.8, hd, mid, 0.44, 0.03, hh), box(0.8, hd, mid, 0.44, 0.03, hh)); m.add(GLASS, pane('y'), box(hw, 0, mid, 0.03, hd, hh)); m.add(GLASS, glass, box(0, -hd, mid, hw, 0.03, hh), box(-hw, 0, mid, 0.03, hd, hh));
    for (const s of [-1, 1]) m.add('#a9dfe0', roofTex, rot(box(0, (s * hd) / 2, (wall + top) / 2, hw, slope / 2, 0.028), 'x', -s * ang, [0, (s * hd) / 2, (wall + top) / 2]));
    m.add('#bfe8e6', glass, profile('x', 0, hw - 0.02, 0.03, [[-hd, wall], [0, top], [hd, wall]]), profile('x', 0, -hw + 0.02, 0.03, [[-hd, wall], [0, top], [hd, wall]]));
    beam([hw, 0, wall], [hw, 0, top], 0.04); m.add(GOLD, undefined, sph(hw, 0, top + 0.1, 0.075), sph(-hw, 0, top + 0.1, 0.075));
    // Tür mit Kranz, Wimpel und Kübel
    m.add('#4f8f86', planks(0.14), box(0, hd + 0.03, 0.7, 0.31, 0.04, 0.6)); m.add(GLASS, glass, box(0, hd + 0.07, 0.96, 0.2, 0.03, 0.24)); m.add(GOLD, undefined, sph(0.23, hd + 0.1, 0.6, 0.035));
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; m.add(i % 3 ? GREEN : '#ef6f8c', i % 3 ? leaves(1.2, 0.05) : undefined, sph(Math.cos(a) * 0.15, hd + 0.12, 0.98 + Math.sin(a) * 0.15, 0.062)); }
    ['#e0534a', '#f6c945', '#5b8bc9', '#ef6f8c', '#6fae52', '#f6c945'].forEach((c, i) => { const x = -1.05 + i * 0.42; m.add(c, undefined, cap([x, hd + 0.08, wall - 0.02], [x, hd + 0.09, wall - 0.17], 0.075, 0.02)); });
    for (const x of [-0.78, 0.82]) { m.add('#c9744f', undefined, cyl(x, hd + 0.28, 0, 0.24, 0.13, 0.18)); m.add(GREEN, leaves(1.4, 0.06), sph(x, hd + 0.28, 0.4, 0.2)); for (let k = 0; k < 5; k++) m.add(x < 0 ? '#e0453f' : '#f7c548', undefined, sph(x + Math.cos(k * 1.4) * 0.16, hd + 0.34 + Math.sin(k * 2.1) * 0.08, 0.4 + Math.sin(k * 1.9) * 0.13, 0.042)); }
    // Die Igelkiste neben der Tür
    m.add('#c99a62', planks(0.1), box(1.2, hd + 0.3, 0.1, 0.17, 0.13, 0.1)); m.add('#8a6a4c', speckle(2, 0.04), ell(1.2, hd + 0.32, 0.23, 0.12, 0.09, 0.09)); m.add('#e9c9a0', undefined, ell(1.2, hd + 0.42, 0.21, 0.05, 0.05, 0.04)); m.add('#3a2a30', undefined, sph(1.2, hd + 0.47, 0.215, 0.018));
    m.lights.push([0.2, hd, 0.95, 62], [hw, 0, 0.95, 62], [0, 0, 1.8, 54]); return m;
  }
  if (look === 'frame') {
    // Baugerüst, Leiter, Holz und die ersten Bretter
    for (const x of [-1.3, 0.1, 1.3]) m.add('#b98550', grain, cap([x, hd + 0.33, 0], [x, hd + 0.33, 1.72], 0.045)); m.add('#d9b07a', planks(0.3), box(0, hd + 0.3, 1.06, 1.38, 0.17, 0.035)); m.add('#b98550', grain, cap([-1.3, hd + 0.35, 0.12], [0.1, hd + 0.35, 1.0], 0.03), cap([1.3, hd + 0.35, 0.12], [0.1, hd + 0.35, 1.0], 0.03));
    for (const s of [0, 0.28]) m.add('#e2bd85', grain, cap([hw + 0.42, -0.35 + s, 0], [hw + 0.04, -0.35 + s, 1.6], 0.03)); for (let i = 1; i < 7; i++) m.add('#e2bd85', undefined, cap([hw + 0.42 - i * 0.053, -0.35, i * 0.225], [hw + 0.42 - i * 0.053, -0.07, i * 0.225], 0.022));
    for (let i = 0; i < 5; i++) m.add('#d9a566', grain, cap([hw + 0.2 + (i % 3) * 0.12, 0.3, 0.07 + Math.floor(i / 3) * 0.12], [hw + 0.2 + (i % 3) * 0.12, 1.1, 0.07 + Math.floor(i / 3) * 0.12], 0.06));
    m.add('#7fa9c9', undefined, cyl(-0.6, hd + 0.3, 1.09, 1.28, 0.08, 0.1)); return m;
  }
  // Alte, blinde Scheiben
  if (ruin) {
    m.add('#9db5ac', holes, box(-1.02, hd, mid, 0.2, 0.025, hh), box(0.6, hd, mid - 0.14, 0.2, 0.025, hh - 0.16), box(hw, -0.62, mid, 0.025, 0.5, hh), rot(box(-0.62, hd / 2, (wall + top) / 2, 0.55, slope / 2, 0.025), 'x', -ang, [-0.62, hd / 2, (wall + top) / 2]), rot(box(0, -hd / 2, (wall + top) / 2, hw, slope / 2, 0.025), 'x', ang, [0, -hd / 2, (wall + top) / 2]));
    m.add('#7a6a58', planks(0.14), box(0, hd + 0.03, 0.66, 0.31, 0.04, 0.58)); m.add('#9a8468', grain, rot(box(0, hd + 0.09, 0.74, 0.46, 0.025, 0.06), 'y', 0.35, [0, hd + 0.09, 0.74]), rot(box(0, hd + 0.09, 0.5, 0.46, 0.025, 0.06), 'y', -0.3, [0, hd + 0.09, 0.5]));
    // Efeu und Dornen
    const ivy: [number, number, number, number][] = [[-1.2, hd + 0.1, 0.3, 0.3], [-1.25, hd, 0.8, 0.24], [-1.1, 0.95, 1.38, 0.27], [-0.8, 0.6, 1.7, 0.22], [0.95, hd + 0.12, 0.26, 0.3], [1.25, 0.95, 0.5, 0.29], [1.28, 0.8, 1.05, 0.24], [1.1, 0.62, 1.52, 0.25], [0.75, 0.2, 1.98, 0.2], [1.32, -0.2, 0.28, 0.27], [1.3, -0.9, 0.42, 0.3], [0.5, hd + 0.2, 0.14, 0.2], [-0.62, hd + 0.2, 0.15, 0.2], [0.2, 0.9, 1.5, 0.18]];
    ivy.forEach(([x, y, z, r], i) => m.add(i % 3 ? '#557f45' : '#6d9150', leaves(1.7, 0.065), lumpy(ell(x, y, z, r, r * 0.85, r), 0.06, 7, i)));
    for (const [x, y, z] of [[1.42, 0.9, 0.62], [-1.1, hd + 0.34, 0.42], [1.3, 0.72, 1.24], [0.98, hd + 0.38, 0.36]]) m.add('#e79ab4', undefined, sph(x, y, z, 0.06)); return m;
  }
  m.add('#9db5ac', holes, box(-1.02, hd, 0.68, 0.2, 0.025, 0.2), box(-0.6, -hd, 0.75, 0.5, 0.025, 0.26)); beam([-hw, -hd, 1.3], [-hw, 0, 1.32]);
  // Ausgeräumtes: Laubhaufen, Besen und die kleine Kelle
  m.add('#a8894e', leaves(1.9, 0.06), lumpy(ell(0.5, 0.1, 0.12, 0.42, 0.34, 0.2), 0.05, 6)); m.add('#7f9a4f', leaves(1.9, 0.06), lumpy(ell(0.86, 0.3, 0.1, 0.26, 0.22, 0.15), 0.05, 6, 3)); m.add('#c9744f', undefined, cyl(-0.6, 0.35, 0.05, 0.27, 0.1, 0.15), cyl(-0.3, 0.55, 0.05, 0.24, 0.09, 0.13));
  m.add('#d9b07a', undefined, cap([-0.9, hd + 0.16, 0.1], [-1.05, hd + 0.12, 1.2], 0.028)); m.add('#d9b45c', grain, cap([-0.88, hd + 0.17, 0.02], [-0.92, hd + 0.16, 0.26], 0.13, 0.05)); return m;
}
