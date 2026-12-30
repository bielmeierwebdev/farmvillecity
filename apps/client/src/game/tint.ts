import { START_LOOK, type Kid, type Look } from '@fc/rules';
import stufen from './farbstufen.json';
import plan from './haltungen.json';

/** Maße der Figurenbögen: Reihen vorn, hinten, links, rechts. Kinder haben 6 Spalten (0 bis 3 laufen, 4 steht, 5 blinzelt), Bewohner zusätzlich zwei im Sitzen, die Spielfigur zusätzlich eine je Haltung. `foot` ist die Reihe, auf der die Figur steht. */
export const FIGURE = { w: 24, h: 36, cols: 6, foot: 34.5 } as const;
export const PEOPLE_COLS = 8;
export const COLS = plan.spalten.length;
/** Spalte einer Haltung, Namen wie in figuren/grob/haltungen.mjs */
export const column = (name: string) => { const i = plan.spalten.indexOf(name); if (i < 0) throw new Error(`Haltung fehlt: ${name}`); return i; };
/** Mitte zwischen den Händen im Einzelbild. row wie im Bogen */
export function handAt(name: string, row: number): [number, number] { const l = (plan.haende as unknown as Record<string, [number, number][][]>)[name]![row]!; return [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length]; }

export const sheetKey = (l: Look) => `figur-${l.hair}-${l.cut}-${l.hat}-${l.extra}-${l.skin}-${l.hairColor}-${l.top}-${l.pants}`;
/** Teile der Figur von unten nach oben: Adresse des Bogens und Schicht darin */
export const layers = (l: Look): { url: string; block: number }[] => (plan.folge as [string, number][]).flatMap(([art, block]) => { const id = l[art as 'cut' | 'hair' | 'hat' | 'extra']; return id === 'ohne' ? [] : [{ url: `/assets/figuren/${art}-${id}.png`, block }]; });
const PARTS = ['skin', 'hairColor', 'top', 'pants'] as const, key = ([r, g, b]: number[]) => (r! << 16) | (g! << 8) | b!;
/** Hüte enthalten diese Farbe dort, wo sie Haare verdecken: Der Pixel darunter wird leer. */
export const ERASE = 0xff00fe;
/** Welche Grundfarbe durch welche ersetzt wird. Die Stufen zu jeder wählbaren Farbe berechnet tools/assets. */
export function swaps(look: Look): Map<number, number[]> {
  const map = new Map<number, number[]>();
  for (const p of PARTS) { const to = (stufen[p] as Record<string, number[][]>)[look[p]] ?? stufen.grund[p]; stufen.grund[p].forEach((c, i) => map.set(key(c), to[i]!)); }
  return map;
}
/** Legt Schichten übereinander und färbt sie um. Farben, die nicht wählbar sind, etwa Augen und Stiefel, bleiben. */
export function compose(list: { width: number; data: ArrayLike<number>; top: number }[], look: Look, x: number, y: number, w: number, h: number): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(w * h * 4), map = swaps(look);
  for (const { width, data, top } of list) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const s = ((top + y + j) * width + x + i) * 4, d = (j * w + i) * 4; if (!data[s + 3]) continue; const c = (data[s]! << 16) | (data[s + 1]! << 8) | data[s + 2]!; if (c === ERASE) { out[d + 3] = 0; continue; }
    const q = map.get(c); out[d] = q ? q[0]! : data[s]!; out[d + 1] = q ? q[1]! : data[s + 1]!; out[d + 2] = q ? q[2]! : data[s + 2]!; out[d + 3] = 255;
  }
  return out;
}
const images = new Map<string, Promise<ImageData>>();
function pixels(url: string): Promise<ImageData> {
  let p = images.get(url); if (p) return p;
  p = new Promise<ImageData>((ok, no) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0); ok(g.getImageData(0, 0, c.width, c.height)); }; img.onerror = () => { images.delete(url); no(new Error(`Bild fehlt: ${url}`)); }; img.src = url; });
  images.set(url, p); return p;
}
/** Zeichnet einen Ausschnitt der Figur, ohne Angabe den ganzen Bogen */
export async function sheet(look: Look, x = 0, y = 0, w: number = COLS * FIGURE.w, h: number = 4 * FIGURE.h): Promise<HTMLCanvasElement> {
  const l = layers(look), data = await Promise.all(l.map((q) => pixels(q.url))), c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d')!.putImageData(new ImageData(compose(data.map((d, i) => ({ width: d.width, data: d.data, top: l[i]!.block * 4 * FIGURE.h })), look, x, y, w, h), w, h), 0, 0); return c;
}
/** Bögen der Kinder: krabbelnd und laufend 6 Spalten und 4 Reihen, der Säugling schläft (0) oder schaut (1), je 10 x 7 */
export type KidArt = 'saeugling' | 'krabbel' | Kid['hair'];
export const kidLook = (k: Pick<Kid, 'skin' | 'hairColor' | 'top'>): Look => ({ ...START_LOOK, skin: k.skin, hairColor: k.hairColor, top: k.top });
export async function kidSheet(art: KidArt, look: Look, x = 0, y = 0, w: number = FIGURE.cols * FIGURE.w, h: number = 4 * FIGURE.h): Promise<HTMLCanvasElement> {
  const d = await pixels(`/assets/figuren/kind-${art}.png`), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(new ImageData(compose([{ width: d.width, data: d.data, top: 0 }], look, x, y, w, h), w, h), 0, 0); return c;
}
