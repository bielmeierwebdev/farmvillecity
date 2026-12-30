import type { CropId } from '@fl/shared';
import { Model } from '../render';
import { cap, cyl, ell, h3, sph } from '../sdf';
import { crop2 } from './harvest';
import { speckle } from '../tex';

const G = '#86c65a', G2 = '#68ad4c';
type Pt = [number, number];
const grid = (n: number, sp: number, jit = 0.05): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([(i - (n - 1) / 2) * sp + (h3(i, j, 1) - 0.5) * jit, (j - (n - 1) / 2) * sp + (h3(i, j, 2) - 0.5) * jit]);
  return out;
};
const leaf = (m: Model, c: string, x: number, y: number, z: number, a: number, len: number, up: number, r = 0.035) =>
  m.add(c, undefined, cap([x, y, z], [x + Math.cos(a) * len * 0.55, y + Math.sin(a) * len * 0.55, z + up], r * 0.7, r), cap([x + Math.cos(a) * len * 0.55, y + Math.sin(a) * len * 0.55, z + up], [x + Math.cos(a) * len, y + Math.sin(a) * len, z + up * 0.75], r, r * 0.4));

/** Pflanze auf einem Feld. Oberfläche des Ackers liegt bei z = Z. */
const Z = 0.1;
export function crop(id: CropId, stage: number, phase: number): Model {
  const m = new Model(), w = phase ? 0.03 : 0;
  m.aoScale = 0.45;
  if (stage === 0) {
    for (const [x, y] of grid(3, 0.27)) { m.add('#8a5a3c', undefined, ell(x, y, Z, 0.075, 0.06, 0.04)); m.add('#f0dfae', undefined, sph(x + 0.02, y + 0.02, Z + 0.035, 0.022)); }
    return m;
  }
  if (stage === 1) {
    for (const [x, y] of grid(3, 0.27)) for (const a of [0.4, 2.6]) m.add(G, undefined, cap([x, y, Z], [x, y, Z + 0.07], 0.018), ell(x + Math.cos(a) * 0.05 + w * 0.4, y + Math.sin(a) * 0.05, Z + 0.1, 0.05, 0.035, 0.025));
    return m;
  }
  const ripe = stage === 4, k = stage === 2 ? 0.55 : 1;
  switch (id) {
    case 'wheat': {
      const c = ripe ? '#e9b949' : stage === 3 ? '#a9bb4e' : G;
      for (const [x, y] of grid(5, 0.18, 0.08)) {
        const h = (0.5 + h3(x * 99, y * 99, 4) * 0.12) * k, dx = w * k + (h3(x * 50, y * 50, 5) - 0.5) * 0.06;
        m.add(c, undefined, cap([x, y, Z], [x + dx, y, Z + h], 0.016));
        if (stage > 2) m.add(ripe ? '#f4cd5e' : c, speckle(1.6, 0.03), ell(x + dx * 1.2, y, Z + h + 0.03, 0.036, 0.036, 0.09));
        else leaf(m, c, x, y, Z, h3(x * 9, y * 9, 6) * 6, 0.1, h * 0.7, 0.02);
      }
      break;
    }
    case 'carrot':
      for (const [x, y] of grid(3, 0.28)) {
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + x * 9, l = 0.13 * k; m.add(i % 2 ? G : '#9ad262', speckle(1.6, 0.03), cap([x, y, Z], [x + Math.cos(a) * l + w * k, y + Math.sin(a) * l, Z + 0.24 * k + (i % 3) * 0.04], 0.018, 0.034)); }
        if (ripe) m.add('#f0873a', undefined, cyl(x, y, Z - 0.02, Z + 0.07, 0.075, 0.05));
      }
      break;
    case 'potato':
      for (const [x, y] of grid(2, 0.42)) {
        for (let i = 0; i < 7; i++) leaf(m, i % 2 ? G2 : G, x, y, Z + 0.02, i * 0.9 + x, 0.21 * k, (0.12 + (i % 3) * 0.06) * k, 0.05 * k);
        m.add(G, undefined, ell(x + w * k, y, Z + 0.24 * k, 0.09 * k, 0.09 * k, 0.05));
        if (stage === 3) for (const a of [0.2, 1.8]) m.add('#f4eaf6', undefined, sph(x + Math.cos(a) * 0.09 + w, y + Math.sin(a) * 0.09, Z + 0.3, 0.035));
        if (ripe) for (const a of [0.1, 1.3, 2.4]) m.add('#d9ac6a', speckle(0.8, 0.04), ell(x + Math.cos(a) * 0.18, y + Math.sin(a) * 0.18, Z + 0.03, 0.075, 0.062, 0.055));
      }
      break;
    case 'strawberry':
      for (const [x, y] of grid(2, 0.42)) {
        for (let i = 0; i < 6; i++) leaf(m, i % 2 ? G2 : '#5fa548', x, y, Z, i * 1.05 + y, 0.22 * k, 0.13 * k, 0.06 * k);
        for (const a of [0, 0.9, 1.8, 2.7]) {
          const px = x + Math.cos(a) * 0.18, py = y + Math.sin(a) * 0.18;
          if (stage === 3) { m.add('#fffaf0', undefined, ell(px, py, Z + 0.15, 0.045, 0.045, 0.025)); m.add('#f7c548', undefined, sph(px, py, Z + 0.175, 0.018)); }
          if (ripe) m.add('#e23b42', (a1, b1, c1) => (h3(a1 / 0.035, b1 / 0.035, c1 / 0.035) > 0.84 ? 1.8 : 0), ell(px, py, Z + 0.07, 0.066, 0.066, 0.075));
        }
      }
      break;
    case 'corn':
      for (const [x, y] of grid(2, 0.42)) {
        const h = stage === 2 ? 0.45 : ripe ? 1.05 : 0.9;
        m.add(G, undefined, cap([x, y, Z], [x + w * 1.4, y, Z + h], 0.034, 0.02));
        for (let i = 0; i < (stage === 2 ? 4 : 7); i++) leaf(m, i % 2 ? G : '#9ad262', x + w * 0.5, y, Z + 0.1 + (i / 7) * h * 0.8, i * 2.2 + x * 3, 0.27 * (stage === 2 ? 0.7 : 1), 0.14, 0.032);
        if (stage > 2) m.add('#e3cf7a', undefined, ...[0, 2, 4].map((a) => cap([x + w * 1.4, y, Z + h], [x + w * 1.4 + Math.cos(a) * 0.06, y + Math.sin(a) * 0.06, Z + h + 0.12], 0.015)));
        if (ripe) for (const [a, z] of [[0.6, 0.5], [2.2, 0.66]]) { const cx = x + Math.cos(a) * 0.09, cy = y + Math.sin(a) * 0.09; m.add('#f6cf45', speckle(1.5, 0.028), ell(cx, cy, Z + z, 0.055, 0.055, 0.13)); m.add('#8fc45a', undefined, ell(cx - 0.02, cy - 0.02, Z + z - 0.08, 0.062, 0.062, 0.08)); }
      }
      break;
    case 'tomato':
      for (const [x, y] of grid(2, 0.42)) {
        const h = stage === 2 ? 0.35 : 0.68;
        if (stage > 2) m.add('#b98656', undefined, cap([x, y - 0.03, Z], [x, y - 0.03, Z + h + 0.1], 0.02));
        for (let i = 0; i < (stage === 2 ? 5 : 11); i++) leaf(m, i % 2 ? G2 : G, x + w * 0.5, y, Z + 0.04 + (i / 11) * h, i * 2.4 + y, 0.17, 0.08, 0.05);
        if (stage > 2) [[0.5, 0.18], [1.5, 0.3], [2.4, 0.2], [0.1, 0.46], [1.9, 0.52]].forEach(([a, z], i) => m.add(ripe ? '#e2443a' : i % 2 ? '#a9c456' : '#d7a94c', undefined, sph(x + Math.cos(a) * 0.14, y + Math.sin(a) * 0.14, Z + z, ripe ? 0.072 : 0.05)));
      }
      break;
    case 'sunflower':
      for (const [x, y] of grid(2, 0.44)) {
        const h = stage === 2 ? 0.45 : ripe ? 1.05 : 0.9, tx = x + w * 1.5;
        m.add(G2, undefined, cap([x, y, Z], [tx, y, Z + h], 0.03));
        for (let i = 0; i < (stage === 2 ? 3 : 5); i++) leaf(m, i % 2 ? G : G2, x + w * 0.5, y, Z + 0.08 + i * h * 0.17, i * 2.1 + y * 3, 0.2, 0.08, 0.05);
        if (stage === 3) m.add('#8fbf4c', undefined, sph(tx + 0.03, y + 0.03, Z + h, 0.09));
        if (ripe) sunHead(m, tx, y, Z + h, 1, '#f9c735');
      }
      break;
    default: crop2(m, id, stage, w);
  }
  return m;
}
export function sunHead(m: Model, x: number, y: number, z: number, k: number, petal: string, core = '#7a4a2c') {
  // Blüte blickt schräg nach vorn oben zur Kamera
  const n = [0.5, 0.62, 0.6], a = [0.78, -0.62, 0], b = [0.37, 0.47, -0.8];
  for (let i = 0; i < 11; i++) {
    const t = (i / 11) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), p = (r: number): [number, number, number] => [x + n[0] * 0.05 * k + (a[0] * c + b[0] * s) * r, y + n[1] * 0.05 * k + (a[1] * c + b[1] * s) * r, z + n[2] * 0.05 * k + (a[2] * c + b[2] * s) * r];
    m.add(petal, undefined, cap(p(0.1 * k), p(0.185 * k), 0.036 * k, 0.026 * k));
  }
  m.add(core, speckle(1.6, 0.03), ell(x + n[0] * 0.07 * k, y + n[1] * 0.07 * k, z + n[2] * 0.07 * k, 0.1 * k, 0.1 * k, 0.09 * k));
}
