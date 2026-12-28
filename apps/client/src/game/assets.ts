import { avatarColors, avatarLayers, swapsOf, type Avatar, type Face, type ObjectKind, type Paintwork } from '@fl/shared';
import { AVATAR_FRAME as F, composeLayers, FRAMES_PER_DIR, ramp } from '@fl/shared/pixel';

export interface Atlas { size: [number, number]; frames: Record<string, [x: number, y: number, w: number, h: number, ox: number, oy: number]>; meta: Record<string, { lights?: [number, number, number][]; smoke?: [number, number] }> }
const img = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
let atlas: Promise<{ json: Atlas; img: HTMLImageElement; /** Bildblatt, auf dem dieses Bild liegt */ sheet: (frame: string) => HTMLImageElement }> | null = null;
const read = (n: string) => Promise.all([fetch(`/assets/${n}.json`).then((r) => r.json() as Promise<Atlas>), img(`/assets/${n}.png`)]);
export const loadAtlas = () => (atlas ??= Promise.all([read('world'), read('house'), read('land')]).then((l) => ({ json: { ...l[0][0], frames: Object.assign({}, ...l.map(([a]) => a.frames)) }, img: l[0][1], sheet: (f) => (l.find(([a]) => a.frames[f]) ?? l[0])[1] })));

const layers = new Map<string, Promise<ImageData>>();
const layer = (n: string) => {
  let p = layers.get(n);
  if (!p) {
    p = img(`/assets/avatar/${n}.png`).then((i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); });
    layers.set(n, p);
  }
  return p;
};
/** Setzt einen Ausschnitt des Avatar-Sheets zusammen (Spalten = Bilder, Zeilen = Richtungen). */
export async function composeAvatar(a: Avatar, col = 0, cols = FRAMES_PER_DIR, row = 0, rows = 8, face: Face = a.face): Promise<HTMLCanvasElement> {
  const ls = await Promise.all(avatarLayers(a, face).map(layer)), w = cols * F.w, h = rows * F.h, full = ls[0].width;
  const cut = cols === FRAMES_PER_DIR && rows === 8 ? ls.map((l) => l.data) : ls.map((l) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) { const o = ((row * F.h + y) * full + col * F.w) * 4; d.set(l.data.subarray(o, o + w * 4), y * w * 4); }
    return d;
  });
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const out = new ImageData(w, h);
  composeLayers(w, h, cut, avatarColors(a), out.data);
  c.getContext('2d')!.putImageData(out, 0, 0);
  return c;
}

/** Streicht ein Bild neu: Jede Stufe der alten Farbrampe wird zur selben Stufe der neuen. */
export function repaint(g: CanvasRenderingContext2D, w: number, h: number, kind: ObjectKind, look: Paintwork | null | undefined) {
  const map = new Map<number, readonly number[]>(); for (const [a, b] of swapsOf(kind, look)) { const to = ramp(b); ramp(a).forEach(([r, gr, bl], i) => map.set((r << 16) | (gr << 8) | bl, to[i])); }
  if (!map.size) return; const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const c = map.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]); if (c) { p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; } }
  g.putImageData(d, 0, 0);
}
