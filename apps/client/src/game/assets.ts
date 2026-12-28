import { avatarColors, avatarLayers, type Avatar, type Face } from '@fl/shared';
import { AVATAR_FRAME as F, composeLayers, FRAMES_PER_DIR } from '@fl/shared/pixel';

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
