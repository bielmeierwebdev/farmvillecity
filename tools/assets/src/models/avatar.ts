import { FACES, type Face } from '@fl/shared';
import { ANIMS, AVATAR_FRAME, FRAMES_PER_DIR, SLOTS, type AnimName, type Slot } from '@fl/shared/pixel';
import { Model, project, render, VIEW, type Tex } from '../render';
import { box, cap, cut, cyl, ell, h3, noise, rot, sph, torus, uni, type Shape } from '../sdf';

/** Lokale Achsen: +x = Blickrichtung, y = Seite (rechte Hand bei -y), z = oben. */
type P3 = [number, number, number];
interface Pose { bob: number; lean: number; nod: number; feet: [P3, P3]; hands: [P3, P3]; sit: boolean; blink: boolean; tool?: { kind: 'hoe' | 'can' | 'rod' | 'hammer'; a: number } }
const HIP = 0.42, SY = 0.165, HEAD = 1.2, NECK = 0.875;
const { sin, cos, PI } = Math;

export function pose(anim: AnimName, i: number): Pose {
  const p: Pose = { bob: 0, lean: 0, nod: 0, feet: [[0, 0.085, 0], [0, -0.085, 0]], hands: [[0.03, 0.225, 0.45], [0.03, -0.225, 0.45]], sit: false, blink: false };
  switch (anim) {
    case 'idle': p.bob = [0, 0.012, 0.02, 0.012][i]; p.blink = i === 3; break;
    case 'walk': {
      const t = (i / 8) * 2 * PI;
      p.feet = [[sin(t) * 0.17, 0.08, Math.max(0, cos(t)) * 0.1], [-sin(t) * 0.17, -0.08, Math.max(0, -cos(t)) * 0.1]];
      p.hands = [[-sin(t) * 0.17 + 0.03, 0.215, 0.47], [sin(t) * 0.17 + 0.03, -0.215, 0.47]];
      p.bob = Math.abs(cos(t)) * 0.035; p.lean = 0.06; break;
    }
    case 'hoe': {
      const a = [0.7, 1.15, 1.35, 0.35, -0.45, -0.3][i], z = 0.62 + a * 0.13;
      p.tool = { kind: 'hoe', a }; p.lean = [0, -0.06, -0.1, 0.15, 0.32, 0.26][i];
      p.hands = [[0.2 + cos(a) * 0.2, 0.05, z + sin(a) * 0.2], [0.2, -0.05, z]];
      p.feet = [[0.12, 0.09, 0], [-0.08, -0.09, 0]]; break;
    }
    case 'water': p.tool = { kind: 'can', a: [-0.15, -0.5, -0.62, -0.5][i] }; p.hands = [[0.27, 0.05, 0.6], [0.25, -0.07, 0.6]]; p.lean = 0.1; break;
    case 'harvest':
      p.lean = [0.3, 0.52, 0.52, 0.25][i]; p.bob = [-0.02, -0.07, -0.07, 0][i];
      p.hands = ([[[0.3, 0.12, 0.36], [0.3, -0.12, 0.36]], [[0.4, 0.09, 0.14], [0.4, -0.09, 0.14]], [[0.38, 0.03, 0.18], [0.38, -0.03, 0.18]], [[0.27, 0.06, 0.55], [0.27, -0.06, 0.55]]] as [P3, P3][])[i]; break;
    case 'wave': p.hands[1] = [0.04, -0.3 + [0, -0.07, 0, 0.07][i], 1.02]; p.nod = 0.03; p.bob = i % 2 ? 0.01 : 0; break;
    case 'sit': p.sit = true; p.bob = -0.05; p.feet = [[0.32, 0.085, 0.05], [0.32, -0.085, 0.05]]; p.hands = [[0.2, 0.12, 0.47], [0.2, -0.12, 0.47]]; break;
    case 'use': p.hands[1] = [[0.24, -0.16, 0.66], [0.33, -0.14, 0.74]][i] as P3; p.lean = 0.05; break;
    case 'fish': { const a = [0.82, 0.85, 0.88, 0.85][i]; p.tool = { kind: 'rod', a }; p.hands = [[0.27, 0.05, 0.56 + (i % 2) * 0.01], [0.17, -0.07, 0.5]]; p.bob = [0, 0.008, 0.014, 0.008][i]; break; }
    case 'hammer': {
      const a = [0.9, 1.5, 0.15, -0.12][i], z = [0.78, 0.92, 0.6, 0.52][i];
      p.tool = { kind: 'hammer', a }; p.hands = [[0.22, 0.17, 0.5], [0.24, -0.13, z]]; p.lean = [0.02, -0.06, 0.16, 0.2][i]; p.feet = [[0.08, 0.1, 0], [-0.06, -0.1, 0]]; break;
    }
  }
  return p;
}
class Rig {
  constructor(readonly p: Pose) {}
  /** Punkt des Oberkörpers (Ruhelage) -> Weltlage */
  up([x, y, z]: P3): P3 { const a = this.p.lean, h = HIP, u = z - h; return [x * cos(a) + u * sin(a), y, h + this.p.bob - x * sin(a) + u * cos(a)]; }
  body(s: Shape): Shape { const r = rot(s, 'y', this.p.lean, [0, 0, HIP]), b = this.p.bob; return { c: [r.c[0], r.c[1], r.c[2] + b], r: r.r, f: (x, y, z) => r.f(x, y, z - b) }; }
  /** Der Kopf ist bewusst groß, damit die Mimik lesbar bleibt. */
  head(q: Shape): Shape { const K = HEAD, s: Shape = { c: [q.c[0] * K, q.c[1] * K, NECK + (q.c[2] - 0.84) * K], r: q.r * K, f: (x, y, z) => q.f(x / K, y / K, 0.84 + (z - NECK) / K) * K }; return this.body(rot(s, 'y', this.p.nod - this.p.lean * 0.45, [0, 0, 0.84])); }
  headPt(p: P3): P3 { const q: P3 = [p[0] * HEAD, p[1] * HEAD, NECK + (p[2] - 0.84) * HEAD], a = this.p.nod - this.p.lean * 0.45, u = q[2] - 0.84; return this.up([q[0] * cos(a) + u * sin(a), q[1], 0.84 - q[0] * sin(a) + u * cos(a)]); }
  leg(i: 0 | 1): [P3, P3, P3] {
    const s = i ? -1 : 1, hip: P3 = [0, s * 0.08, HIP + this.p.bob], f = this.p.feet[i];
    const knee: P3 = this.p.sit ? [0.27, s * 0.085, 0.37] : [(hip[0] + f[0]) / 2 + 0.03 + f[2] * 0.6, s * 0.083, (hip[2] + f[2] + 0.06) / 2 + f[2] * 0.2];
    return [hip, knee, [f[0], f[1], f[2] + 0.06]];
  }
  arm(i: 0 | 1): [P3, P3, P3] {
    const s = i ? -1 : 1, sh = this.up([0, s * SY, 0.755]), h = this.p.hands[i], b = this.p.bob;
    const hand: P3 = [h[0], h[1], h[2] + b];
    return [sh, [(sh[0] + hand[0]) / 2 - 0.03, (sh[1] + hand[1]) / 2 + s * 0.035, (sh[2] + hand[2]) / 2 - 0.01], hand];
  }
}
const mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const HC: P3 = [0.01, 0, 1.075];
const strands: Tex = (x, y, z) => (noise(Math.atan2(y, x + 0.02) * 5, z * 3, 1) - 0.5) * 1.7;
const chinShade: Tex = (_x, _y, z) => (z > 0.74 ? -0.9 : 0);
/** Hellt das Gesicht auf, damit es unter Hüten freundlich bleibt. */
const glow: Tex = () => 0.6;

