/** Farbrampen und Konturen. Generator und Client nutzen denselben Code, damit Welt und Avatare zusammenpassen. */
export type RGB = [number, number, number];
export const LEVELS = 7; // 0 = Kontur, 1..6 = Schatten bis Licht

const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
export const hexRgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;

function toOklch([r, g, b]: RGB): [number, number, number] {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, bb), Math.atan2(bb, a)];
}
function fromOklch(L: number, C: number, h: number): RGB {
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}
/** Kräftige Farben: mehr Sättigung, etwas mehr Kontrast */
export const vivid = (c: RGB): RGB => { const g = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; return c.map((v) => Math.max(0, Math.min(255, Math.round((g + (v - g) * 1.32 - 128) * 1.06 + 131)))) as RGB; };
const cache = new Map<string, RGB[]>();
/** Sieben Stufen um die Grundfarbe (Stufe 4). Schatten wandern ins Violette, Lichter ins Gelbe. */
export function ramp(hex: string): RGB[] {
  let r = cache.get(hex);
  if (r) return r;
  const [L, C, h] = toOklch(hexRgb(hex));
  const toward = (t: number, k: number) => { let d = t - h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return h + d * k; };
  r = [
    fromOklch(L * 0.42, C * 0.75, toward(-0.9, 0.3)), fromOklch(L * 0.6, C * 0.9, toward(-0.9, 0.2)), fromOklch(L * 0.74, C, toward(-0.9, 0.12)),
    fromOklch(L * 0.88, C * 1.04, toward(-0.9, 0.05)), fromOklch(L, C, h),
    fromOklch(L + (1 - L) * 0.28, C * 0.95, toward(1.75, 0.1)), fromOklch(L + (1 - L) * 0.52, C * 0.8, toward(1.75, 0.16)),
  ].map((c) => vivid(c as RGB));
  cache.set(hex, r);
  return r;
}
/**
 * Zeichenpuffer: je Pixel Material (0 = leer), Stufe und Tiefe (kleiner = näher).
 * Ergebnis ist RGBA mit farbiger Außenkontur und dunklen Tiefenkanten.
 */
export function finish(w: number, h: number, mat: Uint8Array, lvl: Uint8Array, depth: Float32Array, ramps: RGB[][], edge: number, out: Uint8ClampedArray | Uint8Array) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, o = i * 4;
    let m = mat[i], l = lvl[i];
    const N = y > 0 ? i - w : -1, S = y < h - 1 ? i + w : -1, W = x > 0 ? i - 1 : -1, E = x < w - 1 ? i + 1 : -1;
    if (!m) {
      const n = S >= 0 && mat[S] ? S : W >= 0 && mat[W] ? W : E >= 0 && mat[E] ? E : N >= 0 && mat[N] ? N : -1;
      if (n < 0) { out[o + 3] = 0; continue; }
      m = mat[n]; l = 0;
    } else {
      for (const k of [N, S, W, E]) if (k >= 0 && mat[k] && depth[i] - depth[k] > edge) { l = Math.max(0, l - 2); break; }
    }
    const c = ramps[m][l];
    out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = 255;
  }
}
/** Farbfächer der Avatar-Schichten. */
export const SLOTS = ['', 'skin', 'hair', 'eye', 'white', 'mouth', 'blush', 'top', 'top2', 'bottom', 'shoes', 'sole', 'hat', 'hat2', 'acc', 'acc2', 'wood', 'metal', 'tool', 'leaf'] as const;
export type Slot = (typeof SLOTS)[number];
/** Kleine Figur in der Welt. Das Blatt hat acht Zeilen, Richtung 1 kommt auf uns zu, dann im Uhrzeigersinn. */
export const AVATAR_FRAME = { w: 48, h: 52, ox: 24, oy: 45, depthRange: 2.4 };
export const AVATAR_ROWS = 8;
/** Brustbild für Gespräche und Profil. Spalte 1 blinzelt. */
export const PORTRAIT = { w: 64, h: 64, ox: 32, oy: 107, cols: 2, scale: 60, depthRange: 2.4 };
export const ANIMS = { idle: [0, 4], walk: [4, 8], hoe: [12, 6], water: [18, 4], harvest: [22, 4], wave: [26, 4], sit: [30, 1], use: [31, 2], fish: [33, 4], hammer: [37, 4] } as const satisfies Record<string, readonly [number, number]>;
export type AnimName = keyof typeof ANIMS;
export const FRAMES_PER_DIR = 41;

/** Setzt Avatar-Schichten (R = Farbfach, G = Stufe, B = Tiefe) per Tiefenvergleich zusammen und färbt sie ein. */
export function composeLayers(w: number, h: number, layers: ArrayLike<number>[], colors: Partial<Record<Slot, string>>, out: Uint8ClampedArray | Uint8Array, /** Tiefensprung, ab dem eine Kante dunkel wird */ edge = 21) {
  const mat = new Uint8Array(w * h), lvl = new Uint8Array(w * h), depth = new Float32Array(w * h).fill(1e9);
  for (const L of layers) for (let i = 0, o = 0; i < mat.length; i++, o += 4) if (L[o + 3] && L[o + 2] < depth[i]) { mat[i] = L[o]; lvl[i] = L[o + 1]; depth[i] = L[o + 2]; }
  finish(w, h, mat, lvl, depth, SLOTS.map((s) => (s ? ramp(colors[s] ?? '#ff00ff') : [])), edge, out);
}
