import { doorOf, FAVOURITE, floorOf, GREENHOUSE, houseById, isHome, roomById, sizeOf, SPOTS, WORLD_H, WORLD_W, type Furn, type Room, type Seat } from '@fc/content';
import { feastBlocked } from './feast';
import { blocked, gone, homeFurn, homeId, isRipe, kidStage, mineLayout, shaftAt, type SaveState } from '@fc/rules';

/** Ein Ort, an dem man herumlaufen kann: die Außenkarte, ein Innenraum oder eine Ebene der Mine. */
export interface Place { id: string; kind: 'welt' | 'raum' | 'mine'; w: number; h: number; room?: Room; level?: number; seed?: number; blocked(s: SaveState, x: number, y: number): boolean }
/** Wohnhaus und Stall wachsen mit ihrer Ausbaustufe */
export const roomIdOf = (s: SaveState, house: string) => (house === 'haus' ? homeId(s) : house);
export const houseOfRoom = (room: string) => (room.startsWith('haus') ? 'haus' : room);
/** Wiege und Kinderbett stehen im Kinderzimmer des großen Hauses */
export const cribs = (s: SaveState): Furn[] => [...s.social.kids.map((k) => (kidStage(s, k) === 'kind' ? 'kinderbett' : 'wiege')), ...(s.social.expect !== null ? ['wiege'] : [])].slice(0, 2).map((art, i) => { const [x, y] = roomById.get('haus3')!.cribs![i]!, [w, h] = sizeOf(art); return { art, x, y, w, h, use: `kind${i}` }; });
export const furnOf = (s: SaveState, r: Room): Furn[] => (r.id === 'haus3' ? [...homeFurn(s, r.id), ...cribs(s)] : isHome(r.id) ? homeFurn(s, r.id) : r.furn);
export const furnAt = (s: SaveState, r: Room, x: number, y: number) => furnOf(s, r).find((f) => !f.flat && x >= f.x && x < f.x + f.w && y <= f.y && y > f.y - f.h);

/** Blickrichtung eines Sitzplatzes auf dieser Kachel, sonst null. Stühle und Sessel geben sie vor, Hocker haben keine Lehne: Dort gilt der Sitzplan der Bewohner. */
export function seatAt(s: SaveState, r: Room, x: number, y: number): Seat[2] | null {
  const f = furnAt(s, r, x, y), art = f && /^(?:(?:stuhl|sessel)-([vhrl])|hocker)(?:\/|$)/.exec(f.art); if (!art) return null;
  if (art[1]) return ({ v: 'down', h: 'up', r: 'right', l: 'left' } as const)[art[1] as 'v' | 'h' | 'r' | 'l'];
  return [...r.seats, ...Object.values(FAVOURITE[houseOfRoom(r.id)] ?? {})].find((q) => q[0] === x && q[1] === y)?.[2] ?? 'down';
}
const WORLD: Place = { id: 'welt', kind: 'welt', w: WORLD_W, h: WORLD_H, blocked: (s, x, y) => blocked(s, x, y) || feastBlocked(s, x, y) };
const cache = new Map<string, Place>();
export function placeOf(s: SaveState, id: string): Place {
  if (id === 'welt') return WORLD;
  if (id.startsWith('mine:')) {
    const level = Number(id.slice(5)), seed = s.mine.seed, l = mineLayout(seed, level), pond = new Set(l.pond.map((p) => p.join()));
    return { id, kind: 'mine', w: l.w, h: l.h, level, seed, blocked: (q, x, y) => !l.open[y]?.[x] || pond.has(`${x},${y}`) || l.rocks.some((r) => r.x === x && r.y === y && !gone(q, `r${r.i}`, level)) || (l.chest?.[0] === x && l.chest[1] === y) };
  }
  const old = cache.get(id); if (old) return old; const room = roomById.get(id)!;
  const p: Place = { id, kind: 'raum', w: room.w, h: room.h, room, blocked: (q, x, y) => { if (y === room.h) return x !== room.door; if (!floorOf(room, x, y)) return true; const t = id === 'gewaechshaus' ? q.farm.tiles[`g:${x},${y}`]?.crop : undefined; return !!furnAt(q, room, x, y) || t?.id === 'hopfen' || t?.id === 'traube' || t?.id === 'erbse'; } };
  cache.set(id, p); return p;
}
export const inGreenhouse = (p: Place, x: number, y: number) => p.id === 'gewaechshaus' && x >= GREENHOUSE.x && y >= GREENHOUSE.y && x < GREENHOUSE.x + GREENHOUSE.w && y < GREENHOUSE.y + GREENHOUSE.h;
/** Kachel vor der Haustür */
export const outsideOf = (room: string): [number, number] => { const h = houseById.get(houseOfRoom(room)); return h ? doorOf(h) : SPOTS.dorfplatz!; };
export const shaft = (s: SaveState) => shaftAt(s);
export { isRipe };
