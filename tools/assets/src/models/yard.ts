import { Model } from '../render';
import { box, cap, cut, cyl, ell, lumpy, rot, sph, torus, uni, type Shape } from '../sdf';
import { boards, bricks, glass, grain, leaves, planks, shingles, speckle, stones, stripes } from '../tex';
import { gable, window_ } from './buildings';

const WOOD = '#a8764a', DARK = '#6f4a33', WHITE = '#fbf4e4', STONE = '#a9a39a', IRON = '#5a5566', GOLD = '#f2c14e', STRAW = '#e8c25a', GREEN = '#5f9a4c', FLOOR = '#7a5238';
const shift = (s: Shape, x: number, y: number, z: number): Shape => ({ c: [s.c[0] + x, s.c[1] + y, s.c[2] + z], r: s.r, f: (a, b, c) => s.f(a - x, b - y, c - z) });
/** Rad oder Ring, der nach vorn (+y) zeigt. */
const ring = (x: number, y: number, z: number, R: number, r: number) => shift(rot(torus(0, 0, 0, R, r), 'x', Math.PI / 2), x, y, z);
const sign = (m: Model, x: number, y: number, z: number, hw = 0.3) => { m.add(DARK, grain, box(x, y, z, hw + 0.05, 0.04, 0.22, 0.03)); m.add(WHITE, undefined, box(x, y + 0.035, z, hw, 0.03, 0.17, 0.02)); };
const tuft = (m: Model, x: number, y: number, r: number, c: string) => { m.add(GREEN, leaves(1.4, 0.06), lumpy(ell(x, y, r * 0.7, r, r * 0.8, r * 0.8), 0.03, 8, x)); for (let k = 0; k < 4; k++) m.add(c, undefined, sph(x + Math.cos(k * 1.9) * r * 0.7, y + Math.abs(Math.sin(k * 1.9)) * r * 0.75, r * (0.8 + (k % 2) * 0.5), 0.04)); };

