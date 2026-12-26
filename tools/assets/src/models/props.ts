import type { Season } from '@fl/shared';
import { Model } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, rot, sph, torus, uni } from '../sdf';
import { furrows, grain, leaves, planks, speckle, stones } from '../tex';
import { sunHead } from './crops';

const WOOD = '#a87850', DARK = '#6f4a33', IRON = '#5a5566', STONE = '#b3ada4';
export function soil(wet: boolean): Model {
  const m = new Model(); m.noShadow = true;
  m.add(wet ? '#6b4433' : '#a06e48', furrows, lumpy(box(0, 0, 0.02, 0.47, 0.47, 0.08, 0.06), 0.012, 9));
  return m;
}
export function fence(mask: number): Model {
  const m = new Model(), W = '#d8b083';
  m.add(W, grain, box(0, 0, 0.29, 0.055, 0.055, 0.29, 0.015)); m.add('#c49566', undefined, box(0, 0, 0.59, 0.075, 0.075, 0.025, 0.01));
  const rail = (dx: number, dy: number) => {
    for (const z of [0.2, 0.42]) m.add(W, grain, box(dx * 0.27, dy * 0.27, z, dx ? 0.24 : 0.022, dy ? 0.24 : 0.022, 0.04));
    m.add(W, grain, box(dx * 0.3, dy * 0.3, 0.27, 0.04 - Math.abs(dy) * 0.015, 0.04 - Math.abs(dx) * 0.015, 0.25, 0.01));
  };
  if (mask & 1) rail(0, -1); if (mask & 2) rail(1, 0); if (mask & 4) rail(0, 1); if (mask & 8) rail(-1, 0);
  return m;
}
/** Offenes Tor. axis: Richtung, in der der Zaun verläuft. */
export function gate(axis: 'x' | 'y'): Model {
  const m = new Model(), W = '#c99a68', s = (u: number, v: number, z: number, a: number, b: number, c: number) => (axis === 'x' ? box(u, v, z, a, b, c, 0.01) : box(v, u, z, b, a, c, 0.01));
  for (const u of [-0.44, 0.44]) { m.add(W, grain, s(u, 0, 0.42, 0.06, 0.06, 0.42)); m.add('#b9654f', undefined, axis === 'x' ? sph(u, 0, 0.88, 0.075) : sph(0, u, 0.88, 0.075)); }
  for (const z of [0.18, 0.46]) m.add('#d8b083', grain, s(-0.4, -0.24, z, 0.022, 0.2, 0.035));
  for (const v of [-0.1, -0.24, -0.38]) m.add('#d8b083', grain, s(-0.4, v, 0.32, 0.03, 0.035, 0.25));
  return m;
}
export function bench(r: number): Model {
  const m = new Model(), q = (s: ReturnType<typeof box>) => (r ? rot(s, 'z', Math.PI / 2) : s), sgn = r ? -1 : 1; // Lehne hinten, Sitzfläche zur Kamera
  for (const x of [-0.72, 0.72]) m.add(IRON, undefined, q(box(x, 0.16 * sgn, 0.15, 0.035, 0.035, 0.15)), q(box(x, -0.18 * sgn, 0.36, 0.035, 0.035, 0.36)), q(box(x, 0, 0.42, 0.035, 0.2, 0.025)));
  for (const y of [-0.08, 0.05, 0.18]) m.add(WOOD, grain, q(box(0, y * sgn, 0.3, 0.82, 0.055, 0.025)));
  for (const z of [0.48, 0.62]) m.add(WOOD, grain, q(box(0, -0.2 * sgn, z, 0.82, 0.025, 0.055)));
  return m;
}
export function lantern(): Model {
  const m = new Model();
  m.add(IRON, undefined, cyl(0, 0, 0, 0.09, 0.13, 0.1), cyl(0, 0, 0.09, 1.12, 0.038), torus(0, 0, 0.35, 0.045, 0.02), cap([-0.12, 0, 1.0], [0.12, 0, 1.0], 0.018), cyl(0, 0, 1.12, 1.16, 0.1));
  m.add('#fbe08a', undefined, cyl(0, 0, 1.16, 1.4, 0.085, 0.12)); m.add(IRON, undefined, cyl(0, 0, 1.4, 1.52, 0.17, 0.03), sph(0, 0, 1.55, 0.03), ...[0, 1, 2, 3].map((i) => cap([Math.cos(i * 1.57) * 0.09, Math.sin(i * 1.57) * 0.09, 1.16], [Math.cos(i * 1.57) * 0.13, Math.sin(i * 1.57) * 0.13, 1.4], 0.012)));
  m.lights.push([0, 0, 1.28, 70]);
  return m;
}
export function hay(): Model {
  const m = new Model(), c = rot(cyl(0, 0, -0.34, 0.34, 0.34), 'y', Math.PI / 2);
  m.add('#e6bd55', (x, y, z, nx) => (Math.abs(nx) > 0.7 ? (Math.floor(Math.hypot(y, z - 0.34) / 0.055) % 2 ? -1 : 0.2) : (h3(x / 0.05, y / 0.05, z / 0.05) - 0.5) * 1.8), { ...c, c: [0, 0, 0.34], f: (x, y, z) => c.f(x, y, z - 0.34) });
  const r = (x: number) => { const t = rot(torus(0, 0, 0, 0.345, 0.018), 'y', Math.PI / 2); return { ...t, c: [x, 0, 0.34] as [number, number, number], f: (a: number, b: number, d: number) => t.f(a - x, b, d - 0.34) }; };
  m.add('#b9654f', undefined, r(-0.16), r(0.16));
  return m;
}
export function barrel(): Model {
  const m = new Model();
  m.add(WOOD, (x, y) => { const a = (Math.atan2(y, x) / Math.PI) * 9; return a - Math.floor(a) < 0.18 ? -1 : (h3(a, 1, 1) - 0.5) * 0.8; }, uni(0, cyl(0, 0, 0, 0.32, 0.25, 0.3), cyl(0, 0, 0.32, 0.64, 0.3, 0.25)));
  m.add(IRON, undefined, torus(0, 0, 0.13, 0.265, 0.022), torus(0, 0, 0.52, 0.27, 0.022)); m.add('#6fb7d4', (x, y) => (Math.hypot(x + 0.06, y - 0.04) < 0.09 ? 1.4 : 0), cyl(0, 0, 0.6, 0.655, 0.21));
  return m;
}
export function scarecrow(): Model {
  const m = new Model();
  m.add(DARK, grain, cyl(0, 0, 0, 0.75, 0.04), cap([-0.02, 0.42, 0.82], [0.02, -0.42, 0.82], 0.035));
  m.add('#5b8bc9', undefined, cyl(0, 0, 0.42, 0.92, 0.19, 0.13), cap([0, 0.1, 0.84], [0, 0.34, 0.8], 0.085), cap([0, -0.1, 0.84], [0, -0.34, 0.8], 0.085));
  m.add('#d9544d', (x, y, z) => { if ((Math.floor(z / 0.07) + Math.floor((x + y) / 0.07)) % 2) return -0.8; return 0; }, box(0.12, 0.11, 0.6, 0.07, 0.07, 0.07));
  m.add('#e6bd55', speckle(1.8, 0.04), ell(0, 0.42, 0.79, 0.06, 0.1, 0.07), ell(0, -0.42, 0.79, 0.06, 0.1, 0.07), ell(0, 0, 0.4, 0.17, 0.17, 0.07));
  m.add('#ecd3a0', speckle(0.6, 0.05), sph(0, 0, 1.08, 0.18));
  m.add('#3b2a26', undefined, sph(0.16, 0.05, 1.12, 0.025), sph(0.05, 0.16, 1.12, 0.025)); m.add('#e8804a', undefined, cap([0.12, 0.12, 1.06], [0.2, 0.2, 1.05], 0.03, 0.01));
  m.add('#d9a851', speckle(1.2, 0.04), cyl(0, 0, 1.17, 1.2, 0.31), cyl(0, 0, 1.2, 1.42, 0.17, 0.08)); m.add('#d9544d', undefined, torus(0, 0, 1.23, 0.165, 0.025));
  return m;
}
export function planter(season: Season): Model {
  const m = new Model(), winter = season === 'winter';
  m.add('#c9724f', undefined, cyl(0, 0, 0, 0.26, 0.17, 0.25), torus(0, 0, 0.26, 0.24, 0.03)); m.add('#6f4a33', undefined, cyl(0, 0, 0.2, 0.26, 0.22));
  m.add('#5d9a50', leaves(1.4, 0.06, winter ? m.mat('#eef3fb') : 0), lumpy(ell(0, 0, 0.32, 0.23, 0.23, 0.13), 0.03, 8));
  if (!winter) for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i < 6 ? 0.18 : 0.06; m.add(['#ef6f6c', '#f7c548', '#f29ac0', '#fdf3df'][i % 4], undefined, sph(Math.cos(a) * r, Math.sin(a) * r, 0.42 + (r < 0.1 ? 0.06 : 0), 0.055)); }
  return m;
}
export function well(): Model {
  const m = new Model();
  m.add(STONE, stones(0.2), cut(cyl(0, 0, 0, 0.55, 0.62), cyl(0, 0, 0.1, 1, 0.45))); m.add('#c9c3b8', stones(0.28), cut(cyl(0, 0, 0.55, 0.63, 0.67), cyl(0, 0, 0.3, 1, 0.45)));
  m.add('#5aa9c9', undefined, cyl(0, 0, 0.1, 0.36, 0.46)); m.add(DARK, grain, box(-0.56, 0, 0.95, 0.055, 0.055, 0.5), box(0.56, 0, 0.95, 0.055, 0.055, 0.5));
  m.add(WOOD, grain, cap([-0.62, 0, 1.12], [0.68, 0, 1.12], 0.05)); m.add('#d8b27a', undefined, cyl(0, 0, 0.86, 1.1, 0.015), torus(0, 0, 1.12, 0.05, 0.03));
  m.add('#b98656', planks(0.09), cyl(0, 0, 0.66, 0.86, 0.1, 0.125)); m.add(IRON, undefined, torus(0, 0, 0.82, 0.122, 0.014));
  for (const s of [-1, 1]) m.add('#c9724f', (x, y, z) => { const v = z / 0.09, u = x / 0.17 + (Math.floor(v) % 2) * 0.5; return (v - Math.floor(v) < 0.22 ? -1 : 0) + (h3(u, v, 2) - 0.5); }, rot(box(0, s * 0.32, 1.52, 0.78, 0.38, 0.035), 'x', -s * 0.62, [0, s * 0.32, 1.52]));
  m.add('#5f9a4c', leaves(1.4, 0.06), lumpy(ell(0.42, 0.5, 0.08, 0.2, 0.14, 0.12), 0.03, 8)); m.add('#f7c548', undefined, sph(0.42, 0.6, 0.18, 0.04), sph(0.55, 0.5, 0.17, 0.04));
  return m;
}
export function mailbox(): Model {
  const m = new Model(); m.add(DARK, grain, box(0, 0, 0.32, 0.05, 0.05, 0.32));
  m.add('#4d86b8', undefined, uni(0, box(0, 0, 0.74, 0.15, 0.24, 0.09), { c: [0, 0, 0.82], r: 0.32, f: (x, y, z) => Math.max(Math.hypot(x, z - 0.82) - 0.15, Math.abs(y) - 0.24) }));
  m.add('#fbf4e4', undefined, box(0, 0.25, 0.8, 0.09, 0.012, 0.06)); m.add('#d9544d', undefined, box(0.165, 0.05, 0.92, 0.015, 0.02, 0.13), box(0.165, 0.11, 1.0, 0.015, 0.06, 0.045));
  m.add('#5f9a4c', leaves(1.4, 0.06), lumpy(ell(0, 0.06, 0.05, 0.2, 0.18, 0.1), 0.03, 8)); m.add('#f29ac0', undefined, sph(0.12, 0.16, 0.14, 0.04), sph(-0.08, 0.2, 0.13, 0.04), sph(0.2, 0.02, 0.12, 0.035));
  return m;
}
export function goldenSunflower(): Model {
  const m = new Model(); m.add(STONE, stones(0.18), cyl(0, 0, 0, 0.16, 0.34), cyl(0, 0, 0.16, 0.24, 0.26)); m.add('#e8b73a', undefined, cap([0, 0, 0.2], [0, 0, 1.05], 0.045), ell(0.16, 0.02, 0.55, 0.15, 0.07, 0.035), ell(-0.08, 0.14, 0.72, 0.07, 0.14, 0.035));
  sunHead(m, 0, 0, 1.15, 1.75, '#ffd84a', '#c98a2a'); m.lights.push([0, 0, 1.15, 40]); return m;
}
export function fountain(): Model {
  const m = new Model(); m.add(STONE, stones(0.24), cut(cyl(0, 0, 0, 0.3, 0.86), cyl(0, 0, 0.12, 1, 0.72))); m.add('#cfc9be', undefined, torus(0, 0, 0.3, 0.8, 0.06));
  m.add('#63b5d6', (x, y) => (Math.sin(Math.hypot(x, y) * 26) > 0.6 ? 1.3 : 0), cyl(0, 0, 0.05, 0.22, 0.74)); m.add('#cfc9be', undefined, cyl(0, 0, 0.1, 0.68, 0.13, 0.09), cyl(0, 0, 0.66, 0.78, 0.16, 0.4), torus(0, 0, 0.78, 0.38, 0.035), cyl(0, 0, 0.78, 1.02, 0.07, 0.05), sph(0, 0, 1.08, 0.08));
  m.add('#63b5d6', undefined, cyl(0, 0, 0.74, 0.785, 0.35)); m.add('#d6f1f7', undefined, ...[0.2, 1.4, 2.6, 5.6].map((a) => cap([Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.78], [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0.24], 0.022)));
  return m;
}
