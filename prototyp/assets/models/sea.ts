/** Strand, Meer und der Kutter „Möwe“. */
import { Model, T } from '../render';
import { box, cap, cut, cyl, ell, h3, lumpy, mov, noise, rot, sph, torus, type Shape } from '../sdf';
import { boards, glass, grain, leaves, planks, speckle, stripes } from '../tex';

const WOOD = '#9a6a42', DARK = '#6f4a33', LIGHT = '#c99a66', CREAM = '#fdf3df', RED = '#d9544a', BLUE = '#5b8bc9', GOLD = '#f2c14e', IRON = '#5a5566', SAND = '#ecd6a6', DRIFT = '#b9a48c';

export function palm(): Model {
  const m = new Model(), bend = (t: number): [number, number, number] => [0.3 * t * t - 0.08, -0.3 * t * t + 0.08, t * 1.72];
  for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9; m.add(i % 2 ? '#a97c52' : '#b98d60', grain, cap(bend(a), bend(b), 0.125 - a * 0.045, 0.1 - a * 0.045)); }
  m.add(SAND, speckle(0.7), ell(-0.06, 0.06, 0, 0.27, 0.27, 0.06));
  const [tx, ty, tz] = bend(1);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698 + 0.2, up = i % 2 ? 0.16 : 0.34, len = 0.86 + h3(i, 1, 1) * 0.16;
    const at = (t: number): [number, number, number] => [tx + Math.cos(a) * len * t, ty + Math.sin(a) * len * t, tz + up * Math.sin(t * 2.2) - t * t * 0.62];
    for (let k = 0; k < 7; k++) { const t = k / 7, w = 0.05 + Math.sin((t + 0.14) * 2.7) * 0.085; m.add(i % 2 ? '#5f9f45' : '#74b651', leaves(1.1, 0.06), cap(at(t), at((k + 1) / 7), w, w * 0.8)); }
    m.add('#a5d36c', undefined, cap(at(0.1), at(0.55), 0.03, 0.02));
  }
  for (const [x, y] of [[0.1, 0.06], [-0.05, 0.12], [0.08, -0.08]]) m.add('#7a5238', undefined, sph(tx + x, ty + y, tz - 0.1, 0.085));
  return m;
}
/** Strandkorb zum Hinsetzen, offen zur Kamera. */
export function beachChair(): Model {
  const m = new Model(), white = m.mat(CREAM), wicker = '#dcb478';
  const weave = (x: number, y: number, z: number) => ((Math.floor(z / 0.07) + Math.floor((x + y) / 0.12)) % 2 ? -0.7 : 0.25);
  m.add(wicker, weave, box(0, -0.3, 0.62, 0.86, 0.08, 0.6, 0.04), box(-0.84, -0.02, 0.42, 0.07, 0.3, 0.4, 0.04), box(0.84, -0.02, 0.42, 0.07, 0.3, 0.4, 0.04), box(-0.84, -0.14, 0.94, 0.07, 0.2, 0.3, 0.06), box(0.84, -0.14, 0.94, 0.07, 0.2, 0.3, 0.06), box(0, 0.0, 0.12, 0.8, 0.3, 0.1, 0.03));
  m.add(BLUE, stripes('x', 0.28, () => white), box(0, 0.0, 0.26, 0.76, 0.28, 0.05, 0.03), box(0, -0.2, 0.66, 0.76, 0.04, 0.38, 0.03));
  m.add(BLUE, stripes('x', 0.28, () => white), rot(box(0, -0.08, 1.24, 0.92, 0.32, 0.05, 0.04), 'x', 0.22, [0, -0.08, 1.24]));
  m.add(CREAM, undefined, ...[-0.76, -0.45, -0.15, 0.15, 0.45, 0.76].map((x) => sph(x, 0.24, 1.27, 0.055)));
  return m;
}
export function sandcastle(): Model {
  const m = new Model(), t = speckle(0.8);
  m.add(SAND, t, lumpy(ell(0, 0, 0, 0.46, 0.42, 0.1), 0.03, 6), box(0, 0, 0.14, 0.24, 0.24, 0.16, 0.03));
  for (const [x, y, h] of [[-0.24, -0.24, 0.46], [0.24, -0.24, 0.4], [-0.24, 0.24, 0.4], [0.24, 0.24, 0.32], [0, 0, 0.6]]) { m.add(SAND, t, cyl(x, y, 0, h, 0.12, 0.1)); m.add('#d9bd86', undefined, cyl(x, y, h, h + 0.13, 0.12, 0.01)); }
  m.add('#8a6a48', undefined, box(0.0, 0.25, 0.1, 0.05, 0.015, 0.08)); m.add('#8a5a3c', undefined, cap([0, 0, 0.7], [0, 0, 0.96], 0.014)); m.add(RED, undefined, box(0.09, 0, 0.9, 0.08, 0.012, 0.05));
  m.add('#f5a978', undefined, ell(0.1, 0.27, 0.22, 0.05, 0.02, 0.045), ell(-0.12, 0.27, 0.2, 0.04, 0.02, 0.04)); m.add('#5fb4c9', undefined, cyl(0.4, 0.34, 0, 0.17, 0.075, 0.1));
  return m;
}
export function buoy(): Model {
  const m = new Model(); m.noShadow = true; const white = m.mat(CREAM);
  m.add('#d8f0f4', undefined, ell(0, 0, -0.02, 0.42, 0.42, 0.02)); m.add(RED, (_x, _y, z) => { if (z > 0.14 && z < 0.3) T.m = white; return 0; }, cyl(0, 0, -0.02, 0.44, 0.27, 0.2)); m.add(RED, undefined, cyl(0, 0, 0.44, 0.86, 0.09, 0.05)); m.add(GOLD, undefined, sph(0, 0, 0.92, 0.08)); m.lights.push([0, 0, 0.92, 26]);
  return m;
}
export function shells(empty: boolean): Model {
  const m = new Model(); m.add('#e2c793', speckle(0.8), ell(0, 0, 0, empty ? 0.26 : 0.4, empty ? 0.22 : 0.34, 0.04)); if (empty) { m.add('#cfb07c', undefined, ell(0.05, 0.06, 0.02, 0.09, 0.07, 0.03), ell(-0.12, -0.05, 0.02, 0.07, 0.05, 0.03)); return m; }
  const fan = (x: number, y: number, s: number, a: string, b: string) => { for (let i = -3; i < 4; i++) { const k = Math.cos(i * 0.36) * s; m.add(i % 2 ? b : a, undefined, cap([x, y, 0.06], [x - k * 0.62 + i * s * 0.17, y - k * 0.62 - i * s * 0.17, 0.08 + k * 0.72], s * 0.12, s * 0.15)); } m.add('#fffaf0', undefined, sph(x + 0.02, y + 0.02, 0.07, s * 0.2)); };
  fan(-0.02, 0.0, 0.3, '#f7a98e', '#fdd9c0'); fan(0.24, 0.14, 0.2, '#f2c66a', '#fff0c4'); fan(-0.12, 0.26, 0.17, '#c9a8e2', '#efe2f8');
  // Schneckenhaus
  for (let i = 0; i < 5; i++) m.add(i % 2 ? '#fff4e2' : '#e59f6c', undefined, ell(-0.3 + i * 0.05, 0.05 - i * 0.05, 0.08 + i * 0.045, 0.1 - i * 0.017, 0.1 - i * 0.017, 0.06));
  return m;
}
export function driftwood(empty: boolean): Model {
  const m = new Model(); if (empty) { m.add('#e2c793', speckle(0.8), ell(0, 0, 0, 0.36, 0.22, 0.03)); m.add(DRIFT, grain, cap([-0.18, 0.05, 0.03], [0.05, 0.1, 0.04], 0.03), cap([0.12, -0.05, 0.03], [0.24, -0.02, 0.03], 0.025)); return m; }
  m.add(DRIFT, grain, lumpy(cap([-0.42, 0.1, 0.12], [0.4, -0.02, 0.15], 0.12, 0.085), 0.03, 6), cap([0.05, 0.05, 0.16], [0.22, 0.26, 0.42], 0.055, 0.03), cap([-0.18, 0.06, 0.18], [-0.3, -0.12, 0.44], 0.05, 0.025), cap([0.22, 0.26, 0.42], [0.34, 0.24, 0.5], 0.03, 0.018)); m.add('#cfbda6', grain, cap([-0.3, 0.3, 0.07], [0.34, 0.24, 0.07], 0.065, 0.05)); m.add('#e9dcc8', undefined, ell(-0.52, 0.11, 0.12, 0.025, 0.09, 0.09));
  m.add('#6fa05a', leaves(1.2, 0.05), ell(-0.1, 0.14, 0.2, 0.15, 0.05, 0.05)); return m;
}

