import { Model } from '../render';
import { box, cap, cut, cyl, ell, lumpy, profile, rot, sph, uni, type Shape } from '../sdf';
import { boards, bricks, glass, grain, leaves, planks, shingles, speckle, stones, stripes } from '../tex';

const WOOD = '#9a6a42', DARKWOOD = '#6f4a33', CREAM = '#f7e8c9', WHITE = '#fbf4e4', STONE = '#a9a39a', GREEN = '#5f9a4c', GLASS = '#8ccfdc';
const FLOWERS = ['#ef6f6c', '#f7c548', '#f29ac0'];

/** Fenster auf einer Wand, die nach +y (`f`) oder +x (`s`) zeigt. */
export function window_(m: Model, side: 'f' | 's', u: number, wall: number, z: number, hw: number, hh: number, shutter?: string, flowers = false) {
  const b = (du: number, out: number, dz: number, hu: number, ho: number, hz: number, r = 0): Shape =>
    side === 'f' ? box(u + du, wall + out, z + dz, hu, ho, hz, r) : box(wall + out, u + du, z + dz, ho, hu, hz, r);
  m.add(WHITE, undefined, b(0, 0.02, 0, hw + 0.06, 0.05, hh + 0.06));
  m.add(GLASS, glass, b(0, 0.05, 0, hw, 0.04, hh));
  m.add(WHITE, undefined, b(0, 0.07, 0, 0.025, 0.04, hh), b(0, 0.07, 0, hw, 0.04, 0.025), b(0, 0.08, -hh - 0.07, hw + 0.1, 0.08, 0.03));
  if (shutter) m.add(shutter, boards(0.1), b(-hw - 0.17, 0.03, 0, 0.1, 0.045, hh + 0.05), b(hw + 0.17, 0.03, 0, 0.1, 0.045, hh + 0.05));
  if (flowers) {
    m.add(WOOD, grain, b(0, 0.13, -hh - 0.16, hw + 0.08, 0.08, 0.07));
    m.add(GREEN, leaves(1.2, 0.05), b(0, 0.14, -hh - 0.05, hw + 0.05, 0.08, 0.06, 0.05));
    for (let i = 0; i < 5; i++) {
      const du = (i / 4 - 0.5) * 2 * hw, c = FLOWERS[i % 3];
      m.add(c, undefined, side === 'f' ? sph(u + du, wall + 0.19, z - hh + 0.02 + (i % 2) * 0.05, 0.05) : sph(wall + 0.19, u + du, z - hh + 0.02 + (i % 2) * 0.05, 0.05));
    }
  }
  m.lights.push(side === 'f' ? [u, wall, z, 34] : [wall, u, z, 34]);
}
/** Satteldach: First entlang `axis`. */
export function gable(m: Model, axis: 'x' | 'y', cu: number, cv: number, hv: number, half: number, z0: number, h: number, th: number, color: string, trimc: string, row = 0.17) {
  const pts = (k: number): [number, number][] => [[-half - k, z0 - (k * h) / half], [0, z0 + h], [half + k, z0 - (k * h) / half]];
  const lift = (p: [number, number][], d: number): [number, number][] => p.map(([a, b]) => [a, b + d]);
  const low: [number, number][] = [[-9, z0 - 9], [9, z0 - 9]];
  const slab = (hvv: number, t: number, k: number) => {
    const o = lift(pts(k), t), inner = lift(pts(6), 0);
    return cut(profile(axis, cu, cv, hvv, o), profile(axis, cu, cv, hvv + 1, [low[0], ...inner, low[1]]));
  };
  m.add(color, shingles(axis, row), slab(hv, th, 0));
  // Ortgang und First
  const b = (v: number) => cut(profile(axis, cu, v, 0.05, lift(pts(0.03), th + 0.03)), profile(axis, cu, v, 1, [low[0], ...lift(pts(6), -0.06), low[1]]));
  m.add(trimc, undefined, b(cv + hv), b(cv - hv));
  const ridge = z0 + h + th;
  m.add(color, undefined, axis === 'x' ? cap([cv - hv, cu, ridge], [cv + hv, cu, ridge], 0.07) : cap([cu, cv - hv, ridge], [cu, cv + hv, ridge], 0.07));
}

