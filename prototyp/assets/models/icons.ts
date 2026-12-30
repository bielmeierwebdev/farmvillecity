import { produce2, treeIcon } from './harvest';
import { CROP_IDS, type CropId } from '@fl/shared';
import { Model, T } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, rot, sph, torus, uni, type Shape } from '../sdf';
import { boards, glass, grain, leaves, planks, speckle } from '../tex';
import { stall } from './buildings';
import { feastFind, kettle, parcel } from './feast';
import { sunHead } from './crops';
import { moreIcons } from './icons2';
import { houseIcons } from './icons3';
import { kitchenIcons } from './icons4';
import { planter } from './props';

const M = () => new Model();
const WOOD = '#b07c4f', IRON = '#b9bccb', DARK = '#5a5566', PAPER = '#fdf3df', RED = '#e0534a', GREEN = '#6cab47', GOLD = '#f6c945';
/** Richtet eine flache Form (Normale +z) zur Kamera aus. */
const face = (s: Shape): Shape => rot(rot({ c: [s.c[0], -s.c[1], s.c[2]], r: s.r, f: (x, y, z) => s.f(x, -y, z) }, 'x', -Math.PI / 3), 'z', -Math.PI / 4);
const flat = (m: Model, color: string, ...s: Shape[]) => m.add(color, undefined, ...s.map(face));