// ---------- Kutter ----------
/** Rumpf mit spitzem Bug nach +x. Das Deck liegt auf z = 0, das Wasser bei z = -0.42. */
function hull(m: Model, L: number) {
  const a = -L / 2 + 0.06, b = L / 2 - 0.08, taper = b - 2.1;
  const half = (x: number, z: number) => { const t = Math.max(0, (x - taper) / (b - taper)), s = Math.max(0, (a + 0.5 - x) / 0.5); return 1.46 * (1 - Math.min(1, t) ** 2.3) * (1 - 0.1 * s * s) - Math.max(0, -z) * 0.34; };
  const body = (grow: number, z0: number, z1: number): Shape => ({ c: [0, 0, (z0 + z1) / 2], r: L * 0.62, f: (x, y, z) => Math.max((Math.abs(y) - half(x, z) - grow) * 0.62, a - grow - x, x - b - grow, z - z1, z0 - z) });
  m.add('#dff3f4', undefined, { ...lumpy(body(0.1, -0.46, -0.41), 0.07, 2.6, 3), c: [0, 0, -0.43] });
  m.add('#b8493f', undefined, body(0, -0.45, -0.3)); m.add('#3f7f94', boards(0.12), cut(body(0, -0.3, 0.1), body(-0.1, -0.1, 0.5))); m.add(CREAM, undefined, body(0.012, -0.15, -0.08));
  m.add('#c9965f', (x, y) => (Math.abs(((y + 9) / 0.25) % 1) < 0.13 ? -1 : 0) + (noise(x * 3, y * 9, 2) - 0.5) * 0.9, body(-0.1, -0.2, 0));
  m.add(LIGHT, grain, cut(body(0.03, 0.1, 0.16), body(-0.13, 0, 0.5)));
}
/** Steuerhaus mit Mast und Laterne. */
export function wheelhouse(): Model {
  const m = new Model(); m.add(CREAM, planks(0.16, 0.5), box(0, 0, 0.6, 0.84, 0.42, 0.6, 0.02)); m.add('#3f7f94', undefined, box(0, 0, 0.1, 0.87, 0.45, 0.1, 0.02));
  m.add('#7fc4dc', glass, box(-0.38, 0.42, 0.82, 0.28, 0.02, 0.2), box(0.84, 0, 0.82, 0.02, 0.28, 0.2)); m.add(WOOD, undefined, cut(box(-0.38, 0.425, 0.82, 0.33, 0.02, 0.25), box(-0.38, 0.42, 0.82, 0.28, 0.1, 0.2)), cut(box(0.845, 0, 0.82, 0.02, 0.33, 0.25), box(0.84, 0, 0.82, 0.1, 0.28, 0.2)));
  m.add(WOOD, planks(0.12), box(0.4, 0.43, 0.56, 0.24, 0.02, 0.5)); m.add(GOLD, undefined, sph(0.54, 0.46, 0.54, 0.035)); m.add(RED, boards(0.2), box(0, 0.02, 1.27, 0.96, 0.54, 0.07, 0.04)); m.add('#b8493f', undefined, box(0, 0.02, 1.2, 0.98, 0.56, 0.02));
  m.add(DARK, grain, cyl(-0.62, -0.1, 1.3, 2.65, 0.045, 0.03)); m.add(GOLD, undefined, cap([-0.6, -0.1, 2.52], [-0.24, -0.1, 2.42], 0.08, 0.012)); m.add(IRON, undefined, cap([-0.62, -0.1, 2.3], [0.9, 0, 1.36], 0.01)); m.add(IRON, undefined, cyl(0.35, -0.12, 1.3, 1.62, 0.08)); m.add('#ffe39a', undefined, sph(0.78, 0.42, 1.12, 0.07)); m.lights.push([0.78, 0.5, 1.1, 70]);
  // Rettungsring
  m.add(RED, (x, _y, z) => { if (Math.floor((Math.atan2(z - 0.5, x + 0.38) / 6.283 + 1.06) * 8) % 2) T.m = m.mat(CREAM); return 0; }, rot(torus(-0.38, 0.45, 0.4, 0.13, 0.045), 'x', Math.PI / 2, [-0.38, 0.45, 0.4]));
  return m;
}
const join = (m: Model, o: Model, x: number, y: number) => { o.prims.forEach((p) => m.prims.push({ s: mov(p.s, x, y, 0), m: m.mat(o.mats[p.m]), tex: p.tex && ((a, b, c, ...n) => { T.m = p.m; const l = p.tex!(a - x, b - y, c, ...n); T.m = m.mat(o.mats[T.m]); return l; }) })); o.lights.forEach(([a, b, c, r]) => m.lights.push([a + x, b + y, c, r])); };
/** Der Kutter auf See, von oben begehbar: nur Rumpf und Deck. */
export function ship(): Model { const m = new Model(); m.noShadow = true; hull(m, 8); return m; }
/** Der ganze Kutter am Steg. */
export function cutter(): Model {
  const m = new Model(); m.noShadow = true; hull(m, 7); join(m, wheelhouse(), -1.5, -0.3);
  m.add('#c08a56', planks(0.12), box(0.5, 0.5, 0.17, 0.3, 0.26, 0.16, 0.01)); m.add('#a8c4cf', speckle(2, 0.09), ell(0.5, 0.5, 0.33, 0.24, 0.2, 0.08)); m.add('#7fae9a', speckle(2.4, 0.07), lumpy(ell(1.4, -0.4, 0.05, 0.4, 0.34, 0.2), 0.05, 5)); m.add('#f0953c', undefined, sph(1.2, -0.12, 0.17, 0.06), sph(1.55, -0.1, 0.14, 0.06), sph(1.75, -0.4, 0.12, 0.06));
  return m;
}
