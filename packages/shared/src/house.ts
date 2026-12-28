import { footprint, objectDef, type FarmObject, type ObjectKind } from './objects';
import { Occupancy, terrainAt } from './map';
import { planOf, roomMask, wallFor, type Home } from './rooms';
import { key } from './state';

/** Einrichtung des Hauses. Möbel sind gewöhnliche Objekte mit der Kategorie `home`. */
export type Furniture = Record<string, FarmObject>;
export const isFurniture = (k: ObjectKind) => objectDef(k).category === 'home';
export const layerOf = (k: ObjectKind) => objectDef(k).layer ?? 'floor';
/** So heißt ein eingelagertes Möbelstück im Inventar. */
export const boxKey = (k: ObjectKind) => `home_${k}`;
export const MAX_FURNITURE = 160;

/** Belegung im Haus. Teppiche und Wandschmuck versperren keinen Weg. */
export function houseOcc(f: Furniture, mask: number): Occupancy {
  const m = new Occupancy(); m.land = mask;
  for (const o of Object.values(f)) if (layerOf(o.kind) === 'floor') { const [w, h] = footprint(o.kind, o.rot); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) m.set(key(o.x + i, o.y + j), o); }
  return m;
}
/** Passt das Möbelstück hierhin? Durchgänge und die Fußmatte bleiben frei. */
export function canFurnish(f: Furniture, mask: number, kind: ObjectKind, x: number, y: number, rot: number, ignore?: string): boolean {
  const layer = layerOf(kind), [w, h] = footprint(kind, rot), taken = new Set<string>(), spot = (a: number, b: number, r: number) => (layer === 'wall' ? `${a},${b}:${r % 2}` : key(a, b));
  for (const o of Object.values(f)) {
    if (o.id === ignore || layerOf(o.kind) !== layer) continue;
    const [a, b] = footprint(o.kind, o.rot); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) taken.add(spot(o.x + i, o.y + j, o.rot));
  }
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const X = x + i, Y = y + j; if (taken.has(spot(X, Y, rot))) return false;
    if (layer === 'wall') { if (!wallFor(X, Y, rot % 2, mask)) return false; continue; }
    if (terrainAt(X, Y, 'house', mask) !== 'floor' || (layer === 'floor' && planOf(mask).free.has(key(X, Y)))) return false;
  }
  return true;
}
/** Möbel, die nach einem Umbau nicht mehr an ihren Platz passen. */
export const misfits = (f: Furniture, mask: number) => Object.values(f).filter((o) => !canFurnish(f, mask, o.kind, o.x, o.y, o.rot, o.id));

/** Gemütlichkeit: Vielfalt zählt mehr als Menge. */
export interface Comfort { points: number; stars: number; next: number | null }
export const COMFORT_STARS = [0, 90, 200, 360, 580];
export function comfortOf(f: Furniture, h: Pick<Home, 'rooms' | 'look'>): Comfort {
  const n = new Map<ObjectKind, number>(); for (const o of Object.values(f)) n.set(o.kind, (n.get(o.kind) ?? 0) + 1);
  let points = h.rooms.length * 30 + Object.keys(h.look).length * 8;
  for (const [k, c] of n) { const d = objectDef(k); points += 6 + Math.min(18, Math.floor((d.price ?? 0) / 20)) + (d.gems ? 24 : 0) + Math.min(4, c - 1) * 2; }
  const stars = COMFORT_STARS.filter((e) => points >= e).length;
  return { points, stars, next: COMFORT_STARS[stars] ?? null };
}
/** Wer im eigenen Bett ausschläft, startet erholt in den Tag. */
export const restCoins = (stars: number) => 5 + stars * 5;

/** Erste Einrichtung, damit niemand in ein leeres Haus zieht. */
export const STARTER_HOME: Omit<FarmObject, 'id'>[] = ([
  ['bed', 12, 12, 0], ['wardrobe', 16, 12, 0], ['floor_lamp', 18, 12, 0], ['side_table', 17, 15, 0], ['chair', 16, 15, 1], ['rug_round', 13, 14, 0], ['house_plant', 12, 17, 0],
  ['window', 13, 12, 0], ['picture_farm', 14, 12, 0], ['window', 12, 15, 1],
] as [ObjectKind, number, number, number][]).map(([kind, x, y, rot]) => ({ kind, x, y, rot, ...(objectDef(kind).use === 'lamp' ? { on: true } : {}) }));
export const homeMask = (h: Pick<Home, 'rooms'>) => roomMask(h.rooms);

/** Platz auf einem Möbelstück oder einer Bank: Stelle, Blickrichtung und wie die Figur dort gezeigt wird. */
export interface Seat { x: number; y: number; dir: number; bias: number; lift: number; /** nur Oberkörper zeigen, etwa unter der Bettdecke */ half: boolean }
export const SEATS = new Set<string>(['sit', 'sleep', 'bath']);
const FACING = [2, 0, 6, 4];
export function seatOn(o: Pick<FarmObject, 'kind' | 'x' | 'y' | 'rot'>, px: number, py: number): Seat {
  const d = objectDef(o.kind), r = (d.rots ?? 1) > 1 ? o.rot % 4 : 0, [w, h] = footprint(o.kind, o.rot), side = r % 2 === 1, dir = FACING[r];
  const long = side ? h : w, along = side ? py - o.y : px - o.x, u = long > 1 ? Math.max(0.55, Math.min(long - 0.55, along)) : 0.5;
  if (d.use === 'sleep') return { x: side ? o.x + 0.72 : o.x + u, y: side ? o.y + u : o.y + 0.72, dir, bias: 1.6, lift: -5, half: true };
  if (d.use === 'bath') return { x: side ? o.x + 0.5 : o.x + 0.6, y: side ? o.y + 0.6 : o.y + 0.5, dir, bias: 1.6, lift: -5, half: true };
  return { x: side ? o.x + 0.52 : o.x + u, y: side ? o.y + u : o.y + 0.52, dir, bias: r > 1 ? -0.6 : 0.9, lift: d.lift ?? 1, half: false };
}
