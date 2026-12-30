import { doorOf, GREENHOUSE, houseById, roomById, SPOTS, WORLD_H, WORLD_W, type Furn, type Room } from '@fc/content';
import { feastBlocked } from './feast';
import { blocked, gone, isRipe, kidStage, mineLayout, shaftAt, type SaveState } from '@fc/rules';

/** Ein Ort, an dem man herumlaufen kann: die Außenkarte, ein Innenraum oder eine Ebene der Mine. */
export interface Place { id: string; kind: 'welt' | 'raum' | 'mine'; w: number; h: number; room?: Room; level?: number; seed?: number; blocked(s: SaveState, x: number, y: number): boolean }
/** Wohnhaus und Stall wachsen mit ihrer Ausbaustufe */
export const roomIdOf = (s: SaveState, house: string) => { const t = s.farm.buildings.haus ?? 1; return house === 'haus' && t > 1 ? `haus${Math.min(3, t)}` : house; };
export const houseOfRoom = (room: string) => (room.startsWith('haus') ? 'haus' : room);
export const coverOf = (f: Furn) => { const w = f.w ?? 1, x = f.x - Math.floor(w / 2); return { x, w, h: f.art === 'bett' || f.art === 'doppelbett' ? 3 : f.art === 'kinderbett' ? 2 : 1 }; };
/** Plätze für Wiege und Kinderbett im großen Haus */
const CRIBS = [[1, 6], [15, 3]] as const;
export const cribs = (s: SaveState): Furn[] => [...s.social.kids.map((k) => (kidStage(s, k) === 'kind' ? 'kinderbett' : 'wiege')), ...(s.social.expect !== null ? ['wiege'] : [])].slice(0, 2).map((art, i) => ({ art, x: CRIBS[i]![0], y: CRIBS[i]![1], w: 2, use: `kind${i}` }));
export const furnOf = (s: SaveState, r: Room): Furn[] => (r.id === 'haus3' ? [...r.furn, ...cribs(s)] : r.furn);
export const furnAt = (s: SaveState, r: Room, x: number, y: number) => furnOf(s, r).find((f) => { if (f.flat) return false; const c = coverOf(f); return x >= c.x && x < c.x + c.w && y <= f.y && y > f.y - c.h; });

const WORLD: Place = { id: 'welt', kind: 'welt', w: WORLD_W, h: WORLD_H, blocked: (s, x, y) => blocked(s, x, y) || feastBlocked(s, x, y) };
const cache = new Map<string, Place>();
export function placeOf(s: SaveState, id: string): Place {
  if (id === 'welt') return WORLD;
  if (id.startsWith('mine:')) {
    const level = Number(id.slice(5)), seed = s.mine.seed, l = mineLayout(seed, level), pond = new Set(l.pond.map((p) => p.join()));
    return { id, kind: 'mine', w: l.w, h: l.h, level, seed, blocked: (q, x, y) => !l.open[y]?.[x] || pond.has(`${x},${y}`) || l.rocks.some((r) => r.x === x && r.y === y && !gone(q, `r${r.i}`, level)) || (l.chest?.[0] === x && l.chest[1] === y) };
  }
  const old = cache.get(id); if (old) return old; const room = roomById.get(id)!;
  const p: Place = { id, kind: 'raum', w: room.w, h: room.h, room, blocked: (q, x, y) => { if (y === room.h) return x !== room.door; if (x < 0 || y < 0 || x >= room.w || y > room.h) return true; const t = id === 'gewaechshaus' ? q.farm.tiles[`g:${x},${y}`]?.crop : undefined; return !!furnAt(q, room, x, y) || t?.id === 'hopfen' || t?.id === 'traube' || t?.id === 'erbse'; } };
  cache.set(id, p); return p;
}
export const inGreenhouse = (p: Place, x: number, y: number) => p.id === 'gewaechshaus' && x >= GREENHOUSE.x && y >= GREENHOUSE.y && x < GREENHOUSE.x + GREENHOUSE.w && y < GREENHOUSE.y + GREENHOUSE.h;
/** Kachel vor der Haustür */
export const outsideOf = (room: string): [number, number] => { const h = houseById.get(houseOfRoom(room)); return h ? doorOf(h) : SPOTS.dorfplatz!; };
export const shaft = (s: SaveState) => shaftAt(s);
export { isRipe };