type Build = (m: Model, r: Rig) => void;
const hairShell = (low: number, back = low): Shape => cut(ell(-0.005, 0, 1.095, 0.282, 0.292, 0.275),
  { c: [0, 0, 0], r: 9, f: (x, _y, z) => { const e = 0.09; return Math.max(z - (x > -0.06 ? low : back), -e); } },
  { c: [0, 0, 0], r: 9, f: (x, y, z) => Math.max(0.085 - x, z - (1.235 + 0.025 * cos(y * 22)), Math.abs(y) - 0.25) });

export const LAYERS: Record<string, Build> = {
  body(m, r) {
    m.add('skin', glow, r.head(ell(...HC, 0.25, 0.258, 0.245)), r.head(sph(0, 0.255, 1.05, 0.045)), r.head(sph(0, -0.255, 1.05, 0.045)));
    m.add('skin', chinShade, r.body(cyl(0, 0, 0.42, 0.78, 0.13, 0.12)), r.body(cyl(0, 0, 0.74, 0.88, 0.06)));
    for (const i of [0, 1] as const) {
      const [h, k, f] = r.leg(i), [s, e, w] = r.arm(i);
      m.add('skin', undefined, cap(h, k, 0.072, 0.06), cap(k, f, 0.06, 0.05), cap(s, e, 0.05, 0.045), cap(e, w, 0.045, 0.042), sph(w[0], w[1], w[2] - 0.01, 0.055));
    }
  },
  hair_short(m, r) { m.add('hair', strands, r.head(hairShell(1.06, 0.98)), r.head(cap([0.1, 0.05, 1.34], [-0.06, -0.02, 1.4], 0.05, 0.03)), r.head(cap([0.2, -0.1, 1.25], [0.1, 0.08, 1.31], 0.055, 0.05))); },
  hair_bob(m, r) { m.add('hair', strands, r.head(hairShell(0.93, 0.9)), r.head(cut(ell(-0.03, 0, 0.99, 0.275, 0.305, 0.15), box(0.24, 0, 0.98, 0.17, 0.25, 0.4)))); },
  hair_long(m, r) { m.add('hair', strands, r.head(hairShell(0.95, 0.9)), r.head(uni(0.08, ell(-0.13, 0, 0.9, 0.16, 0.26, 0.26), ell(-0.16, 0, 0.68, 0.09, 0.2, 0.2))), r.head(cap([0.1, 0.25, 1.05], [0.07, 0.235, 0.78], 0.05, 0.03)), r.head(cap([0.1, -0.25, 1.05], [0.07, -0.235, 0.78], 0.05, 0.03))); },
  hair_pony(m, r) { m.add('hair', strands, r.head(hairShell(1.06, 0.96)), r.head(uni(0.06, sph(-0.3, 0, 1.2, 0.1), cap([-0.34, 0, 1.15], [-0.36, 0, 0.82], 0.095, 0.03)))); m.add('top2', undefined, r.head(sph(-0.27, 0, 1.2, 0.075))); },
  hair_buns(m, r) { m.add('hair', strands, r.head(hairShell(1.04, 0.96)), r.head(sph(-0.04, 0.21, 1.35, 0.11)), r.head(sph(-0.04, -0.21, 1.35, 0.11))); },
  hair_curly(m, r) {
    m.add('hair', strands, r.head(hairShell(1.02, 0.95)));
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, e = 1.45 - (i / 26) * 1.75, x = cos(a) * cos(e) * 0.27, y = sin(a) * cos(e) * 0.28, z = 1.1 + sin(e) * 0.27;
      if (x > 0.05 && z < 1.27) continue;
      m.add('hair', (q, w, v) => (h3(q / 0.05, w / 0.05, v / 0.05) - 0.5) * 1.5, r.head(sph(x, y, z, 0.09)));
    }
  },
  top_tee(m, r) { torso(m, r, 'top'); sleeves(m, r, 'top', 0.62); m.add('top2', undefined, r.body(torus(0, 0, 0.8, 0.075, 0.02))); },
  top_sweater(m, r) {
    torso(m, r, 'top', 0.02); sleeves(m, r, 'top', 2, 0.016);
    m.add('top2', undefined, r.body(cyl(0, 0, 0.4, 0.46, 0.195, 0.192)), r.body(torus(0, 0, 0.81, 0.08, 0.034)));
    for (const i of [0, 1] as const) { const [, e, w] = r.arm(i); m.add('top2', undefined, cap(mix(e, w, 0.72), mix(e, w, 0.86), 0.064)); }
  },
  top_overall(m, r) {
    torso(m, r, 'top2'); sleeves(m, r, 'top2', 0.7);
    m.add('top', undefined, r.body(cyl(0, 0, 0.38, 0.54, 0.176, 0.168)), r.body(box(0.105, 0, 0.6, 0.062, 0.1, 0.1, 0.03)));
    for (const s of [-1, 1]) { m.add('top', undefined, r.body(cap([0.13, s * 0.08, 0.68], [0.02, s * 0.1, 0.82], 0.025)), r.body(cap([0.02, s * 0.1, 0.82], [-0.15, s * 0.06, 0.52], 0.025))); m.add('metal', undefined, r.body(sph(0.165, s * 0.075, 0.675, 0.02))); }
  },
  top_shirt(m, r) {
    const chk: Tex = (x, y, z) => (Math.floor(z / 0.055) % 2 ? -0.9 : 0) + (Math.floor(Math.atan2(y, x) * 2.6 + 50) % 2 ? -0.9 : 0.4);
    m.add('top', chk, r.body(cyl(0, 0, 0.4, 0.78, 0.165, 0.145)), r.body(ell(0, 0, 0.76, 0.14, 0.17, 0.07)));
    sleeves(m, r, 'top', 1.2, 0.01, chk);
    m.add('top2', undefined, r.body(cap([0.1, 0.02, 0.81], [0.1, 0.09, 0.79], 0.028)), r.body(cap([0.1, -0.02, 0.81], [0.1, -0.09, 0.79], 0.028)), r.body(cap([0.155, 0, 0.74], [0.168, 0, 0.44], 0.014)));
  },
  bottom_pants(m, r) { hips(m, r); for (const i of [0, 1] as const) { const [h, k, f] = r.leg(i); m.add('bottom', undefined, cap(h, k, 0.092, 0.08), cap(k, mix(k, f, 0.85), 0.08, 0.07)); } },
  bottom_shorts(m, r) { hips(m, r); for (const i of [0, 1] as const) { const [h, k] = r.leg(i); m.add('bottom', undefined, cap(h, mix(h, k, 0.75), 0.095, 0.098)); } },
  bottom_skirt(m, r) { skirt(m, r, 0.2, 0.25); },
  bottom_longskirt(m, r) { skirt(m, r, 0.09, 0.265); },
  shoes_sneaker(m, r) { feet(r, (x, y, z) => { m.add('shoes', undefined, ell(x + 0.035, y, z + 0.055, 0.115, 0.07, 0.058)); m.add('sole', undefined, ell(x + 0.035, y, z + 0.018, 0.122, 0.076, 0.022)); }); },
  shoes_boots(m, r) {
    feet(r, (x, y, z) => { m.add('shoes', undefined, ell(x + 0.03, y, z + 0.055, 0.118, 0.075, 0.06)); });
    for (const i of [0, 1] as const) { const [, k, f] = r.leg(i); m.add('shoes', undefined, cap(f, mix(f, k, 0.62), 0.088, 0.1)); m.add('sole', undefined, cap(mix(f, k, 0.72), mix(f, k, 0.76), 0.102)); }
  },
  hat_straw(m, r) {
    const w: Tex = (x, y, z) => (h3(Math.hypot(x, y) / 0.04, Math.atan2(y, x) * 6, z / 0.05) - 0.5) * 1.3;
    m.add('hat', w, r.head(ell(-0.03, 0, 1.275, 0.41, 0.42, 0.032)), r.head(cut(ell(-0.02, 0, 1.24, 0.305, 0.315, 0.22), box(0, 0, 0.9, 1, 1, 0.37))));
    m.add('hat2', undefined, r.head(torus(-0.02, 0, 1.31, 0.29, 0.03)));
  },
  hat_cap(m, r) { m.add('hat', undefined, r.head(cut(ell(-0.01, 0, 1.17, 0.31, 0.317, 0.285), box(0, 0, 0.8, 1, 1, 0.43)))); m.add('hat2', undefined, r.head(both2(ell(0.22, 0, 1.265, 0.21, 0.2, 0.03))), r.head(sph(-0.01, 0, 1.455, 0.03))); },
  hat_beanie(m, r) { const rib: Tex = (x, y) => (Math.floor(Math.atan2(y, x) * 5 + 90) % 2 ? -0.7 : 0.2); m.add('hat', rib, r.head(cut(ell(-0.02, 0, 1.15, 0.31, 0.318, 0.285), box(0, 0, 0.8, 1, 1, 0.43)))); m.add('hat2', rib, r.head(torus(-0.015, 0, 1.255, 0.285, 0.04)), r.head(sph(-0.02, 0, 1.475, 0.075))); },
  hat_flowers(m, r) {
    m.add('leaf', undefined, r.head(torus(-0.01, 0, 1.255, 0.265, 0.035)));
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, x = cos(a) * 0.29 - 0.01, y = sin(a) * 0.295; m.add(i % 2 ? 'hat' : 'white', undefined, r.head(sph(x, y, 1.275, 0.058))); m.add('hat2', undefined, r.head(sph(x * 1.17, y * 1.17, 1.3, 0.022))); }
  },
  acc_glasses(m, r) { for (const s of [-1, 1]) { const t = rot(torus(0, 0, 0, 0.082, 0.011), 'y', PI / 2), c: P3 = [0.262, s * 0.112, 1.1]; m.add('acc', undefined, r.head({ c, r: 0.1, f: (x, y, z) => t.f(x - c[0], y - c[1], z - c[2]) })); m.add('acc', undefined, r.head(cap([0.24, s * 0.18, 1.11], [0.02, s * 0.275, 1.09], 0.013))); } m.add('acc', undefined, r.head(cap([0.275, 0.03, 1.11], [0.275, -0.03, 1.11], 0.013))); },
  acc_scarf(m, r) { const st: Tex = (_x, _y, z) => (Math.floor(z / 0.05) % 2 ? -0.9 : 0.2); m.add('acc', undefined, r.body(torus(0, 0, 0.82, 0.125, 0.055))); m.add('acc', st, r.body(cap([0.14, 0.07, 0.8], [0.19, 0.08, 0.55], 0.045, 0.055))); },
  acc_backpack(m, r) {
    m.add('acc', undefined, r.body(box(-0.235, 0, 0.63, 0.1, 0.15, 0.17, 0.06)), r.body(box(-0.34, 0, 0.57, 0.035, 0.1, 0.08, 0.03)));
    m.add('acc2', undefined, r.body(box(-0.25, 0, 0.77, 0.1, 0.155, 0.045, 0.03)), ...[-1, 1].map((s) => r.body(uni(0, cap([-0.12, s * 0.12, 0.8], [0.12, s * 0.11, 0.76], 0.024), cap([0.12, s * 0.11, 0.76], [0.13, s * 0.13, 0.55], 0.024)))));
  },
  tools(m, r) {
    const t = r.p.tool;
    if (!t) return;
    const [, R] = r.p.hands, d: P3 = [cos(t.a), 0, sin(t.a)], at = (k: number, up = 0): P3 => [R[0] + d[0] * k - d[2] * up, 0, R[2] + d[2] * k + d[0] * up];
    if (t.kind === 'rod') {
      const tip = at(0.76);
      m.add('wood', undefined, cap(at(-0.12), tip, 0.02, 0.012)); m.add('metal', undefined, sph(...at(0.1, -0.03), 0.035)); m.add('white', undefined, cap(tip, [tip[0] + 0.02, 0, -0.02], 0.011)); m.add('blush', undefined, sph(tip[0] + 0.02, 0, 0.0, 0.032));
      return;
    }
    if (t.kind === 'hammer') { const o = (s: Shape): Shape => ({ c: [s.c[0], s.c[1] - 0.13, s.c[2]], r: s.r, f: (x, y, z) => s.f(x, y + 0.13, z) }); m.add('wood', undefined, o(cap(at(-0.08), at(0.24), 0.022))); m.add('metal', undefined, o(cap(at(0.25, 0.1), at(0.25, -0.1), 0.05))); return; }
    if (t.kind === 'hoe') { m.add('wood', undefined, cap(at(-0.16), at(0.5), 0.022)); m.add('metal', undefined, cap(at(0.5), at(0.5, -0.1), 0.026), rot(box(...at(0.5, -0.15), 0.018, 0.075, 0.06), 'y', -t.a, at(0.5, -0.15))); }
    else {
      const c: P3 = [0.38, 0, 0.5], o = (s: Shape) => rot(s, 'y', -t.a - 0.15, c);
      m.add('tool', undefined, o(cyl(c[0], 0, c[2] - 0.1, c[2] + 0.09, 0.1, 0.09)), o(cap([c[0] + 0.08, 0, c[2] - 0.05], [c[0] + 0.24, 0, c[2] + 0.1], 0.024, 0.018)));
      m.add('metal', undefined, o(cyl(c[0] + 0.245, 0, c[2] + 0.09, c[2] + 0.125, 0.025, 0.045)), o(torus(c[0], 0, c[2] + 0.09, 0.088, 0.014)), o(cap([c[0] - 0.08, 0, c[2] + 0.1], [c[0] + 0.02, 0, c[2] + 0.18], 0.017)), o(cap([c[0] - 0.08, 0, c[2] + 0.1], [c[0] - 0.12, 0, c[2]], 0.017)));
    }
  },
};
const both2 = (s: Shape): Shape => ({ c: s.c, r: s.r, f: (x, y, z) => Math.max(s.f(x, y, z), 0.12 - x) });
function torso(m: Model, r: Rig, slot: Slot, fat = 0) { m.add(slot, chinShade, r.body(cyl(0, 0, 0.41, 0.77, 0.16 + fat, 0.142 + fat)), r.body(ell(0, 0, 0.755, 0.138 + fat, 0.172 + fat, 0.075))); }
function sleeves(m: Model, r: Rig, slot: Slot, len: number, fat = 0, tex?: Tex) {
  for (const i of [0, 1] as const) { const [s, e, w] = r.arm(i); m.add(slot, tex, cap(s, len < 1 ? mix(s, e, len + 0.15) : e, 0.068 + fat, 0.062 + fat)); if (len > 1) m.add(slot, tex, cap(e, mix(e, w, Math.min(0.8, len - 0.75)), 0.062 + fat, 0.056 + fat)); }
}
function hips(m: Model, r: Rig) { const b = r.p.bob; m.add('bottom', undefined, ell(0, 0, 0.43 + b, 0.15, 0.165, 0.085)); }
function skirt(m: Model, r: Rig, low: number, R: number) {
  const b = r.p.bob, pleat: Tex = (x, y) => (Math.floor(Math.atan2(y, x) * 3.2 + 60) % 2 ? -0.7 : 0.2);
  if (r.p.sit) { m.add('bottom', pleat, uni(0.05, ell(0.02, 0, 0.4, 0.17, 0.19, 0.1), box(0.17, 0, 0.36, 0.15, 0.16, 0.06, 0.05), ...(low < 0.15 ? [box(0.32, 0, 0.23, 0.05, 0.16, 0.13, 0.04)] : []))); return; }
  const spread = Math.abs(r.p.feet[0][0] - r.p.feet[1][0]) * 0.18;
  m.add('bottom', pleat, cyl(0, 0, low + b, 0.5 + b, R + spread, 0.155));
}
const feet = (r: Rig, f: (x: number, y: number, z: number) => void) => { for (const p of r.p.feet) f(...p); };