/** Dachreiter, dazu bei Stufe 2 eine goldene Wetterfahne. */
function turret(m: Model, x: number, y: number, z: number, level: number, wall: string, roof: string, k = 1) {
  if (!level) return;
  m.add(WHITE, undefined, box(x, y, z + 0.02, 0.27 * k, 0.27 * k, 0.05)); m.add(wall, planks(0.1), box(x, y, z + 0.17 * k, 0.21 * k, 0.21 * k, 0.2 * k));
  m.add('#4c2c2a', undefined, box(x, y + 0.2 * k, z + 0.2 * k, 0.1 * k, 0.03, 0.11 * k), box(x + 0.2 * k, y, z + 0.2 * k, 0.03, 0.1 * k, 0.11 * k)); m.add(roof, shingles('x', 0.1, 0.16), cyl(x, y, z + 0.36 * k, z + 0.72 * k, 0.36 * k, 0.03));
  if (level < 2) { m.add(GOLD, undefined, sph(x, y, z + 0.75 * k, 0.055)); return; }
  const t = z + 0.72 * k; m.add(IRON, undefined, cap([x, y, t], [x, y, t + 0.36], 0.022), cap([x - 0.17, y, t + 0.14], [x + 0.17, y, t + 0.14], 0.018));
  m.add(GOLD, undefined, ell(x, y, t + 0.42, 0.13, 0.035, 0.09), ell(x + 0.12, y, t + 0.53, 0.055, 0.035, 0.06), ell(x - 0.14, y, t + 0.5, 0.07, 0.03, 0.1)); m.add('#d9483f', undefined, sph(x + 0.13, y, t + 0.6, 0.03));
}
/** Futterkrippe voller Heu */
function trough(m: Model, x: number, y: number, hw: number) {
  for (const d of [-hw + 0.1, hw - 0.1]) m.add(DARK, grain, box(x + d, y, 0.09, 0.04, 0.13, 0.09)); m.add(WOOD, planks(0.12), cut(box(x, y, 0.26, hw, 0.17, 0.12), box(x, y, 0.34, hw - 0.06, 0.11, 0.1)));
  m.add(STRAW, speckle(1.9, 0.05), lumpy(ell(x, y, 0.35, hw - 0.07, 0.13, 0.1), 0.03, 9)); m.add('#e8893a', undefined, ell(x - hw * 0.4, y + 0.06, 0.45, 0.07, 0.04, 0.04)); m.add('#d9483f', undefined, sph(x + hw * 0.35, y + 0.05, 0.45, 0.05));
}
/** Hühnerstall auf Stelzen mit Leiter und Legenest, 3 x 2. Jede Ausbaustufe hat ein neues Dach. */
export function coop(level = 0): Model {
  const m = new Model(), f = 0.5, YEL = '#f2c879', ROOF = ['#d4694a', '#5f8f5c', '#5a7fa8'][level];
  m.add(STRAW, speckle(1.8, 0.05), lumpy(ell(0.15, 0.55, 0.0, 1.15, 0.36, 0.05), 0.02, 9));
  for (const x of [-1.05, 0.6]) for (const y of [-0.55, 0.4]) m.add(DARK, grain, box(x, y, 0.22, 0.06, 0.06, 0.24));
  m.add(WOOD, planks(0.2), box(-0.22, -0.08, 0.46, 0.98, 0.64, 0.05)); m.add(YEL, planks(0.17), box(-0.22, -0.08, 0.86, 0.9, 0.56, 0.38));
  for (const x of [-1.1, 0.66]) m.add(WHITE, undefined, box(x, 0.47, 0.86, 0.05, 0.04, 0.38)); m.add(WHITE, undefined, box(0.68, -0.62, 0.86, 0.04, 0.05, 0.38));
  m.add(YEL, planks(0.17), cut(box(-0.22, -0.08, 1.3, 0.88, 0.54, 0.42), rot(box(-0.22, 0.75, 1.5, 2, 0.5, 1), 'x', 0.62, [-0.22, 0.47, 1.22]), rot(box(-0.22, -0.91, 1.5, 2, 0.5, 1), 'x', -0.62, [-0.22, -0.63, 1.22])));
  gable(m, 'x', -0.08, -0.22, 1.12, 0.78, 1.08, 0.62, 0.09, ROOF, WHITE, 0.14); turret(m, -0.3, -0.08, 1.72, level, YEL, ROOF, 0.9); if (level > 1) trough(m, 0.2, 0.78, 0.38);
  // Schlupfloch mit Leiter
  m.add(WHITE, undefined, box(-0.62, f - 0.01, 0.8, 0.23, 0.04, 0.28, 0.02)); m.add('#4c2c2a', undefined, box(-0.62, f + 0.02, 0.77, 0.17, 0.035, 0.22, 0.02));
  m.add(WOOD, grain, cap([-0.62, f + 0.02, 0.5], [-0.62, f + 0.44, 0.04], 0.03), rot(box(-0.62, f + 0.24, 0.27, 0.15, 0.31, 0.02), 'x', -0.83, [-0.62, f + 0.24, 0.27])); for (let i = 0; i < 4; i++) m.add(DARK, undefined, box(-0.62, f + 0.08 + i * 0.1, 0.47 - i * 0.11, 0.15, 0.018, 0.018));
  window_(m, 'f', 0.12, f, 0.92, 0.2, 0.16, undefined, true);
  // Legenest mit Eiern
  m.add('#c98f5c', planks(0.12), box(0.98, -0.15, 0.62, 0.26, 0.36, 0.18)); m.add(ROOF, shingles('y', 0.12, 0.2), rot(box(0.98, -0.15, 0.86, 0.34, 0.42, 0.03), 'y', 0.28, [0.98, -0.15, 0.86]));
  m.add('#c99a62', boards(0.07), cut(cyl(0.92, 0.55, 0, 0.2, 0.2, 0.25), cyl(0.92, 0.55, 0.12, 1, 0.21))); m.add(STRAW, speckle(1.8, 0.04), cyl(0.92, 0.55, 0.1, 0.16, 0.2)); for (const [x, y] of [[0.86, 0.52], [0.98, 0.58], [0.93, 0.48]]) m.add('#fff3e0', undefined, ell(x, y, 0.21, 0.055, 0.055, 0.07));
  m.lights.push([0.12, f, 0.92, 40]); return m;
}
/** Weidestall mit offener Front, Heu und Tränke, 4 x 3. Jede Ausbaustufe hat ein neues Dach. */
export function shed(level = 0): Model {
  const m = new Model(), TEAL = '#6f9fa8', f = 0.85, ROOF = ['#b9483c', '#8a6248', '#6d7488'][level];
  m.add(STONE, stones(0.24), box(0, -0.2, 0.06, 1.86, 1.12, 0.08, 0.02)); m.add(FLOOR, planks(0.22), box(0, -0.2, 0.13, 1.76, 1.03, 0.03));
  m.add(TEAL, planks(0.2), box(0, -1.18, 0.86, 1.74, 0.05, 0.74), box(-1.72, -0.2, 0.86, 0.05, 1.0, 0.74), box(1.72, -0.2, 0.86, 0.05, 1.0, 0.74), box(1.08, f - 0.05, 0.86, 0.64, 0.05, 0.74)); m.add('#4d3a40', undefined, box(-0.62, -0.95, 0.86, 1.05, 0.18, 0.7));
  for (const x of [-1.72, -0.62, 0.45, 1.72]) m.add(WHITE, undefined, box(x, f, 0.86, 0.06, 0.06, 0.76)); m.add(WHITE, undefined, box(0, f, 1.56, 1.78, 0.06, 0.06), box(1.78, -0.2, 1.56, 0.04, 1.05, 0.06), box(1.78, -1.16, 0.86, 0.04, 0.06, 0.74));
  gable(m, 'x', -0.2, 0, 2.0, 1.36, 1.5, 0.92, 0.11, ROOF, WHITE, 0.17); turret(m, -0.1, -0.2, 2.46, level, TEAL, ROOF, 1.25); if (level > 1) trough(m, -0.62, 1.2, 0.62); m.add(TEAL, planks(0.2), cut(box(1.6, -0.2, 1.9, 0.12, 1.0, 0.4), rot(box(1.6, 1.05, 2.1, 1, 0.6, 1.2), 'x', 0.61, [1.6, 0.8, 1.56]), rot(box(1.6, -1.45, 2.1, 1, 0.6, 1.2), 'x', -0.61, [1.6, -1.2, 1.56])));
  // Stroh, Heuraufe und Gatter
  m.add(STRAW, speckle(1.9, 0.05), lumpy(ell(-0.6, 0.0, 0.16, 1.0, 0.75, 0.13), 0.04, 8), lumpy(ell(-1.2, -0.55, 0.42, 0.42, 0.3, 0.36), 0.05, 8));
  for (const x of [-1.15, -0.08]) { m.add(WOOD, grain, box(x, f + 0.02, 0.32, 0.42, 0.03, 0.04), box(x, f + 0.02, 0.62, 0.42, 0.03, 0.04), cap([x - 0.36, f + 0.03, 0.2], [x + 0.36, f + 0.03, 0.72], 0.03)); for (const d of [-0.4, 0.4]) m.add(WOOD, grain, box(x + d, f + 0.02, 0.46, 0.035, 0.035, 0.3)); }
  window_(m, 'f', 1.08, f, 0.98, 0.26, 0.22, WHITE, true); window_(m, 's', -0.2, 1.77, 0.98, 0.26, 0.22, WHITE);
  // Tränke und Milchkanne
  m.add('#c08a56', planks(0.14), cut(box(0.95, 1.22, 0.17, 0.5, 0.17, 0.16), box(0.95, 1.22, 0.25, 0.43, 0.11, 0.14))); m.add('#6fb7d4', (x) => (Math.sin(x * 17) > 0.6 ? 1.4 : 0), box(0.95, 1.22, 0.2, 0.43, 0.11, 0.04));
  m.add('#c3c7d6', undefined, cyl(-1.62, 1.12, 0, 0.3, 0.13), cyl(-1.62, 1.12, 0.3, 0.38, 0.13, 0.08), cyl(-1.62, 1.12, 0.38, 0.46, 0.08), cyl(-1.62, 1.12, 0.46, 0.5, 0.11)); m.lights.push([-0.6, 0.4, 0.9, 70], [1.08, f, 0.98, 34]); return m;
}
/** Windmühle, 2 x 2. Die Flügel sind ein eigenes Bild und drehen sich, wenn gemahlen wird. */
export function mill(): Model {
  const m = new Model();
  m.add(STONE, stones(0.24), cyl(0, 0, 0, 0.5, 0.86, 0.8)); m.add('#f7ead0', speckle(0.8, 0.09), cyl(0, 0, 0.5, 2.25, 0.76, 0.52)); m.add(DARK, undefined, torus(0, 0, 0.5, 0.78, 0.045), torus(0, 0, 2.24, 0.53, 0.045));
  m.add('#c9583f', shingles('x', 0.14, 0.2), cyl(0, 0, 2.27, 3.05, 0.68, 0.04)); m.add(GOLD, undefined, sph(0, 0, 3.08, 0.07));
  m.add(DARK, undefined, box(0, 0.78, 0.55, 0.28, 0.08, 0.48, 0.03)); m.add('#7f9f5f', planks(0.12), box(0, 0.84, 0.52, 0.21, 0.05, 0.42, 0.02)); m.add(GOLD, undefined, sph(0.13, 0.91, 0.52, 0.035));
  m.add(WHITE, undefined, box(0.68, 0, 1.3, 0.08, 0.2, 0.24, 0.02)); m.add('#8ccfdc', glass, box(0.72, 0, 1.3, 0.07, 0.14, 0.18)); m.add(DARK, grain, cap([0, 0.4, 1.95], [0, 0.86, 1.95], 0.07));
  for (const [x, y, r] of [[-0.62, 0.7, 0.2], [-0.4, 0.86, 0.17]]) { m.add('#e8d2a2', speckle(0.9, 0.06), uni(0.08, ell(x, y, r * 0.95, r, r * 0.9, r), cyl(x, y, r * 1.6, r * 2.3, r * 0.35, r * 0.55))); m.add('#c9583f', undefined, torus(x, y, r * 1.75, r * 0.42, 0.025)); }
  m.lights.push([0.7, 0, 1.3, 34]); return m;
}
export function sails(step: number): Model {
  const m = new Model(), z = 1.95, y = 0.9; m.noShadow = true;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4 + step / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), at = (r: number, o: number): [number, number, number] => [c * r - s * o, y, z + s * r + c * o];
    m.add(WOOD, undefined, cap(at(0.05, 0), at(1.02, 0), 0.034)); const sheet = rot(box(0.62, 0, 0.13, 0.38, 0.012, 0.12), 'y', -a); m.add('#fdf3df', (x, _y, v) => { const r = x * c + (v - z) * s; return Math.abs(((r / 0.19) % 1) - 0.5) < 0.12 ? -1.6 : 0; }, shift(sheet, 0, y, z));
  }
  m.add(DARK, undefined, sph(0, y + 0.02, z, 0.1)); m.add(GOLD, undefined, sph(0, y + 0.1, z, 0.045)); return m;
}
/** Gemauerter Backofen mit Glut, 2 x 2. */
export function oven(): Model {
  const m = new Model(), CLAY = '#c9805a';
  m.add(STONE, stones(0.22), box(0, -0.08, 0.27, 0.84, 0.72, 0.28, 0.03)); m.add('#cfc6b8', undefined, box(0, -0.06, 0.58, 0.9, 0.78, 0.05, 0.02));
  m.add(CLAY, bricks(0.2, 0.1), uni(0.02, ell(0, -0.12, 0.62, 0.74, 0.62, 0.72))); m.add('#b06a48', bricks(0.14, 0.14), cut(ring(0, 0.46, 0.68, 0.27, 0.085), box(0, 0.46, 0.4, 1, 1, 0.22)));
  m.add('#35232a', undefined, cut(shift(rot(cyl(0, 0, -0.06, 0.06, 0.25), 'x', Math.PI / 2), 0, 0.5, 0.68), box(0, 0.5, 0.4, 1, 1, 0.22))); m.add('#f0743a', speckle(2.2, 0.06), lumpy(ell(0, 0.55, 0.67, 0.18, 0.04, 0.06), 0.02, 9)); m.add('#ffd76a', undefined, ell(0, 0.58, 0.66, 0.09, 0.03, 0.035));
  m.add(CLAY, bricks(0.16, 0.09), box(0, -0.42, 1.45, 0.17, 0.17, 0.42)); m.add(STONE, undefined, box(0, -0.42, 1.88, 0.22, 0.22, 0.05)); m.smoke = [0, -0.42, 2.1];
  for (const [x, z] of [[-0.62, 0.09], [-0.42, 0.09], [-0.52, 0.25]]) m.add(WOOD, (_x, y) => (y > 0.84 ? 1 : 0), cap([x, 0.62, z], [x, 0.86, z], 0.085));
  m.add('#d99a4a', (_x, _y, z) => (z > 0.72 ? 0.8 : 0), ell(0.6, 0.45, 0.68, 0.16, 0.09, 0.08), ell(-0.6, 0.45, 0.68, 0.13, 0.1, 0.08)); m.add(WOOD, grain, cap([0.72, 0.78, 0.03], [0.8, 0.5, 1.3], 0.028)); m.add(WOOD, undefined, box(0.81, 0.48, 1.38, 0.1, 0.02, 0.14, 0.02));
  m.lights.push([0, 0.55, 0.68, 62]); return m;
}
interface HutOpts { wall: string; roof: string; door: string; trim?: string }
/** Kleines Haus für die Betriebe, 3 x 2. */
function hut(o: HutOpts): { m: Model; f: number } {
  const m = new Model(), hw = 1.24, hd = 0.68, f = hd - 0.06, cy = -0.06, z = 0.2, h = 1.12, trim = o.trim ?? DARK;
  m.add(STONE, stones(0.22), box(0, cy, 0.1, hw + 0.06, hd + 0.06, 0.11, 0.02)); m.add(o.wall, speckle(0.7, 0.09), box(0, cy, z + h / 2, hw, hd, h / 2), cut(box(0, cy, z + h + 0.3, hw - 0.01, hd, 0.32), rot(box(0, cy + hd + 0.6, z + h + 0.6, 3, 0.6, 1.4), 'x', 0.89, [0, cy + hd, z + h - 0.12]), rot(box(0, cy - hd - 0.6, z + h + 0.6, 3, 0.6, 1.4), 'x', -0.89, [0, cy - hd, z + h - 0.12])));
  for (const x of [-hw + 0.03, hw - 0.03]) m.add(trim, grain, box(x, f, z + h / 2, 0.05, 0.04, h / 2)); m.add(trim, grain, box(0, f, z + h - 0.05, hw, 0.04, 0.05), box(hw, cy, z + h - 0.05, 0.04, hd, 0.05), box(hw, cy - hd + 0.04, z + h / 2, 0.04, 0.05, h / 2));
  gable(m, 'x', cy, 0, hw + 0.2, hd + 0.28, z + h - 0.2, 0.78, 0.1, o.roof, trim, 0.15);
  m.add(DARK, undefined, box(0.72, f + 0.01, 0.66, 0.29, 0.04, 0.47)); m.add(o.door, planks(0.13), box(0.72, f + 0.04, 0.64, 0.23, 0.035, 0.42)); m.add(GOLD, undefined, sph(0.88, f + 0.09, 0.6, 0.035)); m.add(STONE, stones(0.18), box(0.72, f + 0.16, 0.06, 0.36, 0.14, 0.07));
  m.lights.push([0.72, f + 0.1, 0.9, 34]); return { m, f };
}
export function dairy(): Model {
  const { m, f } = hut({ wall: '#dfeaf0', roof: '#5f8fbf', door: '#e0b04c', trim: WHITE }); window_(m, 'f', -0.4, f, 0.86, 0.32, 0.22, '#5f8fbf', true); window_(m, 's', -0.06, 1.24, 0.86, 0.22, 0.2);
  sign(m, -0.1, f + 0.3, 1.55); m.add('#f6cb4a', (x, _y, z) => (Math.hypot(x + 0.17, z - 1.52) < 0.04 || Math.hypot(x + 0.02, z - 1.6) < 0.035 ? -2 : 0), cap([-0.28, f + 0.36, 1.49], [0.08, f + 0.36, 1.49], 0.05), cap([-0.24, f + 0.36, 1.52], [0.06, f + 0.36, 1.62], 0.05));
  // Käselaibe und Milchkannen
  for (const [x, z, c] of [[-1.0, 0.0, '#f6cb4a'], [-1.0, 0.16, '#e9a944'], [-1.0, 0.32, '#f6cb4a']] as const) m.add(c, undefined, cyl(x, 0.78, z + 0.01, z + 0.15, 0.19)); for (const [x, y] of [[-0.58, 0.8], [-0.3, 0.84]]) m.add('#c3c7d6', undefined, cyl(x, y, 0, 0.26, 0.11), cyl(x, y, 0.26, 0.33, 0.11, 0.07), cyl(x, y, 0.33, 0.4, 0.07), cyl(x, y, 0.4, 0.43, 0.095)); return m;
}
export function jamKitchen(): Model {
  const { m, f } = hut({ wall: '#fbe3cf', roof: '#d9546a', door: '#6f9a5a', trim: WHITE }), cream = m.mat('#fdf3df');
  m.add(WHITE, undefined, box(-0.42, f + 0.01, 0.86, 0.5, 0.05, 0.28)); m.add('#7a4a4a', undefined, box(-0.42, f + 0.04, 0.88, 0.44, 0.03, 0.22)); m.add(WOOD, grain, box(-0.42, f + 0.12, 0.6, 0.54, 0.12, 0.03));
  ['#d8344a', '#8c4bb0', '#f0903c', '#d8344a'].forEach((c, i) => { const x = -0.78 + i * 0.24; m.add(c, glass, cyl(x, f + 0.13, 0.63, 0.8, 0.085)); m.add(i % 2 ? '#fdf3df' : '#e8506a', undefined, cyl(x, f + 0.13, 0.8, 0.85, 0.1, 0.07)); });
  m.add('#e8506a', stripes('x', 0.28, () => cream), rot(box(-0.42, f + 0.22, 1.28, 0.62, 0.26, 0.025), 'x', -0.5, [-0.42, f + 0.22, 1.28])); window_(m, 's', -0.06, 1.24, 0.86, 0.22, 0.2, undefined, true);
  sign(m, 0.72, f + 0.3, 1.55, 0.24); m.add('#e23b42', undefined, cap([0.72, f + 0.36, 1.59], [0.72, f + 0.36, 1.49], 0.085, 0.035)); m.add(GREEN, undefined, ell(0.72, f + 0.37, 1.67, 0.09, 0.05, 0.03));
  // Kupferkessel und Erdbeerkorb
  m.add('#c9713c', undefined, cut(uni(0.02, ell(-1.02, 0.78, 0.22, 0.22, 0.2, 0.2)), box(-1.02, 0.78, 0.5, 1, 1, 0.2))); m.add('#c9304a', speckle(1.4, 0.05), cyl(-1.02, 0.78, 0.24, 0.29, 0.18)); m.add('#c99a62', boards(0.07), cyl(-0.45, 0.82, 0, 0.16, 0.16, 0.2)); for (let i = 0; i < 6; i++) m.add('#e23b42', undefined, sph(-0.45 + Math.cos(i * 1.05) * 0.1, 0.82 + Math.sin(i * 1.05) * 0.1, 0.2, 0.065)); m.add('#b9654f', bricks(), box(-0.7, -0.3, 1.9, 0.14, 0.14, 0.42)); m.smoke = [-0.7, -0.3, 2.5]; return m;
}
export function loom(): Model {
  const { m, f } = hut({ wall: '#e9dcf0', roof: '#7d67ad', door: '#c9704a', trim: DARK }); window_(m, 'f', -0.42, f, 0.86, 0.34, 0.22, '#7d67ad', true); window_(m, 's', -0.06, 1.24, 0.86, 0.22, 0.2);
  sign(m, -0.1, f + 0.3, 1.55); m.add('#e8708a', (x, _y, z) => (Math.abs(Math.sin((x + z) * 34)) < 0.35 ? -1.2 : 0), sph(-0.12, f + 0.35, 1.55, 0.13)); m.add('#b98a5c', undefined, cap([-0.3, f + 0.42, 1.44], [0.08, f + 0.42, 1.68], 0.02));
  // Wollkorb und bunte Tücher an der Leine
  m.add('#c99a62', boards(0.07), cyl(-0.95, 0.8, 0, 0.2, 0.2, 0.25)); for (const [x, y, z, c] of [[-1.03, 0.76, 0.24, '#f8efe0'], [-0.86, 0.8, 0.25, '#7cc4d8'], [-0.95, 0.9, 0.24, '#f2b84e'], [-0.95, 0.8, 0.35, '#e8708a']] as const) m.add(c, (a, b, d) => (Math.abs(Math.sin((a + b + d) * 40)) < 0.4 ? -0.9 : 0), sph(x, y, z, 0.11));
  m.add(IRON, undefined, cap([0.12, f + 0.24, 1.16], [1.24, f + 0.24, 1.2], 0.014)); m.add('#7cc4d8', undefined, box(1.08, f + 0.24, 1.02, 0.09, 0.015, 0.16)); m.add('#f2b84e', undefined, box(0.28, f + 0.24, 1.0, 0.1, 0.015, 0.16)); tuft(m, 1.3, 0.72, 0.15, '#c9a0e0'); return m;
}
