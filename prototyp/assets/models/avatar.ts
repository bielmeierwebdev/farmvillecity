import { FACES, type Face } from '@fl/shared';
import { ANIMS, AVATAR_FRAME, AVATAR_ROWS, FRAMES_PER_DIR, PORTRAIT, SLOTS, type AnimName, type Slot } from '@fl/shared/pixel';
import { Model, render, T, type Tex } from '../render';
import { box, cap, cut, cyl, ell, h3, rot, sph, torus, uni, type Shape } from '../sdf';

/** Lokale Achsen: +x = Blickrichtung, y = Seite (rechte Hand bei -y), z = oben. */
type P3 = [number, number, number];
interface Pose { bob: number; lean: number; nod: number; feet: [P3, P3]; hands: [P3, P3]; sit: boolean; blink: boolean; tool?: { kind: 'hoe' | 'can' | 'rod' | 'hammer'; a: number } }
const HIP = 0.42, SY = 0.165, HEAD = 1.36, NECK = 0.875;
const { sin, cos, PI } = Math;
/** Der Kopf schaut leicht nach oben: Die Kamera steht hoch, sonst sieht man vor allem Haare. */
const LIFT = -0.13;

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
export class Rig {
  /** `hat`: Haare, die unter einem Hut liegen */
  constructor(readonly p: Pose, readonly hat = false, /** Drehung des Kopfs gegen den Körper */ readonly yaw = 0) {}
  /** Punkt des Oberkörpers (Ruhelage) -> Weltlage */
  up([x, y, z]: P3): P3 { const a = this.p.lean, h = HIP, u = z - h; return [x * cos(a) + u * sin(a), y, h + this.p.bob - x * sin(a) + u * cos(a)]; }
  body(s: Shape): Shape { const r = rot(s, 'y', this.p.lean, [0, 0, HIP]), b = this.p.bob; return { c: [r.c[0], r.c[1], r.c[2] + b], r: r.r, f: (x, y, z) => r.f(x, y, z - b) }; }
  /** Der Kopf ist bewusst groß, damit die Mimik lesbar bleibt. */
  head(q: Shape): Shape { const K = HEAD, s: Shape = { c: [q.c[0] * K, q.c[1] * K, NECK + (q.c[2] - 0.84) * K], r: q.r * K, f: (x, y, z) => q.f(x / K, y / K, 0.84 + (z - NECK) / K) * K }; const n = rot(s, 'y', this.p.nod + LIFT - this.p.lean * 0.45, [0, 0, 0.84]); return this.body(this.yaw ? rot(n, 'z', this.yaw) : n); }
  headPt(p: P3): P3 { const a = this.p.nod + LIFT - this.p.lean * 0.45, u = (p[2] - 0.84) * HEAD + NECK - 0.84, x = p[0] * HEAD * cos(a) + u * sin(a), y = p[1] * HEAD, c = cos(this.yaw), n = sin(this.yaw); return this.up([x * c - y * n, x * n + y * c, 0.84 - p[0] * HEAD * sin(a) + u * cos(a)]); }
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
/** Helligkeit in klaren Stufen, unten und innen dunkler. `k` hebt einzelne Strähnen voneinander ab. */
const lock = (k: number): Tex => (_x, _y, z) => k + (z > 1.3 ? 0.25 : z < 1.0 ? -0.6 : 0) + (T.lv > 4.6 ? 0.4 : -0.1);
const strands = lock(0);
const chinShade: Tex = (_x, _y, z) => (z > 0.74 ? -0.9 : z < 0.46 ? -0.5 : 0);
/** Gesicht wie gezeichnet: eine ruhige Fläche, Schatten nur unter dem Pony, am Kinn und am abgewandten Rand. */
const glow: Tex = (_x, _y, z, _nx, _ny, nz) => (nz < -0.5 ? 3.6 : z > 1.285 || T.lv < 3.2 ? 4 : 5) - T.lv;
/** Schädel mit vollen Wangen und breitem, weichem Kinn. */
const skull = (): Shape => uni(0.04, ell(0, 0, 1.11, 0.24, 0.25, 0.2), box(0, 0, 1.0, 0.217, 0.236, 0.137, 0.134));

type Build = (m: Model, r: Rig) => void;
/** Punkt auf der Haaroberfläche: `a` = Winkel um den Kopf (0 = Stirn), `k` = Abstand. */
const scalp = (a: number, z: number, k = 0): P3 => { const q = Math.sqrt(Math.max(0.12, 1 - (Math.max(0, z - 1.08) / 0.31) ** 2)) * (z < 1.02 ? 1 - (1.02 - z) * 0.5 : 1); return [-0.02 + cos(a) * (0.272 * q + k), sin(a) * (0.282 * q + k), z]; };
/** Eine Strähne vom Scheitel `a0` bis zur Spitze `a1`, `zt`. `out` lässt die Spitze abstehen. */
const tress = (a0: number, a1: number, zt: number, w: number, out = 0, z0 = 1.345): Shape => { const at = (t: number, k: number) => scalp(a0 + (a1 - a0) * t, z0 + (zt - z0) * t * (0.55 + 0.45 * t), k), p = [at(0, -0.05), at(0.4, -0.036), at(0.75, -0.034), at(1, out - 0.012)]; return uni(0.02, cap(p[0], p[1], w * 0.8, w), cap(p[1], p[2], w, w * 0.8), cap(p[2], p[3], w * 0.8, 0.012)); };
type Cut = readonly [a0: number, a1: number, z: number, w: number, out?: number];
/** Grundform unter den Strähnen, vorn offen fürs Gesicht. */
const base = (r: Rig, low: number, back: number): Shape => cut(ell(-0.02, 0, 1.105, 0.252, 0.26, r.hat ? 0.23 : 0.255), { c: [0, 0, 0], r: 9, f: (x, _y, z) => z - (x > -0.04 ? low : back) }, { c: [0, 0, 0], r: 9, f: (x, y, z) => Math.max(0.06 - x, z - 1.215, Math.abs(y) - 0.215) });
/** Frisur aus Strähnen. Unter einem Hut bleiben sie flach. */
function mane(m: Model, r: Rig, low: number, back: number, cuts: readonly Cut[]) {
  m.add('hair', lock(-0.7), r.head(base(r, low, back)));
  cuts.forEach(([a0, a1, z, w, out = 0], i) => m.add('hair', lock([0.15, -0.35, 0.3, -0.15][i % 4]), r.head(tress(a0, a1, z, r.hat ? w * 0.85 : w, out, r.hat ? 1.22 : 1.35))));
}
const both3 = (c: readonly Cut[]): Cut[] => c.flatMap(([a, b, z, w, o]): Cut[] => [[a, b, z, w, o], [-a, -b, z, w, o]]);
/** Pony nach einer Seite gekämmt */
const SWEEP: Cut[] = [[0.5, -0.12, 1.215, 0.075], [0.45, -0.5, 1.18, 0.078], [0.55, 0.32, 1.2, 0.07], [0.7, 0.72, 1.14, 0.068], [0.3, -0.85, 1.12, 0.075]];
/** Mittelscheitel */
const PARTED: Cut[] = both3([[0.1, 0.52, 1.205, 0.07], [0.35, 0.9, 1.11, 0.068]]);
/** Gerader, fransiger Pony */
const FRINGE: Cut[] = [[0.35, 0.36, 1.195, 0.084], [0.1, -0.12, 1.2, 0.084], [-0.3, -0.56, 1.18, 0.08], ...both3([[0.8, 0.9, 1.11, 0.066]])];


export const LAYERS: Record<string, Build> = {
  body(m, r) {
    m.add('skin', glow, r.head(skull()), r.head(ell(-0.01, 0.25, 1.04, 0.03, 0.035, 0.05)), r.head(ell(-0.01, -0.25, 1.04, 0.03, 0.035, 0.05)));
    m.add('skin', chinShade, r.body(cyl(0, 0, 0.42, 0.78, 0.13, 0.12)), r.body(cyl(0, 0, 0.74, 0.88, 0.06)));
    for (const i of [0, 1] as const) {
      const [h, k, f] = r.leg(i), [s, e, w] = r.arm(i);
      m.add('skin', undefined, cap(h, k, 0.072, 0.06), cap(k, f, 0.06, 0.05), cap(s, e, 0.05, 0.045), cap(e, w, 0.045, 0.042), sph(w[0], w[1], w[2] - 0.01, 0.055));
    }
  },
  hair_short(m, r) {
    mane(m, r, 1.08, 1.0, [[0.75, 0.62, 1.17, 0.062], [0.75, 0.2, 1.215, 0.07, 0.02], [0.6, -0.25, 1.235, 0.07, 0.025], [0.3, -0.72, 1.17, 0.068, 0.01], ...both3([[1.0, 1.12, 1.07, 0.058], [1.5, 1.6, 1.03, 0.068], [2.1, 2.2, 0.98, 0.074], [2.8, 2.85, 0.96, 0.076]])]);
    if (!r.hat) for (const [y, c, x, h] of [[0.12, 0.0, 0.16, 1.4], [0.04, -0.1, 0.17, 1.41], [-0.05, -0.19, 0.12, 1.37]] as const) m.add('hair', lock(0.25), r.head(cap([0.05, y, 1.31], [x, c, h], 0.075, 0.014)));
  },
  hair_messy(m, r) {
    mane(m, r, 1.06, 0.98, [[0.55, 0.05, 1.18, 0.07, 0.02], [0.3, -0.42, 1.2, 0.066, 0.03], [0.8, 0.5, 1.16, 0.064, 0.02], [0.0, -0.85, 1.13, 0.062, 0.025], [-0.65, -0.72, 1.17, 0.07, 0], [0.75, 0.78, 1.17, 0.066, 0], [1.0, 1.05, 1.12, 0.055, 0.015], [-1.0, -1.12, 1.11, 0.052, 0.015], ...both3([[1.35, 1.35, 1.08, 0.066, 0.075], [1.75, 1.75, 1.02, 0.07, 0.085], [2.3, 2.35, 0.97, 0.074, 0.085], [2.9, 2.95, 0.94, 0.074, 0.06]])]);
    if (!r.hat) for (const [x, y, a, c, h] of [[0.06, 0.09, 0.17, 0.03, 1.42], [0.05, -0.05, 0.14, -0.14, 1.42], [-0.03, 0.12, 0.0, 0.25, 1.4], [-0.04, -0.12, -0.02, -0.26, 1.37], [-0.12, 0.06, -0.2, 0.13, 1.42], [-0.12, -0.05, -0.22, -0.09, 1.4], [-0.03, 0.02, 0.0, 0.05, 1.48]] as const) m.add('hair', lock(0.2), r.head(cap([x, y, 1.29], [a, c, h], 0.085, 0.008)));
  },
  hair_bob(m, r) { mane(m, r, 0.96, 0.92, [...SWEEP, ...both3([[1.05, 1.02, 0.93, 0.08, 0.0], [1.4, 1.35, 0.89, 0.09, 0.03], [1.9, 1.85, 0.88, 0.095, 0.035], [2.45, 2.4, 0.88, 0.095, 0.03], [2.95, 3.0, 0.88, 0.09, 0.025]])]); },
  hair_long(m, r) {
    mane(m, r, 0.96, 0.92, [...PARTED, ...both3([[1.05, 1.08, 0.9, 0.08], [1.5, 1.55, 0.88, 0.09]])]);
    m.add('hair', lock(-0.5), r.head(uni(0.08, ell(-0.13, 0, 0.94, 0.15, 0.25, 0.24), ell(-0.16, 0, 0.72, 0.08, 0.2, 0.15))));
    for (const s of [-1, 1]) m.add('hair', lock(0.1), r.head(uni(0.02, cap([0.09, s * 0.25, 1.1], [0.11, s * 0.245, 0.86], 0.055, 0.05), cap([0.11, s * 0.245, 0.86], [0.12, s * 0.2, 0.68], 0.05, 0.01))));
    for (const [y, z] of [[-0.16, 0.6], [-0.05, 0.55], [0.06, 0.57], [0.17, 0.61]] as const) m.add('hair', lock(y > 0 ? 0.15 : -0.15), r.head(cap([-0.2, y, 0.95], [-0.23, y * 1.1, z], 0.085, 0.012)));
  },
  hair_pony(m, r) {
    mane(m, r, 1.04, 0.98, [...SWEEP, [1.0, 1.05, 0.98, 0.055], [-1.0, -1.05, 0.98, 0.055], ...both3([[1.4, 1.9, 1.05, 0.085], [1.8, 2.6, 1.02, 0.085]])]);
    // Der Zopf bleibt hinter dem Körper, auch wenn der Kopf zur Kamera schaut
    const tail = (q: Shape): Shape => r.head(r.yaw ? rot(q, 'z', -r.yaw * 0.7) : q);
    m.add('hair', lock(0.1), tail(uni(0.03, cap([-0.3, 0, 1.17], [-0.4, 0.01, 1.1], 0.06, 0.1), cap([-0.4, 0.01, 1.1], [-0.43, 0.02, 0.92], 0.1, 0.08), cap([-0.43, 0.02, 0.92], [-0.35, 0, 0.74], 0.08, 0.01))), tail(cap([-0.42, -0.05, 1.0], [-0.42, -0.1, 0.8], 0.06, 0.01))); m.add('top', undefined, tail(sph(-0.29, 0, 1.17, 0.068)));
  },
  hair_braids(m, r) {
    mane(m, r, 1.0, 0.95, [...PARTED, ...both3([[1.0, 1.15, 0.99, 0.07], [1.45, 1.4, 0.97, 0.085], [2.0, 1.7, 0.96, 0.09], [2.7, 2.3, 0.96, 0.09]])]);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) for (const e of [-1, 1]) m.add('hair', lock(e * s > 0 ? 0.3 : -0.4), r.head(ell(0.03 + i * 0.022, s * (0.262 - i * 0.01) + e * 0.028, 0.93 - i * 0.08 - (e > 0 ? 0.02 : 0), 0.05, 0.046, 0.055))); m.add('acc', undefined, r.head(sph(0.11, s * 0.226, 0.625, 0.04))); m.add('hair', strands, r.head(cap([0.115, s * 0.226, 0.6], [0.125, s * 0.23, 0.52], 0.045, 0.01))); }
  },
  hair_buns(m, r) {
    mane(m, r, 1.04, 0.97, [...FRINGE, ...both3([[1.05, 1.2, 1.07, 0.055, 0], [1.5, 1.5, 1.04, 0.08], [2.2, 2.1, 1.0, 0.085], [2.9, 2.8, 0.98, 0.085]])]);
    // Unter einem Hut sitzen die Dutts tief im Nacken
    for (const s of [-1, 1]) { const c: P3 = r.hat ? [-0.2, s * 0.17, 0.97] : [-0.06, s * 0.225, 1.4], q = r.hat ? 0.08 : 0.098; m.add('hair', (x, y, z) => (Math.sin(Math.atan2(z - 1.45, y - s * 0.25) * 2 + Math.hypot(y - s * 0.25, z - 1.45) * 60 + x * 8) > 0.45 ? -0.9 : 0.25), r.head(ell(c[0], c[1], c[2], q, q * 1.12, q * 0.95))); if (!r.hat) m.add('top', undefined, r.head(sph(-0.05, s * 0.165, 1.32, 0.07))); }
  },
  hair_curly(m, r) {
    m.add('hair', lock(-0.7), r.head(base(r, 1.02, 0.95)));
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4, e = 1.45 - (i / 40) * 1.85, x = cos(a) * cos(e) * 0.26 - 0.01, y = sin(a) * cos(e) * 0.265, z = 1.11 + sin(e) * 0.27;
      if ((x > 0.05 && z < 1.25 && !(z > 1.17 && Math.abs(y) > 0.12)) || (r.hat && z > 1.12)) continue;
      m.add('hair', lock([0.3, -0.4, 0.1][i % 3]), r.head(sph(x, y, z, (r.hat ? 0.06 : 0.074) + (i % 4) * 0.007)));
    }
  },
  top_tee(m, r) { torso(m, r, 'top'); sleeves(m, r, 'top', 0.62); m.add('top2', undefined, r.body(torus(0, 0, 0.8, 0.078, 0.022))); },
  top_sweater(m, r) {
    torso(m, r, 'top', 0.02); sleeves(m, r, 'top', 2, 0.016);
    m.add('top2', undefined, r.body(cyl(0, 0, 0.4, 0.46, 0.195, 0.192)), r.body(torus(0, 0, 0.81, 0.08, 0.034)));
    for (const i of [0, 1] as const) { const [, e, w] = r.arm(i); m.add('top2', undefined, cap(mix(e, w, 0.72), mix(e, w, 0.86), 0.064)); }
  },
  top_overall(m, r) {
    torso(m, r, 'top2'); sleeves(m, r, 'top2', 0.7);
    m.add('top', undefined, r.body(cyl(0, 0, 0.38, 0.52, 0.172, 0.158)), r.body(box(0.1, 0, 0.6, 0.06, 0.1, 0.1, 0.03))); m.add('top', () => -1.1, r.body(box(0.158, 0, 0.6, 0.012, 0.052, 0.035, 0.01)));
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
    feet(r, (x, y, z) => { m.add('shoes', undefined, ell(x + 0.03, y, z + 0.055, 0.118, 0.075, 0.06)); m.add('sole', () => -1.5, ell(x + 0.03, y, z + 0.014, 0.12, 0.078, 0.018)); });
    for (const i of [0, 1] as const) { const [, k, f] = r.leg(i); m.add('shoes', undefined, cap(f, mix(f, k, 0.5), 0.082, 0.088)); m.add('shoes', () => 1, cap(mix(f, k, 0.6), mix(f, k, 0.64), 0.094)); }
  },
  hat_straw(m, r) {
    const w: Tex = (x, y, z) => (Math.floor(Math.hypot(x, y) / 0.045 + z * 3) % 2 ? -0.35 : 0.3) + (h3(Math.hypot(x, y) / 0.05, Math.atan2(y, x) * 6, z / 0.05) - 0.5) * 0.7;
    m.add('hat', w, r.head(tip(ell(-0.03, 0, 1.285, 0.385, 0.395, 0.026))), r.head(tip(cut(ell(-0.03, 0, 1.25, 0.29, 0.3, 0.235), box(0, 0, 0.9, 1, 1, 0.38)))));
    m.add('hat2', undefined, r.head(tip(torus(-0.03, 0, 1.318, 0.278, 0.027))));
  },
  hat_cap(m, r) { m.add('hat', undefined, r.head(tip(cut(ell(-0.03, 0, 1.2, 0.3, 0.308, 0.235), box(0, 0, 0.8, 1, 1, 0.45)), -0.04))); m.add('hat2', () => 0.7, r.head(tip(both2(ell(0.235, 0, 1.262, 0.215, 0.205, 0.03)), 0.02)), r.head(tip(sph(-0.03, 0, 1.435, 0.026), -0.04))); },
  hat_beanie(m, r) { const rib: Tex = (x, y) => (Math.floor(Math.atan2(y, x) * 5 + 90) % 2 ? -0.6 : 0.2); m.add('hat', rib, r.head(tip(cut(ell(-0.03, 0, 1.17, 0.306, 0.314, 0.28), box(0, 0, 0.8, 1, 1, 0.47))))); m.add('hat2', rib, r.head(tip(torus(-0.025, 0, 1.285, 0.276, 0.04))), r.head(tip(sph(-0.03, 0, 1.475, 0.07)))); },
  hat_flowers(m, r) {
    m.add('leaf', undefined, r.head(torus(-0.01, 0, 1.255, 0.265, 0.035)));
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, x = cos(a) * 0.29 - 0.01, y = sin(a) * 0.295; m.add(i % 2 ? 'hat' : 'white', undefined, r.head(sph(x, y, 1.275, 0.058))); m.add('hat2', undefined, r.head(sph(x * 1.17, y * 1.17, 1.3, 0.022))); }
  },
  acc_glasses(m, r) { for (const s of [-1, 1]) { const t = rot(rot(torus(0, 0, 0, 0.088, 0.0105), 'y', PI / 2), 'z', s * 0.42), c: P3 = [0.25, s * 0.112, 1.09]; m.add('acc', undefined, r.head({ c, r: 0.1, f: (x, y, z) => t.f(x - c[0], y - c[1], z - c[2]) })); m.add('acc', undefined, r.head(cap([0.24, s * 0.18, 1.11], [0.02, s * 0.275, 1.09], 0.013))); } m.add('acc', undefined, r.head(cap([0.275, 0.03, 1.11], [0.275, -0.03, 1.11], 0.013))); },
  acc_beard(m, r) {
    const full = cut(ell(0.02, 0, 0.99, 0.268, 0.268, 0.2), { c: [0, 0, 0], r: 9, f: (x, y, z) => Math.min(1.06 - z, x + 0.04) }, { c: [0, 0, 0], r: 9, f: (_x, y, z) => Math.max(0.972 - z, Math.abs(y) - 0.185 - (z - 0.97) * 0.4) }, { c: [0, 0, 0], r: 9, f: (x, y, z) => Math.max(0.1 - x, 0.915 - z, Math.abs(y) - 0.085) });
    m.add('hair', strands, r.head(full), r.head(cap([0.252, 0.02, 1.012], [0.222, 0.11, 0.985], 0.017, 0.012)), r.head(cap([0.252, -0.02, 1.012], [0.222, -0.11, 0.985], 0.017, 0.012)));
  },
  acc_apron(m, r) {
    const front = (q: Shape, w: number): Shape => ({ c: q.c, r: q.r, f: (x, y, z) => Math.max(q.f(x, y, z), 0.06 - x, Math.abs(y) - w) }), b = r.p.bob;
    m.add('acc', undefined, r.body(front(cyl(0, 0, 0.45, 0.7, 0.19, 0.172), 0.095)), r.p.sit ? box(0.2, 0, 0.42, 0.13, 0.12, 0.012, 0.01) : front(cyl(0, 0, 0.2 + b, 0.47 + b, 0.268, 0.192), 0.145));
    if (!r.p.sit) m.add('acc', () => -1, front(cyl(0, 0, 0.31 + b, 0.38 + b, 0.244, 0.226), 0.07));
    for (const s of [-1, 1]) m.add('acc', undefined, r.body(cap([0.15, s * 0.08, 0.69], [0.03, s * 0.09, 0.82], 0.018)));
    m.add('acc', undefined, r.body(torus(0, 0, 0.47, 0.172, 0.018)), r.body(sph(-0.19, 0.045, 0.47, 0.04)), r.body(sph(-0.19, -0.045, 0.47, 0.04)));
  },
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
/** Hüte sitzen etwas im Nacken, damit das Gesicht frei bleibt. */
const tip = (s: Shape, a = -0.13): Shape => rot(s, 'y', a, [0, 0, 1.2]);
const both2 = (s: Shape): Shape => ({ c: s.c, r: s.r, f: (x, y, z) => Math.max(s.f(x, y, z), 0.12 - x) });
function torso(m: Model, r: Rig, slot: Slot, fat = 0) { m.add(slot, chinShade, r.body(cyl(0, 0, 0.41, 0.77, 0.15 + fat, 0.136 + fat)), r.body(ell(0, 0, 0.755, 0.138 + fat, 0.172 + fat, 0.075))); }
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

