import type { AnimalKind } from '@fl/shared';
import { Model } from '../render';
import { cap, cyl, ell, h3, lumpy, sph, uni } from '../sdf';
import { speckle } from '../tex';

/** Bilder je Richtung: stehen, vier Schritte, fressen, schlafen. Blickrichtung ist +x. */
export const ANIMAL_FRAMES = ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'eat', 'sleep'] as const;
type Frame = (typeof ANIMAL_FRAMES)[number];
type P3 = [number, number, number];
const EYE = '#33222c', SHINE = '#ffffff';

/** Glänzende Knopfaugen links und rechts am Kopf, im Schlaf als Strich. */
function eyes(m: Model, x: number, y: number, z: number, r: number, closed: boolean) {
  for (const s of [-1, 1]) {
    if (closed) { m.add(EYE, undefined, cap([x - r * 0.5, s * y, z], [x + r * 0.5, s * (y - r * 0.2), z - r * 0.4], r * 0.42)); continue; }
    m.add(EYE, undefined, sph(x, s * y, z, r)); m.add(SHINE, undefined, sph(x + r * 0.45, s * (y + r * 0.42), z + r * 0.55, r * 0.42));
  }
}
/** Vier Beine mit Hufen, Schritt über Kreuz. */
function legs(m: Model, f: Frame, o: { x: number; y: number; h: number; r: number; color: string; hoof: string }) {
  if (f === 'sleep') { for (const s of [-1, 1]) m.add(o.color, undefined, cap([o.x, s * o.y, 0.06], [o.x + 0.16, s * o.y, 0.05], o.r)); return; }
  const w = f.startsWith('walk') ? (Number(f[4]) / 4) * Math.PI * 2 : -1;
  for (const [i, x, s] of [[0, o.x, 1], [1, o.x, -1], [2, -o.x, -1], [3, -o.x, 1]] as const) {
    const a = w < 0 ? 0 : Math.sin(w + (i % 2) * Math.PI), lift = w < 0 ? 0 : Math.max(0, Math.cos(w + (i % 2) * Math.PI)) * 0.06, fx = x + a * o.h * 0.42;
    m.add(o.color, undefined, cap([x, s * o.y, o.h], [fx, s * o.y, 0.07 + lift], o.r, o.r * 0.85)); m.add(o.hoof, undefined, cyl(fx, s * o.y, lift, 0.075 + lift, o.r * 1.12, o.r));
  }
}
function chicken(f: Frame): Model {
  const m = new Model(), sleep = f === 'sleep', eat = f === 'eat', w = f.startsWith('walk') ? Number(f[4]) : -1, z = sleep ? 0.17 : 0.27 + (w % 2 === 1 ? 0.015 : 0), WHITE = '#fbf1de', RED = '#e2483f';
  if (!sleep) for (const s of [-1, 1]) { const a = w < 0 ? 0 : Math.sin((w / 4) * Math.PI * 2) * s * 0.07; m.add('#eea23a', undefined, cap([0, s * 0.075, 0.17], [a, s * 0.075, 0.025], 0.022), cap([a - 0.04, s * 0.075, 0.018], [a + 0.08, s * 0.075, 0.018], 0.022)); }
  m.add(WHITE, speckle(0.5, 0.07), uni(0.09, ell(-0.01, 0, z, 0.21, 0.165, 0.155), sph(-0.2, 0, z + 0.09, 0.07)));
  m.add('#f0dcb8', undefined, ell(-0.03, 0.15, z + 0.01, 0.13, 0.04, 0.085), ell(-0.03, -0.15, z + 0.01, 0.13, 0.04, 0.085), cap([-0.2, 0, z + 0.09], [-0.31, 0, z + 0.2], 0.055, 0.03), cap([-0.2, 0.03, z + 0.07], [-0.33, 0.05, z + 0.12], 0.045, 0.025), cap([-0.2, -0.03, z + 0.07], [-0.33, -0.05, z + 0.12], 0.045, 0.025));
  const [hx, hz] = eat ? [0.31, 0.15] : sleep ? [0.13, 0.3] : [0.2 + (w % 2 === 1 ? 0.03 : 0), z + 0.24];
  m.add(WHITE, undefined, cap([0.1, 0, z + 0.05], [hx, 0, hz], 0.105, 0.09), sph(hx, 0, hz, 0.112));
  m.add('#f2a73c', undefined, cap([hx + 0.09, 0, hz - 0.01], [hx + (eat ? 0.15 : 0.18), 0, hz - (eat ? 0.1 : 0.03)], 0.034, 0.012));
  m.add(RED, undefined, sph(hx + 0.05, 0, hz + 0.115, 0.04), sph(hx - 0.01, 0, hz + 0.135, 0.045), sph(hx - 0.07, 0, hz + 0.115, 0.038), ell(hx + 0.09, 0, hz - 0.085, 0.025, 0.025, 0.045));
  eyes(m, hx + 0.055, 0.082, hz + 0.025, 0.03, sleep); return m;
}
interface Beast { len: number; wide: number; tall: number; leg: number; legR: number; head: number }
/** Kopfposition je Bild: oben, zum Fressen unten, im Schlaf abgelegt. */
const headAt = (b: Beast, f: Frame): P3 => (f === 'eat' ? [b.len + b.head * 0.95, 0, b.head * 0.95] : f === 'sleep' ? [b.len + b.head * 0.55, 0, b.head * 0.95] : [b.len + b.head * 0.6, 0, b.leg + b.tall * 1.55 + (f === 'walk1' || f === 'walk3' ? 0.02 : 0)]);
const bodyZ = (b: Beast, f: Frame) => (f === 'sleep' ? b.tall * 0.92 : b.leg + b.tall * 0.8 + (f === 'walk1' || f === 'walk3' ? 0.015 : 0));