/** Wohnhaus: 1 Bauernhaus, 2 mit Veranda, 3 Gutshaus mit Turm. */
export function house(tier = 1): Model {
  const m = new Model(), ROOF = tier === 3 ? '#5a7fa8' : '#d4694a', shut = tier === 3 ? '#4f7f9c' : '#6fa35a';
  m.add(STONE, stones(0.24), box(0, -0.1, 0.13, 2.07, 1.5, 0.15, 0.02));
  m.add(CREAM, speckle(0.7, 0.09), box(0, -0.1, 0.95, 2, 1.43, 0.75));
  m.add(CREAM, speckle(0.7, 0.09), profile('x', -0.1, 0, 1.99, [[-1.43, 1.2], [-1.43, 1.86], [0, 3.13], [1.43, 1.86], [1.43, 1.2]]));
  // Fachwerk
  for (const x of [-1.96, -0.62, 0.62, 1.96]) m.add(WOOD, grain, box(x, 1.32, 0.95, 0.055, 0.05, 0.72));
  for (const y of [-1.5, 1.29]) m.add(WOOD, grain, box(1.99, y, 0.95, 0.05, 0.055, 0.72));
  m.add(WOOD, grain, box(0, 1.33, 1.62, 2.02, 0.05, 0.06), box(2, -0.1, 1.62, 0.05, 1.45, 0.06), box(2, -0.1, 2.14, 0.045, 0.72, 0.045), box(2, -0.1, 1.86, 0.045, 0.045, 0.28));
  gable(m, 'x', -0.1, 0, 2.28, 1.92, 1.42, 1.72, 0.13, ROOF, DARKWOOD);
  for (const x of tier === 1 ? [-1.15] : tier === 2 ? [-1.15, 1.15] : [0.1, 1.3]) {
    m.add(CREAM, undefined, box(x, 0.92, 2.08, 0.36, 0.5, 0.38)); window_(m, 'f', x, 1.42, 2.1, 0.19, 0.17); gable(m, 'y', x, 0.92, 0.66, 0.5, 2.36, 0.4, 0.09, ROOF, DARKWOOD, 0.13);
  }
  // Haustür mit Vordach
  m.add(DARKWOOD, undefined, box(0, 1.35, 0.79, 0.37, 0.05, 0.56));
  m.add('#4d9a8c', planks(0.15), box(0, 1.39, 0.77, 0.3, 0.045, 0.5));
  m.add(GLASS, glass, ell(0, 1.44, 1.03, 0.13, 0.03, 0.13));
  m.add('#f2c14e', undefined, sph(0.2, 1.46, 0.72, 0.04));
  m.add(STONE, stones(0.2), box(0, 1.62, 0.1, 0.52, 0.3, 0.1), box(0, 1.84, 0.045, 0.62, 0.16, 0.045));
  m.add(WOOD, grain, box(-0.46, 1.8, 0.78, 0.05, 0.05, 0.68), box(0.46, 1.8, 0.78, 0.05, 0.05, 0.68));
  gable(m, 'y', 0, 1.62, 0.42, 0.64, 1.4, 0.42, 0.09, ROOF, DARKWOOD, 0.13);
  m.add(WHITE, undefined, profile('y', 0, 1.9, 0.04, [[-0.5, 1.42], [0, 1.78], [0.5, 1.42]]));
  if (tier < 3) window_(m, 'f', -1.28, 1.33, 1.02, 0.26, 0.28, shut, true);
  window_(m, 'f', 1.28, 1.33, 1.02, 0.26, 0.28, shut, true);
  window_(m, 's', 0.55, 2, 1.02, 0.24, 0.28, shut, true);
  window_(m, 's', -0.75, 2, 1.02, 0.24, 0.28, shut);
  if (tier > 1) {
    // Veranda beiderseits der Haustür
    for (const s of tier === 2 ? [-1, 1] : [1]) {
      m.add(WOOD, grain, box(s * 1.32, 1.66, 0.14, 0.76, 0.32, 0.05)); m.add(STONE, stones(0.2), box(s * 1.32, 1.66, 0.05, 0.72, 0.29, 0.06)); m.add(ROOF, shingles('x', 0.13), rot(box(s * 1.32, 1.68, 1.62, 0.84, 0.42, 0.05), 'x', -0.32, [s * 1.32, 1.68, 1.62]));
      for (const u of [0.62, 1.32, 2.02]) m.add(WHITE, undefined, box(s * u, 1.94, 0.83, 0.04, 0.04, 0.68)); m.add(WHITE, undefined, box(s * 1.32, 1.94, 0.52, 0.7, 0.025, 0.03), box(s * 1.32, 1.94, 1.46, 0.74, 0.035, 0.05)); for (let i = 0; i < 8; i++) m.add(WHITE, undefined, box(s * (0.72 + i * 0.17), 1.94, 0.35, 0.018, 0.018, 0.17));
      m.lights.push([s * 1.32, 1.85, 1.3, 40]); m.add('#ffd98a', undefined, ell(s * 1.32, 1.86, 1.3, 0.06, 0.06, 0.09));
    }
  }
  if (tier === 3) {
    // Runder Turm mit Kegeldach
    const X = -1.55, Y = 1.05, R = 0.72;
    m.add(STONE, stones(0.24), cyl(X, Y, 0, 0.42, R + 0.06)); m.add(CREAM, speckle(0.7, 0.09), cyl(X, Y, 0.3, 3.25, R)); m.add(WOOD, grain, cyl(X, Y, 1.72, 1.82, R + 0.04), cyl(X, Y, 3.15, 3.27, R + 0.06)); m.add(ROOF, shingles('x', 0.15, 0.2), cyl(X, Y, 3.22, 4.75, R + 0.24, 0.02)); m.add('#f2c14e', undefined, sph(X, Y, 4.8, 0.08), cap([X, Y, 4.8], [X, Y, 5.12], 0.025), cap([X, Y, 5.06], [X + 0.2, Y - 0.2, 5.0], 0.06, 0.01));
    for (const z of [1.05, 2.5]) { m.add(WHITE, undefined, box(X, Y + R, z, 0.25, 0.05, 0.38)); m.add(GLASS, glass, box(X, Y + R + 0.03, z, 0.18, 0.05, 0.31)); m.add(WHITE, undefined, box(X, Y + R + 0.06, z, 0.02, 0.05, 0.31), box(X, Y + R + 0.06, z, 0.18, 0.05, 0.02)); m.lights.push([X, Y + R, z, 36]); }
    m.add(GLASS, glass, box(X + R, Y, 2.5, 0.04, 0.16, 0.3)); m.add(WHITE, undefined, box(X + R - 0.02, Y, 2.5, 0.04, 0.22, 0.37)); m.lights.push([X + R, Y, 2.5, 30]);
  }
  // Schornstein
  m.add('#b9654f', bricks(), box(1.05, -0.55, 3.05, 0.22, 0.2, 0.6));
  m.add(STONE, undefined, box(1.05, -0.55, 3.66, 0.28, 0.26, 0.05), cyl(1.05, -0.55, 3.7, 3.86, 0.11));
  m.smoke = [1.05, -0.55, 3.95];
  // Efeu und Blumen an der Ecke
  const ivy: Shape[] = [[1.95, 1.38, 0.3, 0.24], [1.9, 1.38, 0.65, 0.19], [2.02, 1.2, 0.95, 0.18], [1.98, 1.35, 1.25, 0.17], [2.05, 0.98, 0.25, 0.23], [1.85, 1.37, 1.52, 0.13]].map(([x, y, z, r]) => sph(x, y, z, r));
  m.add('#4f8f45', leaves(1.8, 0.07), lumpy(uni(0.12, ...ivy), 0.03, 7));
  for (const [x, y, z] of [[2.12, 1.45, 0.42], [2.0, 1.55, 0.7], [2.2, 1.1, 0.5], [2.08, 1.42, 1.1], [1.8, 1.55, 0.35]]) m.add('#f29ac0', undefined, sph(x, y, z, 0.05));
  m.lights.push([0, 1.7, 0.6, 46]);
  return m;
}

