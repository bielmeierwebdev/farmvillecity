import type { Look } from '@fc/rules';
import base from './grundfarben.json';

/** Färbt den Bogen der Spielfigur um: Jede Grundfarbe steht für eine Helligkeitsstufe von Haut, Haar oder Kleidung. */
type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb, mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => Math.round(v * (1 - t) + b[i]! * t)) as Rgb;
const DARK = hex('#1c0c24'), SHADE = hex('#2c1038'), WARM = hex('#fff2b0'), LIGHT = hex('#fffbe8');
/** Stufen von dunkel nach hell. Die Haut hat ihre Grundfarbe ganz oben, alles andere in der Mitte. */
function ramp(c: Rgb, steps: number, top: boolean): Rgb[] {
  if (top) return Array.from({ length: steps }, (_, i) => { const t = 1 - i / (steps - 1); return mix(c, mix(hex('#8c2c2c'), SHADE, t), t * 0.72); });
  const mid = steps === 6 ? 3 : 2; return Array.from({ length: steps }, (_, i) => (i < mid ? mix(c, i === 0 ? DARK : SHADE, ((mid - i) / mid) * 0.74) : i === mid ? c : mix(c, i === mid + 1 ? WARM : LIGHT, 0.3 * (i - mid))));
}
export const sheetKey = (l: Look) => `figur-${l.hair}-${l.cut}-${l.skin}-${l.hairColor}-${l.top}-${l.pants}`;
export const sheetUrl = (l: Look) => `/assets/welt/spieler-${l.hair}-${l.cut}.png`;
export function recolor(img: CanvasImageSource & { width: number; height: number }, look: Look): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0);
  const map = new Map<number, Rgb>(), add = (from: number[][], to: Rgb[]) => from.forEach((f, i) => map.set((f[0]! << 16) | (f[1]! << 8) | f[2]!, to[i]!));
  add(base.haut, ramp(hex(look.skin), base.haut.length, true)); add(base.haar, ramp(hex(look.hairColor), base.haar.length, false)); add(base.hemd, ramp(hex(look.top), base.hemd.length, false)); add(base.hose, ramp(hex(look.pants), base.hose.length, false));
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const q = map.get((p[i]! << 16) | (p[i + 1]! << 8) | p[i + 2]!); if (q) { p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } } g.putImageData(d, 0, 0); return c;
}