function cow(f: Frame): Model {
  const m = new Model(), b: Beast = { len: 0.36, wide: 0.24, tall: 0.24, leg: 0.24, legR: 0.062, head: 0.17 }, z = bodyZ(b, f), [hx, , hz] = headAt(b, f), WHITE = '#fbf4e6', SPOT = m.mat('#6d4a3e');
  legs(m, f, { x: 0.27, y: 0.15, h: b.leg + 0.06, r: b.legR, color: WHITE, hoof: '#5c4340' });
  m.add(WHITE, undefined, uni(0.12, ell(0.1, 0, z, 0.32, b.wide, b.tall), ell(-0.18, 0, z, 0.28, b.wide * 0.98, b.tall)));
  const patch = (x: number, y: number, dz: number, r: number, flat = 0.05) => m.add(m.mats[SPOT], undefined, lumpy(ell(x, y, z + dz, r, flat, r * 0.85), 0.025, 9, x * 7));
  patch(0.14, 0.215, 0.05, 0.13); patch(-0.24, 0.205, 0.0, 0.12); patch(0.08, -0.215, 0.02, 0.14); patch(-0.26, -0.2, 0.07, 0.1); m.add('#6d4a3e', undefined, lumpy(ell(-0.05, 0.03, z + b.tall - 0.02, 0.16, 0.13, 0.05), 0.02, 9));
  if (f !== 'sleep') m.add('#f3a9b0', undefined, ell(-0.14, 0, z - b.tall - 0.005, 0.11, 0.1, 0.07));
  m.add(WHITE, undefined, cap([0.32, 0, z + 0.05], [hx - 0.04, 0, hz], 0.14, 0.12)); m.add('#6d4a3e', undefined, uni(0.05, ell(hx, 0, hz + 0.02, 0.15, 0.145, 0.155)));
  m.add(WHITE, undefined, ell(hx + 0.085, 0, hz + 0.05, 0.085, 0.05, 0.12)); m.add('#f6b9ba', undefined, ell(hx + 0.13, 0, hz - 0.075, 0.09, 0.11, 0.08)); m.add('#9c5b62', undefined, sph(hx + 0.205, 0.045, hz - 0.055, 0.022), sph(hx + 0.205, -0.045, hz - 0.055, 0.022));
  for (const s of [-1, 1]) { m.add('#6d4a3e', undefined, cap([hx - 0.04, s * 0.12, hz + 0.08], [hx - 0.07, s * 0.26, hz + 0.05], 0.05, 0.03)); m.add('#f1ddb0', undefined, cap([hx - 0.02, s * 0.075, hz + 0.15], [hx, s * 0.12, hz + 0.25], 0.032, 0.014)); }
  eyes(m, hx + 0.09, 0.115, hz + 0.05, 0.036, f === 'sleep');
  m.add('#d9544d', undefined, cyl(hx - 0.12, 0, hz - 0.16, hz - 0.11, 0.125)); m.add('#f2c14e', undefined, sph(hx + 0.0, 0, hz - 0.2, 0.045));
  m.add(WHITE, undefined, cap([-0.44, 0, z + 0.12], [-0.52, 0.03, z - 0.14], 0.022)); m.add('#6d4a3e', undefined, ell(-0.52, 0.03, z - 0.18, 0.04, 0.04, 0.065)); return m;
}
function sheep(f: Frame): Model {
  const m = new Model(), b: Beast = { len: 0.27, wide: 0.23, tall: 0.22, leg: 0.17, legR: 0.045, head: 0.13 }, z = bodyZ(b, f) + 0.02, [hx, , hz] = headAt(b, f), WOOL = '#f8efe0', FACE = '#6b5560';
  legs(m, f, { x: 0.18, y: 0.12, h: b.leg + 0.06, r: b.legR, color: FACE, hoof: '#463842' });
  const curl = (x: number, y: number, v: number) => (h3(x / 0.075, y / 0.075, v / 0.075) - 0.5) * 1.1;
  const puffs = [[0, 0, 0, 0.25], [0.17, 0.09, 0.03, 0.15], [0.17, -0.09, 0.03, 0.15], [-0.17, 0.1, 0.02, 0.16], [-0.17, -0.1, 0.02, 0.16], [0.02, 0.15, 0.02, 0.15], [0.02, -0.15, 0.02, 0.15], [-0.28, 0, 0.04, 0.12], [0.08, 0, 0.16, 0.15], [-0.12, 0.02, 0.15, 0.15]] as const;
  m.add(WOOL, curl, uni(0.035, ...puffs.map(([x, y, dz, r]) => sph(x, y, z + dz, r))));
  m.add(FACE, undefined, uni(0.04, ell(hx, 0, hz, 0.13, 0.1, 0.115), ell(hx + 0.08, 0, hz - 0.045, 0.075, 0.07, 0.065)));
  m.add(WOOL, curl, uni(0.02, sph(hx - 0.04, 0, hz + 0.1, 0.09), sph(hx - 0.05, 0.06, hz + 0.075, 0.07), sph(hx - 0.05, -0.06, hz + 0.075, 0.07)));
  for (const s of [-1, 1]) m.add('#8d7480', undefined, cap([hx - 0.03, s * 0.09, hz + 0.03], [hx - 0.06, s * 0.2, hz - 0.01], 0.038, 0.024));
  m.add('#e79aa4', undefined, sph(hx + 0.15, 0, hz - 0.03, 0.025));
  for (const s of [-1, 1]) { if (f === 'sleep') m.add('#fff4e4', undefined, cap([hx + 0.05, s * 0.09, hz + 0.02], [hx + 0.095, s * 0.078, hz], 0.013)); else { m.add('#fff8ec', undefined, sph(hx + 0.075, s * 0.072, hz + 0.025, 0.037)); m.add(EYE, undefined, sph(hx + 0.1, s * 0.08, hz + 0.025, 0.024)); } }
  return m;
}
function pig(f: Frame): Model {
  const m = new Model(), b: Beast = { len: 0.27, wide: 0.22, tall: 0.215, leg: 0.12, legR: 0.055, head: 0.16 }, z = bodyZ(b, f), [hx, , hz] = headAt(b, f), PINK = '#f4aeb2', DARK = '#e58b96';
  legs(m, f, { x: 0.18, y: 0.12, h: b.leg + 0.06, r: b.legR, color: PINK, hoof: '#b96a74' });
  m.add(PINK, undefined, uni(0.1, ell(0.06, 0, z, 0.27, b.wide, b.tall), ell(-0.12, 0, z, 0.23, b.wide, b.tall * 0.98))); m.add('#f9c6c6', undefined, ell(-0.02, 0, z - 0.09, 0.24, 0.17, 0.13));
  const y = f === 'eat' || f === 'sleep' ? hz : hz - 0.05;
  m.add(PINK, undefined, uni(0.06, ell(hx - 0.03, 0, y, 0.165, 0.165, 0.155), cap([hx + 0.05, 0, y - 0.035], [hx + 0.14, 0, y - 0.04], 0.08, 0.075)));
  m.add(DARK, undefined, cap([hx + 0.2, 0, y - 0.04], [hx + 0.215, 0, y - 0.04], 0.072)); m.add('#a4505f', undefined, sph(hx + 0.28, 0.03, y - 0.035, 0.02), sph(hx + 0.28, -0.03, y - 0.035, 0.02));
  for (const s of [-1, 1]) m.add(DARK, undefined, cap([hx - 0.05, s * 0.1, y + 0.12], [hx + 0.03, s * 0.15, y + 0.17], 0.055, 0.02)); m.add('#f79aa6', undefined, sph(hx + 0.06, 0.13, y - 0.04, 0.03), sph(hx + 0.06, -0.13, y - 0.04, 0.03));
  eyes(m, hx + 0.075, 0.1, y + 0.05, 0.032, f === 'sleep');
  m.add(DARK, undefined, cap([-0.33, 0, z + 0.06], [-0.4, 0.03, z + 0.11], 0.022), cap([-0.4, 0.03, z + 0.11], [-0.38, 0.0, z + 0.17], 0.02), cap([-0.38, 0.0, z + 0.17], [-0.44, -0.02, z + 0.16], 0.016)); return m;
}
function goat(f: Frame): Model {
  const m = new Model(), b: Beast = { len: 0.27, wide: 0.17, tall: 0.18, leg: 0.21, legR: 0.043, head: 0.13 }, z = bodyZ(b, f), [hx, , hz] = headAt(b, f), COAT = '#c99a6b', LIGHT = '#f7ead2';
  legs(m, f, { x: 0.19, y: 0.1, h: b.leg + 0.06, r: b.legR, color: LIGHT, hoof: '#5c4340' });
  m.add(COAT, speckle(0.5, 0.08), uni(0.09, ell(0.08, 0, z, 0.24, b.wide, b.tall), ell(-0.13, 0, z, 0.21, b.wide, b.tall))); m.add(LIGHT, undefined, ell(-0.02, 0, z - 0.08, 0.22, 0.13, 0.11));
  m.add(COAT, undefined, cap([0.22, 0, z + 0.06], [hx - 0.03, 0, hz], 0.1, 0.085), uni(0.04, ell(hx, 0, hz, 0.115, 0.1, 0.11), cap([hx + 0.05, 0, hz - 0.03], [hx + 0.14, 0, hz - 0.055], 0.065, 0.055)));
  m.add(LIGHT, undefined, cap([hx + 0.06, 0, hz + 0.06], [hx + 0.15, 0, hz - 0.02], 0.042, 0.035), ell(hx + 0.17, 0, hz - 0.075, 0.045, 0.05, 0.035), cap([hx + 0.1, 0, hz - 0.11], [hx + 0.085, 0, hz - 0.23], 0.035, 0.01)); m.add('#7a4b45', undefined, sph(hx + 0.205, 0, hz - 0.045, 0.024));
  for (const s of [-1, 1]) { m.add(COAT, undefined, cap([hx - 0.03, s * 0.085, hz + 0.045], [hx - 0.07, s * 0.2, hz + 0.0], 0.038, 0.02)); m.add('#8d7a72', undefined, cap([hx - 0.01, s * 0.045, hz + 0.1], [hx - 0.06, s * 0.065, hz + 0.21], 0.032, 0.022), cap([hx - 0.06, s * 0.065, hz + 0.21], [hx - 0.15, s * 0.08, hz + 0.26], 0.022, 0.01)); }
  eyes(m, hx + 0.065, 0.085, hz + 0.03, 0.029, f === 'sleep'); m.add(LIGHT, undefined, cap([-0.31, 0, z + 0.1], [-0.39, 0, z + 0.2], 0.04, 0.02)); return m;
}
const MAKE: Record<AnimalKind, (f: Frame) => Model> = { chicken, cow, sheep, pig, goat };
export const animal = (k: AnimalKind, f: Frame): Model => { const m = MAKE[k](f); m.noShadow = true; return m; };
