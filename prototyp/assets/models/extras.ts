/** Ladenmöbel, Museum, Höhlenwesen, Haustiere, Pferd und was über Nacht auf die Farm kommt. Möbel stehen mit dem Rücken nach -y, Tiere schauen nach +x. */
import type { ObjectKind } from '@fl/shared';
import { Model, T } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, sph, torus, uni } from '../sdf';
import { bricks, glass, grain, leaves, planks, speckle, stones } from '../tex';
import { shell } from './village';
import { window_ } from './buildings';

const WOOD = '#b07d52', DARK = '#7a5238', LIGHT = '#d8ac78', CREAM = '#fdf3df', RED = '#d0605a', BLUE = '#6f9fcf', SAGE = '#8fb07a', GOLD = '#f2c14e', IRON = '#5a5566', WHITE = '#fbf7f0', LEAF = '#6cab47', CLAY = '#c9785a', GLOW = '#ffe59a', FIRE = '#ff9d3c', STONE = '#a9a39a', BREAD = '#d99a52', EYE = '#33222c';
const pair = <X,>(f: (s: number) => X) => [f(-1), f(1)];

// ---------- Möbel ----------
function tv() {
  const m = new Model(), scr = m.mat('#8fd6ea'), sun = m.mat(GOLD), hill = m.mat('#8fc95a');
  m.add(DARK, undefined, ...pair((s) => cap([s * 0.24, 0, 0], [s * 0.18, 0, 0.34], 0.035)), ...pair((s) => cap([s * 0.24, -0.24, 0], [s * 0.18, -0.2, 0.34], 0.035)));
  m.add(WOOD, (x, _y, z, _nx, ny) => { if (ny > 0.6 && Math.abs(x + 0.08) < 0.22 && Math.abs(z - 0.62) < 0.17) { T.m = Math.hypot(x + 0.16, z - 0.7) < 0.05 ? sun : z < 0.55 + Math.sin(x * 9) * 0.03 ? hill : scr; return Math.abs(x + z - 0.6) < 0.03 ? 1.2 : 0; } return (h3(x * 9, z * 9, 1) - 0.5) * 0.8; }, box(0, -0.1, 0.62, 0.4, 0.25, 0.27, 0.05));
  m.add(GOLD, undefined, sph(0.28, 0.16, 0.72, 0.045), sph(0.28, 0.16, 0.58, 0.045)); m.add(IRON, undefined, cap([0, -0.1, 0.88], [-0.2, -0.1, 1.16], 0.018), cap([0, -0.1, 0.88], [0.2, -0.1, 1.16], 0.018)); m.add(RED, undefined, sph(-0.2, -0.1, 1.17, 0.035), sph(0.2, -0.1, 1.17, 0.035)); return m;
}
function bakeOven() {
  const m = new Model(); m.add('#c97a5e', bricks(0.24, 0.12), cut(box(0, -0.16, 0.62, 0.9, 0.32, 0.62, 0.04), box(0, 0.16, 0.6, 0.36, 0.2, 0.2, 0.08)));
  m.add('#3f3640', undefined, box(0, 0, 0.6, 0.36, 0.02, 0.2)); m.add(FIRE, undefined, ell(-0.12, 0.08, 0.5, 0.12, 0.07, 0.12), ell(0.12, 0.08, 0.48, 0.13, 0.07, 0.1)); m.add(GLOW, undefined, ell(0, 0.11, 0.46, 0.12, 0.05, 0.07));
  m.add(STONE, stones(0.2), box(0, -0.14, 1.27, 0.95, 0.36, 0.05, 0.02)); m.add('#c97a5e', bricks(0.24, 0.12), box(0, -0.26, 1.6, 0.34, 0.2, 0.34, 0.03)); for (const x of [-0.6, -0.25, 0.3, 0.62]) m.add(BREAD, speckle(0.8), ell(x, 0.02, 1.38, 0.15, 0.11, 0.09)); m.lights.push([0, 0.2, 0.55, 52]); return m;
}
/** Regal mit zwei Böden, gefüllt über `put(x, z, i)` */
function rack(color: string, back: string, put: (m: Model, x: number, z: number, i: number) => void, rows = [0.42, 0.86, 1.3]) {
  const m = new Model(); m.add(back, planks(0.18), box(0, -0.4, 0.85, 0.86, 0.04, 0.83)); m.add(color, grain, ...pair((s) => box(s * 0.88, -0.24, 0.85, 0.045, 0.2, 0.85, 0.01)), ...[0.08, ...rows, 1.7].map((z) => box(0, -0.24, z - 0.04, 0.9, 0.21, 0.035, 0.01)));
  let i = 0; for (const z of [0.12, ...rows]) for (const x of [-0.6, -0.2, 0.2, 0.6]) put(m, x, z, i++); return m;
}
const breadShelf = () => rack(LIGHT, WOOD, (m, x, z, i) => { const k = i % 4; if (k === 1) m.add('#e8b86a', undefined, torus(x, -0.18, z + 0.08, 0.1, 0.045)); else if (k === 3) { m.add('#f3d9a4', undefined, ell(x, -0.2, z + 0.08, 0.12, 0.1, 0.08)); m.add(RED, undefined, sph(x, -0.12, z + 0.16, 0.035)); } else m.add(k ? '#b97440' : BREAD, speckle(0.8), ell(x, -0.18, z + 0.1, 0.17, 0.11, 0.1)); });
const mailShelf = () => rack('#c98d5a', DARK, (m, x, z, i) => { const c = [CREAM, '#e9c9a0', BLUE, WHITE, RED][i % 5]; if (i % 3 === 0) { m.add('#d9a868', undefined, box(x, -0.2, z + 0.13, 0.14, 0.12, 0.12, 0.01)); m.add(RED, undefined, box(x, -0.2, z + 0.13, 0.03, 0.125, 0.125)); } else for (let k = 0; k < 3; k++) m.add(k === 1 ? c : CREAM, undefined, box(x - 0.08 + k * 0.08, -0.2, z + 0.11, 0.022, 0.11, 0.1)); });
const barShelf = () => rack(DARK, '#8f5b3c', (m, x, z, i) => { const c = [SAGE, '#c9785a', '#8d7cc0', GOLD, '#8fd6ea', RED][i % 6]; for (const d of [-0.09, 0.09]) { m.add(c, undefined, cyl(x + d, -0.2, z, z + 0.17, 0.06)); m.add(c, undefined, cyl(x + d, -0.2, z + 0.16, z + 0.27, 0.026)); m.add(CREAM, undefined, cyl(x + d, -0.2, z + 0.05, z + 0.12, 0.064)); } });
const toolRack = () => rack(DARK, STONE, (m, x, z, i) => { m.add(LIGHT, undefined, cap([x, -0.24, z + 0.02], [x, -0.24, z + 0.3], 0.025)); const c = i % 3 === 1 ? GOLD : i % 3 ? '#8fb4d9' : IRON; m.add(c, undefined, i % 2 ? box(x, -0.22, z + 0.3, 0.13, 0.05, 0.05, 0.01) : ell(x + 0.05, -0.22, z + 0.29, 0.12, 0.04, 0.08)); }, [0.62, 1.16]);
function shopCounter() {
  const m = new Model(); m.add(WOOD, planks(0.16), box(0, 0, 0.3, 0.92, 0.3, 0.28, 0.02)); m.add(LIGHT, grain, box(0, 0, 0.61, 0.97, 0.36, 0.04, 0.02)); m.add(DARK, undefined, box(0, 0.02, 0.05, 0.93, 0.31, 0.05));
  m.add(IRON, undefined, box(0.52, 0, 0.75, 0.18, 0.16, 0.11, 0.03), box(0.52, -0.06, 0.92, 0.17, 0.05, 0.09, 0.02)); m.add(GLOW, undefined, box(0.52, 0, 0.93, 0.12, 0.012, 0.05)); m.add(GOLD, undefined, ell(-0.1, 0.08, 0.69, 0.07, 0.07, 0.055), sph(-0.1, 0.08, 0.76, 0.022));
  m.add(CREAM, undefined, box(-0.55, 0.05, 0.66, 0.17, 0.13, 0.012)); m.add(CLAY, undefined, cyl(-0.8, -0.1, 0.65, 0.79, 0.06, 0.08)); m.add(LEAF, leaves(1, 0.05), lumpy(sph(-0.8, -0.1, 0.87, 0.11), 0.03, 9)); return m;
}
function labMachine() {
  const m = new Model(); m.add('#7d8aa5', undefined, box(0, -0.16, 0.42, 0.88, 0.28, 0.42, 0.04)); m.add(IRON, undefined, box(0, 0.12, 0.42, 0.8, 0.02, 0.32, 0.02)); [RED, GOLD, '#7be0a0', '#8fd6ea', RED, GOLD].forEach((c, i) => m.add(c, undefined, sph(-0.62 + (i % 3) * 0.2, 0.15, 0.6 - Math.floor(i / 3) * 0.2, 0.055)));
  m.add(CREAM, undefined, ell(0.4, 0.13, 0.5, 0.2, 0.03, 0.2)); m.add(RED, undefined, cap([0.4, 0.17, 0.46], [0.5, 0.17, 0.62], 0.02)); m.add(IRON, undefined, cyl(-0.5, -0.16, 0.84, 0.92, 0.2), cyl(0.45, -0.16, 0.84, 1.42, 0.07));
  m.add('#a7ecc0', (x, y, z) => (z > 1.2 ? glass(x, y, z, 0, 1, 0) * 0.5 : (h3(x / 0.05, y / 0.05, z / 0.05) > 0.86 ? 2 : 0)), cyl(-0.5, -0.16, 0.92, 1.42, 0.17)); m.add(IRON, undefined, cyl(-0.5, -0.16, 1.42, 1.5, 0.2)); m.add(GOLD, undefined, torus(0.45, -0.16, 1.05, 0.13, 0.025), torus(0.45, -0.16, 1.2, 0.13, 0.025), torus(0.45, -0.16, 1.35, 0.13, 0.025), sph(0.45, -0.16, 1.52, 0.12));
  m.add('#c78a5a', undefined, cap([-0.32, -0.16, 1.44], [0.3, -0.16, 1.52], 0.03)); m.lights.push([-0.5, -0.1, 1.2, 46]); return m;
}
function examTable() {
  const m = new Model(); m.add(IRON, undefined, ...pair((s) => cyl(s * 0.7, 0.2, 0, 0.5, 0.035)), ...pair((s) => cyl(s * 0.7, -0.2, 0, 0.5, 0.035))); m.add(WHITE, undefined, box(0, 0, 0.55, 0.9, 0.34, 0.07, 0.05)); m.add('#9fd0c4', undefined, box(-0.1, 0, 0.625, 0.5, 0.35, 0.012));
  m.add(WHITE, undefined, box(0.7, -0.05, 0.71, 0.14, 0.12, 0.09, 0.02)); m.add(RED, undefined, box(0.7, 0.075, 0.71, 0.07, 0.01, 0.022), box(0.7, 0.075, 0.71, 0.022, 0.01, 0.07)); m.add('#6d8fb5', undefined, ell(-0.2, 0.05, 0.68, 0.14, 0.14, 0.05)); m.add('#e8b87a', undefined, ell(-0.2, 0.05, 0.75, 0.1, 0.08, 0.06), sph(-0.1, 0.05, 0.8, 0.055)); return m;
}
function plantTable() {
  const m = new Model(); m.add(DARK, undefined, ...pair((s) => box(s * 0.8, 0, 0.22, 0.05, 0.3, 0.22))); m.add(WOOD, planks(0.16), box(0, 0, 0.48, 0.94, 0.36, 0.045, 0.01));
  [[-0.68, 0.1, '#e8504a'], [-0.3, -0.12, '#f9d54a'], [0.05, 0.12, '#b48ae0'], [0.4, -0.1, '#ffffff'], [0.72, 0.1, '#ef8fb0']].forEach(([x, y, c], i) => { const X = x as number, Y = y as number; m.add(CLAY, undefined, cyl(X, Y, 0.52, 0.68, 0.09, 0.13)); m.add(i % 2 ? '#5f9f45' : LEAF, leaves(1.1, 0.05), lumpy(sph(X, Y, 0.8, 0.15), 0.04, 9)); for (let k = 0; k < 4; k++) m.add(c as string, undefined, sph(X + Math.cos(k * 1.7 + i) * 0.1, Y + Math.sin(k * 1.7 + i) * 0.1, 0.88 + (k % 2) * 0.06, 0.045)); }); return m;
}
function netRack() {
  const m = new Model(); m.add(DARK, grain, ...pair((s) => cyl(s * 0.4, -0.2, 0, 1.5, 0.04)), cap([-0.46, -0.2, 1.46], [0.46, -0.2, 1.46], 0.035)); m.add('#cdb992', (x, _y, z) => (Math.abs((((x + z) * 7) % 1) - 0.5) < 0.16 || Math.abs((((x - z + 9) * 7) % 1) - 0.5) < 0.16 ? 1.2 : -2.2), box(0, -0.16, 0.95, 0.34, 0.02, 0.48, 0.02));
  m.add(RED, undefined, sph(-0.26, -0.1, 0.55, 0.07), sph(0.05, -0.1, 0.48, 0.07)); m.add(GOLD, undefined, sph(0.28, -0.1, 0.56, 0.07)); return m;
}
function vitrine() {
  const m = new Model(), cloth = m.mat('#a8475a'); m.add(DARK, (x, y, z, _nx, ny) => (ny > 0.6 && Math.abs(z - 0.26) < 0.16 && Math.abs(Math.abs(x) - 0.44) < 0.34 ? 1 : (h3(x * 9, y * 9, z * 3) - 0.5)), box(0, 0, 0.26, 0.92, 0.32, 0.26, 0.02)); m.add(LIGHT, (x, y) => { if (Math.abs(x) < 0.82 && Math.abs(y) < 0.24) T.m = cloth; return 0; }, box(0, 0, 0.55, 0.95, 0.35, 0.035, 0.01));
  m.add(GOLD, undefined, ...pair((s) => cyl(s * 0.9, -0.3, 0.58, 1.08, 0.022)), ...pair((s) => cyl(s * 0.9, 0.3, 0.58, 0.64, 0.022)), cap([-0.9, -0.3, 1.08], [0.9, -0.3, 1.08], 0.022)); m.add('#bfe3ea', glass, box(0, -0.31, 0.83, 0.88, 0.008, 0.23)); return m;
}
function cradle() {
  const m = new Model(); m.add(DARK, undefined, ...pair((s) => cap([s * 0.3, -0.3, 0.05], [s * 0.3, 0.3, 0.05], 0.03))); m.add(WOOD, planks(0.13), cut(box(0, 0, 0.3, 0.42, 0.3, 0.2, 0.06), box(0, 0, 0.42, 0.36, 0.24, 0.16, 0.04))); m.add(WOOD, grain, box(-0.4, 0, 0.55, 0.035, 0.28, 0.2, 0.05));
  m.add(WHITE, undefined, ell(-0.22, 0, 0.42, 0.12, 0.17, 0.06)); m.add('#f3cfae', undefined, sph(-0.2, 0, 0.5, 0.095)); m.add('#8a5a3c', undefined, ell(-0.25, 0, 0.55, 0.07, 0.08, 0.05)); m.add('#a5d3ec', (x, y) => (Math.floor((x + 3) / 0.12) + Math.floor((y + 3) / 0.12)) % 2 ? 0.7 : -0.3, ell(0.1, 0, 0.42, 0.28, 0.24, 0.11)); m.add(EYE, undefined, sph(-0.12, 0.05, 0.53, 0.014), sph(-0.12, -0.05, 0.53, 0.014)); return m;
}
function petBed() { const m = new Model(); m.add('#c98d5a', grain, torus(0, 0, 0.1, 0.32, 0.09)); m.add(RED, speckle(0.5), ell(0, 0, 0.08, 0.3, 0.3, 0.07)); m.add(CREAM, undefined, cap([-0.12, 0.02, 0.16], [0.08, 0.06, 0.16], 0.03), sph(-0.14, -0.01, 0.17, 0.035), sph(-0.14, 0.05, 0.17, 0.035), sph(0.1, 0.03, 0.17, 0.035), sph(0.1, 0.09, 0.17, 0.035)); return m; }
/** Alles, was wie ein Möbel gedreht werden kann */
export const SHOPFIT: Partial<Record<ObjectKind, () => Model>> = { tv, bake_oven: bakeOven, bread_shelf: breadShelf, mail_shelf: mailShelf, bar_shelf: barShelf, tool_rack: toolRack, shop_counter: shopCounter, lab_machine: labMachine, exam_table: examTable, plant_table: plantTable, net_rack: netRack, vitrine, cradle, pet_bed: petBed };

