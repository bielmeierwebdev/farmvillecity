import type { Season } from '@fl/shared';
import { Model } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, sph, torus, uni } from '../sdf';
import { grain, leaves, speckle } from '../tex';

const IRON = '#565064', WOOD = '#a5714a', GOLD = '#f6c945', GREEN = '#6cab47', RED = '#e0534a', PINK = '#f59cbd', CREAM = '#fff4e0';
export const LAMPS = [RED, GOLD, '#6fc2d8', '#f08bb4'];

/** Dorfkessel auf Steinen. Beim Fest brennt Feuer darunter und die Suppe dampft. */
export function kettle(on: boolean): Model {
  const m = new Model();
  for (let i = 0; i < 10; i++) { const a = i * 0.628; m.add(i % 2 ? '#a5a3a6' : '#8f8d92', speckle(0.9), lumpy(sph(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.06, 0.1), 0.02, 7, i)); }
  for (const a of [0.4, 1.5, 2.6]) m.add('#8a5a3c', grain, cap([Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.06], [-Math.cos(a) * 0.26, -Math.sin(a) * 0.26, 0.12], 0.05));
  if (on) { m.add('#f0743a', undefined, uni(0.05, ...[[0.24, 0.18], [0.02, 0.32], [0.32, -0.04], [-0.2, 0.24]].map(([x, y]) => cap([x, y, 0.12], [x * 1.05, y * 1.05, 0.38], 0.1, 0.02)))); m.add('#ffd76a', undefined, cap([0.2, 0.26, 0.12], [0.2, 0.27, 0.28], 0.06, 0.015), cap([0.32, 0.08, 0.12], [0.33, 0.08, 0.26], 0.05, 0.015)); }
  m.add(IRON, speckle(0.6, 0.09), cut(ell(0, 0, 0.62, 0.46, 0.46, 0.4), box(0, 0, 1.2, 1, 1, 0.36), ell(0, 0, 0.74, 0.38, 0.38, 0.34)));
  m.add('#7d768c', undefined, torus(0, 0, 0.84, 0.42, 0.045));
  for (const s of [-1, 1]) m.add('#3f3a4c', undefined, torus(s * 0.36, -s * 0.36, 0.72, 0.09, 0.025));
  if (on) { m.add('#e58a3c', undefined, cyl(0, 0, 0.7, 0.78, 0.37)); for (let i = 0; i < 9; i++) { const a = h3(i, 1, 3) * 6.28, r = 0.05 + h3(i, 2, 3) * 0.26; m.add([GREEN, '#fbe08a', RED, '#f7efe0'][i % 4], undefined, ell(Math.cos(a) * r, Math.sin(a) * r, 0.79, 0.06, 0.06, 0.035)); } m.add(WOOD, grain, cap([0.06, -0.06, 0.74], [0.26, -0.3, 1.24], 0.035)); m.lights.push([0.15, 0.15, 0.25, 84]); m.smoke = [0, 0, 1.0]; }
  else m.add('#322d3d', undefined, cyl(0, 0, 0.52, 0.56, 0.34));
  return m;
}
/** Schlanker Mast mit einem großen Lampion */
export function feastLamp(i: number): Model {
  const m = new Model(), c = LAMPS[i];
  m.add('#6b4a3c', grain, cyl(0, 0, 0, 1.62, 0.045, 0.035)); m.add('#6b4a3c', undefined, cap([0, 0, 1.58], [0.26, 0.0, 1.66], 0.028)); m.add('#4a3438', undefined, cap([0.26, 0, 1.66], [0.26, 0, 1.52], 0.012));
  m.add(c, (_x, _y, z) => (Math.floor(z / 0.07) % 2 ? -0.5 : 0.5), ell(0.26, 0, 1.3, 0.2, 0.2, 0.21)); m.add(GOLD, undefined, cyl(0.26, 0, 1.48, 1.53, 0.09), cyl(0.26, 0, 1.07, 1.11, 0.08), cap([0.26, 0, 1.07], [0.26, 0, 0.94], 0.02));
  m.add(GREEN, leaves(1.4, 0.05), lumpy(torus(0, 0, 0.06, 0.1, 0.06), 0.03, 7)); m.lights.push([0.26, 0, 1.3, 66]); return m;
}
/** Verstecktes beim Suchfest: Nest, Glühwürmchen, Kürbis und gefallener Stern */
export function feastFind(s: Season): Model {
  const m = new Model();
  if (s === 'spring') {
    m.add('#c99a55', leaves(1.9, 0.05), lumpy(torus(0, 0, 0.1, 0.23, 0.09), 0.04, 9)); m.add('#a87a40', leaves(1.6, 0.05), ell(0, 0, 0.06, 0.22, 0.22, 0.05));
    for (const [x, y, c, b] of [[0.1, -0.08, '#7fc8e6', 1], [-0.09, 0.09, PINK, 0], [0.12, 0.12, GOLD, 2]] as const) { m.add(c, undefined, ell(x, y, 0.2, 0.1, 0.1, 0.135)); m.add([CREAM, CREAM, RED][b], undefined, torus(x, y, 0.21, 0.085, 0.022)); }
    m.add(GREEN, undefined, cap([-0.25, -0.05, 0.05], [-0.33, -0.09, 0.27], 0.03, 0.01), cap([0.02, 0.28, 0.04], [0.02, 0.35, 0.2], 0.03, 0.01));
  } else if (s === 'summer') {
    m.add(GREEN, undefined, cap([-0.05, -0.05, 0], [-0.1, -0.1, 0.36], 0.03, 0.015), cap([0.06, -0.08, 0], [0.2, -0.2, 0.3], 0.03, 0.012), cap([-0.1, 0.04, 0], [-0.26, 0.14, 0.25], 0.03, 0.012));
    m.add('#5b4660', undefined, ell(0.07, 0.07, 0.34, 0.08, 0.08, 0.08)); m.add('#fff27a', undefined, ell(-0.03, 0.02, 0.25, 0.13, 0.13, 0.14)); m.add('#dff3f7', undefined, ell(-0.16, 0.12, 0.4, 0.14, 0.07, 0.06), ell(0.12, -0.16, 0.4, 0.07, 0.14, 0.06)); m.add('#3b3048', undefined, sph(0.14, 0.09, 0.37, 0.02), sph(0.09, 0.14, 0.37, 0.02)); m.lights.push([0, 0, 0.26, 58]);
  } else if (s === 'autumn') {
    for (let i = 0; i < 7; i++) { const a = i * 0.8976; m.add(i % 2 ? '#ee8a30' : '#f6a548', undefined, ell(Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.2, 0.17, 0.17, 0.21)); }
    m.add('#6f8a3c', undefined, cap([0, 0, 0.38], [0.06, 0, 0.52], 0.035, 0.025)); m.add(GREEN, leaves(1.2, 0.04), ell(-0.1, 0.02, 0.42, 0.14, 0.11, 0.035)); m.add('#4a2f33', undefined, sph(0.27, 0.12, 0.25, 0.032), sph(0.12, 0.27, 0.25, 0.032), ell(0.235, 0.235, 0.15, 0.05, 0.05, 0.022));
  } else {
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * 1.2566, k = Math.cos(a) * 0.3; m.add('#ffe07a', undefined, cap([0, 0, 0.36], [k * 0.7, -k * 0.7, 0.36 + Math.sin(a) * 0.3], 0.13, 0.03)); }
    m.add('#4a3438', undefined, sph(0.14, 0.05, 0.4, 0.026), sph(0.05, 0.14, 0.4, 0.026)); m.add(PINK, undefined, sph(0.16, -0.02, 0.33, 0.028), sph(-0.02, 0.16, 0.33, 0.028)); m.add('#fbfdff', undefined, ell(0, 0, 0, 0.36, 0.34, 0.06)); m.lights.push([0, 0, 0.36, 58]);
  }
  return m;
}
/** Pakete vom Talversand */
export function parcel(n: number): Model {
  const m = new Model(), one = (x: number, y: number, z: number, w: number, h: number, ribbon: string) => { m.add('#cf9d68', speckle(0.5, 0.1), box(x, y, z + h, w, w * 0.86, h, 0.015)); m.add(ribbon, undefined, box(x, y, z + h, 0.045, w * 0.86 + 0.012, h + 0.012), box(x, y, z + h, w + 0.012, 0.045, h + 0.012), torus(x - 0.05, y + 0.05, z + h * 2 + 0.05, 0.05, 0.025), torus(x + 0.06, y - 0.06, z + h * 2 + 0.05, 0.05, 0.025)); m.add(CREAM, undefined, box(x + w * 0.45, y + w * 0.86, z + h * 1.1, w * 0.3, 0.012, h * 0.35)); };
  one(0, 0, 0, 0.3, 0.2, RED); if (n > 1) { one(0.02, -0.02, 0.4, 0.21, 0.14, '#5b9bd0'); one(0.36, 0.24, 0, 0.15, 0.11, GREEN); } return m;
}
export const feastSprites = (): Record<string, Model> => ({ kettle: kettle(false), 'kettle.on': kettle(true), ...Object.fromEntries(LAMPS.map((_, i) => [`feast_lamp.${i}`, feastLamp(i)])), ...Object.fromEntries((['spring', 'summer', 'autumn', 'winter'] as const).map((s) => [`feast_find.${s}`, feastFind(s)])), 'parcel.1': parcel(1), 'parcel.2': parcel(2) });