function produce(m: Model, id: CropId, k = 1, dx = 0, dz = 0) {
  const P = (x: number, z: number): [number, number, number] => [dx + x * 0.7 * k, dx * -1 - x * 0.7 * k, dz + z * k];
  switch (id) {
    case 'wheat': for (const a of [-0.5, 0, 0.5]) { m.add('#e9b949', undefined, cap(P(0, -0.7), P(a, 0.3), 0.035 * k)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) m.add('#f4cd5e', undefined, cap(P(a * (0.75 + i * 0.14) + s * 0.03, 0.15 + i * 0.17), P(a * (0.8 + i * 0.14) + s * 0.13, 0.3 + i * 0.17), 0.07 * k, 0.04 * k)); } m.add(RED, undefined, cap(P(-0.08, -0.3), P(0.08, -0.3), 0.09 * k)); break;
    case 'carrot': m.add('#f0873a', (_x, _y, z) => (Math.floor(z / 0.13) % 3 === 0 ? -0.9 : 0), cap(P(-0.1, 0.25), P(0.28, -0.75), 0.26 * k, 0.05 * k)); for (const a of [-0.45, -0.2, 0.08]) m.add(GREEN, undefined, cap(P(-0.12, 0.42), P(a - 0.05, 0.95), 0.04 * k, 0.09 * k)); break;
    case 'potato': m.add('#d3a263', speckle(1.2, 0.08), lumpy(cap(P(-0.25, -0.05), P(0.25, 0.1), 0.38 * k, 0.33 * k), 0.05, 3)); m.add('#9a6d3e', undefined, sph(...P(-0.2, 0.2), 0.05), sph(P(0.1, 0)[0] + 0.24, P(0.1, 0)[1] + 0.24, P(0, 0.1)[2], 0.05)); break;
    case 'strawberry': m.add('#e23b42', (x, y, z) => (h3(x / 0.11, y / 0.11, z / 0.11) > 0.8 ? 2 : 0), cap(P(0, 0.12), P(0, -0.42), 0.42 * k, 0.14 * k)); for (let i = 0; i < 6; i++) m.add(GREEN, undefined, cap(P(0, 0.52), [dx + Math.cos(i) * 0.33 * k, -dx + Math.sin(i) * 0.33 * k, dz + 0.42 * k], 0.07 * k, 0.05 * k)); m.add(GREEN, undefined, cap(P(0, 0.5), P(0.08, 0.75), 0.045 * k)); break;
    case 'corn': m.add('#f6cf45', (x, y, z) => ((Math.floor(z / 0.1) + Math.floor((x - y) / 0.1)) % 2 ? -0.8 : 0.4), cap(P(0, 0.5), P(0, -0.4), 0.2 * k, 0.27 * k)); m.add('#7dbb4e', undefined, cap(P(-0.2, -0.65), P(-0.36, 0.2), 0.17 * k, 0.05 * k), cap(P(0.2, -0.65), P(0.36, 0.2), 0.17 * k, 0.05 * k), cap(P(0, -0.75), P(0, -0.9), 0.08 * k)); break;
    case 'tomato': m.add('#e2443a', undefined, ell(dx, -dx, dz, 0.55 * k, 0.55 * k, 0.48 * k)); for (let i = 0; i < 5; i++) m.add(GREEN, undefined, cap(P(0, 0.47), [dx + Math.cos(i * 1.26) * 0.3 * k, -dx + Math.sin(i * 1.26) * 0.3 * k, dz + 0.42 * k], 0.06 * k, 0.03 * k)); m.add(GREEN, undefined, cap(P(0, 0.45), P(0.05, 0.68), 0.045 * k)); break;
    case 'sunflower': sunHead(m, dx, -dx, dz, 3.2 * k, '#f9c735'); break;
    default: produce2(m, id, P, k);
  }
}
/** Punkt in der Bildebene eines Symbols */
const FLAT = (x: number, z: number): [number, number, number] => [x * 0.7, -x * 0.7, z];
export function icons(): Record<string, Model> {
  const o: Record<string, Model> = {};
  for (const t of ['acorn', 'pinecone', 'birch_seed', 'sapling_apple', 'sapling_cherry', 'sapling_plum']) { o[t] = new Model(); treeIcon(t, o[t], FLAT); }
  const def = (n: string, f: (m: Model) => void) => { const m = M(); f(m); o[n] = m; };
  for (const c of CROP_IDS) {
    def(c, (m) => produce(m, c));
    def(`seed_${c}`, (m) => {
      m.add('#d9b98a', speckle(0.9, 0.09), uni(0.12, ell(0, 0, 0.1, 0.62, 0.62, 0.6), cyl(0, 0, 0.5, 0.9, 0.26, 0.4))); m.add(RED, undefined, torus(0, 0, 0.66, 0.29, 0.06));
      m.add(PAPER, undefined, ell(0.4, 0.4, 0.05, 0.3, 0.3, 0.36)); const s = M(); produce(s, c, 0.42);
      for (const p of s.prims) m.prims.push({ ...p, m: m.mat(s.mats[p.m]), s: { c: [p.s.c[0] + 0.72, p.s.c[1] + 0.72, p.s.c[2] + 0.08], r: p.s.r, f: (x, y, z) => p.s.f(x - 0.72, y - 0.72, z - 0.08) } });
    });
  }
  def('hand', (m) => { const s = '#fbe3c4'; flat(m, s, box(0, -0.1, 0, 0.34, 0.36, 0.12, 0.1), ...[-0.24, -0.08, 0.08, 0.24].map((x, i) => cap([x, 0.2, 0], [x * 1.25, 0.62 + [0, 0.12, 0.1, -0.02][i], 0], 0.1)), cap([0.3, -0.2, 0], [0.62, 0.16, 0], 0.11)); flat(m, '#5b8bc9', box(0, -0.62, 0, 0.3, 0.16, 0.16, 0.05)); });
  // Werkzeuge in Eisen, Kupfer, Stahl und Gold
  [IRON, '#d07f4a', '#8fb4d9', '#f2bf3a'].forEach((metal, i) => {
    const x = i ? `_${i + 1}` : '', CREAMY = '#f3e3c4', EDGE = ['#c9ccd8', '#f0b080', '#d3e6f5', '#ffe791'];
    def(`hoe${x}`, (m) => { m.add(WOOD, grain, face(cap([-0.6, -0.7, 0], [0.42, 0.62, 0], 0.075))); flat(m, metal, cap([0.42, 0.62, 0], [0.62, 0.46, 0], 0.07), cap([0.56, 0.5, 0], [0.86, 0.12, 0], 0.12, 0.17)); });
    def(`can${x}`, (m) => { m.add(i ? metal : '#5b9bd0', undefined, cyl(0, 0, -0.4, 0.3, 0.45, 0.38), cap([0.2, -0.2, -0.2], [0.66, -0.66, 0.4], 0.09, 0.07)); m.add(i ? CREAMY : IRON, undefined, cap([0.66, -0.66, 0.4], [0.73, -0.73, 0.47], 0.17), torus(0, 0, 0.3, 0.38, 0.05), cap([-0.28, 0.28, 0.2], [-0.62, 0.62, 0.1], 0.06), cap([-0.62, 0.62, 0.1], [-0.4, 0.4, -0.25], 0.06), cap([-0.2, 0.2, 0.32], [0, 0, 0.62], 0.06), cap([0, 0, 0.62], [0.2, -0.2, 0.32], 0.06)); });
    def(`sickle${x}`, (m) => { const a = face(cut(torus(0, 0.1, 0, 0.5, 0.1), box(-0.5, -0.5, 0, 0.55, 0.6, 1))); m.add(metal, undefined, a); m.add(WOOD, grain, face(cap([0.05, -0.42, 0], [-0.5, -0.75, 0], 0.11))); });
    def(`axe${x}`, (m) => { m.add(WOOD, grain, face(cap([-0.52, -0.74, 0], [0.34, 0.6, 0], 0.08))); flat(m, metal, cap([0.14, 0.5, 0], [0.4, 0.34, 0], 0.13), cap([0.3, 0.42, 0], [0.56, 0.74, 0], 0.13, 0.1), cap([0.36, 0.38, 0], [0.74, 0.44, 0], 0.15), cap([0.55, 0.56, 0], [0.62, 0.16, 0], 0.17), cap([0.36, 0.34, 0], [0.62, -0.06, 0], 0.13, 0.1)); flat(m, EDGE[i], cap([0.62, 0.78, 0.1], [0.86, 0.4, 0.1], 0.07), cap([0.86, 0.4, 0.1], [0.72, -0.12, 0.1], 0.07)); });
    if (!i) def('anvil', (m) => flat(m, '#5d6478', box(0.05, 0.3, 0, 0.55, 0.17, 0.16, 0.05), cap([-0.4, 0.34, 0], [-0.9, 0.42, 0], 0.13, 0.03), box(0.05, -0.05, 0, 0.22, 0.25, 0.14, 0.04), box(0.05, -0.42, 0, 0.44, 0.13, 0.16, 0.05)));
    def(`pick${x}`, (m) => { m.add(WOOD, grain, face(cap([-0.52, -0.74, 0], [0.32, 0.5, 0], 0.08))); flat(m, metal, cap([-0.5, 0.62, 0], [-0.08, 0.72, 0], 0.05, 0.12), cap([-0.08, 0.72, 0], [0.42, 0.52, 0], 0.13), cap([0.42, 0.52, 0], [0.7, 0.14, 0], 0.13, 0.11), cap([0.7, 0.14, 0], [0.74, -0.24, 0], 0.1, 0.04)); });
  });
  def('seeds', (m) => { m.add('#d9b98a', speckle(0.9, 0.09), uni(0.12, ell(0, 0, 0.05, 0.6, 0.6, 0.55), cyl(0, 0, 0.4, 0.75, 0.3, 0.5))); m.add(RED, undefined, torus(0, 0, 0.55, 0.33, 0.06)); m.add('#8a5a3c', undefined, ...[[0.1, 0.2], [-0.15, 0.1], [0.2, -0.1], [-0.05, -0.2], [0, 0]].map(([x, y]) => ell(x, y, 0.8, 0.12, 0.1, 0.08))); m.add(GREEN, undefined, cap([0.44, 0.44, 0.05], [0.44, 0.44, 0.3], 0.05), ell(0.5, 0.32, 0.36, 0.13, 0.1, 0.07), ell(0.36, 0.54, 0.36, 0.13, 0.1, 0.07)); });
  def('basket', (m) => { m.add('#c99a62', (x, y, z) => ((Math.floor(z / 0.14) + Math.floor(Math.atan2(y, x) * 2.6 + 30)) % 2 ? -1 : 0.4), cyl(0, 0, -0.45, 0.1, 0.42, 0.58)); m.add('#b07c4f', undefined, torus(0, 0, 0.1, 0.58, 0.06)); m.add(RED, undefined, sph(0.2, 0.2, 0.2, 0.22), sph(-0.28, 0.1, 0.18, 0.2)); m.add('#f0873a', undefined, sph(0.1, -0.25, 0.2, 0.22)); m.add(GREEN, leaves(1.4, 0.1), sph(-0.1, -0.05, 0.3, 0.22)); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI, u = ((i + 1) / 6) * Math.PI, p = (e: number): [number, number, number] => [Math.cos(e) * 0.4, -Math.cos(e) * 0.4, 0.1 + Math.sin(e) * 0.75]; m.add('#b07c4f', undefined, cap(p(t), p(u), 0.055)); } });
  o.deco = planter('summer');
  o.parcel = parcel(1); o.kettle = kettle(true); for (const s of ['spring', 'summer', 'autumn', 'winter'] as const) o[`find_${s}`] = feastFind(s);
  def('feast', (m) => { flat(m, RED, ell(0, -0.02, 0, 0.56, 0.56, 0.3)); flat(m, '#ff8a6a', ell(-0.14, 0.02, 0.12, 0.2, 0.44, 0.22)); flat(m, GOLD, box(0, 0.58, 0, 0.26, 0.07, 0.12), box(0, -0.6, 0, 0.24, 0.07, 0.12), cap([0, -0.66, 0], [0, -0.9, 0], 0.05)); flat(m, DARK, cap([0, 0.64, 0], [0, 0.9, 0], 0.035)); });
  def('back', (m) => flat(m, DARK, cap([0.3, 0.55, 0], [-0.3, 0, 0], 0.13), cap([-0.3, 0, 0], [0.3, -0.55, 0], 0.13)));
  o.shop = stall();
  def('coin', (m) => { m.add(GOLD, undefined, face(cyl(0, 0, -0.1, 0.1, 0.6))); m.add('#e0a02e', undefined, face(cyl(0, 0, 0.08, 0.12, 0.44))); m.add('#ffe07a', undefined, face(cap([-0.1, -0.2, 0.12], [-0.1, 0.22, 0.12], 0.07)), face(ell(0.12, 0.05, 0.12, 0.16, 0.2, 0.06))); });
  def('gem', (m) => sunHead(m, 0, 0, 0, 3.2, '#ffb52e', '#fff0a8'));
  def('home', (m) => { m.add(PAPER, undefined, box(0, 0, 0, 0.5, 0.5, 0.42)); for (const s of [-1, 1]) m.add('#d4694a', boards(0.13), rot(box(0, s * 0.32, 0.66, 0.66, 0.44, 0.06), 'x', -s * 0.72, [0, s * 0.32, 0.66])); m.add('#4d9a8c', undefined, box(0, 0.5, -0.12, 0.14, 0.05, 0.3)); m.add('#8ccfdc', glass, box(0.5, 0, 0.05, 0.05, 0.17, 0.15)); m.add(PAPER, undefined, box(0.47, 0, 0.5, 0.04, 0.26, 0.18)); });
  def('storage', (m) => { m.add(WOOD, planks(0.2), box(0, 0, -0.1, 0.62, 0.42, 0.34)); m.add('#9a6a42', planks(0.2), box(0, 0, 0.32, 0.66, 0.46, 0.12, 0.05)); m.add(GOLD, undefined, box(0, 0.45, 0.18, 0.11, 0.05, 0.14), box(-0.52, 0, 0.05, 0.05, 0.46, 0.46), box(0.52, 0, 0.05, 0.05, 0.46, 0.46)); });
  def('settings', (m) => { m.add(IRON, undefined, face(cut(uni(0, cyl(0, 0, -0.12, 0.12, 0.48), ...[0, 1, 2, 3].map((i) => rot(box(0, 0, 0, 0.66, 0.13, 0.12), 'z', (i * Math.PI) / 4))), cyl(0, 0, -1, 1, 0.2)))); });
  def('phone', (m) => { flat(m, '#f29ac0', box(0, 0, -0.05, 0.42, 0.78, 0.1, 0.08)); m.add('#bfe9e4', (x, y, z) => ((x - y) * 0.8 + z > 0.5 ? 1.2 : 0), face(box(0, 0.04, 0.05, 0.33, 0.6, 0.05))); flat(m, GOLD, sph(-0.15, 0.36, 0.1, 0.1)); flat(m, GREEN, sph(0.14, 0.36, 0.1, 0.1)); flat(m, RED, sph(-0.15, 0.06, 0.1, 0.1)); flat(m, '#5b8bc9', sph(0.14, 0.06, 0.1, 0.1)); });
  def('camera', (m) => { m.add('#e58fb0', undefined, box(0, 0, 0, 0.66, 0.24, 0.4, 0.08)); m.add(PAPER, undefined, box(0, 0, 0.42, 0.22, 0.18, 0.09)); m.add(DARK, undefined, rotY(cyl(0, 0, 0.2, 0.42, 0.29))); m.add('#8ccfdc', glass, rotY(cyl(0, 0, 0.4, 0.46, 0.2))); m.add(GOLD, undefined, sph(0.45, 0.24, 0.24, 0.08)); });
  def('album', (m) => { m.add('#5b8bc9', undefined, face(box(0, 0, -0.1, 0.6, 0.66, 0.1))); m.add(PAPER, undefined, face(box(0.04, 0, 0.03, 0.48, 0.55, 0.05))); m.add('#8ccfdc', undefined, face(box(0.04, 0.12, 0.1, 0.36, 0.3, 0.03))); m.add(GREEN, undefined, face(ell(-0.06, -0.06, 0.13, 0.24, 0.16, 0.03)), face(ell(0.2, -0.1, 0.13, 0.2, 0.12, 0.03))); flat(m, GOLD, sph(0.2, 0.28, 0.12, 0.08)); });
  def('map', (m) => { m.add('#a9d27a', undefined, face(box(-0.42, 0, 0, 0.21, 0.55, 0.05)), face(box(0.42, 0, 0, 0.21, 0.55, 0.05))); m.add('#8fc45a', undefined, face(box(0, 0, 0.04, 0.21, 0.55, 0.05))); flat(m, '#6fb7d4', ell(-0.4, -0.25, 0.06, 0.18, 0.2, 0.03)); flat(m, PAPER, cap([-0.4, 0.3, 0.07], [0.1, 0, 0.1], 0.045), cap([0.1, 0, 0.1], [0.45, -0.35, 0.07], 0.045)); flat(m, RED, sph(0.34, 0.36, 0.18, 0.16), cap([0.34, 0.3, 0.15], [0.34, 0.02, 0.1], 0.1, 0.02)); });
  def('calendar', (m) => { flat(m, PAPER, box(0, -0.08, 0, 0.56, 0.56, 0.08)); flat(m, RED, box(0, 0.4, 0.04, 0.58, 0.18, 0.09)); flat(m, DARK, cap([-0.3, 0.5, 0.15], [-0.3, 0.72, 0.15], 0.05), cap([0.3, 0.5, 0.15], [0.3, 0.72, 0.15], 0.05)); for (let i = 0; i < 6; i++) flat(m, i === 4 ? GOLD : '#c9b89a', box(-0.32 + (i % 3) * 0.32, 0.02 - Math.floor(i / 3) * 0.34, 0.1, 0.1, 0.11, 0.03)); });
  def('tasks', (m) => { flat(m, WOOD, box(0, 0, 0, 0.5, 0.68, 0.07)); flat(m, PAPER, box(0, -0.05, 0.07, 0.4, 0.54, 0.04)); flat(m, IRON, box(0, 0.6, 0.1, 0.2, 0.1, 0.07)); for (const [y, c] of [[0.28, GREEN], [0, GREEN], [-0.28, '#c9b89a']] as const) { flat(m, c, box(-0.22, y, 0.12, 0.09, 0.09, 0.03)); flat(m, '#a8947a', box(0.12, y, 0.12, 0.18, 0.04, 0.02)); } });
  def('profile', (m) => { m.add('#7fb069', undefined, ell(0, 0, -0.55, 0.55, 0.55, 0.42)); m.add('#f5c39c', undefined, sph(0, 0, 0.16, 0.42)); m.add('#a5673a', undefined, cut(ell(-0.04, -0.04, 0.22, 0.48, 0.48, 0.46), box(0.5, 0.5, 0, 0.42, 0.42, 0.36))); m.add('#3b2a26', undefined, sph(0.38, 0.12, 0.12, 0.07), sph(0.12, 0.38, 0.12, 0.07)); });
  def('wardrobe', (m) => { m.add('#e8604c', undefined, box(0, 0, 0, 0.3, 0.12, 0.4, 0.05), cap([-0.25, 0, 0.3], [-0.6, 0, -0.02], 0.13), cap([0.25, 0, 0.3], [0.6, 0, -0.02], 0.13)); m.add(PAPER, undefined, box(0, 0.11, 0.02, 0.29, 0.03, 0.08)); });
  // Waren aus Stall und Betrieb
  def('feed', (m) => { m.add('#5b9bd0', undefined, cut(cyl(0, 0, -0.42, 0.06, 0.5, 0.72), cyl(0, 0, -0.1, 1, 0.62))); m.add('#7cb8e4', undefined, torus(0, 0, 0.06, 0.68, 0.07)); m.add('#edc75c', speckle(2.4, 0.13), lumpy(ell(0, 0, 0.02, 0.6, 0.6, 0.14), 0.05, 5)); for (const [x, y] of [[0.34, 0.02], [0, 0.36], [-0.14, -0.2], [0.05, 0.02]]) m.add('#f08a3c', undefined, box(x, y, 0.17, 0.1, 0.1, 0.06, 0.03)); m.add(PAPER, undefined, face(ell(0, -0.17, 0.62, 0.15, 0.1, 0.05))); });
  def('egg', (m) => { flat(m, '#e9c9a0', ell(-0.26, 0.1, -0.1, 0.34, 0.44, 0.34)); flat(m, '#fff4e2', ell(0.24, -0.1, 0.12, 0.38, 0.5, 0.38)); });
  const bottle = (m: Model, milk: string, cap_: string) => { m.add(milk, undefined, uni(0.06, cyl(0, 0, -0.62, 0.12, 0.34), cyl(0, 0, 0.12, 0.42, 0.33, 0.18), cyl(0, 0, 0.42, 0.56, 0.18))); m.add(cap_, undefined, cyl(0, 0, 0.56, 0.7, 0.22)); };
  def('milk', (m) => { bottle(m, '#fdfaf2', '#5b9bd0'); m.add('#5b9bd0', undefined, face(ell(0, -0.2, 0.36, 0.17, 0.17, 0.03))); });
  def('goat_milk', (m) => { bottle(m, '#f6e8cc', '#8f6a4a'); m.add('#c99a6b', undefined, face(ell(0, -0.2, 0.36, 0.17, 0.17, 0.03))); });
  def('wool', (m) => { m.add('#f8efe0', (x, y, z) => (h3(x / 0.12, y / 0.12, z / 0.12) - 0.5) * 1.5, uni(0.04, sph(0, 0, 0, 0.42), ...[[-0.4, 0.4, 0.02], [0.4, -0.4, 0.02], [0.1, 0.1, 0.36], [0.25, 0.25, -0.12], [-0.2, 0.2, 0.3], [0.2, -0.2, 0.3], [0, 0, -0.3]].map(([x, y, z]) => sph(x, y, z, 0.27)))); });
  def('truffle', (m) => { m.add('#5b4038', speckle(1.8, 0.1), lumpy(sph(-0.1, 0.1, 0, 0.5), 0.1, 4)); m.add('#8a6552', speckle(1.5, 0.09), lumpy(sph(0.42, -0.1, -0.2, 0.28), 0.07, 5)); });
  def('flour', (m) => { m.add('#f1e2c0', speckle(0.6, 0.1), uni(0.1, box(0, 0, -0.14, 0.44, 0.36, 0.44, 0.1), cyl(0, 0, 0.3, 0.56, 0.3, 0.38))); m.add('#c9583f', undefined, torus(0, 0, 0.36, 0.33, 0.06)); m.add('#fffdf6', undefined, ell(0, 0, 0.56, 0.32, 0.32, 0.14)); m.add('#d9a94a', undefined, face(cap([0, -0.36, 0.45], [0, 0.02, 0.45], 0.05)), ...[-1, 1].flatMap((s) => [0, 1].map((i) => face(cap([0, -0.22 + i * 0.15, 0.45], [s * 0.15, -0.1 + i * 0.15, 0.45], 0.05))))); });
  def('bread', (m) => { m.add('#d08c42', undefined, face(cap([-0.42, -0.26, 0], [0.42, 0.26, 0], 0.32))); for (const k of [-0.3, 0, 0.3]) m.add('#f6d596', undefined, face(cap([k - 0.08, k * 0.62 + 0.17, 0.27], [k + 0.1, k * 0.62 - 0.17, 0.27], 0.06))); });
  def('cheese', (m) => { m.add('#f6c945', undefined, cut(cyl(0, 0, -0.28, 0.28, 0.7), box(0.55, -0.55, 0, 0.5, 0.52, 1), sph(0.6, 0.3, 0.05, 0.14), sph(0.2, 0.66, -0.08, 0.12), sph(-0.1, 0.1, 0.3, 0.13), sph(0.02, 0.35, 0.3, 0.1))); m.add('#ffe08a', undefined, cut(cyl(0, 0, 0.26, 0.31, 0.62), box(0.55, -0.55, 0, 0.55, 0.57, 1), sph(-0.1, 0.1, 0.3, 0.14), sph(0.02, 0.35, 0.3, 0.11))); });
  def('goat_cheese', (m) => { m.add('#fbf6e6', speckle(0.7, 0.09), cyl(-0.1, -0.1, -0.35, 0, 0.62), cyl(0.05, 0.05, 0, 0.3, 0.42)); m.add(GREEN, undefined, ell(0.05, 0.05, 0.33, 0.2, 0.08, 0.05), ell(0.1, 0, 0.35, 0.07, 0.2, 0.05)); });
  def('jam', (m) => { m.add('#d62f48', glass, cyl(0, 0, -0.56, 0.26, 0.46)); m.add('#fdf3df', undefined, cyl(0, 0, 0.26, 0.5, 0.5, 0.42)); m.add(RED, undefined, torus(0, 0, 0.3, 0.46, 0.05)); m.add(PAPER, undefined, face(box(0, -0.16, 0.45, 0.24, 0.17, 0.03))); m.add('#e23b42', undefined, face(sph(0, -0.14, 0.48, 0.09))); });
  def('cloth', (m) => { for (const [i, c] of ['#7cc4d8', '#f2b84e', '#e8708a'].entries()) { m.add(c, undefined, box(0, 0, -0.36 + i * 0.32, 0.62 - i * 0.04, 0.46 - i * 0.02, 0.15, 0.07)); m.add('#fff4e0', undefined, box(0.0, 0.47 - i * 0.02, -0.36 + i * 0.32, 0.58, 0.02, 0.03)); } });
  def('brush', (m) => { m.add(WOOD, undefined, face(uni(0.08, ell(0, 0.18, 0, 0.42, 0.34, 0.13), cap([0, -0.05, 0], [0, -0.72, 0], 0.12)))); m.add('#f3dfb4', (x, y) => (Math.floor((x - y) / 0.09) % 2 ? -1 : 0.4), face(ell(0, 0.2, 0.16, 0.32, 0.24, 0.1))); });
  def('market', (m) => { const cream = m.mat('#fdf3df'); m.add(WOOD, planks(0.2), box(0, 0.1, -0.35, 0.64, 0.34, 0.26)); for (const [x, y] of [[-0.6, 0.4], [0.6, 0.4], [0.6, -0.3]]) m.add('#8f5b3c', undefined, cap([x, y, -0.5], [x, y, 0.42], 0.05)); m.add('#5b9bd0', (x) => { if (Math.floor((x + 5) / 0.24) % 2) T.m = cream; return 0; }, rot(box(0, 0.1, 0.5, 0.78, 0.6, 0.06), 'x', -0.35, [0, 0.1, 0.5])); for (let i = 0; i < 3; i++) m.add(['#f0873a', '#7dbb4e', RED][i], undefined, sph(-0.38 + i * 0.38, 0.22, 0, 0.17)); });
  def('trade', (m) => { flat(m, GREEN, cap([-0.55, 0.26, 0], [0.3, 0.26, 0], 0.11), cap([0.55, 0.26, 0], [0.24, 0.56, 0], 0.11), cap([0.55, 0.26, 0], [0.24, -0.02, 0], 0.11)); flat(m, '#f0a03c', cap([0.55, -0.34, 0.1], [-0.3, -0.34, 0.1], 0.11), cap([-0.55, -0.34, 0.1], [-0.24, -0.06, 0.1], 0.11), cap([-0.55, -0.34, 0.1], [-0.24, -0.62, 0.1], 0.11)); });
  const heart = (m: Model, c: string, k = 1, z = 0) => flat(m, c, uni(0.08, cap([-0.27 * k, 0.2 * k, z], [0, -0.42 * k, z], 0.29 * k, 0.1 * k), cap([0.27 * k, 0.2 * k, z], [0, -0.42 * k, z], 0.29 * k, 0.1 * k)));
  def('heart', (m) => { heart(m, '#e8506a'); flat(m, '#ffd0d8', sph(-0.3, 0.3, 0.26, 0.09)); });
  def('heart_empty', (m) => { heart(m, '#d9c3a0'); heart(m, '#c4aa84', 0.62, 0.24); });
  def('talk', (m) => { flat(m, PAPER, uni(0.1, box(0, 0.12, 0, 0.66, 0.42, 0.1, 0.09)), cap([-0.25, -0.25, 0], [-0.45, -0.62, 0], 0.13, 0.03)); flat(m, DARK, ...[-0.3, 0, 0.3].map((x) => sph(x, 0.12, 0.12, 0.085))); });
  def('friends', (m) => { flat(m, '#f0b48a', sph(-0.3, 0.3, -0.05, 0.25)); flat(m, '#6f4a35', ell(-0.32, 0.45, -0.02, 0.28, 0.17, 0.24)); flat(m, '#5b8bc9', ell(-0.32, -0.34, -0.05, 0.4, 0.34, 0.2)); flat(m, '#f8d0ac', sph(0.27, 0.16, 0.2, 0.27)); flat(m, '#e9a13f', ell(0.28, 0.33, 0.24, 0.3, 0.18, 0.25)); flat(m, '#e8604c', ell(0.27, -0.5, 0.2, 0.43, 0.34, 0.2)); });
  def('messages', (m) => { flat(m, PAPER, box(0, 0, 0, 0.72, 0.48, 0.08, 0.04)); flat(m, '#b98a5c', cap([-0.66, 0.4, 0.1], [0, -0.08, 0.12], 0.045), cap([0.66, 0.4, 0.1], [0, -0.08, 0.12], 0.045)); flat(m, RED, sph(0, -0.06, 0.16, 0.15)); });
  def('contacts', (m) => { flat(m, '#7fb069', box(0.06, 0, 0, 0.5, 0.68, 0.1, 0.06)); flat(m, PAPER, box(0.1, 0, 0.08, 0.38, 0.54, 0.05, 0.04)); flat(m, '#f5c39c', sph(0.1, 0.16, 0.14, 0.17)); flat(m, '#e8604c', ell(0.1, -0.24, 0.14, 0.27, 0.17, 0.08)); flat(m, GOLD, ...[0.42, 0, -0.42].map((y) => cap([-0.58, y, 0.05], [-0.38, y, 0.05], 0.06))); });
  def('gift', (m) => { m.add('#5fb4c9', undefined, box(0, 0, -0.12, 0.5, 0.5, 0.36)); m.add('#7fcadb', undefined, box(0, 0, 0.3, 0.56, 0.56, 0.1)); m.add(RED, undefined, box(0, 0, -0.1, 0.12, 0.52, 0.4), box(0, 0, -0.1, 0.52, 0.12, 0.4), box(0, 0, 0.31, 0.13, 0.58, 0.11), box(0, 0, 0.31, 0.58, 0.13, 0.11), sph(0, 0, 0.48, 0.1), ell(0.2, -0.2, 0.55, 0.17, 0.17, 0.11), ell(-0.2, 0.2, 0.55, 0.17, 0.17, 0.11)); });
  def('favor', (m) => { flat(m, GOLD, cap([0, 0.62, 0], [0, -0.1, 0], 0.2, 0.12), sph(0, -0.55, 0, 0.17)); });
  def('favor_ready', (m) => { flat(m, GREEN, cap([-0.5, -0.02, 0], [-0.14, -0.42, 0], 0.17), cap([-0.14, -0.42, 0], [0.55, 0.45, 0], 0.17)); });
  def('village', (m) => { for (const [x, y, c] of [[-0.42, 0.3, '#5b8bc9'], [0.42, -0.3, '#d4694a']] as const) { m.add(PAPER, undefined, box(x, y, 0, 0.36, 0.36, 0.3)); for (const s of [-1, 1]) m.add(c, boards(0.12), rot(box(x, y + s * 0.22, 0.46, 0.44, 0.31, 0.05), 'x', -s * 0.72, [x, y + s * 0.22, 0.46])); m.add('#8a5a3c', undefined, box(x, y + 0.36, -0.08, 0.1, 0.02, 0.2)); } });
  def('sun', (m) => { flat(m, GOLD, sph(0, 0, 0, 0.4), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => cap([Math.cos(i * 0.785) * 0.56, Math.sin(i * 0.785) * 0.56, 0], [Math.cos(i * 0.785) * 0.74, Math.sin(i * 0.785) * 0.74, 0], 0.075))); });
  const cloud = (m: Model, c: string, z: number) => flat(m, c, uni(0.1, sph(-0.35, z, 0, 0.26), sph(0, z + 0.14, 0, 0.36), sph(0.38, z, 0, 0.27), box(0, z - 0.12, 0, 0.45, 0.14, 0.2, 0.1)));
  def('cloud', (m) => { flat(m, GOLD, sph(0.3, 0.3, -0.4, 0.34)); cloud(m, '#eef3fb', -0.05); });
  def('rain', (m) => { cloud(m, '#a9b8d4', 0.22); for (const x of [-0.35, 0, 0.35]) flat(m, '#5fb4e6', cap([x, -0.2, 0], [x - 0.12, -0.55 - (x ? 0 : 0.14), 0], 0.065)); });
  def('snow', (m) => { cloud(m, '#d4dfef', 0.22); for (const [x, y] of [[-0.35, -0.3], [0, -0.5], [0.35, -0.3], [-0.2, -0.68], [0.25, -0.7]]) flat(m, '#ffffff', sph(x, y, 0, 0.09)); });
  def('moon', (m) => flat(m, '#fbe6a0', cut(sph(0, 0, 0, 0.62), cap([0.32, 0.18, -1], [0.32, 0.18, 1], 0.46))));
  def('move', (m) => { for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) flat(m, '#5b9bd0', cap([0, 0, 0], [x * 0.5, y * 0.5, 0], 0.09), cap([x * 0.74, y * 0.74, 0], [x * 0.48 + y * 0.22, y * 0.48 + x * 0.22, 0], 0.08), cap([x * 0.74, y * 0.74, 0], [x * 0.48 - y * 0.22, y * 0.48 - x * 0.22, 0], 0.08)); });
  def('turn', (m) => { m.add('#8c6bb1', undefined, face(cut(torus(0, 0, 0, 0.48, 0.11), box(0.5, 0.5, 0, 0.5, 0.5, 1)))); flat(m, '#8c6bb1', cap([0.02, 0.48, 0], [0.34, 0.48, 0], 0.27, 0.03)); });
  def('remove', (m) => { m.add('#c9ccd8', (x, y) => (Math.floor(Math.atan2(y, x) * 3.2 + 30) % 2 ? -0.9 : 0), cyl(0, 0, -0.6, 0.25, 0.36, 0.46)); m.add(RED, undefined, cyl(0, 0, 0.27, 0.38, 0.54), cap([-0.12, 0.12, 0.46], [0.12, -0.12, 0.46], 0.07)); });
  def('check', (m) => flat(m, GREEN, cap([-0.5, 0, 0], [-0.12, -0.42, 0], 0.15), cap([-0.12, -0.42, 0], [0.6, 0.5, 0], 0.15)));
  def('close', (m) => flat(m, RED, cap([-0.45, -0.45, 0], [0.45, 0.45, 0], 0.16), cap([-0.45, 0.45, 0], [0.45, -0.45, 0], 0.16)));
  def('lock', (m) => { m.add(GOLD, undefined, face(box(0, -0.2, 0, 0.46, 0.38, 0.18, 0.08))); flat(m, IRON, cut(torus(0, 0.22, 0, 0.3, 0.08), box(0, -0.3, 0, 1, 0.5, 1))); flat(m, DARK, sph(0, -0.16, 0.16, 0.1), cap([0, -0.2, 0.16], [0, -0.36, 0.16], 0.05)); });
  def('wave', (m) => { const h = o.hand; h.prims.forEach((p) => m.prims.push({ ...p, m: m.mat(h.mats[p.m]) })); flat(m, GOLD, cap([-0.8, 0.5, 0], [-0.66, 0.78, 0], 0.05), cap([0.76, 0.6, 0], [0.62, 0.86, 0], 0.05)); });
  moreIcons(def, face); houseIcons(def, face); kitchenIcons(def, face);
  return o;
}
/** Zylinder von z- auf y-Achse drehen */
const rotY = (s: Shape): Shape => rot(s, 'x', -Math.PI / 2);
