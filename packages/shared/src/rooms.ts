import type { GoodId } from './goods';

/** Grundriss des Hauses: ein Raster aus drei mal zwei Zimmern. Zwischen den Zimmern liegt je eine Kachel für die Wand. */
export const ROOM_IDS = ['living', 'kitchen', 'bedroom', 'study', 'garden', 'studio'] as const;
export type RoomId = (typeof ROOM_IDS)[number];
export interface RoomDef { name: string; text: string; x: number; y: number; w: number; h: number; coins: number; level: number; /** nötige Ausbaustufe des Hauses */ house: number; items: Partial<Record<GoodId, number>> }
export const ROOMS: Record<RoomId, RoomDef> = {
  living: { name: 'Stube', text: 'Hier fängt alles an.', x: 12, y: 12, w: 7, h: 6, coins: 0, level: 1, house: 0, items: {} },
  kitchen: { name: 'Küche', text: 'Ein heller Anbau rechts neben der Stube.', x: 20, y: 12, w: 5, h: 6, coins: 180, level: 2, house: 0, items: { wood: 10 } },
  bedroom: { name: 'Schlafzimmer', text: 'Ein ruhiges Zimmer hinter der Stube.', x: 12, y: 6, w: 7, h: 5, coins: 420, level: 3, house: 0, items: { wood: 18, stone: 8 } },
  garden: { name: 'Wintergarten', text: 'Links neben der Stube, mit viel Platz für Pflanzen.', x: 6, y: 12, w: 5, h: 6, coins: 900, level: 5, house: 1, items: { wood: 25, stone: 20 } },
  study: { name: 'Bibliothek', text: 'Hinter der Küche, zum Lesen und Tüfteln.', x: 20, y: 6, w: 5, h: 5, coins: 1400, level: 6, house: 1, items: { wood: 35, stone: 25 } },
  studio: { name: 'Atelier', text: 'Hinter dem Wintergarten, zum Malen und Musizieren.', x: 6, y: 6, w: 5, h: 5, coins: 2600, level: 10, house: 2, items: { wood: 50, stone: 40, ore: 6 } },
};
/** Durchgänge zwischen zwei Zimmern. */
const DOORS: [number, number, RoomId, RoomId][] = [[11, 14, 'garden', 'living'], [19, 14, 'living', 'kitchen'], [11, 8, 'studio', 'bedroom'], [19, 8, 'bedroom', 'study'], [8, 11, 'studio', 'garden'], [15, 11, 'bedroom', 'living'], [22, 11, 'study', 'kitchen']];
/** Fußmatte, Ausgang davor und Ankunft im Haus. */
export const MAT = { x: 15, y: 17 }, HOUSE_EXIT = { x: 15, y: 18 }, HOUSE_IN = { x: 15.5, y: 16.5 };
const has = (mask: number, r: RoomId) => r === 'living' || !!(mask & (1 << ROOM_IDS.indexOf(r)));
/** Zimmer als Bitmaske. Die Stube gehört immer dazu. */
export const roomMask = (rooms: readonly RoomId[]) => rooms.reduce((m, r) => m | (1 << ROOM_IDS.indexOf(r)), 1);
export const roomAt = (x: number, y: number): RoomId | undefined => ROOM_IDS.find((r) => { const d = ROOMS[r]; return x >= d.x && y >= d.y && x < d.x + d.w && y < d.y + d.h; });
/** Zimmer, dessen Boden und Tapete auf dieser Kachel gelten, auch in den Durchgängen. */
export const roomNear = (x: number, y: number): RoomId => roomAt(x, y) ?? roomAt(x + 1, y) ?? roomAt(x, y + 1) ?? roomAt(x + 1, y + 1) ?? 'living';
export interface HousePlan {
  /** Kacheln mit Fußboden */ floor: Set<string>;
  /** halbhohe Zwischenwände mit Verbindungen: 1 = -y, 2 = +x, 4 = +y, 8 = -x */ inner: Map<string, number>;
  /** Außenwände hinten. Seite 0 steht an der y-Kante, Seite 1 an der x-Kante der Kachel. `low` gibt den Blick auf ein Zimmer dahinter frei. */ walls: { x: number; y: number; side: 0 | 1; low: boolean }[];
  /** Kacheln, die frei bleiben müssen */ free: Set<string>;
}
const at = (x: number, y: number) => `${x},${y}`, plans = new Map<number, HousePlan>();
export function planOf(mask: number): HousePlan {
  const old = plans.get(mask); if (old) return old;
  const floor = new Set<string>(), split = new Set<string>(), built = ROOM_IDS.filter((r) => has(mask, r)), gaps = DOORS.filter(([, , a, b]) => has(mask, a) && has(mask, b)), free = new Set([at(MAT.x, MAT.y), at(MAT.x, MAT.y - 1)]);
  for (const r of built) { const d = ROOMS[r]; for (let x = d.x; x < d.x + d.w; x++) for (let y = d.y; y < d.y + d.h; y++) floor.add(at(x, y)); }
  for (const x of [11, 19]) for (let y = 6; y < 18; y++) if (y !== 11 && floor.has(at(x - 1, y)) && floor.has(at(x + 1, y))) split.add(at(x, y));
  for (let x = 6; x < 25; x++) if (x !== 11 && x !== 19 && floor.has(at(x, 10)) && floor.has(at(x, 12))) split.add(at(x, 11));
  for (const x of [11, 19]) if ([[x, 10], [x, 12], [x - 1, 11], [x + 1, 11]].filter(([a, b]) => split.has(at(a, b))).length > 1) split.add(at(x, 11));
  split.forEach((k) => floor.add(k));
  for (const [x, y] of gaps) { split.delete(at(x, y)); for (const [a, b] of x === 11 || x === 19 ? [[x - 1, y], [x + 1, y]] : [[x, y - 1], [x, y + 1]]) free.add(at(a, b)); }
  const inner = new Map<string, number>();
  for (const k of split) {
    const [x, y] = k.split(',').map(Number), join = (a: number, b: number, bit: number) => (split.has(at(a, b)) ? bit : 0);
    inner.set(k, join(x, y - 1, 1) | join(x + 1, y, 2) | join(x, y + 1, 4) | join(x - 1, y, 8));
  }
  const walls: HousePlan['walls'] = [], hides = (x: number, y: number) => [1, 2, 3].some((i) => floor.has(at(x - i, y - i)));
  for (const k of floor) { const [x, y] = k.split(',').map(Number); if (!floor.has(at(x, y - 1))) walls.push({ x, y, side: 0, low: hides(x, y) }); if (!floor.has(at(x - 1, y))) walls.push({ x, y, side: 1, low: hides(x, y) }); }
  const plan = { floor, inner, walls, free }; plans.set(mask, plan);
  return plan;
}
/** Was liegt auf dieser Kachel des Hauses? */
export function houseTile(x: number, y: number, mask: number): 'floor' | 'road' | 'forest' {
  if (x === HOUSE_EXIT.x && y === HOUSE_EXIT.y) return 'road';
  const p = planOf(mask), k = at(x, y); return p.floor.has(k) && !p.inner.has(k) ? 'floor' : 'forest';
}
/** Steht an dieser Kachel eine hohe Wand, an die man etwas hängen kann? */
export const wallFor = (x: number, y: number, side: number, mask: number) => !!roomAt(x, y) && planOf(mask).walls.some((w) => w.x === x && w.y === y && w.side === side && !w.low);