// ---------- Draußen ----------
function museum() {
  const { m, f } = shell({ hw: 1.75, hd: 1.15, wall: 1.7, color: '#e6ddcb', tex: stones(0.32), roof: '#4f78b5', rise: 1.0, trim: WHITE, door: 0, doorColor: '#7a5238' });
  m.add(STONE, stones(0.24), box(0, f + 0.24, 0.08, 1.3, 0.3, 0.08, 0.02), box(0, f + 0.46, 0.04, 1.42, 0.14, 0.04)); for (const x of [-1.1, -0.55, 0.55, 1.1]) m.add(WHITE, undefined, cyl(x, f + 0.32, 0.16, 1.5, 0.085, 0.07), box(x, f + 0.32, 0.2, 0.12, 0.12, 0.05), box(x, f + 0.32, 1.52, 0.12, 0.12, 0.05));
  m.add(WHITE, undefined, box(0, f + 0.28, 1.62, 1.36, 0.22, 0.07, 0.02)); m.add(GOLD, undefined, ell(0, f + 0.5, 1.63, 0.16, 0.04, 0.05)); window_(m, 's', 0, 1.75, 1.05, 0.32, 0.36, undefined, true); m.lights.push([0, f, 1.05, 48]);
  m.add('#4f78b5', undefined, box(-1.5, f + 0.1, 1.1, 0.13, 0.03, 0.42), box(1.5, f + 0.1, 1.1, 0.13, 0.03, 0.42)); m.add(GOLD, undefined, ...pair((s) => ell(s * 1.5, f + 0.14, 1.15, 0.07, 0.02, 0.09))); return m;
}
function traderCart() {
  const m = new Model(); m.add(DARK, undefined, ...[[-0.8, 0.62], [0.8, 0.62], [-0.8, -0.62], [0.8, -0.62]].map(([x, y]) => ({ ...torus(0, 0, 0, 0.26, 0.055), c: [x, y, 0.32] as [number, number, number], f: (a: number, b: number, c: number) => { const q = Math.hypot(a - x, c - 0.32) - 0.26; return Math.hypot(q, b - y) - 0.055; } })));
  m.add(WOOD, planks(0.16), box(0, 0, 0.5, 1.15, 0.56, 0.12, 0.02)); m.add(LIGHT, grain, box(0, 0.52, 0.72, 1.15, 0.05, 0.12, 0.01)); m.add(DARK, undefined, ...[[-1.05, 0.5], [1.05, 0.5], [-1.05, -0.5], [1.05, -0.5]].map(([x, y]) => cyl(x, y, 0.6, 1.62, 0.04)));
  const w = m.mat(CREAM); m.add('#8d5cb0', (x) => { if (Math.floor((x + 9) / 0.28) % 2) T.m = w; return 0; }, box(0, 0, 1.68, 1.24, 0.66, 0.05, 0.03), box(0, 0.64, 1.56, 1.24, 0.03, 0.12, 0.03), box(1.22, 0, 1.56, 0.03, 0.66, 0.12, 0.03)); m.add('#8d5cb0', undefined, ell(0, 0, 1.72, 1.1, 0.5, 0.26));
  [[-0.8, RED], [-0.45, GOLD], [-0.1, '#7be0a0'], [0.25, BLUE], [0.6, '#e88ac0'], [0.9, FIRE]].forEach(([x, c], i) => m.add(c as string, undefined, i % 2 ? sph(x as number, 0.18, 0.76, 0.13) : box(x as number, 0.18, 0.76, 0.12, 0.12, 0.13, 0.03))); m.add('#c98d5a', undefined, box(-0.4, -0.25, 0.85, 0.5, 0.16, 0.22, 0.04)); m.add(GLOW, undefined, sph(1.1, 0.68, 1.36, 0.09)); m.lights.push([1.1, 0.68, 1.36, 56]); return m;
}
function meteorite() {
  const m = new Model(), hot = m.mat('#ff9d3c'), vio = m.mat('#c08af0'); m.add('#6f5a48', speckle(1), lumpy(torus(0, 0, 0.02, 0.78, 0.15), 0.06, 7)); m.add('#4f4660', (x, y, z) => { const n = h3(x / 0.14, y / 0.14, z / 0.14), c = Math.abs(Math.sin(x * 7 + z * 5) + Math.sin(y * 8 - z * 4)); if (c < 0.14) { T.m = hot; return 1.6; } if (n > 0.93) { T.m = vio; return 2; } return (n - 0.5) * 1.6; }, lumpy(ell(0, 0, 0.42, 0.58, 0.54, 0.5), 0.09, 5));
  m.lights.push([0, 0.3, 0.5, 60]); return m;
}
const stalk = (m: Model, z: number, c = '#5f8f3f') => m.add(c, grain, cap([0, 0, z], [0.1, -0.05, z + 0.3], 0.11, 0.07)).add(LEAF, leaves(1.2, 0.08), lumpy(ell(-0.35, 0.25, z + 0.02, 0.4, 0.26, 0.06), 0.04, 7), lumpy(ell(0.42, 0.1, z - 0.02, 0.36, 0.26, 0.06), 0.04, 7));
function giantPumpkin() { const m = new Model(), P: ReturnType<typeof ell>[] = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; P.push(ell(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.78, 0.58, 0.58, 0.78)); } m.add('#ef8a35', (x, y) => (Math.abs(Math.sin(Math.atan2(y, x) * 4.5 + 1.57)) < 0.16 ? -1.6 : 0), ...P); return stalk(m, 1.45); }
function giantMelon() { const m = new Model(); m.add('#69b04a', (x, y, z) => (Math.sin(Math.atan2(y, x) * 9 + Math.sin(z * 9) * 0.5) > 0.35 ? -2 : 0.5), ell(0, 0, 0.92, 1.18, 1.18, 0.92)); return stalk(m, 1.75); }
function giantKale() { const m = new Model(); m.add('#a6d468', undefined, sph(0, 0, 0.8, 0.72)); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + r * 0.4, R = 1.05 - r * 0.24; m.add(['#5f9f45', '#74b651', '#8fc95a'][r], (x, y) => (Math.abs(Math.sin(Math.atan2(y, x) * 14)) < 0.18 ? 1.2 : 0), lumpy(ell(Math.cos(a) * R, Math.sin(a) * R, 0.36 + r * 0.32, 0.4, 0.4, 0.34 + r * 0.05), 0.05, 6)); } return m; }
export const OUTSIDE: Partial<Record<ObjectKind, () => Model>> = { museum, trader_cart: traderCart, meteorite, giant_pumpkin: giantPumpkin, giant_melon: giantMelon, giant_kale: giantKale };

