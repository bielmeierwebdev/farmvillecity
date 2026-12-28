import type { Season } from '@fl/shared';
import { Model } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, rot, sph, uni, type Shape } from '../sdf';
import { grain, leaves, speckle } from '../tex';

const BARK = '#8a6246', SNOW = '#eef3fb';
const FOLIAGE: Record<'oak' | 'apple' | 'birch' | 'bush', Record<Season, string>> = {
  oak: { spring: '#7dbb4e', summer: '#5fa045', autumn: '#d98a3a', winter: '#8c7a6a' },
  apple: { spring: '#f4b6cc', summer: '#6cae4b', autumn: '#c9a63c', winter: '#8c7a6a' },
  birch: { spring: '#a4cf5c', summer: '#86bb52', autumn: '#eec44a', winter: '#9a8c7c' },
  bush: { spring: '#74b24d', summer: '#58994a', autumn: '#c4793c', winter: '#6f8a6a' },
};
/** Windphase 0..3 -> Auslenkung in Kacheln */
const sway = (p: number, amp: number) => Math.sin((p / 4) * Math.PI * 2) * amp;

export function tree(kind: 'oak' | 'apple' | 'birch', season: Season, phase: number): Model {
  const m = new Model(), w = sway(phase, 0.028), winter = season === 'winter', col = FOLIAGE[kind][season];
  const top = kind === 'birch' ? 2.35 : kind === 'oak' ? 1.95 : 1.55;
  const bark = kind === 'birch' ? '#efe9dc' : BARK;
  const barkTex = kind === 'birch' ? (x: number, y: number, z: number) => (h3(x * 4, y * 4, z * 14) > 0.8 ? -3 : 0) : grain;
  m.add(bark, barkTex, uni(0.1, cap([0, 0, 0], [0, 0, top * 0.55], kind === 'birch' ? 0.085 : 0.15, 0.08), ...(kind === 'birch' ? [] : [0, 2.1, 4.2].map((a) => cap([Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0], [0, 0, 0.3], 0.05, 0.08)))));
  const br: [number, number, number][] = [[0.42, 0.1, 0.72], [-0.4, 0.22, 0.78], [0.05, -0.42, 0.8], [0.1, 0.42, 0.66], [-0.05, 0, 1]];
  for (const [x, y, z] of br) m.add(bark, barkTex, cap([0, 0, top * 0.38], [x + w, y, z * top], 0.06, 0.025));
  const blob: [number, number, number, number][] = kind === 'oak'
    ? [[0, 0, 1.72, 0.56], [0.42, 0.12, 1.42, 0.42], [-0.42, 0.2, 1.45, 0.42], [0.1, 0.44, 1.32, 0.38], [0.1, -0.42, 1.5, 0.42], [-0.12, 0.05, 2.06, 0.36]]
    : kind === 'apple'
      ? [[0, 0, 1.38, 0.5], [0.36, 0.1, 1.16, 0.36], [-0.36, 0.14, 1.2, 0.36], [0.06, 0.38, 1.08, 0.33], [0.05, -0.32, 1.22, 0.36]]
      : [[0, 0, 2.1, 0.34], [0.16, 0.1, 1.75, 0.36], [-0.18, 0.12, 1.5, 0.35], [0.08, -0.14, 1.35, 0.35], [0.12, 0.2, 1.18, 0.26], [0, 0, 2.42, 0.2]];
  if (winter) {
    // kahle Zweige mit Schnee
    let i = 0;
    for (const [x, y, z] of br) for (let k = 0; k < 3; k++) {
      const a = h3(i++, 3, 1) * 6.28, l = 0.28;
      m.add(bark, barkTex, cap([x * 0.75 + w, y * 0.75, z * top * 0.9], [x + Math.cos(a) * l + w, y + Math.sin(a) * l, z * top + 0.16 + h3(i, 1, 9) * 0.2], 0.035, 0.015));
    }
    m.add(SNOW, undefined, ...br.map(([x, y, z]) => ell(x + w, y, z * top + 0.03, 0.13, 0.13, 0.06)));
    m.add(SNOW, undefined, ell(0, 0, 0.02, 0.4, 0.4, 0.09));
    return m;
  }
  m.add(col, leaves(1.7, 0.09), lumpy(uni(0.1, ...blob.map(([x, y, z, r]) => sph(x + w * (z / 1.3), y - w * 0.5, z, r))), 0.07, 4.5, 3));
  const dots = kind === 'apple' ? (season === 'spring' ? ['#fff0f4', 26, 0.045] : ['#e0453f', 11, 0.075]) : null;
  if (dots) for (let i = 0; i < (dots[1] as number); i++) {
    const [bx, by, bz, r] = blob[i % blob.length], a = h3(i, 7, 7) * 2.4 - 0.4, e = h3(i, 8, 2) * 1.1 - 0.35;
    m.add(dots[0] as string, undefined, sph(bx + Math.cos(a) * Math.cos(e) * r * 1.02 + w * (bz / 1.3), by + Math.sin(a) * Math.cos(e) * r * 1.02, bz + Math.sin(e) * r * 1.02, dots[2] as number));
  }
  return m;
}
export function pine(season: Season, phase: number): Model {
  const m = new Model(), w = sway(phase, 0.025), snow = season === 'winter' ? m.mat(SNOW) : 0;
  m.add(BARK, grain, cyl(0, 0, 0, 0.5, 0.12, 0.1));
  for (let i = 0; i < 4; i++) {
    const z = 0.35 + i * 0.46, r = 0.66 - i * 0.13;
    m.add('#4a8a5c', leaves(1.7, 0.08, snow), lumpy(mov2(cyl(0, 0, z, z + 0.72, r, 0.04), w * (i + 1) * 0.5), 0.07, 6, i * 3));
  }
  return m;
}
const mov2 = (s: Shape, dx: number): Shape => ({ c: [s.c[0] + dx, s.c[1], s.c[2]], r: s.r, f: (x, y, z) => s.f(x - dx, y, z) });

