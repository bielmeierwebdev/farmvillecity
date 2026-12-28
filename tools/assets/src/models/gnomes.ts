import { GNOMES, type GnomeId } from '@fl/shared';
import { Model } from '../render';
import { box, cap, cut, cyl, ell, lumpy, sph, torus, uni } from '../sdf';
import { grain, leaves, speckle, stones } from '../tex';

/** Bilder je Richtung. Blickrichtung ist +x. */
export const GNOME_FRAMES = ['stand', 'walk0', 'walk2', 'sleep'] as const;
const SKIN = '#f8cfae', EYE = '#33222c';
export function gnome(id: GnomeId, f: (typeof GNOME_FRAMES)[number]): Model {
  const m = new Model(), { cap: hat, coat, beard } = GNOMES[id], a = f === 'walk0' ? 1 : f === 'walk2' ? -1 : 0, asleep = f === 'sleep', z = asleep ? -0.04 : a ? 0.02 : 0;
  // Stiefel, Kittel und Gürtel
  for (const s of [-1, 1]) m.add('#6d4636', undefined, asleep ? cap([0.12, s * 0.075, 0.05], [0.22, s * 0.08, 0.06], 0.052) : cap([s * a * 0.07, s * 0.07, 0.045 + (s * a > 0 ? 0.02 : 0)], [s * a * 0.07 + 0.06, s * 0.07, 0.04 + (s * a > 0 ? 0.03 : 0)], 0.05));
  m.add(coat, undefined, cyl(0, 0, 0.07 + z, 0.31 + z, 0.165, 0.11)); m.add('#5a3a2c', undefined, torus(0, 0, 0.17 + z, 0.142, 0.018)); m.add('#f6c945', undefined, box(0.148, 0, 0.17 + z, 0.018, 0.03, 0.026));
  for (const s of [-1, 1]) { const w = s * a * -0.07; m.add(coat, undefined, cap([0.01, s * 0.115, 0.27 + z], [0.03 + w, s * 0.175, 0.17 + z], 0.045, 0.04)); m.add(SKIN, undefined, sph(0.035 + w, s * 0.182, 0.145 + z, 0.036)); }
  // Kopf
  const h = 0.385 + z; m.add(SKIN, undefined, sph(0.01, 0, h, 0.135)); m.add('#f0a58c', undefined, sph(0.145, 0, h - 0.005, 0.042)); for (const s of [-1, 1]) m.add('#f7b1a0', undefined, sph(0.098, s * 0.085, h - 0.025, 0.03));
  for (const s of [-1, 1]) m.add(EYE, undefined, asleep ? cap([0.122, s * 0.035, h + 0.025], [0.106, s * 0.075, h + 0.025], 0.011) : ell(0.12, s * 0.055, h + 0.028, 0.02, 0.02, 0.028));
  if (beard) m.add(beard, speckle(0.7, 0.05), uni(0.03, ell(0.095, 0, h - 0.105, 0.07, 0.1, 0.075), cap([0.1, 0, h - 0.13], [0.125, 0, h - 0.21], 0.055, 0.02), sph(0.05, 0.1, h - 0.055, 0.045), sph(0.05, -0.1, h - 0.055, 0.045)));
  else for (const s of [-1, 1]) { m.add('#b5683a', undefined, cap([0.02, s * 0.13, h - 0.02], [0.05, s * 0.165, h - 0.17], 0.04, 0.03)); m.add(hat, undefined, sph(0.045, s * 0.16, h - 0.14, 0.03)); }
  // Zipfelmütze mit umgeknickter Spitze
  m.add(hat, undefined, uni(0.03, cap([-0.005, 0, h + 0.075], [-0.03, 0, h + 0.25], 0.135, 0.07), cap([-0.03, 0, h + 0.25], [-0.13, 0.03, h + 0.35], 0.065, 0.03))); m.add('#fdf3df', undefined, torus(0, 0, h + 0.06, 0.128, 0.03), sph(-0.145, 0.035, h + 0.355, 0.045));
  return m;
}
/** Pilzhaus der Wichtel, 2×2 Kacheln, die Tür zeigt nach vorn. */
export function gnomeHome(): Model {
  const m = new Model(), R = 0.86, top = 0.98;
  m.add('#f6e6c8', speckle(0.6, 0.05), cyl(0, 0, 0, 0.95, 0.56, 0.42)); m.add('#b3ada4', stones(0.16), cut(cyl(0, 0, 0, 0.13, 0.62), cyl(0, 0, -1, 1, 0.5)));
  // Hut mit Punkten
  m.add('#efd9b4', undefined, cyl(0, 0, top - 0.09, top, 0.5, 0.8)); m.add('#d9483f', speckle(0.35, 0.09), cut(ell(0, 0, top, R, R, 0.66), box(0, 0, top - 0.55, 2, 2, 0.52)));
  for (const [u, v, r] of [[0.8, 0.62, 0.15], [0.1, 0.85, 0.11], [1.5, 0.75, 0.12], [2.6, 0.7, 0.14], [-0.6, 0.72, 0.13], [3.9, 0.6, 0.13], [5.0, 0.4, 0.1], [0.75, 0.2, 0.12], [1.9, 0.38, 0.1]] as const) { const q = Math.sqrt(1 - v * v); m.add('#fff4e0', undefined, ell(Math.cos(u) * v * R, Math.sin(u) * v * R, top + q * 0.66, r, r, r * 0.75)); }
  // Tür links vorn, Fenster rechts vorn
  m.add('#7d4d35', grain, cut(ell(0.04, 0.5, 0.3, 0.21, 0.07, 0.36), box(0, 0.5, -0.5, 1, 1, 0.5))); m.add('#a87046', grain, cut(ell(0.04, 0.545, 0.29, 0.155, 0.06, 0.3), box(0, 0.5, -0.5, 1, 1, 0.5))); m.add('#f6c945', undefined, sph(0.13, 0.6, 0.3, 0.03));
  m.add('#7d4d35', undefined, ell(0.485, 0, 0.55, 0.05, 0.17, 0.17)); m.add('#ffe08a', undefined, ell(0.515, 0, 0.55, 0.04, 0.125, 0.125)); m.add('#7d4d35', undefined, box(0.55, 0, 0.55, 0.012, 0.016, 0.13), box(0.55, 0, 0.55, 0.012, 0.13, 0.016));
  // Schornstein, Laterne und Grün
  m.add('#b3ada4', stones(0.12), cyl(-0.32, -0.25, 1.3, 1.78, 0.1, 0.09)); m.add('#c9724f', undefined, cyl(-0.32, -0.25, 1.76, 1.83, 0.13));
  m.add('#5f9a4c', leaves(1.4, 0.06), lumpy(ell(0.62, 0.5, 0.1, 0.18, 0.18, 0.14), 0.03, 8), lumpy(ell(-0.45, 0.62, 0.08, 0.18, 0.13, 0.12), 0.03, 8)); m.add('#f29ac0', undefined, sph(0.7, 0.6, 0.2, 0.04), sph(0.55, 0.64, 0.17, 0.035), sph(-0.4, 0.72, 0.16, 0.035));
  m.add('#d9483f', undefined, ell(0.82, 0.12, 0.17, 0.09, 0.09, 0.06)); m.add('#f6e6c8', undefined, cyl(0.82, 0.12, 0, 0.16, 0.035)); m.add('#c9b99a', undefined, ell(0.04, 0.78, 0.02, 0.22, 0.14, 0.03));
  m.lights = [[0.56, 0, 0.55, 40]];
  return m;
}
