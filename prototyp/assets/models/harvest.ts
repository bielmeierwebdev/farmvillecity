import type { CropId } from '@fl/shared';
import { Model } from '../render';
import { cap, cut, ell, h3, lumpy, sph, uni, type Shape } from '../sdf';
import { grain, leaves, speckle } from '../tex';

/** Die Sorten aus dem zweiten Samenkatalog, nach Wuchsform zusammengefasst. */
const G = '#86c65a', G2 = '#68ad4c', G3 = '#4f9147', Z = 0.1;
type Form = 'root' | 'head' | 'pole' | 'bush' | 'vine' | 'flower';
interface Look { form: Form; fruit: string; raw: string; leaf: string; top?: string }
const LOOKS: Partial<Record<CropId, Look>> = {
  radish: { form: 'root', fruit: '#e5395f', raw: '#e5395f', leaf: G, top: '#fff3ee' }, beet: { form: 'root', fruit: '#9b2c5e', raw: '#9b2c5e', leaf: '#5d9a4a', top: '#c2507f' }, onion: { form: 'root', fruit: '#e6b566', raw: '#e6b566', leaf: '#7cc06a', top: '#fff0cf' },
  cauliflower: { form: 'head', fruit: '#fff6df', raw: '#fff6df', leaf: '#6fb05a' }, kale: { form: 'head', fruit: '#7d5aa6', raw: '#7d5aa6', leaf: '#5f9d8a' },
  beans: { form: 'pole', fruit: '#a5dd58', raw: '#7fb84e', leaf: G2 }, grapes: { form: 'pole', fruit: '#7d4fb3', raw: '#a9c86a', leaf: G3 },
  blueberry: { form: 'bush', fruit: '#4a63c9', raw: '#b7c9a0', leaf: G3 }, chili: { form: 'bush', fruit: '#e6352f', raw: '#8cc24f', leaf: G2 }, eggplant: { form: 'bush', fruit: '#5f3a8c', raw: '#b48cc9', leaf: G2 },
  melon: { form: 'vine', fruit: '#93d667', raw: '#a8d37a', leaf: G2 }, pumpkin: { form: 'vine', fruit: '#f08a2c', raw: '#b9b34a', leaf: G3 },
  tulip: { form: 'flower', fruit: '#f0567f', raw: '#a9cc6a', leaf: '#74b85e' }, poppy: { form: 'flower', fruit: '#ee4438', raw: '#8fb95a', leaf: '#7fb35c' },
};
const grid = (n: number, sp: number): [number, number][] => Array.from({ length: n * n }, (_, i) => [((i % n) - (n - 1) / 2) * sp + (h3(i, n, 1) - 0.5) * 0.05, (Math.floor(i / n) - (n - 1) / 2) * sp + (h3(i, n, 2) - 0.5) * 0.05]);
const leaf = (m: Model, c: string, x: number, y: number, z: number, a: number, len: number, up: number, r: number) => {
  const mx = x + Math.cos(a) * len * 0.55, my = y + Math.sin(a) * len * 0.55; m.add(c, undefined, cap([x, y, z], [mx, my, z + up], r * 0.7, r), cap([mx, my, z + up], [x + Math.cos(a) * len, y + Math.sin(a) * len, z + up * 0.75], r, r * 0.4));
};
/** Gerippte Kugel: Kürbis und Melone */
const gourd = (m: Model, x: number, y: number, z: number, r: number, id: CropId, c: string) => {
  m.add(c, (a, b) => { const t = Math.atan2(b - y, a - x); return id === 'melon' ? (Math.sin(t * 9 + Math.sin(a * 40) * 0.5) > 0.2 ? -2.6 : 0.8) : Math.cos(t * 8) * 0.9 - 0.2; }, ell(x, y, z, r, r, r * (id === 'melon' ? 0.92 : 0.78)));
  m.add('#6c8a3c', undefined, cap([x, y, z + r * 0.68], [x + r * 0.2, y, z + r * 1.05], r * 0.13, r * 0.09));
};
export function crop2(m: Model, id: CropId, stage: number, w: number) {
  const L = LOOKS[id]!, ripe = stage === 4, mid = stage === 3, k = stage === 2 ? 0.55 : mid ? 0.85 : 1;
  switch (L.form) {
    case 'root': for (const [x, y] of grid(id === 'radish' ? 3 : 2, id === 'radish' ? 0.28 : 0.42)) {
      const big = id === 'radish' ? 0.8 : 1.15;
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + x * 9; if (id === 'onion') m.add(i % 2 ? L.leaf : G, undefined, cap([x, y, Z + 0.03], [x + Math.cos(a) * 0.07 + w * k, y + Math.sin(a) * 0.07, Z + (0.36 + (i % 3) * 0.05) * k], 0.028, 0.012)); else leaf(m, i % 2 ? L.leaf : G2, x, y, Z + 0.03, a, 0.17 * big * k, 0.17 * k, 0.045 * big * k); }
      if (id === 'beet') for (const a of [0.4, 2.2, 4]) m.add('#c23f70', undefined, cap([x, y, Z], [x + Math.cos(a) * 0.09, y + Math.sin(a) * 0.09, Z + 0.17 * k], 0.02));
      if (ripe) { m.add(L.fruit, undefined, ell(x + 0.02, y + 0.02, Z + 0.05, 0.085 * big, 0.085 * big, 0.08 * big)); m.add(L.top!, undefined, ell(x + 0.045, y + 0.045, Z + 0.09 * big, 0.035 * big, 0.035 * big, 0.028)); }
    } break;
    case 'head': for (const [x, y] of grid(2, 0.44)) {
      for (let i = 0; i < 8; i++) leaf(m, i % 2 ? L.leaf : id === 'kale' ? '#78b59c' : '#8cc774', x, y, Z, i * 0.79 + x, 0.23 * k, (0.13 + (i % 2) * 0.05) * k, 0.075 * k);
      if (!ripe && !mid) break;
      if (id === 'kale') { m.add('#8f6cb8', speckle(1.4, 0.05), lumpy(ell(x + w * 0.3, y, Z + 0.17, 0.13 * k, 0.13 * k, 0.12 * k), 0.03, 7)); if (ripe) for (let i = 0; i < 6; i++) m.add('#cdb4e4', undefined, sph(x + Math.cos(i) * 0.1, y + Math.sin(i) * 0.1, Z + 0.24, 0.03)); }
      else m.add(ripe ? L.fruit : '#dfe8b4', undefined, uni(0.015, ...Array.from({ length: 9 }, (_, i): Shape => sph(x + Math.cos(i * 0.9) * 0.07 * k * (i ? 1 : 0), y + Math.sin(i * 0.9) * 0.07 * k * (i ? 1 : 0), Z + (i ? 0.15 : 0.19) * k, 0.062 * k))));
    } break;
    case 'pole': for (const [x, y] of grid(2, 0.44)) {
      const h = stage === 2 ? 0.42 : 0.88; m.add('#b98656', grain, cap([x, y - 0.04, Z], [x, y - 0.04, Z + Math.max(h, 0.7)], 0.022));
      for (let i = 0; i < (stage === 2 ? 6 : 14); i++) leaf(m, i % 2 ? L.leaf : G, x + w * 0.4, y - 0.02, Z + 0.05 + (i / 14) * h, i * 2.4 + y, id === 'grapes' ? 0.18 : 0.15, 0.05, id === 'grapes' ? 0.062 : 0.045);
      if (stage < 3) break;
      for (const [a, z] of [[0.7, 0.3], [0.2, 0.52], [1.4, 0.62], [2.3, 0.36]]) {
        const px = x + Math.cos(a) * 0.17, py = y + Math.sin(a) * 0.17, c = ripe ? L.fruit : L.raw;
        if (id === 'grapes') m.add(c, undefined, ...[[0, 0], [0.04, 0], [-0.04, 0], [0.02, -0.055], [-0.02, -0.055], [0, -0.11]].map(([i, j]) => sph(px + i, py - i * 0.6 + 0.01, Z + z + j, ripe ? 0.036 : 0.026)));
        else m.add(c, undefined, cap([px, py, Z + z + 0.06], [px + 0.02, py + 0.01, Z + z - (ripe ? 0.13 : 0.05)], 0.024));
      }
    } break;
    case 'bush': for (const [x, y] of grid(2, 0.44)) {
      const h = 0.34 * k; m.add('#8a6a45', undefined, cap([x, y, Z], [x + w * 0.3, y, Z + h * 0.7], 0.022));
      if (id === 'blueberry') m.add(L.leaf, leaves(1.6, 0.05), lumpy(ell(x + w * 0.4, y, Z + h * 0.75, 0.18 * k, 0.18 * k, 0.17 * k), 0.03, 9)); else for (let i = 0; i < 10; i++) leaf(m, i % 2 ? L.leaf : G, x + w * 0.4, y, Z + 0.05 + (i / 10) * h, i * 2.4 + y, 0.18 * k, 0.07, 0.05 * k);
      if (mid && id !== 'chili') for (const a of [0.2, 1.3]) m.add(id === 'eggplant' ? '#c79be0' : '#fff4f4', undefined, sph(x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15, Z + h * 0.95, 0.032));
      if (ripe || (mid && id === 'chili')) for (const [a, z, r] of [[0.2, 0.2, 0.17], [0.9, 0.3, 0.17], [1.6, 0.2, 0.17], [0.5, 0.42, 0.1], [2.4, 0.27, 0.17], [-0.6, 0.3, 0.17]]) {
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, c = ripe ? L.fruit : L.raw;
        if (id === 'chili') m.add(c, undefined, cap([px, py, Z + z + 0.05], [px + 0.02, py + 0.01, Z + z - 0.07], 0.027, 0.01));
        else if (id === 'eggplant') { if (a === 0.5 || a < 0) continue; m.add(c, undefined, cap([px, py, Z + z + 0.02], [px, py, Z + z - 0.08], 0.036, 0.056)); m.add(G, undefined, ell(px, py, Z + z + 0.05, 0.038, 0.038, 0.02)); }
        else m.add(c, undefined, sph(px, py, Z + z, 0.038), sph(px - 0.05, py + 0.04, Z + z - 0.03, 0.036));
      }
    } break;
    case 'vine': {
      for (let i = 0; i < (stage === 2 ? 7 : 15); i++) { const a = i * 2.4, r = 0.08 + (i / 15) * 0.3; leaf(m, i % 2 ? L.leaf : G, Math.cos(a) * r, Math.sin(a) * r, Z, a, 0.17, 0.08 + (i % 3) * 0.03 + w, 0.062); }
      if (mid) for (const [x, y] of [[0.2, 0.16], [-0.2, 0.2]]) { m.add('#f9c93e', undefined, ell(x, y, Z + 0.17, 0.055, 0.055, 0.03)); gourd(m, x * 0.2, y * 0.6 - 0.08, Z + 0.09, 0.09, id, L.raw); }
      if (ripe) { gourd(m, 0.06, 0.08, Z + 0.17, 0.235, id, L.fruit); gourd(m, -0.26, -0.18, Z + 0.11, 0.14, id, L.fruit); }
    } break;
    case 'flower': for (const [i, [x, y]] of grid(3, 0.29).entries()) {
      const h = (id === 'tulip' ? 0.4 : 0.46) * k + (i % 3) * 0.03, tx = x + w * 1.3 * k; m.add(L.leaf, undefined, cap([x, y, Z], [tx, y, Z + h], 0.018));
      for (const a of [0.5 + i, 3.4 + i]) leaf(m, i % 2 ? L.leaf : G2, x, y, Z, a, 0.12 * k, (id === 'tulip' ? 0.22 : 0.12) * k, 0.032 * k);
      if (mid) m.add(L.raw, undefined, ell(tx, y, Z + h + 0.02, 0.04, 0.04, 0.055));
      if (ripe) { const c = id === 'tulip' ? ['#f0567f', '#f8c23c', '#fff2ea'][i % 3] : L.fruit; if (id === 'tulip') m.add(c, undefined, cut(ell(tx, y, Z + h + 0.05, 0.068, 0.068, 0.085), ell(tx, y, Z + h + 0.15, 0.045, 0.045, 0.05))); else { m.add(c, undefined, ...[0, 1.6, 3.1, 4.7].map((a) => ell(tx + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, Z + h + 0.03, 0.058, 0.058, 0.03))); m.add('#3a2a30', undefined, sph(tx + 0.01, y + 0.01, Z + h + 0.055, 0.03)); } }
    } break;
  }
}

