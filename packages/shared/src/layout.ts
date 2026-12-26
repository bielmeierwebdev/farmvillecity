import { hash } from './config';
import { terrainAt, type Area } from './map';
import { footprint, type FarmObject, type ObjectKind } from './objects';
import { key } from './state';

export type Spots = [ObjectKind, number, number][];
/** Baukasten für die gemeinsamen Gebiete: setzt nur, wo der Boden passt und noch frei ist. */
export function layout(area: Area, prefix: string) {
  const out: Record<string, FarmObject> = {}, used = new Set<string>();
  const put = (kind: ObjectKind, x: number, y: number, rot = 0): boolean => {
    const [w, h] = footprint(kind, rot), tiles: string[] = [], wet = ['jetty', 'boat', 'cutter', 'buoy'].includes(kind), fits = (t: string) => (wet ? t === 'water' : t === 'grass' || t === 'sand');
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = key(x + i, y + j); if (used.has(k) || !fits(terrainAt(x + i, y + j, area))) return false; tiles.push(k); }
    tiles.forEach((t) => used.add(t));
    const id = `${prefix}_${kind}_${x}_${y}`;
    out[id] = { id, kind, x, y, rot };
    return true;
  };
  const row = (kind: ObjectKind, x0: number, x1: number, y0: number, y1 = y0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(kind, x, y); };
  const all = (l: Spots) => { for (const [k, x, y] of l) put(k, x, y); };
  /** Streut Bewuchs auf freie Kacheln. Bäume stehen nie Ecke an Ecke, deshalb bleibt überall ein Weg. */
  const scatter = (density: number, seed: number, kinds: ObjectKind[], from = 3, to = 28) => {
    const solid = new Set(used);
    for (let x = from; x <= to; x++) for (let y = from; y <= to; y++) {
      if (hash(x, y, seed) > density || terrainAt(x, y, area) !== 'grass') continue;
      let free = true;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const t = terrainAt(x + i, y + j, area); if (solid.has(key(x + i, y + j)) || t === 'water' || t === 'road') free = false; }
      if (free && put(kinds[Math.floor(hash(x, y, seed + 1) * kinds.length)], x, y)) solid.add(key(x, y));
    }
  };
  return { out, put, row, all, scatter };
}