/** Tapeten und Böden. Einmal gekauft, lassen sie sich in jedem Zimmer verwenden. */
export interface StyleDef { name: string; price: number; level: number }
export const WALLS = {
  cream: { name: 'Kalkputz', price: 0, level: 1 }, rose: { name: 'Rosenstreifen', price: 60, level: 1 }, sky: { name: 'Himmelblau getäfelt', price: 90, level: 2 }, sage: { name: 'Salbeiblüten', price: 120, level: 2 },
  timber: { name: 'Holzpaneele', price: 160, level: 3 }, sun: { name: 'Sonnengelbe Punkte', price: 160, level: 3 }, brick: { name: 'Ziegelwand', price: 220, level: 4 }, night: { name: 'Sternennacht', price: 320, level: 6 },
} as const satisfies Record<string, StyleDef>;
export const FLOORS = {
  oak: { name: 'Eichendielen', price: 0, level: 1 }, walnut: { name: 'Nussbaumdielen', price: 70, level: 1 }, checker: { name: 'Küchenfliesen', price: 100, level: 2 }, terracotta: { name: 'Terrakotta', price: 120, level: 2 },
  parquet: { name: 'Fischgrätparkett', price: 180, level: 3 }, moss: { name: 'Moosgrüner Teppich', price: 160, level: 3 }, flagstone: { name: 'Steinplatten', price: 220, level: 4 }, plum: { name: 'Pflaumenteppich', price: 260, level: 6 },
} as const satisfies Record<string, StyleDef>;
export type WallId = keyof typeof WALLS;
export type FloorId = keyof typeof FLOORS;
export const WALL_IDS = Object.keys(WALLS) as [WallId, ...WallId[]], FLOOR_IDS = Object.keys(FLOORS) as [FloorId, ...FloorId[]];
export interface Home { /** Startmöbel stehen */ ready: boolean; rooms: RoomId[]; /** gekaufte Tapeten und Böden, als `wall:rose` */ styles: string[]; look: Partial<Record<RoomId, { wall: WallId; floor: FloorId }>>; /** Tag, an dem zuletzt ausgeschlafen wurde */ rest: number }
export const NEW_HOME: Home = { ready: false, rooms: [], styles: [], look: {}, rest: 0 };
export const lookOf = (h: Pick<Home, 'look'>, r: RoomId): { wall: WallId; floor: FloorId } => h.look[r] ?? { wall: 'cream', floor: 'oak' };