type P = (x: number, z: number) => [number, number, number];
/** Dieselben Sorten als Symbol. `at` legt Punkte in die Bildebene. */
export function produce2(m: Model, id: CropId, at: P, k: number) {
  const S = (x: number, z: number, r: number) => sph(...at(x, z), r * k), front = (x: number, z: number, d: number): [number, number, number] => { const p = at(x, z); return [p[0] + d * k, p[1] + d * k, p[2] + d * k * 0.6]; };
  const tuft = (z: number, n = 3, c = G) => { for (let i = 0; i < n; i++) m.add(i % 2 ? G2 : c, undefined, cap(at(0, z), at((i - (n - 1) / 2) * 0.32, z + 0.5), 0.05 * k, 0.1 * k)); };
  switch (id) {
    case 'radish': m.add('#e5395f', undefined, S(0, -0.1, 0.46)); m.add('#fff3ee', undefined, cap(at(0, -0.5), at(0.05, -0.85), 0.14 * k, 0.03 * k)); tuft(0.35); break;
    case 'beet': m.add('#9b2c5e', (_x, _y, z) => (Math.floor(z / 0.16) % 2 ? -0.7 : 0.3), S(0, -0.12, 0.52)); m.add('#9b2c5e', undefined, cap(at(0, -0.6), at(0, -0.88), 0.1 * k, 0.03 * k)); for (const a of [-0.3, 0, 0.3]) { m.add('#d2527f', undefined, cap(at(0, 0.35), at(a, 0.7), 0.05 * k)); m.add(G2, undefined, cap(at(a, 0.66), at(a * 1.3, 0.9), 0.12 * k, 0.07 * k)); } break;
    case 'onion': m.add('#e6b566', (x, y) => (Math.floor((x - y) / 0.14) % 2 ? -0.8 : 0.3), S(0, -0.15, 0.52), cap(at(0, 0.2), at(0, 0.62), 0.2 * k, 0.05 * k)); m.add('#c99548', undefined, cap(at(-0.12, -0.7), at(0.12, -0.7), 0.05 * k)); break;
    case 'cauliflower': for (const a of [-0.55, -0.3, 0.3, 0.55]) m.add(a * a > 0.1 ? G2 : '#8cc774', undefined, cap(at(a * 0.5, -0.6), at(a * 1.2, 0.15), 0.18 * k, 0.12 * k)); m.add('#fff6df', undefined, ...[[0, 0.35], [-0.32, 0.18], [0.32, 0.18], [-0.18, 0], [0.18, 0], [0, 0.1]].map(([x, z]) => S(x, z, 0.25))); break;
    case 'kale': for (const [x, z, c] of [[-0.45, 0.1, '#78b59c'], [0.45, 0.1, '#78b59c'], [0, 0.45, '#5f9d8a'], [-0.3, -0.3, '#5f9d8a'], [0.3, -0.3, '#78b59c']] as [number, number, string][]) m.add(c, undefined, lumpy(S(x, z, 0.34), 0.05, 8)); m.add('#8f6cb8', undefined, sph(...front(0, 0.02, 0.24), 0.3 * k)); m.add('#cdb4e4', undefined, sph(...front(-0.04, 0.1, 0.46), 0.1 * k)); break;
    case 'beans': for (const [a, c] of [[-0.3, '#8fcf4a'], [0.02, '#a5dd58'], [0.34, '#7fc046']] as [number, string][]) m.add(c, undefined, cap(at(a - 0.2, 0.55), at(a, 0), 0.12 * k), cap(at(a, 0), at(a + 0.12, -0.6), 0.12 * k, 0.06 * k)); break;
    case 'tulip': m.add(G2, undefined, cap(at(0, 0.1), at(0, -0.85), 0.06 * k)); m.add(G, undefined, cap(at(0, -0.7), at(-0.4, 0), 0.13 * k, 0.04 * k), cap(at(0, -0.75), at(0.4, -0.15), 0.13 * k, 0.04 * k)); m.add('#f0567f', undefined, S(0, 0.32, 0.33), cap(at(-0.2, 0.4), at(-0.26, 0.8), 0.13 * k, 0.05 * k), cap(at(0.2, 0.4), at(0.26, 0.8), 0.13 * k, 0.05 * k), cap(at(0, 0.4), at(0, 0.82), 0.15 * k, 0.06 * k)); m.add('#ff8fab', undefined, sph(...front(-0.1, 0.35, 0.22), 0.13 * k)); break;
    case 'poppy': m.add(G2, undefined, cap(at(0, 0.1), at(0.05, -0.85), 0.055 * k), cap(at(0.03, -0.4), at(-0.3, -0.2), 0.05 * k)); m.add('#ee4438', undefined, S(-0.28, 0.32, 0.3), S(0.28, 0.32, 0.3), S(0, 0.55, 0.3), S(0, 0.12, 0.28)); m.add('#3a2a30', undefined, sph(...front(0, 0.33, 0.3), 0.14 * k)); break;
    case 'melon': m.add('#5fae55', (x, y) => (Math.sin((x - y) * 14) > 0.1 ? -1.8 : 0.9), S(0, -0.05, 0.62)); m.add('#7c9a45', undefined, cap(at(0, 0.5), at(0.12, 0.8), 0.06 * k)); break;
    case 'pumpkin': for (const x of [-0.42, 0.42, -0.22, 0.22, 0]) m.add(Math.abs(x) > 0.3 ? '#dc7420' : x ? '#ec842a' : '#f79a3c', undefined, ell(...front(x, -0.1, x ? 0 : 0.12), 0.27 * k, 0.27 * k, 0.48 * k)); m.add('#6c8a3c', undefined, cap(at(0, 0.35), at(0.15, 0.72), 0.09 * k, 0.07 * k)); break;
    case 'blueberry': for (const [x, z] of [[-0.3, -0.25], [0.3, -0.25], [0, 0.18]]) { m.add('#4a63c9', undefined, S(x, z, 0.33)); m.add('#2d3d86', undefined, sph(...front(x, z + 0.08, 0.25), 0.09 * k)); } m.add(G2, undefined, cap(at(0, 0.45), at(0.4, 0.75), 0.06 * k, 0.14 * k)); break;
    case 'chili': m.add('#e6352f', undefined, cap(at(-0.25, 0.4), at(0.05, -0.15), 0.2 * k, 0.16 * k), cap(at(0.05, -0.15), at(0.5, -0.6), 0.16 * k, 0.03 * k)); m.add('#ff7a63', undefined, cap(front(-0.22, 0.32, 0.17), front(-0.02, -0.05, 0.14), 0.04 * k)); m.add(G2, undefined, S(-0.3, 0.52, 0.17), cap(at(-0.3, 0.55), at(-0.42, 0.85), 0.05 * k)); break;
    case 'eggplant': m.add('#5f3a8c', undefined, cap(at(-0.1, 0.25), at(0.12, -0.35), 0.27 * k, 0.4 * k)); m.add('#9a74c4', undefined, cap(front(-0.12, 0.1, 0.28), front(-0.08, -0.2, 0.34), 0.05 * k)); m.add(G2, undefined, S(-0.14, 0.45, 0.22), cap(at(-0.15, 0.5), at(-0.2, 0.85), 0.07 * k)); break;
    case 'grapes': m.add('#7d4fb3', undefined, ...[[-0.35, 0.2], [0, 0.22], [0.35, 0.2], [-0.18, -0.08], [0.18, -0.08], [0, -0.36], [0.02, -0.64]].map(([x, z]) => S(x, z, 0.21))); m.add('#b58be0', undefined, ...[[-0.38, 0.27], [-0.03, 0.29], [0.32, 0.27]].map(([x, z]) => sph(...front(x, z, 0.16), 0.06 * k))); m.add('#8a6a45', undefined, cap(at(0, 0.35), at(0, 0.8), 0.05 * k)); m.add(G2, undefined, cap(at(0, 0.6), at(0.42, 0.7), 0.1 * k, 0.17 * k)); break;
  }
}
/** Baumsamen und Setzlinge als Symbol */
export function treeIcon(id: string, m: Model, at: P) {
  const S = (x: number, z: number, r: number) => sph(...at(x, z), r);
  if (id === 'acorn') { m.add('#d99a4a', undefined, cap(at(0, 0.05), at(0, -0.35), 0.4, 0.26), S(0, -0.7, 0.07)); m.add('#8a5f3a', speckle(1.4, 0.07), ell(...at(0, 0.32), 0.46, 0.46, 0.26)); m.add('#8a5f3a', undefined, cap(at(0, 0.5), at(0.12, 0.85), 0.06)); }
  else if (id === 'pinecone') { m.add('#9a6a40', (x, y, z) => ((Math.floor(z / 0.15) + Math.floor((x - y + (Math.floor(z / 0.15) % 2) * 0.12) / 0.24)) % 2 ? -1.6 : 0.8), cap(at(0, -0.3), at(0, 0.4), 0.44, 0.2)); m.add('#5f8f4c', undefined, cap(at(0, 0.6), at(-0.3, 0.88), 0.05), cap(at(0, 0.6), at(0.3, 0.88), 0.05)); }
  else if (id === 'birch_seed') { for (const [x, z] of [[-0.3, 0.25], [0.32, 0], [-0.1, -0.45]]) { m.add('#f1dfae', undefined, cap(at(x - 0.3, z + 0.08), at(x + 0.3, z + 0.08), 0.15)); m.add('#a5713f', undefined, S(x, z, 0.15)); } }
  else { const c = { sapling_apple: '#e2443a', sapling_cherry: '#ffb7cf', sapling_plum: '#7d4fb3' }[id]!; m.add('#c98a5a', undefined, cap(at(0, -0.75), at(0, -0.45), 0.32, 0.4)); m.add('#8a5f3a', undefined, cap(at(0, -0.4), at(0, 0.35), 0.065)); m.add(G2, undefined, S(0, 0.5, 0.33), S(-0.3, 0.2, 0.24), S(0.3, 0.22, 0.24)); for (const [x, z] of [[-0.3, 0.2], [0.28, 0.3], [0.02, 0.62]]) { const p = at(x, z); m.add(c, undefined, sph(p[0] + 0.2, p[1] + 0.2, p[2] + 0.12, 0.12)); } }
}