// ---------- Tiere und Wesen ----------
const eyes = (m: Model, x: number, y: number, z: number, r: number, shut = false) => { for (const s of [-1, 1]) { if (shut) { m.add(EYE, undefined, cap([x, s * y * 0.75, z], [x - 0.01, s * y * 1.25, z], r * 0.45)); continue; } m.add(EYE, undefined, sph(x, s * y, z, r)); m.add('#ffffff', undefined, sph(x + r * 0.55, s * y + r * 0.3, z + r * 0.5, r * 0.42)); } };
const step = (i: number, leg: number) => (i < 0 ? 0 : Math.sin((i / 4) * Math.PI * 2 + (leg % 2) * Math.PI));
/** Glibber: hüpft und plustert sich auf */
function gooey(i: number) { const m = new Model(), h = [0.3, 0.24, 0.3, 0.37][i], z = i === 3 ? 0.1 : 0, r = 0.36 - (h - 0.3) * 0.7; m.add('#5fd08a', (x, y, q) => (h3(x / 0.08, y / 0.08, q / 0.08) > 0.92 ? 1.8 : 0), uni(0.08, ell(0, 0, z + h * 0.8, r, r, h), ell(0, 0, z + 0.08, r + 0.04, r + 0.04, 0.09))); m.add('#a8f0c0', undefined, ell(-0.08, 0.1, z + h * 1.5, 0.1, 0.07, 0.04)); eyes(m, r - 0.04, 0.12, z + h * 0.95, 0.06); m.add('#2f7a55', undefined, cap([r + 0.01, -0.05, z + h * 0.6], [r + 0.01, 0.05, z + h * 0.6], 0.02)); m.add('#7be0a0', undefined, cap([0, 0, z + h * 1.7], [-0.05, 0, z + h * 1.7 + 0.14], 0.03), sph(-0.05, 0, z + h * 1.7 + 0.17, 0.05)); return m; }
/** Flattermaus mit großen Ohren */
function flutter(i: number) { const m = new Model(), z = 0.72 + [0, 0.05, 0.08, 0.04][i], w = [0.28, 0.1, -0.2, -0.02][i]; m.add('#8d74b8', speckle(0.4), ell(0, 0, z, 0.19, 0.18, 0.18)); m.add('#d9c4ee', undefined, ell(0.08, 0, z - 0.06, 0.12, 0.12, 0.1)); for (const s of [-1, 1]) { m.add('#8d74b8', undefined, cap([0.02, s * 0.1, z + 0.12], [0.0, s * 0.17, z + 0.34], 0.065, 0.03)); m.add('#6a5494', undefined, cap([-0.02, s * 0.14, z + 0.02], [-0.02, s * 0.36, z + 0.02 + w], 0.05, 0.035), cap([-0.02, s * 0.36, z + 0.02 + w], [-0.06, s * 0.56, z - 0.08 + w * 0.8], 0.035, 0.015), ell(-0.04, s * 0.32, z - 0.03 + w * 0.6, 0.05, 0.2, 0.09)); } eyes(m, 0.15, 0.075, z + 0.03, 0.045); m.add('#ffffff', undefined, cap([0.18, 0.03, z - 0.05], [0.18, 0.03, z - 0.09], 0.014, 0.005)); return m; }
/** Kieselkrabbler: ein Stein mit Beinen */
function pebble(i: number) { const m = new Model(), z = 0.24 + (i % 2) * 0.02; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = step(i, k + (s > 0 ? 1 : 0)) * 0.06, x = -0.18 + k * 0.17; m.add('#d98a5a', undefined, cap([x, s * 0.18, 0.18], [x + a, s * 0.36, 0.03], 0.035, 0.025)); } m.add('#9a93a0', speckle(1.2, 0.07), lumpy(ell(-0.02, 0, z + 0.08, 0.32, 0.27, 0.25), 0.05, 7)); m.add('#b87ae0', undefined, cap([-0.08, 0.05, z + 0.28], [-0.12, 0.08, z + 0.46], 0.06, 0.015), cap([0.02, -0.06, z + 0.28], [0.04, -0.1, z + 0.4], 0.045, 0.012)); m.add('#d98a5a', undefined, ell(0.26, 0, z - 0.02, 0.1, 0.16, 0.1)); eyes(m, 0.33, 0.085, z + 0.04, 0.045); for (const s of [-1, 1]) m.add('#d98a5a', undefined, cap([0.22, s * 0.18, z - 0.06], [0.36, s * 0.24, z - 0.06], 0.04), sph(0.4, s * 0.23, z - 0.03, 0.07)); return m; }
export const CRITTERS: Record<string, (i: number) => Model> = { gooey, flutter, pebble };