export const LAYER_NAMES = [...Object.keys(LAYERS), ...Object.keys(LAYERS).filter((n) => n.startsWith('hair_')).map((n) => n.replace('hair_', 'hathair_')), ...FACES.map(([f]) => `face_${f}`)];
type Put = (x: number, y: number, slot: Slot, lvl: number) => void;
/** Blickwinkel der acht Zeilen. Halb zu uns gedreht sieht man das ganze Gesicht, von der Seite noch ein Stück. */
export const TURN = [1.12, PI / 2, PI - 1.12, PI - 0.5, PI + 0.7, -PI / 2, -0.7, 0.5], TILT = 0.3, PS = 26;
const slotOf = (s: string) => Math.max(0, SLOTS.indexOf(s as Slot));
/** Rendert eine Schicht als Blatt: Spalten = Bilder, Zeilen = acht Richtungen. R = Farbfach, G = Stufe, B = Tiefe. */
export function layerSheet(name: string): { w: number; h: number; px: Uint8Array } {
  const F = AVATAR_FRAME, W = F.w * FRAMES_PER_DIR, H = F.h * AVATAR_ROWS, px = new Uint8Array(W * H * 4), mood = name.startsWith('face_') ? (name.slice(5) as Face) : null, drawn = mood || name === 'acc_glasses';
  for (const [anim, [start, n]] of Object.entries(ANIMS) as [AnimName, readonly [number, number]][]) for (let i = 0; i < n; i++) {
    if (process.env.QUICK && (anim !== 'idle' || i)) continue; const rig = new Rig(pose(anim, i), name.startsWith('hathair_')), m = new Model();
    if (drawn) m.add('skin', undefined, rig.head(skull())); else LAYERS[name.replace('hathair_', 'hair_')](m, rig);
    if (!m.prims.length) continue; const slots = m.mats.map(slotOf), skin = m.mats.indexOf('skin');
    for (let d = 0; d < AVATAR_ROWS; d++) { if (process.env.QUICK && d !== 1) continue;
      const b = render(m, { w: F.w, h: F.h, ox: F.ox, oy: F.oy, rot: TURN[d], shadow: false, ao: false, scale: PS, flat: TILT });
      const put = (x: number, y: number, slot: number, lvl: number, depth: number) => { const o = ((d * F.h + y) * W + (start + i) * F.w + x) * 4; px[o] = slot; px[o + 1] = lvl; px[o + 2] = Math.max(0, Math.min(255, Math.round((depth / F.depthRange + 0.5) * 255))); px[o + 3] = 255; };
      // Ruhige Flächen: Haut hat nur zwei Stufen, alles andere vier
      if (!drawn) { for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const k = y * F.w + x, q = b.mat[k]; if (q) put(x, y, slots[q], q === skin ? Math.max(4, Math.min(5, b.lvl[k])) : Math.max(2, Math.min(5, b.lvl[k])), b.depth[k]); } continue; }
      if (d > 3 && d < 7) continue; const p = rig.headPt([0.24, 0, 1.075]), a = TURN[d], ey = Math.round(F.oy + p[0] * sin(a) * sin(TILT) * PS - p[2] * cos(TILT) * PS) - 1, cx = F.ox + p[0] * cos(a) * PS;
      const dot: Put = (x, y, slot, lvl) => { const k = y * F.w + x; if (b.mat[k]) put(x, y, slotOf(slot), lvl, b.depth[k] - 0.16); };
      if (mood) smallFace(mood, rig.p.blink, d, d < 3 ? Math.floor(cx) : Math.round(cx), ey, dot);
      else if (d < 3) { const c = Math.floor(cx); for (const [u, v] of [[-5, 0], [-5, 1], [-5, 2], [-4, 3], [-3, 3], [-2, 1], [-2, 2], [-1, 0], [0, 0], [1, 1], [1, 2], [2, 3], [3, 3], [4, 0], [4, 1], [4, 2]]) dot(c + u, ey + v, 'acc', 5); }
      else { const c = Math.round(cx), g = d === 3 ? -1 : 1; for (const [u, v] of [[-4, 0], [-5, 0], [-6, 0], [-3, 3], [-2, 3], [0, 0]]) dot(c + u * g, ey + v, 'acc', 5); }
    }
  }
  return { w: W, h: H, px };
}
/** Gesicht der kleinen Figur: zwei Augen aus 2 x 3 Punkten, Wangen und ein kleiner Mund. */
export function smallFace(mood: Face, blink: boolean, d: number, c: number, y: number, dot: Put) {
  const eye = (x: number, w: number) => { for (let q = 0; q < w; q++) { if (blink || mood === 'laugh') { dot(x + q, y + 1, 'eye', 0); continue; } for (let k = 0; k < 3; k++) dot(x + q, y + k, 'eye', k === 2 ? 3 : 0); } if (w > 1 && !blink && mood !== 'laugh') dot(x, y + 1, 'white', 6); };
  const mouth = (x: number, w: number) => { for (let q = 0; q < w; q++) { dot(x + q, y + 5, 'mouth', mood === 'laugh' || mood === 'surprised' ? 0 : 2); if (mood === 'laugh' || mood === 'surprised') dot(x + q, y + 6, 'mouth', 3); } };
  if (d < 3) { // halb gedreht rücken die Augen zusammen
    const near = d === 0 ? 1 : 0, far = d === 2 ? 1 : 0; eye(c - 4 + far, 2); eye(c + 2 - near, 2); for (const x of [-5 + far, -4 + far, 3 - near, 4 - near]) dot(c + x, y + 3, 'blush', 4); mouth(c - 1, 2); if (mood === 'sad') for (const x of [-4 + far, 3 - near]) { dot(c + x, y + 3, 'tool', 6); dot(c + x, y + 4, 'tool', 5); } return;
  }
  const g = d === 3 ? -1 : 1; eye(c - (g > 0 ? 3 : 0), 2); eye(c + (g > 0 ? 1 : -2), 1); dot(c - g * 3, y + 3, 'blush', 4); dot(c - g * 4, y + 3, 'blush', 4); if (mood === 'laugh' || mood === 'surprised') mouth(c, 1); if (mood === 'sad') dot(c - g * 2, y + 3, 'tool', 6);
}
/** Brustbild von vorn, groß genug für echte Mimik. */
export function portraitSheet(name: string): { w: number; h: number; px: Uint8Array } {
  const F = PORTRAIT, W = F.w * F.cols, px = new Uint8Array(W * F.h * 4), mood = name.startsWith('face_') ? (name.slice(5) as Face) : null;
  if (/^(bottom|shoes)_|^tools/.test(name)) return { w: W, h: F.h, px };
  for (let i = 0; i < F.cols; i++) {
    const rig = new Rig(pose('idle', 0), name.startsWith('hathair_')), m = new Model(); if (mood) m.add('skin', undefined, rig.head(skull())); else LAYERS[name.replace('hathair_', 'hair_')](m, rig);
    const b = render(m, { w: F.w, h: F.h, ox: F.ox, oy: F.oy, rot: PI / 2, shadow: false, ao: false, scale: F.scale, flat: 0.12 }), slots = m.mats.map(slotOf);
    const put = (x: number, y: number, slot: number, lvl: number, depth: number) => { const o = (y * W + i * F.w + x) * 4; px[o] = slot; px[o + 1] = lvl; px[o + 2] = Math.max(0, Math.min(255, Math.round((depth / F.depthRange + 0.5) * 255))); px[o + 3] = 255; };
    if (!mood) { for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const k = y * F.w + x; if (b.mat[k]) put(x, y, slots[b.mat[k]], b.lvl[k], b.depth[k]); } continue; }
    const p = rig.headPt([0.25, 0, 1.085]), ey = Math.round(F.oy + p[0] * sin(0.12) * F.scale - p[2] * cos(0.12) * F.scale);
    bigFace(mood, i === 1, F.ox, ey, (x, y, slot, lvl) => { const k = y * F.w + x; if (x >= 0 && y >= 0 && x < F.w && y < F.h && b.mat[k]) put(x, y, slotOf(slot), lvl, b.depth[k] - 0.015); });
  }
  return { w: W, h: F.h, px };
}
const INK: Record<string, [Slot, number]> = { L: ['eye', 0], D: ['eye', 1], M: ['eye', 3], B: ['eye', 5], W: ['white', 6], S: ['white', 5], H: ['hair', 1], b: ['blush', 5], c: ['blush', 4], n: ['skin', 2], m: ['mouth', 0], r: ['mouth', 2], t: ['mouth', 5], T: ['tool', 6], U: ['tool', 4] };
const EYE = ['.LLLL.', 'LLLLLL', 'LWWDDL', '.WWDD.', '.DDDD.', '.DMMD.', '.MMBW.', '..BB..'], SHUT = ['......', '......', '......', '......', 'L....L', 'LLLLLL', '.LLLL.'], JOY = ['......', '......', '......', '.LLLL.', 'LLLLLL', 'L....L'], WIDE = ['.LLLL.', 'LDDDDL', 'LWWDDL', 'LWWDDL', 'LWWDDL', 'LDMMDL', 'LMMBWL', '.MBBM.', '..MM..'];
/** Malt das große Gesicht. `c` ist die Spalte rechts der Mitte, `y` die Oberkante der Augen plus vier. */
export function bigFace(mood: Face, blink: boolean, c: number, y: number, dot: Put) {
  const art = (rows: string[], x: number, top: number, flip = false) => rows.forEach((l, j) => [...l].forEach((ch, q) => { const e = INK[ch]; if (e) dot(x + (flip ? l.length - 1 - q : q), top + j, e[0], e[1]); }));
  const eye = mood === 'laugh' ? JOY : blink ? SHUT : mood === 'surprised' ? WIDE : EYE; for (const x of [c - 12, c + 6]) art(eye, x, y - 4);
  const brow = mood === 'sad' ? ['...HH', 'HHH..'] : mood === 'surprised' ? ['.HHH.', 'H...H'] : ['.HHHH', 'H....'], up = mood === 'surprised' ? 10 : 8; art(brow, c - 12, y - up); art(brow, c + 7, y - up, true);
  art(['.bbb.', 'bcccb', '.bbb.'], c - 17, y + 5); art(['.bbb.', 'bcccb', '.bbb.'], c + 12, y + 5); art(['nn'], c - 1, y + 5);
  const mouth: Record<Face, [string[], number]> = { neutral: [['rrrr'], 9], smile: [['m....m', '.mmmm.'], 8], laugh: [['mmmmmmmm', 'mWWWWWWm', '.mttttm.', '..mmmm..'], 7], sad: [['.mmmm.', 'm....m'], 9], surprised: [['.mm.', 'mrrm', 'mrrm', '.mm.'], 8] }, [rows, dy] = mouth[mood];
  art(rows, c - rows[0].length / 2, y + dy); if (mood === 'sad') for (const x of [c - 10, c + 8]) art(['TT', 'TT', 'UT', '.U'], x, y + 4);
}