export function bush(season: Season): Model {
  const m = new Model(), snow = season === 'winter' ? m.mat(SNOW) : 0;
  m.add(FOLIAGE.bush[season], leaves(1.7, 0.08, snow), lumpy(uni(0.1, sph(0, 0, 0.24, 0.3), sph(0.22, 0.05, 0.18, 0.21), sph(-0.2, 0.1, 0.19, 0.22), sph(0.04, 0.24, 0.15, 0.18)), 0.05, 6));
  if (season === 'autumn' || season === 'summer') for (let i = 0; i < 7; i++) { const a = h3(i, 1, 4) * 3 - 0.7; m.add('#e0453f', undefined, sph(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.14 + h3(i, 2, 2) * 0.26, 0.035)); }
  return m;
}
export function hydrangea(season: Season): Model {
  const m = new Model(), winter = season === 'winter', snow = winter ? m.mat(SNOW) : 0;
  m.add('#5d9a50', leaves(1.6, 0.08, snow), lumpy(uni(0.1, sph(0, 0, 0.2, 0.28), sph(0.2, 0.1, 0.16, 0.2), sph(-0.2, 0.12, 0.16, 0.2)), 0.04, 6));
  if (!winter) [[0.1, 0.26, 0.34], [-0.2, 0.2, 0.34], [0.28, 0.05, 0.3], [0, 0, 0.5], [-0.02, 0.32, 0.18], [0.3, 0.24, 0.17], [-0.24, -0.08, 0.38]].forEach(([x, y, z], i) => m.add(['#8fa6ea', '#c79be0', '#f0a5c8'][i % 3], speckle(1.8, 0.04), sph(x, y, z, 0.12)));
  return m;
}
export function flowers(color: string, kind: 'poppy' | 'daffodil' | 'corn', season: Season): Model {
  const m = new Model(), winter = season === 'winter';
  if (winter) { m.add(SNOW, undefined, ell(0, 0, 0, 0.36, 0.32, 0.06)); }
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 0.27 + (h3(i, 1, 1) - 0.5) * 0.17, y = (Math.floor(i / 3) - 1) * 0.27 + (h3(i, 2, 1) - 0.5) * 0.17, h = winter ? 0.12 : 0.2 + h3(i, 3, 1) * 0.14;
    m.add(winter ? '#8f8a66' : '#5f9f4a', undefined, cap([x, y, 0], [x + 0.02, y, h], 0.018), cap([x, y, 0], [x + 0.09, y + 0.05, h * 0.55], 0.024, 0.01), cap([x, y, 0], [x - 0.08, y + 0.04, h * 0.5], 0.024, 0.01));
    if (winter) continue;
    if (kind === 'poppy') { m.add(color, undefined, ell(x + 0.02, y, h + 0.02, 0.075, 0.075, 0.05)); m.add('#4a3340', undefined, sph(x + 0.03, y + 0.02, h + 0.06, 0.025)); }
    else if (kind === 'daffodil') { m.add(color, undefined, ell(x + 0.03, y + 0.02, h + 0.02, 0.08, 0.08, 0.035)); m.add('#f0953c', undefined, cyl(x + 0.03, y + 0.02, h + 0.02, h + 0.085, 0.03, 0.04)); }
    else { m.add(color, speckle(2, 0.03), ell(x + 0.02, y, h + 0.03, 0.065, 0.065, 0.05)); }
  }
  return m;
}
export function rock(winter: boolean): Model {
  const m = new Model(), snow = winter ? m.mat(SNOW) : 0;
  m.add('#a5a3a6', (x, y, z, a, b, c) => speckle(0.9, 0.08)(x, y, z, a, b, c) + (snow && c > 0.6 ? leaves(0, 0.1, snow)(x, y, z, a, b, c) : 0), lumpy(box(-0.04, 0, 0.17, 0.3, 0.26, 0.2, 0.12), 0.06, 3.5, 2), lumpy(box(0.27, 0.2, 0.08, 0.13, 0.12, 0.11, 0.07), 0.03, 5));
  if (!winter) m.add('#7cae52', leaves(1.2, 0.05), lumpy(ell(-0.12, -0.02, 0.35, 0.16, 0.15, 0.05), 0.03, 9), ell(0.1, 0.3, 0.02, 0.12, 0.07, 0.07));
  return m;
}
export function stump(): Model {
  const m = new Model();
  m.add(BARK, grain, uni(0.08, cyl(0, 0, 0, 0.3, 0.25, 0.21), cap([0.3, 0.12, 0], [0.12, 0.05, 0.12], 0.05, 0.07), cap([-0.2, 0.26, 0], [-0.08, 0.1, 0.12], 0.05, 0.07)));
  m.add('#e0b880', (x, y) => { const r = Math.hypot(x, y); return Math.floor(r / 0.05) % 2 ? -0.9 : 0; }, cyl(0, 0, 0.29, 0.315, 0.185));
  m.add('#d9544d', undefined, ell(0.24, 0.24, 0.13, 0.09, 0.09, 0.06)); m.add('#fbf4e4', undefined, cyl(0.24, 0.24, 0, 0.12, 0.03), sph(0.26, 0.28, 0.18, 0.02), sph(0.2, 0.28, 0.17, 0.018));
  return m;
}
export function reeds(): Model {
  const m = new Model();
  for (let i = 0; i < 7; i++) {
    const x = (h3(i, 1, 3) - 0.5) * 0.4, y = (h3(i, 2, 3) - 0.5) * 0.4, h = 0.45 + h3(i, 3, 3) * 0.35, l = (h3(i, 4, 3) - 0.5) * 0.18;
    m.add('#7aa650', undefined, cap([x, y, 0], [x + l, y, h], 0.022, 0.012));
    if (i % 2) m.add('#8a5a3c', undefined, cap([x + l * 0.8, y, h * 0.82], [x + l, y, h + 0.06], 0.038));
  }
  return m;
}
export function lily(flower: boolean, cold = false): Model {
  const m = new Model(); m.noShadow = true;
  m.add(cold ? '#93a58c' : '#6fae5a', undefined, cut(cyl(0, 0, 0, 0.025, 0.2), rot(box(0.2, 0, 0, 0.16, 0.03, 0.1), 'z', 0.7)), cyl(0.3, -0.12, 0, 0.025, 0.11));
  if (cold) m.add('#f4f8fc', undefined, cyl(-0.04, 0.03, 0.02, 0.03, 0.11), cyl(0.3, -0.12, 0.02, 0.025, 0.06));
  if (flower) { m.add('#f7b3cf', undefined, ...[0, 1, 2, 3, 4].map((i) => ell(Math.cos(i * 1.26) * 0.06, Math.sin(i * 1.26) * 0.06, 0.07, 0.045, 0.045, 0.06))); m.add('#f7d774', undefined, sph(0, 0, 0.12, 0.03)); }
  return m;
}
