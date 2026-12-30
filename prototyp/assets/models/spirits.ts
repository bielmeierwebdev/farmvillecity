/** Die geheimnisvollen Wesen: gebaut wie die Dorfleute, aber jedes mit eigener Gestalt. */
import type { Face } from '@fl/shared';
import { PORTRAIT, ramp, type Slot } from '@fl/shared/pixel';
import { Model, paint, render, type Buffer, type Sprite, type Tex } from '../render';
import { box, cap, cut, ell, rot, sph, uni, type Shape } from '../sdf';
import { bigFace, LAYERS, pose, Rig, smallFace, TURN, TILT, PS } from './avatar';

type P3 = [number, number, number];
type Pal = Partial<Record<Slot, string>>;
export const SPIRIT_NAMES = ['mirabel', 'quilla', 'glimma', 'nox'] as const;
export type SpiritName = (typeof SPIRIT_NAMES)[number];
interface Look { pal: Pal; layers: string[]; extra: (m: Model, r: Rig, t: number, front: boolean) => void; lift: number }
const { sin, cos, PI } = Math;
/** Flache Flügelfläche: liegt schräg hinter dem Rücken. `a` öffnet und schließt sie. */
const wing = (s: number, a: number, y: number, z: number, ry: number, rz: number, th = 0.018): Shape => rot(rot(ell(-0.17, s * (y + 0.05), z, th, ry, rz), 'x', s * -0.35, [-0.17, s * 0.06, 0.66]), 'z', s * a, [-0.17, s * 0.05, 0]);
const LOOKS: Record<SpiritName, Look> = {
  mirabel: {
    pal: { skin: '#fbe3d8', hair: '#cdb8ee', top: '#7a5cad', top2: '#f6ecff', bottom: '#6a4d9e', shoes: '#4f3a78', sole: '#3d2c60', eye: '#6a3fa8', blush: '#f2a3c0', mouth: '#a8486a', white: '#ffffff' }, layers: ['body', 'shoes_sneaker', 'bottom_longskirt', 'top_tee', 'hair_long'], lift: 3,
    extra(m, r, t, front) {
      const a = 0.35 + t * 0.28;
      for (const s of [-1, 1]) {
        m.add('#f3e6c8', undefined, r.body(wing(s, a, 0.34, 0.98, 0.33, 0.27)), r.body(wing(s, a, 0.27, 0.52, 0.22, 0.22))); m.add('#b592dc', undefined, r.body(wing(s, a, 0.42, 1.04, 0.2, 0.15, 0.026)), r.body(wing(s, a, 0.3, 0.5, 0.13, 0.13, 0.026)));
        m.add('#4a3578', undefined, r.body(wing(s, a, 0.43, 1.05, 0.105, 0.09, 0.034)), r.body(wing(s, a, 0.31, 0.5, 0.06, 0.06, 0.034))); m.add('#ffe28a', undefined, r.body(wing(s, a, 0.43, 1.06, 0.05, 0.045, 0.042)));
        // gefiederte Fühler
        const p: P3[] = [[0.1, s * 0.08, 1.33], [0.15, s * 0.16, 1.5], [0.2, s * 0.29, 1.58]]; m.add('#8a6cc0', undefined, r.head(cap(p[0], p[1], 0.024, 0.02)), r.head(cap(p[1], p[2], 0.036, 0.016))); m.add('#f3e6c8', undefined, r.head(sph(p[2][0], p[2][1], p[2][2], 0.036)));
      }
      // Pelzkragen und Mondspange
      for (let i = 0; i < 9; i++) { const w = (i / 9) * 2 * PI; m.add('#fff6e6', undefined, r.body(sph(cos(w) * 0.12, sin(w) * 0.135, 0.815 + (i % 2) * 0.015, 0.06))); }
      m.add('#ffe28a', undefined, r.head(cut(sph(0.225, 0, 1.31, 0.055), sph(0.25, 0.03, 1.335, 0.045)))); if (!front) m.add('#ffe28a', undefined, sph(-0.35, 0.3 + t * 0.1, 0.3, 0.025), sph(-0.1, -0.42, 0.42 - t * 0.1, 0.022));
    },
  },
  quilla: {
    pal: { skin: '#dff0ec', hair: '#2f6f7c', top: '#8fb8c4', top2: '#eaf6f6', bottom: '#a9cdd4', shoes: '#8fb8c4', sole: '#6a98a6', eye: '#1f7a86', blush: '#f0b0b4', mouth: '#94505c', white: '#ffffff' }, layers: ['body', 'bottom_longskirt', 'top_tee', 'hair_long'], lift: 4,
    extra(m, r, t) {
      // Der Rock löst sich in Nebel auf
      for (let i = 0; i < 9; i++) { const w = (i / 9) * 2 * PI + t * 0.35, q = 0.2 + (i % 3) * 0.05; m.add(i % 2 ? '#f4fbff' : '#d4e8f0', undefined, ell(cos(w) * q, sin(w) * q, 0.09 + (i % 3) * 0.05, 0.13, 0.13, 0.08)); }
      m.add('#f4fbff', undefined, sph(-0.36, 0.16, 0.12 + t * 0.03, 0.07), sph(0.3, -0.27, 0.07, 0.06));
      // Umhang aus Reiherfedern
      const f: Tex = (_x, y, z) => (Math.floor(z / 0.09 + Math.abs(sin(y * 14)) * 0.6) % 2 ? -0.8 : 0.3);
      m.add('#5d8494', f, r.body(uni(0.04, cut(ell(-0.06, 0, 0.74, 0.2, 0.25, 0.13), box(0.2, 0, 0.6, 0.12, 0.09, 0.4)), ell(-0.17, 0, 0.5, 0.1, 0.22, 0.27))));
      for (const s of [-1, 1]) m.add('#eaf6f6', undefined, r.body(cap([-0.2, s * 0.13, 0.42], [-0.26, s * 0.17, 0.2], 0.055, 0.015)), r.body(cap([-0.23, s * 0.04, 0.4], [-0.3, s * 0.05, 0.15], 0.055, 0.015)));
      // Federschopf und Seerose im Haar
      for (const [o, h, w] of [[0.44, 1.36, 0.05], [0.4, 1.52, 0.046], [0.47, 1.2, 0.04]]) { m.add('#f4fbff', undefined, r.head(uni(0.02, cap([-0.02, 0.2, 1.24], [-0.08, (0.2 + o) / 2, (1.26 + h) / 2 + 0.03], 0.03, w), cap([-0.08, (0.2 + o) / 2, (1.26 + h) / 2 + 0.03], [-0.13, o, h], w, 0.008)))); m.add('#5d8494', undefined, r.head(sph(-0.125, o - 0.015, h - 0.01, 0.022))); }
      m.add('#7fd6d0', undefined, r.head(sph(0.02, 0.235, 1.235, 0.045)), r.body(sph(0.14, 0, 0.78, 0.035)));
      for (const u of [-1, 1]) m.add('#5d8494', f, r.body(cap([0.03, u * 0.16, 0.79], [0.1, u * 0.12, 0.62], 0.075, 0.03)));
      for (let i = 0; i < 6; i++) { const w = (i / 6) * 2 * PI; m.add(i % 2 ? '#ffd3e2' : '#fff0f6', undefined, r.head(sph(0.12 + cos(w) * 0.052, -0.215, 1.27 + sin(w) * 0.052, 0.04))); } m.add('#ffd76a', undefined, r.head(sph(0.13, -0.255, 1.27, 0.03)));
    },
  },
  glimma: {
    pal: { skin: '#b9805f', hair: '#7a3d9c', top: '#3f3a72', top2: '#f0a8ff', bottom: '#38336a', shoes: '#5a4a90', sole: '#2c2850', eye: '#b04ae0', blush: '#e88a8a', mouth: '#7a2f48', white: '#ffffff', acc: '#d08cff', acc2: '#8a5cd0' }, layers: ['body', 'shoes_boots', 'bottom_skirt', 'top_sweater', 'hair_messy'], lift: 0,
    extra(m, r, t) {
      const gem = (a: P3, b: P3, w: number, c: string, hd = true) => { const s = cap(a, b, w, w * 0.2); m.add(c, (_x, y) => (y > a[1] ? 0.7 : -0.5), hd ? r.head(s) : r.body(s)); };
      // Kristallkrone wächst aus dem Haar
      gem([0.06, 0, 1.33], [0.09, 0, 1.68], 0.07, '#ff9af0'); for (const s of [-1, 1]) { gem([0.04, s * 0.13, 1.31], [0.05, s * 0.21, 1.58], 0.058, '#c78cff'); gem([-0.02, s * 0.22, 1.25], [-0.03, s * 0.37, 1.41], 0.048, '#8ad8ff'); gem([0, s * 0.17, 0.79], [-0.03, s * 0.3, 0.95], 0.05, s > 0 ? '#ff9af0' : '#8ad8ff', false); }
      gem([-0.17, 0.05, 1.3], [-0.29, 0.1, 1.53], 0.06, '#8ad8ff'); gem([-0.18, -0.08, 1.28], [-0.32, -0.13, 1.45], 0.055, '#c78cff'); gem([-0.13, 0, 0.72], [-0.3, 0, 0.9], 0.06, '#c78cff', false);
      m.add('#ffd0ff', undefined, r.body(ell(0.16, 0, 0.64, 0.03, 0.045, 0.06))); m.add('#ffffff', undefined, r.body(sph(0.19, 0.015, 0.665, 0.016)));
      // Zwei Splitter schweben neben ihr
      for (const s of [-1, 1]) { const z = 0.62 + s * t * 0.05; m.add(s > 0 ? '#8ad8ff' : '#ff9af0', undefined, uni(0, cap([0.02, s * 0.45, z], [0.02, s * 0.45, z + 0.1], 0.045, 0.006), cap([0.02, s * 0.45, z], [0.02, s * 0.45, z - 0.08], 0.045, 0.006))); }
    },
  },
  nox: {
    pal: { skin: '#a9b8ea', hair: '#f4f1ff', top: '#26305e', top2: '#ffd96a', bottom: '#323d74', shoes: '#ffd96a', sole: '#b98a3a', eye: '#d89020', blush: '#d79ad8', mouth: '#5a3f86', white: '#ffffff' }, layers: ['body', 'shoes_boots', 'bottom_pants', 'top_sweater', 'hair_short'], lift: 0,
    extra(m, r, t, front) {
      const stars: Tex = (x, y, z) => ((Math.floor(y * 9 + z * 5 + 40) * 7 + Math.floor(z * 9 + 20) * 13 + Math.floor(x * 4 + 9)) % 11 === 0 ? 3 : -0.3);
      m.add('#33408a', stars, r.body(uni(0.05, cut(ell(-0.05, 0, 0.77, 0.2, 0.24, 0.1), box(0.2, 0, 0.7, 0.13, 0.08, 0.4)), ell(-0.2, 0, 0.56, 0.08, 0.25, 0.28), box(-0.24, 0, 0.32, 0.04, 0.27 + t * 0.02, 0.18, 0.04)))); m.add('#ffd96a', undefined, r.body(sph(0.13, 0.08, 0.79, 0.032)), r.body(sph(0.13, -0.08, 0.79, 0.032)));
      // Spitze Ohren und eine Mondsichel im Haar
      for (const s of [-1, 1]) m.add('#a9b8ea', undefined, r.head(cap([-0.01, s * 0.25, 1.05], [-0.08, s * 0.38, 1.14], 0.05, 0.008)));
      m.add('#ffd96a', undefined, r.head({ c: [0.12, -0.16, 1.38], r: 0.13, f: (x, y, z) => { const u = x - 0.12, v = y + 0.16, w = z - 1.38; return Math.max(Math.hypot(v, w) - 0.1, Math.abs(u) - 0.028, 0.085 - Math.hypot(v - 0.055, w - 0.045)); } }));
      if (front) return;
      // Angel mit leuchtendem Stern
      const h: P3 = [0.12, -0.27, 0.5], e: P3 = [0.34, -0.42, 1.52]; m.add('#c9a0f0', undefined, cap([0.05, -0.23, 0.14], h, 0.024), cap(h, e, 0.024, 0.014)); const x = e[0] + 0.03, y = e[1] - 0.02, z = 0.95 + t * 0.04; m.add('#eef0ff', undefined, cap(e, [x, y, z + 0.07], 0.01));
      const pts: Shape[] = Array.from({ length: 5 }, (_, i) => { const a = PI / 2 + (i * 2 * PI) / 5; return cap([x, y, z], [x + cos(a) * 0.07, y - cos(a) * 0.07, z + sin(a) * 0.1], 0.045, 0.012); }); m.add('#ffe27a', undefined, ...pts); m.add('#fffbe0', undefined, sph(x + 0.03, y + 0.02, z, 0.03));
    },
  },
};
/** Malt Gesichtspunkte in das fertige Bild. */
function build(id: SpiritName, t: number, front: boolean, hand: boolean): { m: Model; r: Rig } {
  const L = LOOKS[id], p = pose('idle', 0); p.bob += t * 0.008; if (hand && id === 'nox') p.hands[1] = [0.12, -0.27, 0.5];
  const r = new Rig(p), m = new Model(), add = m.add.bind(m), dyed = Object.create(m) as Model; dyed.add = ((c: string, ...q: unknown[]) => (add as (...a: unknown[]) => unknown)(c.startsWith('#') ? c : L.pal[c as Slot] ?? '#ff00ff', ...q)) as Model['add'];
  for (const l of L.layers) LAYERS[l](dyed, r); L.extra(m, r, t, front); return { m, r };
}
/** Bildpunkte des Gesichts landen über der Figur, aber nur auf der Haut. */
function withFace(m: Model, b: Buffer, pal: Pal, face: (dot: (x: number, y: number, slot: Slot, lvl: number) => void) => void): Sprite {
  const over = new Map<number, readonly number[]>(), skin = m.mats.indexOf(pal.skin!);
  face((x, y, slot, lvl) => { const k = y * b.w + x; if (x < 0 || y < 0 || x >= b.w || y >= b.h || b.mat[k] !== skin) return; over.set(k, ramp(pal[slot] ?? '#7cc4d8')[lvl]); });
  return paint(m, b, 0.14, over);
}
export function spiritFrame(id: SpiritName, i: number, d: number): Sprite {
  const t = sin((i / 4) * 2 * PI), { m, r } = build(id, t, false, true), w = 72, h = 72, ox = 36, oy = 58, b = render(m, { w, h, ox, oy, rot: TURN[d], shadow: false, ao: false, scale: PS, flat: TILT }), pal = LOOKS[id].pal, lift = LOOKS[id].lift + (LOOKS[id].lift ? Math.round(t) : 0);
  const s = withFace(m, b, pal, (dot) => { if (d > 3 && d < 7) return; const p = r.headPt([0.24, 0, 1.075]), a = TURN[d], ey = Math.round(oy + p[0] * sin(a) * sin(TILT) * PS - p[2] * cos(TILT) * PS) - 1, cx = ox + p[0] * cos(a) * PS; smallFace('smile', i === 3, d, d < 3 ? Math.floor(cx) : Math.round(cx), ey, dot); });
  return { ...s, oy: s.oy + lift };
}
export const SPIRIT_FACES: Face[] = ['smile', 'laugh', 'neutral', 'surprised', 'sad'];
/** Großes Brustbild, etwas weiter als bei den Dorfleuten, damit Flügel und Krone Platz haben. */
export function spiritPortrait(id: SpiritName, mood: Face): Sprite {
  const w = 96, h = 96, k = PORTRAIT.scale, { m, r } = build(id, 0.3, true, false), oy = 96 + Math.round(0.5 * k), ox = 48, b = render(m, { w, h, ox, oy, rot: PI / 2, shadow: false, ao: false, scale: k, flat: 0.12 });
  const p = r.headPt([0.25, 0, 1.085]), ey = Math.round(oy + p[0] * sin(0.12) * k - p[2] * cos(0.12) * k);
  return withFace(m, b, LOOKS[id].pal, (dot) => bigFace(mood, false, ox, ey, dot));
}
