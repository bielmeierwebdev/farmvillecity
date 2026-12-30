import type { Look } from '@fc/rules';
import stufen from './farbstufen.json';

/** Maße der Figurenbögen, wie figuren/grob/bogen.mjs sie schreibt: Spalten 0 bis 3 laufen, 4 steht, 5 blinzelt. `foot` ist die Reihe, auf der die Figur steht. */
export const FIGURE = { w: 24, h: 36, cols: 6, foot: 34.5 } as const;
export const sheetKey = (l: Look) => `figur-${l.hair}-${l.cut}-${l.skin}-${l.hairColor}-${l.top}-${l.pants}`;
export const sheetUrl = (l: Look) => `/assets/figuren/spieler-${l.hair}-${l.cut}.png`;
const PARTS = ['skin', 'hairColor', 'top', 'pants'] as const, key = ([r, g, b]: number[]) => (r! << 16) | (g! << 8) | b!;
/** Welche Grundfarbe durch welche ersetzt wird. Die Stufen zu jeder wählbaren Farbe berechnet tools/assets. */
export function swaps(look: Look): Map<number, number[]> {
  const map = new Map<number, number[]>();
  for (const p of PARTS) { const to = (stufen[p] as Record<string, number[][]>)[look[p]] ?? stufen.grund[p]; stufen.grund[p].forEach((c, i) => map.set(key(c), to[i]!)); }
  return map;
}
/** Färbt den Bogen der Spielfigur um. Farben, die nicht wählbar sind, etwa Augen und Stiefel, bleiben. */
export function recolor(img: CanvasImageSource & { width: number; height: number }, look: Look): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0);
  const map = swaps(look), d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const q = map.get((p[i]! << 16) | (p[i + 1]! << 8) | p[i + 2]!); if (q) { p[i] = q[0]!; p[i + 1] = q[1]!; p[i + 2] = q[2]!; } } g.putImageData(d, 0, 0); return c;
}
