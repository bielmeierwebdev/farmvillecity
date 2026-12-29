import { ELF_LOOKS } from '@fl/shared';
import { Model } from '../render';
import { box, cap, cut, cyl, ell, lumpy, sph, torus, uni } from '../sdf';
import { grain, leaves, speckle, stones } from '../tex';

/** Bilder je Richtung. Blickrichtung ist +x. */
export const GNOME_FRAMES = ['stand', 'walk0', 'walk2', 'sleep'] as const;
const SKIN = '#fbd6b6', EYE = '#33222c';
/** Elfe: große Ohren, Blätterkleid, zarte Flügel. Knapp halb so groß wie ein Kind. */
export function gnome(id: number, f: (typeof GNOME_FRAMES)[number]): Model {
  const m = new Model(), { cap: hat, coat, hair, wing, hat: kind } = ELF_LOOKS[id], a = f === 'walk0' ? 1 : f === 'walk2' ? -1 : 0, asleep = f === 'sleep', z = asleep ? -0.05 : a ? 0.03 : 0, girl = id % 2 === 0;
  // Beine und Schühchen
  for (const s of [-1, 1]) { m.add(SKIN, undefined, asleep ? cap([0.08, s * 0.06, 0.06], [0.17, s * 0.07, 0.05], 0.034) : cap([0, s * 0.055, 0.15 + z], [s * a * 0.06, s * 0.058, 0.06 + z], 0.036)); m.add(hat, undefined, asleep ? sph(0.22, s * 0.075, 0.05, 0.045) : ell(s * a * 0.07 + 0.02, s * 0.06, 0.035 + (s * a > 0 ? 0.02 : 0), 0.06, 0.042, 0.038)); }
  // Kleid mit Blattzipfeln
  m.add(coat, undefined, cyl(0, 0, 0.13 + z, 0.3 + z, 0.125, 0.075)); for (let i = 0; i < 6; i++) { const u = (i / 6) * Math.PI * 2; m.add(coat, undefined, cap([Math.cos(u) * 0.1, Math.sin(u) * 0.1, 0.16 + z], [Math.cos(u) * 0.145, Math.sin(u) * 0.145, 0.1 + z], 0.045, 0.02)); }
  m.add('#fff4e0', undefined, torus(0, 0, 0.285 + z, 0.066, 0.02));
  for (const s of [-1, 1]) { const w = s * a * -0.07; m.add(SKIN, undefined, cap([0.01, s * 0.085, 0.265 + z], [0.03 + w, s * 0.16, 0.18 + z], 0.032, 0.03)); }
  // Flügel hinten
  for (const s of [-1, 1]) { const fl = asleep ? 0.05 : a ? 0.05 : 0; m.add(wing, undefined, ell(-0.13, s * (0.17 - fl), 0.27 + z, 0.018, 0.13, 0.12), ell(-0.12, s * (0.12 - fl), 0.15 + z, 0.018, 0.08, 0.08)); }
  // Kopf mit spitzen Ohren
  const h = 0.43 + z; m.add(SKIN, undefined, ell(0.01, 0, h, 0.132, 0.14, 0.128)); for (const s of [-1, 1]) { m.add(SKIN, undefined, cap([-0.01, s * 0.12, h - 0.01], [-0.05, s * 0.245, h + 0.055], 0.044, 0.012)); m.add('#f7a99a', undefined, sph(0.108, s * 0.088, h - 0.04, 0.026)); }
  for (const s of [-1, 1]) m.add(EYE, undefined, asleep ? cap([0.133, s * 0.035, h - 0.005], [0.118, s * 0.078, h - 0.005], 0.01) : ell(0.122, s * 0.06, h - 0.004, 0.026, 0.028, 0.044)); if (!asleep) for (const s of [-1, 1]) m.add('#ffffff', undefined, sph(0.15, s * 0.056 + 0.008, h + 0.018, 0.01));
  m.add('#e2a088', undefined, cap([0.13, -0.012, h - 0.07], [0.13, 0.012, h - 0.07], 0.007));
  // Haare: Schopf, Pony, dazu Zöpfe oder Strubbel
  m.add(hair, undefined, cut(ell(-0.02, 0, h + 0.035, 0.145, 0.152, 0.132), box(0.16, 0, h - 0.05, 0.1, 0.3, 0.1)), sph(0.09, 0.06, h + 0.09, 0.05), sph(0.095, -0.01, h + 0.1, 0.048), sph(0.085, -0.075, h + 0.085, 0.046));
  if (girl) for (const s of [-1, 1]) m.add(hair, undefined, cap([-0.05, s * 0.13, h - 0.03], [-0.02, s * 0.165, h - 0.18], 0.045, 0.026)); else m.add(hair, undefined, cap([-0.08, 0, h + 0.13], [-0.16, 0.02, h + 0.19], 0.05, 0.015), cap([0, 0.05, h + 0.14], [0.0, 0.1, h + 0.2], 0.045, 0.014));
  // Hut
  const t = h + 0.12;
  if (kind === 'bell') { m.add(hat, undefined, uni(0.03, cyl(-0.02, 0, t - 0.03, t + 0.07, 0.125, 0.07), cap([-0.02, 0, t + 0.07], [-0.07, 0.01, t + 0.15], 0.06, 0.02))); for (let i = 0; i < 6; i++) { const u = (i / 6) * 6.283; m.add(hat, undefined, sph(-0.02 + Math.cos(u) * 0.12, Math.sin(u) * 0.12, t - 0.03, 0.036)); } }
  if (kind === 'leaf') m.add(hat, undefined, ell(-0.02, 0, t + 0.03, 0.17, 0.09, 0.035), cap([-0.16, 0, t + 0.04], [-0.23, 0, t + 0.1], 0.022, 0.012));
  if (kind === 'petal') { for (let i = 0; i < 6; i++) { const u = (i / 6) * 6.283; m.add(hat, undefined, ell(-0.02 + Math.cos(u) * 0.075, Math.sin(u) * 0.075, t + 0.03, 0.055, 0.055, 0.03)); } m.add('#ffd65a', undefined, sph(-0.02, 0, t + 0.055, 0.042)); }
  if (kind === 'acorn') { m.add(hat, speckle(0.12, 0.15), cut(ell(-0.02, 0, t - 0.02, 0.15, 0.155, 0.11), box(0, 0, t - 0.2, 0.5, 0.5, 0.18))); m.add('#6d4636', undefined, cap([-0.02, 0, t + 0.08], [-0.04, 0.01, t + 0.15], 0.02)); }
  if (kind === 'shroom') { m.add(hat, undefined, cut(ell(-0.02, 0, t - 0.01, 0.18, 0.185, 0.12), box(0, 0, t - 0.2, 0.6, 0.6, 0.19))); for (const [x, y, q] of [[0.09, 0.05, 0.075], [0.02, -0.1, 0.075], [-0.04, 0.05, 0.105], [-0.12, -0.05, 0.07]]) m.add('#fff4e0', undefined, sph(x, y, t + q - 0.01, 0.026)); }
  if (kind === 'star') { for (let i = 0; i < 5; i++) { const u = (i / 5) * 6.283; m.add(hat, undefined, cap([-0.02, 0, t + 0.12], [-0.02, Math.sin(u) * 0.075, t + 0.12 + Math.cos(u) * 0.075], 0.032, 0.01)); } m.add(hat, undefined, torus(-0.02, 0, t - 0.01, 0.12, 0.016)); }
  if (kind === 'none') m.add(hat, undefined, sph(0.03, 0.12, t - 0.02, 0.036), sph(0.05, 0.075, t + 0.005, 0.03), sph(0, 0.14, t - 0.05, 0.03));
  return m;
}
/** Pilzhaus der Elfen, 2×2 Kacheln, die Tür zeigt nach vorn. */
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
