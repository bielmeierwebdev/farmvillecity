/** Wildwuchs auf verwilderten Ecken: Unkraut, Dornen, Äste, Stümpfe, Geröll und Felsen. */
import type { Season } from '@fl/shared';
import { Model } from '../render';
import { box, cap, cyl, ell, h3, lumpy, sph, uni } from '../sdf';
import { grain, leaves, speckle } from '../tex';

const BARK = '#7d5a40', CUT = '#e0b880', STONE = '#a09a98', SNOW = '#f4f8fc', MOSS = '#7cae52';
const rnd = (i: number, k: number, v: number) => h3(i, k, 60 + v);

export function weeds(s: Season, v: number): Model {
  const m = new Model(), w = s === 'winter', tone = { spring: ['#4f8f3a', '#6fae46', '#87c058'], summer: ['#5a8f35', '#84a83e', '#a3b94c'], autumn: ['#8f8436', '#b39a44', '#c98a3a'], winter: ['#8f8a66', '#a79f7c', '#b8b08c'] }[s];
  if (w) m.add(SNOW, undefined, ell(0, 0, 0, 0.36, 0.32, 0.05));
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4 + v, r = 0.05 + 0.3 * Math.sqrt(i / 19), x = Math.cos(a) * r, y = Math.sin(a) * r, h = (0.2 + rnd(i, 1, v) * 0.3) * (w ? 0.6 : 1), l = 0.05 + rnd(i, 2, v) * 0.1;
    m.add(tone[i % 3], undefined, cap([x, y, 0], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, h * 0.6], 0.032, 0.024), cap([x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, h * 0.6], [x + Math.cos(a) * l * 1.6, y + Math.sin(a) * l * 1.6, h], 0.024, 0.006));
    if (!w && i % 5 === v % 5) m.add(s === 'autumn' ? '#e6dcc4' : v ? '#f7d84f' : '#c9a0e0', undefined, sph(x + Math.cos(a) * l * 1.6, y + Math.sin(a) * l * 1.6, h + 0.02, 0.045));
  }
  return m;
}
/** Hohes Gras, `mown` zeigt die Stoppeln nach dem Mähen. */
export function tallgrass(s: Season, v: number, mown = false): Model {
  const m = new Model(), w = s === 'winter', tone = { spring: ['#5cc044', '#74d250', '#8fe060'], summer: ['#5ab840', '#72c848', '#8ad654'], autumn: ['#a88a30', '#c9a63c', '#e2c257'], winter: ['#9a946c', '#b4ab80', '#cfc79c'] }[s]; m.noShadow = true;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + v, r = 0.47 * Math.sqrt((i + 0.5) / 26), x = Math.cos(a) * r, y = Math.sin(a) * r, h = mown ? 0.07 + rnd(i, 7, v) * 0.05 : (0.42 + rnd(i, 7, v) * 0.26) * (w ? 0.6 : 1), dx = (rnd(i, 8, v) - 0.5) * 0.2, dy = (rnd(i, 9, v) - 0.5) * 0.2;
    m.add(tone[i % 3], () => 0.9, cap([x, y, 0], [x + dx * 0.4, y + dy * 0.4, h * 0.6], 0.04, 0.03)); if (!mown) m.add(tone[Math.min(2, (i % 3) + 1)], () => 0.9, cap([x + dx * 0.4, y + dy * 0.4, h * 0.6], [x + dx, y + dy, h], 0.03, 0.008));
    if (!mown && !w && i % 9 === v) m.add(s === 'autumn' ? '#f3e3b0' : '#ffffff', undefined, sph(x + dx, y + dy, h + 0.02, 0.05));
  }
  return m;
}
export function bramble(s: Season, v: number): Model {
  const m = new Model(), w = s === 'winter', stem = w ? '#6f5a56' : '#7a4a52', n = 9;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + v * 1.3, R = 0.2 + rnd(i, 1, v) * 0.18, h = 0.3 + rnd(i, 2, v) * 0.28, cx = (rnd(i, 3, v) - 0.5) * 0.2, cy = (rnd(i, 4, v) - 0.5) * 0.2, p = (t: number): [number, number, number] => [cx + Math.cos(a) * R * (t * 2 - 1), cy + Math.sin(a) * R * (t * 2 - 1), Math.sin(t * Math.PI) * h];
    for (let k = 0; k < 6; k++) m.add(stem, undefined, cap(p(k / 6), p((k + 1) / 6), 0.028));
    for (let k = 1; k < 6; k++) { const q = p(k / 6); if (w) { if (k % 2) m.add('#a08a80', undefined, cap(q, [q[0] + 0.03, q[1] + 0.03, q[2] + 0.07], 0.014, 0.003)); continue; } m.add({ spring: '#4f8f45', summer: '#4a7f3a', autumn: '#b0603a', winter: SNOW }[s], leaves(1.2, 0.04), ell(q[0] + 0.03, q[1] + 0.02, q[2] + 0.03, 0.085, 0.07, 0.05)); if ((s === 'summer' || s === 'autumn') && (i + k) % 3 === 0) m.add('#4a3a78', undefined, sph(q[0] + 0.08, q[1] + 0.07, q[2] + 0.03, 0.042)); if (s === 'spring' && (i + k) % 4 === 0) m.add('#fff3f6', undefined, sph(q[0] + 0.07, q[1] + 0.07, q[2] + 0.05, 0.038)); }
  }
  if (w) m.add(SNOW, undefined, ell(0, 0, 0, 0.36, 0.34, 0.05), ell(0, 0.02, 0.44, 0.13, 0.11, 0.035));
  return m;
}
export function twigs(winter: boolean, v: number): Model {
  const m = new Model(), L: [number, number, number, number, number][] = v ? [[-0.36, 0.1, 0.32, -0.16, 0.06], [-0.2, -0.28, 0.24, 0.26, 0.05], [-0.05, 0.3, 0.12, -0.3, 0.045]] : [[-0.34, -0.2, 0.34, 0.12, 0.06], [-0.28, 0.24, 0.3, -0.12, 0.05], [0.05, 0.32, 0.2, -0.28, 0.04]];
  L.forEach(([a, b, c, d, r], i) => { const z = 0.05 + i * 0.075; m.add(i % 2 ? '#8f6a4a' : BARK, grain, cap([a, b, z], [c, d, z], r, r * 0.7), cap([(a + c) / 2, (b + d) / 2, z], [(a + c) / 2 + 0.14, (b + d) / 2 + 0.12, z + 0.1], r * 0.5, r * 0.25)); m.add(CUT, undefined, sph(c + (c - a) * 0.03, d + (d - b) * 0.03, z, r * 0.72)); });
  if (winter) m.add(SNOW, undefined, ell(-0.05, 0, 0.2, 0.17, 0.06, 0.03), ell(0, 0, 0, 0.34, 0.3, 0.035)); else m.add('#6fa844', undefined, ell(0.24, 0.16, 0.13, 0.07, 0.045, 0.02), ell(-0.18, -0.22, 0.12, 0.06, 0.04, 0.02));
  return m;
}
export function oldStump(winter: boolean, v: number): Model {
  const m = new Model(), h = v ? 0.3 : 0.38;
  m.add(BARK, grain, lumpy(uni(0.08, cyl(0, 0, 0, h, 0.29, 0.25), ...[0, 1, 2, 3, 4].map((i) => { const a = i * 1.26 + v; return cap([Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0], [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.14], 0.045, 0.08); })), 0.03, 7));
  m.add('#c9a070', (x, y) => (Math.floor(Math.hypot(x - 0.03, y) / 0.045) % 2 ? -1.1 : 0), cyl(0, 0, h - 0.02, h + 0.02, 0.21)); m.add('#4a3630', undefined, ell(0.06, 0.05, h + 0.02, 0.09, 0.07, 0.015), cap([-0.02, -0.02, h + 0.02], [-0.19, -0.1, h + 0.02], 0.014));
  if (winter) m.add(SNOW, undefined, ell(-0.06, -0.06, h + 0.03, 0.17, 0.14, 0.05)); else { m.add(MOSS, leaves(1.3, 0.05), lumpy(ell(-0.16, 0.12, h * 0.75, 0.13, 0.13, 0.1), 0.02, 9)); m.add('#e8935a', undefined, ell(0.27, 0.1, 0.17, 0.09, 0.08, 0.025), ell(0.24, 0.17, 0.25, 0.07, 0.065, 0.022)); }
  return m;
}
export function trunk(winter: boolean, v: number): Model {
  const m = new Model(), f = v ? -1 : 1;
  m.add(BARK, grain, lumpy(uni(0.05, cap([-0.72 * f, 0, 0.27], [0.62 * f, 0.02, 0.24], 0.26, 0.22), cap([0.1 * f, 0, 0.4], [0.24 * f, -0.12, 0.82], 0.08, 0.05), cap([-0.35 * f, 0.1, 0.3], [-0.5 * f, 0.42, 0.42], 0.065, 0.04)), 0.035, 6));
  m.add('#edcb96', (_x, y, z) => (Math.floor(Math.hypot(y, z - 0.25) / 0.05) % 2 ? -0.8 : 0.2), ell(0.84, 0.02, f > 0 ? 0.24 : 0.27, 0.03, 0.18, 0.18));
  if (winter) m.add(SNOW, undefined, ell(-0.1, 0, 0.5, 0.6, 0.12, 0.045)); else { m.add(MOSS, leaves(1.3, 0.05), lumpy(ell(-0.3 * f, -0.02, 0.46, 0.3, 0.17, 0.08), 0.03, 9)); m.add('#e8c79a', undefined, ell(0.25, 0.25, 0.3, 0.09, 0.07, 0.025), ell(0.36, 0.24, 0.2, 0.075, 0.06, 0.022)); m.add('#6fa844', undefined, ell(0.27 * f, -0.1, 0.86, 0.1, 0.07, 0.04), ell(-0.54 * f, 0.44, 0.45, 0.08, 0.06, 0.035)); }
  return m;
}
export function rubble(winter: boolean, v: number): Model {
  const m = new Model(), L: [number, number, number][] = v ? [[-0.12, -0.06, 0.19], [0.2, 0.08, 0.15], [-0.08, 0.26, 0.11], [0.12, -0.26, 0.1], [-0.33, 0.12, 0.08]] : [[0.08, -0.08, 0.2], [-0.22, 0.06, 0.15], [0.1, 0.25, 0.13], [-0.14, -0.27, 0.09], [0.34, 0.1, 0.08]];
  L.forEach(([x, y, r], i) => { m.add(i % 2 ? '#b3aca4' : STONE, speckle(1, 0.07), lumpy(box(x, y, r * 0.7, r * 0.85, r * 0.75, r * 0.72, r * 0.4), 0.05, 5, i + v)); if (winter && i < 3) m.add(SNOW, undefined, ell(x, y, r * 1.4, r * 0.7, r * 0.6, 0.03)); });
  if (!winter) m.add(MOSS, undefined, ell(0.05, 0.12, 0.02, 0.1, 0.07, 0.05), ell(-0.3, -0.1, 0.02, 0.08, 0.06, 0.05));
  return m;
}
export function crag(winter: boolean, v: number): Model {
  const m = new Model(), f = v ? -1 : 1;
  m.add('#938d90', speckle(1.1, 0.09), lumpy(uni(0.06, box(-0.12 * f, -0.1, 0.42, 0.52, 0.5, 0.44, 0.2), box(0.42 * f, 0.34, 0.24, 0.34, 0.34, 0.26, 0.14), box(-0.5 * f, 0.42, 0.16, 0.24, 0.24, 0.18, 0.1)), 0.075, 3.2, 2 + v));
  m.add('#4d4650', undefined, cap([0.12, 0.44, 0.66], [0.02, 0.46, 0.42], 0.016), cap([0.02, 0.46, 0.42], [0.16, 0.47, 0.22], 0.014)); m.add('#e39a5a', undefined, ...[[0.42, 0.1, 0.56], [0.44, -0.12, 0.38], [0.1, 0.45, 0.6], [-0.2, 0.44, 0.44], [0.46, 0.0, 0.72]].map(([x, y, z]) => ell(x, y, z, 0.05, 0.05, 0.04)));
  if (winter) m.add(SNOW, undefined, lumpy(ell(-0.12 * f, -0.1, 0.87, 0.42, 0.4, 0.06), 0.03, 5), ell(0.42 * f, 0.34, 0.5, 0.24, 0.22, 0.04)); else m.add(MOSS, leaves(1.3, 0.05), lumpy(ell(-0.2 * f, -0.2, 0.85, 0.32, 0.28, 0.07), 0.04, 7), ell(0.5 * f, 0.4, 0.5, 0.16, 0.14, 0.04));
  return m;
}