export function barn(): Model {
  const m = new Model(), RED = '#b9483c';
  m.add(STONE, stones(0.24), box(0, -0.05, 0.12, 2.06, 2.13, 0.13, 0.02));
  const pr = (k: number, dz: number): [number, number][] => [[-2.05 - k, 1.95 - k * 1.3 + dz], [-1.32, 3.02 + dz], [0, 3.62 + dz], [1.32, 3.02 + dz], [2.05 + k, 1.95 - k * 1.3 + dz]];
  m.add(RED, planks(0.2), box(0, -0.05, 1.05, 2, 2.07, 0.95), profile('y', 0, -0.05, 2.06, pr(-0.05, 0)));
  const roof = (hv: number, cv: number, out: number, inn: number, k: number) => cut(profile('y', 0, cv, hv, pr(k, out)), profile('y', 0, cv, hv + 1, [[-9, -9], ...pr(4, inn), [9, -9]]));
  m.add('#7a6a78', shingles('y', 0.18, 0.28), roof(2.35, -0.05, 0.14, 0, 0.2));
  m.add(WHITE, undefined, roof(0.05, 2.3, 0.18, -0.08, 0.23), roof(0.05, -2.4, 0.18, -0.08, 0.23));
  m.add('#7a6a78', undefined, cap([0, -2.4, 3.77], [0, 2.3, 3.77], 0.07));
  // Tor
  const f = 2.03;
  m.add('#5a2f2c', undefined, box(0, f, 0.95, 1.0, 0.04, 0.9));
  for (const s of [-1, 1]) {
    m.add('#a63f35', planks(0.16), box(s * 0.49, f + 0.05, 0.92, 0.46, 0.04, 0.84));
    m.add(WHITE, undefined, box(s * 0.49, f + 0.09, 0.14, 0.46, 0.03, 0.06), box(s * 0.49, f + 0.09, 1.7, 0.46, 0.03, 0.06), box(s * 0.09, f + 0.09, 0.92, 0.05, 0.03, 0.84), box(s * 0.9, f + 0.09, 0.92, 0.05, 0.03, 0.84),
      cap([s * 0.12, f + 0.09, 0.2], [s * 0.88, f + 0.09, 1.65], 0.05), cap([s * 0.88, f + 0.09, 0.2], [s * 0.12, f + 0.09, 1.65], 0.05));
  }
  m.add(WHITE, undefined, box(0, f + 0.03, 1.86, 1.1, 0.07, 0.07), box(-1.06, f + 0.03, 0.95, 0.06, 0.07, 0.92), box(1.06, f + 0.03, 0.95, 0.06, 0.07, 0.92));
  // Heuluke
  m.add(WHITE, undefined, box(0, f + 0.01, 2.62, 0.46, 0.05, 0.4));
  m.add('#4c2c2a', undefined, box(0, f + 0.04, 2.62, 0.38, 0.04, 0.32));
  m.add('#e8c25a', speckle(1.8, 0.05), lumpy(ell(0, f + 0.1, 2.42, 0.36, 0.14, 0.15), 0.03, 9));
  m.add(DARKWOOD, grain, box(0, f + 0.22, 3.12, 0.05, 0.3, 0.05));
  m.add('#d8b27a', undefined, cap([0, f + 0.42, 3.08], [0, f + 0.42, 2.8], 0.022));
  // Seitenfenster, Laternen, Heuballen
  for (const y of [-1.2, 0, 1.2]) window_(m, 's', y, 2, 1.15, 0.2, 0.2);
  for (const x of [-1.45, 1.45]) { m.add('#4a4550', undefined, box(x, f + 0.1, 1.62, 0.05, 0.1, 0.03)); m.add('#f7d774', undefined, box(x, f + 0.16, 1.46, 0.07, 0.07, 0.1, 0.02)); m.lights.push([x, f + 0.2, 1.45, 44]); }
  m.add('#e3b94f', speckle(1.9, 0.05), box(-1.6, f + 0.22, 0.2, 0.32, 0.2, 0.2, 0.04));
  m.add('#c26a4a', undefined, box(-1.75, f + 0.22, 0.2, 0.02, 0.21, 0.21), box(-1.45, f + 0.22, 0.2, 0.02, 0.21, 0.21));
  return m;
}