export const LAYER_NAMES = [...Object.keys(LAYERS), ...FACES.map(([f]) => `face_${f}`)];
/** Rendert eine Schicht als Sheet: Spalten = Bilder, Zeilen = 8 Richtungen. R = Farbfach, G = Stufe, B = Tiefe. */
export function layerSheet(name: string): { w: number; h: number; px: Uint8Array } {
  const F = AVATAR_FRAME, W = F.w * FRAMES_PER_DIR, H = F.h * 8, px = new Uint8Array(W * H * 4), mood = name.startsWith('face_') ? (name.slice(5) as Face) : null;
  for (const [anim, [start, n]] of Object.entries(ANIMS) as [AnimName, readonly [number, number]][]) for (let i = 0; i < n; i++) {
    const p = pose(anim, i), rig = new Rig(p), m = new Model();
    if (mood) m.add('skin', undefined, rig.head(ell(...HC, 0.25, 0.258, 0.245))); else LAYERS[name](m, rig);
    if (!m.prims.length) continue;
    const slots = m.mats.map((s) => Math.max(0, SLOTS.indexOf(s as Slot)));
    for (let d = 0; d < 8; d++) {
      const a = (d * PI) / 4, b = render(m, { w: F.w, h: F.h, ox: F.ox, oy: F.oy, rot: a, shadow: false, ao: false });
      const put = (x: number, y: number, slot: number, lvl: number, depth: number) => {
        const o = ((d * F.h + y) * W + (start + i) * F.w + x) * 4;
        px[o] = slot; px[o + 1] = lvl; px[o + 2] = Math.max(0, Math.min(255, Math.round((depth / F.depthRange + 0.5) * 255))); px[o + 3] = 255;
      };
      for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const k = y * F.w + x; if (b.mat[k] && !mood) put(x, y, slots[b.mat[k]], b.lvl[k], b.depth[k]); }
      if (mood) face(mood, rig, a, b, put);
    }
  }
  return { w: W, h: H, px };
}
type Px = [x: number, y: number, slot: Slot, lvl: number];
/** Auge, 3 x 4 Pixel. `w` = sichtbare Breite, `o` = Bildrichtung nach außen (+1 rechts, -1 links). */
function eyePixels(mood: Face, blink: boolean, w: number, o: number): Px[] {
  const cols = w === 3 ? [-1, 0, 1] : w === 2 ? (o > 0 ? [-1, 0] : [0, 1]) : [0], out: Px[] = [], brow = (x: number, y: number) => out.push([x, y, 'hair', 2]);
  if (mood === 'laugh') { for (const x of cols) { out.push([x, x === 0 ? 0 : 1, 'eye', 0]); brow(x, -4); } return out; }
  if (blink) for (const x of cols) out.push([x, 1, 'eye', 0]);
  else if (mood === 'surprised') for (const x of cols) for (let y = -2; y < 3; y++) out.push([x, y, x === 0 && y > -1 && y < 2 ? 'eye' : y === -2 ? 'eye' : 'white', x === 0 && y > -1 && y < 2 ? 1 : y === -2 ? 0 : 6]);
  else for (const x of cols) for (let y = -1; y < 3; y++) out.push(x === cols[0] && y === 0 ? [x, y, 'white', 6] : [x, y, 'eye', y < 1 ? 0 : y === 1 ? 2 : 4]);
  // Brauen: traurig nach innen hochgezogen, überrascht weit oben
  for (const x of cols) brow(x, mood === 'surprised' ? -5 : mood === 'sad' ? -3 + (x * o > 0 ? 1 : x * o < 0 ? -1 : 0) : x * o > 0 ? -3 : -4);
  if (mood === 'sad' && w > 1) out.push([o, 3, 'tool', 6], [o, 4, 'tool', 5]);
  return out;
}
/** Mund. `w` = halbe sichtbare Breite: 2 von vorn, 1 schräg, 0 im Profil. */
function mouthPixels(mood: Face, w: number): Px[] {
  const out: Px[] = [], L = -w, R = w;
  for (let x = L; x <= R; x++) {
    const end = w > 0 && (x === L || x === R);
    switch (mood) {
      case 'neutral': if (!end || w < 2) out.push([x, 0, 'mouth', 2]); break;
      case 'smile': out.push([x, end ? -1 : 0, 'mouth', 1]); if (w === 2 && !end) out.push([x, 1, 'blush', 3]); break;
      case 'laugh': out.push([x, -1, 'mouth', 0], [x, 0, end && w === 2 ? 'mouth' : 'white', end && w === 2 ? 0 : 6]); if (!end || w < 2) out.push([x, 1, 'mouth', 4], [x, 2, 'mouth', 0]); break;
      case 'sad': out.push([x, end ? 1 : 0, 'mouth', 1]); break;
      case 'surprised': if (Math.abs(x) < 2) out.push([x, -1, 'mouth', 0], [x, 0, 'mouth', x === 0 ? 2 : 0], [x, 1, 'mouth', x === 0 ? 2 : 0], [x, 2, 'mouth', 0]); break;
    }
  }
  return out;
}
/** Malt das Gesicht auf die Kopfform. `b` enthält nur den Kopf und liefert die Tiefe je Bildpunkt. */
function face(mood: Face, r: Rig, a: number, b: ReturnType<typeof render>, put: (x: number, y: number, slot: number, lvl: number, depth: number) => void) {
  const turn = (q: P3): P3 => [q[0] * cos(a) - q[1] * sin(a), q[0] * sin(a) + q[1] * cos(a), q[2]];
  /** Bildpunkt eines Gesichtspunkts und wie sehr er zur Kamera zeigt (1 = frontal) */
  const at = (ang: number, z: number) => {
    const q = turn(r.headPt([HC[0] + cos(ang) * 0.25, sin(ang) * 0.258, z])), n = turn([cos(ang), sin(ang), 0]), [x, y] = project(...q);
    return { x: Math.round(x + b.ox - 0.5), y: Math.round(y + b.oy - 0.5), vis: -(n[0] * VIEW[0] + n[1] * VIEW[1]) / 0.866 };
  };
  const stamp = (cx: number, cy: number, px: Px[]) => { for (const [dx, dy, slot, lvl] of px) { const x = cx + dx, y = cy + dy, k = y * b.w + x; if (x >= 0 && x < b.w && y >= 0 && y < b.h && b.mat[k]) put(x, y, SLOTS.indexOf(slot), lvl, b.depth[k] - 0.02); } };
  const m = at(0, 0.985);
  for (const s of [-1, 1]) {
    const c = at(s * 0.8, 1.005);
    if (c.vis > 0.3) stamp(c.x, c.y, c.vis > 0.6 ? [[0, 0, 'blush', 4], [1, 0, 'blush', 4], [0, 1, 'blush', 4]] : [[0, 0, 'blush', 4]]);
    const e = at(s * 0.44, 1.1), side = turn([0, s, 0]), o = side[0] - side[1] > 0 ? 1 : -1;
    if (e.vis > 0.22) stamp(e.x, e.y, eyePixels(mood, r.p.blink, e.vis > 0.62 ? 3 : e.vis > 0.4 ? 2 : 1, o));
  }
  if (m.vis > 0.15) stamp(m.x, m.y, mouthPixels(mood, m.vis > 0.9 ? 2 : m.vis > 0.5 ? 1 : 0));
}