export const PET_FRAMES = ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'sit', 'sleep'] as const;
type PF = (typeof PET_FRAMES)[number];
const W = (f: PF) => (f.startsWith('walk') ? Number(f[4]) : -1);
function legs4(m: Model, w: number, x: number, y: number, h: number, r: number, c: string, paw: string) { for (const [i, a, s] of [[0, x, 1], [1, x, -1], [2, -x, -1], [3, -x, 1]] as const) { const d = step(w, i) * h * 0.45; m.add(c, undefined, cap([a, s * y, h], [a + d, s * y, 0.05], r, r * 0.85)); m.add(paw, undefined, ell(a + d + 0.02, s * y, 0.04, r * 1.25, r * 1.05, 0.045)); } }
function dog(f: PF) {
  const m = new Model(), w = W(f), sleep = f === 'sleep', sit = f === 'sit', F = '#d9995a', C = CREAM, D = '#a86a3a';
  if (sleep) { m.add(F, speckle(0.4), ell(0, 0, 0.15, 0.3, 0.2, 0.15)); m.add(C, undefined, cap([0.12, 0.12, 0.05], [0.3, 0.12, 0.05], 0.045)); }
  else if (sit) { m.add(F, speckle(0.4), uni(0.08, ell(-0.12, 0, 0.17, 0.18, 0.17, 0.16), cap([-0.08, 0, 0.2], [0.08, 0, 0.42], 0.15, 0.12))); m.add(F, undefined, ...pair((s) => cap([0.12, s * 0.08, 0.34], [0.17, s * 0.09, 0.05], 0.05, 0.045))); m.add(C, undefined, ell(0.15, 0, 0.32, 0.07, 0.09, 0.12), ...pair((s) => ell(0.2, s * 0.09, 0.04, 0.065, 0.05, 0.04))); }
  else { legs4(m, w, 0.18, 0.1, 0.2, 0.05, F, C); m.add(F, speckle(0.4), uni(0.08, ell(0.08, 0, 0.32, 0.2, 0.15, 0.15), ell(-0.12, 0, 0.31, 0.18, 0.14, 0.14))); m.add(C, undefined, ell(0.2, 0, 0.29, 0.09, 0.11, 0.12)); }
  const hx = sleep ? 0.33 : sit ? 0.16 : 0.32, hz = sleep ? 0.2 : sit ? 0.62 : 0.52 + (w % 2 === 1 ? 0.015 : 0); m.add(F, undefined, ell(hx, 0, hz, 0.155, 0.155, 0.145)); m.add(C, undefined, ell(hx + 0.12, 0, hz - 0.05, 0.1, 0.08, 0.065), ell(hx + 0.1, 0, hz + 0.05, 0.06, 0.03, 0.1)); m.add(EYE, undefined, ell(hx + 0.21, 0, hz - 0.025, 0.03, 0.04, 0.028)); if (!sleep) m.add('#e8788a', undefined, ell(hx + 0.17, 0.0, hz - 0.115, 0.045, 0.035, 0.018));
  for (const s of [-1, 1]) m.add(D, undefined, cap([hx - 0.03, s * 0.13, hz + 0.09], [hx - 0.01, s * 0.2, hz - 0.08], 0.055, 0.05)); eyes(m, hx + 0.12, 0.075, hz + 0.035, 0.032, sleep); if (!sleep) { m.add(RED, undefined, cyl(hx - 0.06, 0, hz - 0.17, hz - 0.125, 0.115)); m.add(GOLD, undefined, sph(hx + 0.06, 0, hz - 0.18, 0.032)); }
  const t = w < 0 ? 0 : (w % 2 ? 0.08 : -0.08); m.add(F, undefined, sleep ? cap([-0.28, 0.02, 0.1], [-0.1, 0.24, 0.06], 0.045) : cap([-0.27, 0, sit ? 0.12 : 0.36], [-0.4, t, sit ? 0.28 : 0.56], 0.05, 0.035)); if (!sleep) m.add(C, undefined, sph(-0.41, t, sit ? 0.3 : 0.58, 0.045)); return m;
}
function cat(f: PF) {
  const m = new Model(), w = W(f), sleep = f === 'sleep', sit = f === 'sit', F = '#8f8a9c', C = '#fbf4ea', st = m.mat('#6b6678'), stripe = (x: number) => { if (Math.abs(((x * 9 + 50) % 1) - 0.5) < 0.17) T.m = st; return 0; };
  if (sleep) { m.add(F, stripe, ell(0, 0, 0.13, 0.25, 0.21, 0.13)); m.add(F, undefined, cap([-0.2, 0.05, 0.07], [0.08, 0.25, 0.05], 0.04), cap([0.08, 0.25, 0.05], [0.24, 0.17, 0.05], 0.04)); }
  else if (sit) { m.add(F, stripe, uni(0.07, ell(-0.08, 0, 0.14, 0.16, 0.14, 0.14), cap([-0.05, 0, 0.18], [0.06, 0, 0.36], 0.12, 0.09))); m.add(C, undefined, ell(0.12, 0, 0.27, 0.05, 0.07, 0.1), ...pair((s) => cap([0.1, s * 0.06, 0.2], [0.14, s * 0.065, 0.04], 0.04))); m.add(F, undefined, cap([-0.2, 0.03, 0.05], [-0.05, 0.23, 0.05], 0.035), cap([-0.05, 0.23, 0.05], [0.14, 0.2, 0.05], 0.035)); }
  else { legs4(m, w, 0.15, 0.08, 0.17, 0.038, F, C); m.add(F, stripe, uni(0.06, ell(0.07, 0, 0.26, 0.17, 0.115, 0.115), ell(-0.1, 0, 0.26, 0.16, 0.115, 0.115))); const t = w < 0 ? 0 : (w % 2 ? 0.05 : -0.05); m.add(F, undefined, cap([-0.22, 0, 0.3], [-0.34, t, 0.48], 0.036), cap([-0.34, t, 0.48], [-0.3, t, 0.64], 0.036, 0.03)); m.add(C, undefined, sph(-0.3, t, 0.65, 0.035)); }
  const hx = sleep ? 0.24 : sit ? 0.12 : 0.26, hz = sleep ? 0.17 : sit ? 0.52 : 0.43 + (w % 2 === 1 ? 0.012 : 0); m.add(F, undefined, ell(hx, 0, hz, 0.135, 0.15, 0.125)); m.add(C, undefined, ell(hx + 0.095, 0, hz - 0.045, 0.06, 0.075, 0.05)); m.add('#ee8fa0', undefined, sph(hx + 0.15, 0, hz - 0.02, 0.02));
  for (const s of [-1, 1]) { m.add(F, undefined, cap([hx - 0.02, s * 0.09, hz + 0.08], [hx - 0.02, s * 0.125, hz + 0.22], 0.055, 0.012)); m.add('#f0b3ba', undefined, cap([hx + 0.025, s * 0.095, hz + 0.1], [hx + 0.015, s * 0.12, hz + 0.18], 0.025, 0.008)); } eyes(m, hx + 0.1, 0.07, hz + 0.025, 0.034, sleep); if (!sleep) m.add(BLUE, undefined, cyl(hx - 0.05, 0, hz - 0.14, hz - 0.105, 0.09)); return m;
}
export const PETS: Record<string, (f: PF) => Model> = { dog, cat };
export const HORSE_FRAMES = ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'eat'] as const;
export function horse(f: (typeof HORSE_FRAMES)[number]) {
  const m = new Model(), w = f.startsWith('walk') ? Number(f[4]) : -1, eat = f === 'eat', F = '#b9774a', M = '#5c3b2e', C = CREAM, z = 0.72 + (w % 2 === 1 ? 0.02 : 0); legs4(m, w, 0.32, 0.15, 0.56, 0.07, F, M); for (const s of [-1, 1]) m.add(C, undefined, cyl(0.32 + step(w, s > 0 ? 0 : 1) * 0.2, s * 0.15, 0.09, 0.19, 0.078));
  m.add(F, speckle(0.35, 0.08), uni(0.12, ell(0.18, 0, z, 0.32, 0.23, 0.24), ell(-0.2, 0, z, 0.32, 0.235, 0.24))); const [hx, hz] = eat ? [0.86, 0.26] : [0.72, 1.24 + (w % 2 === 1 ? 0.02 : 0)];
  m.add(F, undefined, cap([0.36, 0, z + 0.08], [hx - 0.1, 0, hz], 0.18, 0.12), cap([hx - 0.08, 0, hz + 0.02], [hx + 0.16, 0, hz - 0.16], 0.135, 0.095)); m.add(C, undefined, ell(hx + 0.17, 0, hz - 0.17, 0.09, 0.095, 0.085), cap([hx + 0.02, 0, hz + 0.1], [hx + 0.14, 0, hz - 0.04], 0.035)); m.add(M, undefined, sph(hx + 0.24, 0.045, hz - 0.15, 0.018), sph(hx + 0.24, -0.045, hz - 0.15, 0.018));
  for (const s of [-1, 1]) m.add(F, undefined, cap([hx - 0.09, s * 0.075, hz + 0.1], [hx - 0.1, s * 0.1, hz + 0.26], 0.045, 0.015)); m.add(M, leaves(0.8, 0.05), ...[0, 1, 2, 3, 4].map((i) => { const k = i / 4; return sph(0.28 + (hx - 0.44) * k, 0, z + 0.28 + (hz + 0.1 - z - 0.28) * k, 0.1); }), sph(hx + 0.0, 0, hz + 0.14, 0.075)); eyes(m, hx + 0.03, 0.115, hz, 0.036);
  m.add(M, undefined, cap([-0.5, 0, z + 0.12], [-0.64, w < 0 ? 0 : (w % 2 ? 0.06 : -0.06), z - 0.3], 0.085, 0.05)); m.add('#c04f58', undefined, ell(-0.02, 0, z + 0.2, 0.25, 0.225, 0.09)); m.add(DARK, undefined, ell(-0.02, 0, z + 0.27, 0.19, 0.15, 0.06), cap([-0.2, 0, z + 0.28], [-0.23, 0, z + 0.4], 0.06, 0.045)); m.add(GOLD, undefined, ...pair((s) => sph(-0.02, s * 0.235, z + 0.02, 0.03))); return m;
}