export function stall(): Model {
  const m = new Model();
  m.add(WOOD, planks(0.22), box(0, 0, 0.05, 1.4, 0.88, 0.05));
  for (const [x, y, h] of [[-1.28, 0.62, 1.55], [1.28, 0.62, 1.55], [-1.28, -0.75, 2.0], [1.28, -0.75, 2.0]]) m.add(DARKWOOD, grain, box(x, y, h / 2, 0.055, 0.055, h / 2));
  m.add('#b98656', boards(0.17), box(0, -0.76, 0.95, 1.25, 0.04, 0.85));
  m.add(WOOD, grain, box(0, -0.58, 1.1, 1.2, 0.17, 0.03));
  const jars = ['#d9544d', '#f0a04b', '#8c6bb1', '#7fb069', '#f3d269', '#d9544d'];
  jars.forEach((c, i) => m.add(c, undefined, cyl(-1 + i * 0.4, -0.52, 1.13, 1.32, 0.09)).add(WHITE, undefined, cyl(-1 + i * 0.4, -0.52, 1.32, 1.37, 0.095)));
  // Theke und Auslage
  m.add('#b98656', planks(0.2), box(0, 0.48, 0.42, 1.24, 0.24, 0.34));
  m.add(WOOD, grain, box(0, 0.5, 0.8, 1.34, 0.32, 0.045));
  const crate = (x: number, c: string, r: number, leaf?: string) => {
    m.add('#c99a62', boards(0.08), cut(box(x, 0.52, 0.93, 0.34, 0.22, 0.1), box(x, 0.52, 1.0, 0.3, 0.18, 0.1)));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const px = x - 0.2 + i * 0.2, py = 0.44 + j * 0.17;
      m.add(c, undefined, sph(px, py, 0.99 + ((i + j) % 2) * 0.03, r));
      if (leaf) m.add(leaf, undefined, sph(px, py, 0.99 + r + ((i + j) % 2) * 0.03, 0.035));
    }
  };
  crate(-0.82, '#e0453f', 0.1, '#5f9a4c'); crate(0, '#f08a3c', 0.1, '#6fae4c'); crate(0.82, '#f0cf5a', 0.105);
  // Markise
  const red = '#dd5f52', cream = m.mat('#fdf3df');
  m.add(red, stripes('x', 0.52, () => cream), rot(box(0, 0.02, 1.86, 1.52, 1.0, 0.035), 'x', -0.3, [0, 0.02, 1.86]));
  for (let i = 0; i < 12; i++) m.add(i % 2 ? red : '#fdf3df', undefined, cyl(-1.43 + i * 0.26, 0.98, 1.44, 1.56, 0.1, 0.13));
  m.add(WOOD, planks(0.3), box(0, 0.98, 1.98, 0.62, 0.04, 0.17, 0.03));
  m.add('#f7e8c9', undefined, box(0, 1.01, 1.98, 0.54, 0.04, 0.11, 0.02));
  m.add('#e0453f', undefined, sph(-0.28, 1.05, 1.98, 0.075)); m.add('#f08a3c', undefined, cap([-0.05, 1.05, 2.03], [0.02, 1.05, 1.92], 0.05, 0.02)); m.add('#f0cf5a', undefined, sph(0.28, 1.05, 1.98, 0.07));
  m.add('#c99a62', boards(0.09), box(1.05, 0.88, 0.17, 0.26, 0.16, 0.14));
  m.add('#5f9a4c', leaves(1.4, 0.06), ell(1.05, 0.88, 0.36, 0.24, 0.15, 0.1));
  m.lights.push([0, 0.6, 1.3, 60]);
  return m;
}
export function board(): Model {
  const m = new Model();
  m.add(DARKWOOD, grain, box(-0.36, 0, 0.62, 0.05, 0.05, 0.62), box(0.36, 0, 0.62, 0.05, 0.05, 0.62));
  m.add(WOOD, planks(0.18), box(0, 0.03, 0.82, 0.42, 0.035, 0.32));
  gable(m, 'x', 0, 0, 0.5, 0.2, 1.2, 0.17, 0.05, '#6fa35a', DARKWOOD, 0.08);
  for (const [x, z, c, a] of [[-0.2, 0.92, '#fdf3df', 0.1], [0.12, 0.95, '#f7dd8a', -0.08], [-0.16, 0.66, '#bfe0d8', -0.06], [0.2, 0.68, '#fdf3df', 0.08]] as const) {
    m.add(c, speckle(0.9, 0.05), rot(box(x, 0.08, z, 0.11, 0.015, 0.12), 'y', a, [x, 0, z]));
    m.add('#e0453f', undefined, sph(x, 0.1, z + 0.09, 0.025));
  }
  return m;
}
