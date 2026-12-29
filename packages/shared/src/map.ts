import { landSize, SIZE, SOUTH_X } from './config';
import { caveTile } from './cave';
import { houseTile } from './rooms';
import { footprint, isPath, objectDef, type FarmObject, type ObjectKind } from './objects';
import type { Pt } from './path';
import { key, type FarmState, type Plot } from './state';

export type Terrain = 'grass' | 'water' | 'forest' | 'road' | 'sand' | 'deck' | 'floor';
export const PUBLIC_AREAS = ['village', 'forest', 'lake', 'orchard', 'quarry', 'fair', 'beach'] as const;
export type PublicArea = (typeof PUBLIC_AREAS)[number];
/** Aufs offene Meer kommt man nur mit einer bezahlten Bootsfahrt, siehe boat.ts. */
export type SharedArea = PublicArea | 'sea' | InnerArea;
/** Dorfhäuser von innen, siehe inner.ts */
export const INNER_AREAS = ['in_bakery', 'in_fisher_hut', 'in_cottage', 'in_townhall', 'in_smithy', 'in_vet', 'in_inn', 'in_workshop', 'in_lab', 'in_nursery', 'in_beach_hut', 'in_post', 'in_museum'] as const;
export type InnerArea = (typeof INNER_AREAS)[number];
export type Area = 'farm' | 'house' | /** Alter Stollen, jeder gräbt für sich */ 'mine' | SharedArea;
/** Verschiebung des Dorfsees gegenüber dem Farmteich. Beide haben dieselbe Uferform. */
export const LAKE_DY = 2;
export const BORDER = 3;
export const SPAWN = { x: 13.5, y: 11.5 };

/** Straßen am Rand eines Gebiets: Seite, Spalte oder Zeile und wohin es geht. */
export interface Exit { side: 'n' | 's' | 'w' | 'e'; at: number; to: Area }
export const EXITS: Record<Area, Exit[]> = {
  farm: [{ side: 's', at: 13, to: 'village' }],
  village: [{ side: 'n', at: 13, to: 'farm' }, { side: 'w', at: 17, to: 'forest' }, { side: 'e', at: 17, to: 'lake' }, { side: 's', at: 13, to: 'fair' }],
  forest: [{ side: 'e', at: 17, to: 'village' }, { side: 'n', at: 10, to: 'quarry' }],
  lake: [{ side: 'w', at: 17, to: 'village' }, { side: 'n', at: 6, to: 'orchard' }, { side: 'e', at: 26, to: 'beach' }],
  orchard: [{ side: 's', at: 6, to: 'lake' }],
  quarry: [{ side: 's', at: 10, to: 'forest' }],
  fair: [{ side: 'n', at: 13, to: 'village' }],
  beach: [{ side: 'w', at: 7, to: 'lake' }],
  sea: [], house: [], mine: [], ...(Object.fromEntries(INNER_AREAS.map((a) => [a, []])) as unknown as Record<InnerArea, Exit[]>),
};
const upright = (e: Exit) => e.side === 'n' || e.side === 's', low = (e: Exit) => e.side === 'n' || e.side === 'w';
/** Eckpunkte eines Übergangs: Randkachel, erste Kachel im Inneren und Ankunftspunkt. */
export function gate(e: Exit): { edge: Pt; inner: Pt; arrive: Pt } {
  const p = (d: number): Pt => { const v = low(e) ? d : SIZE - 1 - d; return upright(e) ? { x: e.at, y: v } : { x: v, y: e.at }; }, a = low(e) ? 1.4 : SIZE - 2.2;
  return { edge: p(0), inner: p(BORDER), arrive: upright(e) ? { x: e.at + 0.5, y: a } : { x: a, y: e.at + 0.5 } };
}
export const exitTo = (from: Area, to: Area) => EXITS[from].find((e) => e.to === to);
/** Auf welcher Straße steht diese Kachel? `wide` zählt Wegränder und die Fläche dahinter mit. */
export function exitAt(x: number, y: number, area: Area, wide = 0): Exit | undefined {
  return EXITS[area].find((e) => { const along = upright(e) ? x : y, v = upright(e) ? y : x, d = low(e) ? v : SIZE - 1 - v; return Math.abs(along - e.at) <= wide && d < BORDER && (wide > 0 || d >= 0); });
}
/** Hat die Figur das Gebiet verlassen? */
export function leaving(x: number, y: number, area: Area): Exit | undefined {
  return EXITS[area].find((e) => { const v = upright(e) ? y : x, u = upright(e) ? x : y; return Math.abs(u - e.at - 0.5) < 1 && (low(e) ? v < 0.7 : v > SIZE - 1.6); });
}
const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1;
/** Der Spiegelsee aus zwei Ellipsen: Mitte und Halbachsen. */
export const BIG_LAKE = [[18, 16, 8.5, 7.5], [13, 21, 5, 4.5]] as const;

/** Uferlinie und Dünenkante der Muschelbucht. Beide wiederholen sich alle SHORE Kacheln, damit die Grafik nahtlos weiterläuft. */
export const SHORE = 16;
const wave = (x: number, n: number, p: number) => Math.sin((x * n * Math.PI * 2) / SHORE + p);
export const shoreY = (x: number) => 18.7 + wave(x, 1, 0.6) * 1.1 + wave(x, 3, 1) * 0.35;
export const duneY = (x: number) => 10.4 + wave(x, 1, 2.4) * 0.8 + wave(x, 2, 0) * 0.4;
/** Begehbares Deck des Kutters auf See, Ankunft an Bord und Anleger am Strand. */
export const DECK = { x: 12, y: 15, w: 7, h: 3 }, ABOARD = { x: 16.5, y: 16.5 }, PIER = { x: 16.5, y: 26.5 };
/** Vor dem Stolleneingang im Steinbruch */ export const PITHEAD = { x: 14.5, y: 5.5 };

/** `land` ist die Zahl der Farmerweiterungen im Osten, im Haus die Maske der gebauten Zimmer. */
export function terrainAt(x: number, y: number, area: Area = 'farm', land = 0): Terrain {
  if (area === 'house' || area.startsWith('in_')) return houseTile(x, y, land);
  if (area === 'mine') return caveTile(x, y, land);
  if (area === 'sea') return x >= DECK.x && y >= DECK.y && x < DECK.x + DECK.w && y < DECK.y + DECK.h ? 'deck' : 'water';
  if (exitAt(x, y, area)) return 'road';
  if (area === 'beach' && y + 0.5 > shoreY(x + 0.5)) return 'water';
  if (area === 'farm') { const { w, h } = landSize(land); return x < BORDER || y < BORDER || x >= w - BORDER || y >= (x < SOUTH_X ? SIZE : h) - BORDER ? 'forest' : 'grass'; }
  if (x < BORDER || y < BORDER || x >= SIZE - BORDER || y >= SIZE - BORDER) return 'forest';
  if (area === 'beach') return y + 0.5 > duneY(x + 0.5) ? 'sand' : 'grass';
  if (area === 'lake') return BIG_LAKE.some(([a, b, c, d]) => ell(x, y, a, b, c, d)) ? 'water' : 'grass';
  return area === 'village' && pondAt(x, y - LAKE_DY) ? 'water' : 'grass';
}
/** Form des Dorfteichs. So sieht am Anfang auch der Farmteich aus, dort liegt er aber als Kacheln und lässt sich umbauen. */
const pondAt = (x: number, y: number) => ell(x, y, 24.5, 21, 3.1, 3.3) || ell(x, y, 22.6, 23.5, 2.7, 2.2);
/** Was auf einer neuen Farm im Teich wächst */
const POND_PLANTS = [['lily', 23, 20], ['lily', 25, 21], ['lily', 22, 23], ['lily', 24, 19], ['reeds', 21, 21], ['reeds', 26, 19], ['reeds', 23, 18], ['reeds', 20, 24], ['reeds', 27, 21]] as const;

/** Welche Kachel gehört zu welchem Objekt? Grenzsteine zählen als Landerweiterung. */
export class Occupancy extends Map<string, FarmObject> { land = 0; /** Wasser und Beläge unter den Dingen */ ground = new Map<string, FarmObject>(); }
export const isGround = (k: ObjectKind) => objectDef(k).category === 'ground';
/** Boden einer Kachel samt selbst angelegtem Wasser. */
export const groundAt = (occ: Occupancy, x: number, y: number, area: Area = 'farm'): Terrain => (area === 'farm' && occ.ground.get(key(x, y))?.kind === 'water' ? 'water' : terrainAt(x, y, area, occ.land));
export function occupancy(objects: Record<string, FarmObject>): Occupancy {
  const m = new Occupancy();
  for (const o of Object.values(objects)) {
    if (o.kind === 'marker') m.land++;
    put(m, o);
  }
  return m;
}
export function put(occ: Occupancy, o: FarmObject) { const [w, h] = footprint(o.kind, o.rot), m = isGround(o.kind) ? occ.ground : occ; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) m.set(key(o.x + i, o.y + j), o); }
export function isBlocked(occ: Occupancy, x: number, y: number, area: Area = 'farm'): boolean {
  const o = occ.get(key(x, y)), t = groundAt(occ, x, y, area);
  if (o?.kind === 'jetty' || o?.kind === 'bridge') return false;
  if (t === 'water' || t === 'forest') return true;
  return !!o && objectDef(o.kind).solid;
}
/** Ist der Platz frei? Beläge gehen auch unter Dingen durch, Wasser braucht leere Kacheln, und was ins Wasser gehört, steht nur dort. */
export function fits(occ: Occupancy, plots: Record<string, Plot>, o: Pick<FarmObject, 'kind' | 'x' | 'y' | 'rot'>): boolean {
  const [w, h] = footprint(o.kind, o.rot), c = objectDef(o.kind).category; if (o.kind === 'lawn') return false;
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const x = o.x + i, y = o.y + j, k = key(x, y), under = occ.ground.get(k);
    if (terrainAt(x, y, 'farm', occ.land) !== 'grass' || plots[k]) return false;
    if (c === 'ground' ? !!under || (o.kind === 'water' && occ.has(k)) : occ.has(k) || (under?.kind === 'water') !== (c === 'wet')) return false;
  }
  return true;
}
export function canPlace(s: Pick<FarmState, 'objects' | 'plots'>, kind: ObjectKind, x: number, y: number, rot: number, ignoreId?: string): boolean {
  return fits(occupancy(ignoreId ? Object.fromEntries(Object.entries(s.objects).filter(([id]) => id !== ignoreId)) : s.objects), s.plots, { kind, x, y, rot });
}
/** Verbindungen zu Nachbarn: 1 = -y, 2 = +x, 4 = +y, 8 = -x */
export function connections(occ: Occupancy, o: Pick<FarmObject, 'kind' | 'x' | 'y'>): number {
  const same = (dx: number, dy: number) => {
    const k = key(o.x + dx, o.y + dy), n = (isGround(o.kind) ? occ.ground : occ).get(k);
    // Eine Brücke ist zu anderen Brücken und zum Ufer hin offen
    if (o.kind === 'bridge') return n?.kind === 'bridge' || occ.ground.get(k)?.kind !== 'water';
    if (!n) return false;
    return isPath(o.kind) || isGround(o.kind) ? n.kind === o.kind : objectDef(n.kind).category === 'fence';
  };
  return (same(0, -1) ? 1 : 0) | (same(1, 0) ? 2 : 0) | (same(0, 1) ? 4 : 0) | (same(-1, 0) ? 8 : 0);
}

/** Die Kachel vor der Haustür. */
export function doorOf(objects: Record<string, FarmObject>): Pt { const h = Object.values(objects).find((o) => objectDef(o.kind).use === 'house'); return h ? { x: h.x + 2, y: h.y + 4 } : { x: 13, y: 10 }; }
/** Gehört zum kleinen Teich, mit dem jede Farm beginnt */
export const isPond = (o: Pick<FarmObject, 'kind' | 'x' | 'y'>) => ['water', 'lily', 'reeds'].includes(o.kind) && (pondAt(o.x, o.y) || pondAt(o.x + POND_WEST, o.y));
/** Auf neuen Farmen liegt der Teich links vom Weg, weil rechts das Feld ist. */
const POND_WEST = 16;
/** Liegt der Teich noch da, wo früher alle Farmen ihn hatten? */
export const isOldPond = (o: Pick<FarmObject, 'kind' | 'x' | 'y'>) => isPond(o) && !pondAt(o.x + POND_WEST, o.y);
/** Das große Feld vor dem Haus: Erde zum Freiräumen und Bepflanzen, mit unregelmäßigem Rand. */
export const FIELD = { x: 16, y: 9, w: 25, h: 20 };
export const inField = (x: number, y: number) => x >= FIELD.x && y >= FIELD.y && x < FIELD.x + FIELD.w && y < FIELD.y + FIELD.h && !(y === FIELD.y && (x < 19 || (x > 24 && x < 28) || x > 38)) && !(x === FIELD.x && (y < 13 || (y > 17 && y < 20) || y > 27)) && !(y === FIELD.y + 1 && x < 17);
export const fieldCells = (): Pt[] => { const l: Pt[] = []; for (let x = FIELD.x; x < FIELD.x + FIELD.w; x++) for (let y = FIELD.y; y < FIELD.y + FIELD.h; y++) if (inField(x, y) && terrainAt(x, y) === 'grass') l.push({ x, y }); return l; };
/** Hier darf die Hacke ran: Wiese oder Ackerboden */
export const tillable = (occ: Occupancy, x: number, y: number) => { const k = key(x, y), g = occ.ground.get(k); return terrainAt(x, y, 'farm', occ.land) === 'grass' && !occ.has(k) && (!g || g.kind === 'soil_earth'); };
/** Der Teich, mit dem jede Farm beginnt */
export const pondStart = () => starterFarm(0).objects.filter(isPond).map((o) => ({ ...o, x: o.x - POND_WEST }));
/** Neue Farm: nur Haus, Verkaufsstand, der kleine Teich und das große Feld. Die übrige Ausstattung liegt im Lager, jede Person stellt sie hin, wo sie mag. */
export function newFarm(now: number): ReturnType<typeof starterFarm> {
  const field = fieldCells().map(({ x, y }) => ({ kind: 'soil_earth' as const, x, y, rot: 0 }));
  const { objects, inventory } = starterFarm(now), kit: Record<string, number> = { ...inventory }, stays = (o: Pick<FarmObject, 'kind' | 'x' | 'y'>) => o.kind === 'house' || o.kind === 'stall' || isPond(o), own = objects.filter((o) => stays(o) && !isPond(o));
  for (const o of objects) if (!stays(o)) kit[`home_${o.kind}`] = (kit[`home_${o.kind}`] ?? 0) + 1;
  return { plots: [], objects: [...own, ...pondStart(), ...field], inventory: kit, wild: 1 };
}
/** Eingerichtete Farm von früher. Daraus stammt die Ausstattung im Lager neuer Farmen. */
export function starterFarm(now: number): { plots: Plot[]; objects: Omit<FarmObject, 'id'>[]; inventory: Record<string, number>; /** Schon verwilderte Landstücke, siehe `overgrow` */ wild: number } {
  const objects: Omit<FarmObject, 'id'>[] = [];
  const used = new Set<string>();
  const put = (kind: ObjectKind, x: number, y: number, rot = 0) => {
    const [w, h] = footprint(kind, rot);
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (used.has(key(x + i, y + j)) || terrainAt(x + i, y + j) !== 'grass') return;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) used.add(key(x + i, y + j));
    objects.push({ kind, x, y, rot });
  };
  for (let x = 19; x < 29; x++) for (let y = 17; y < 27; y++) if (pondAt(x, y)) { used.add(key(x, y)); objects.push({ kind: 'water', x, y, rot: 0 }); }
  for (const [kind, x, y] of POND_PLANTS) objects.push({ kind, x, y, rot: 0 });
  put('house', 11, 6); put('barn', 19, 5); put('stall', 5, 11);
  // Wege: Haustür -> Feld -> Einfahrt, mit Abzweigen zu Scheune und Hofladen
  for (let y = 10; y <= 28; y++) put('path_dirt', 13, y);
  for (let x = 6; x <= 21; x++) put('path_dirt', x, 13);
  for (let y = 10; y <= 13; y++) put('path_dirt', 21, y);
  put('board', 15, 11); put('mailbox', 11, 11); put('lantern', 15, 14); put('lantern', 11, 14); put('bench', 16, 10);
  put('flowers_red', 10, 9); put('flowers_yellow', 10, 8); put('flowers_blue', 10, 7); put('planter', 12, 10); put('planter', 14, 10);
  // Ackerfläche mit Zaun
  const plots: Plot[] = [];
  for (let x = 6; x <= 11; x++) for (let y = 17; y <= 18; y++) { plots.push({ x, y, crop: null, progress: 0, at: now, wetUntil: 0 }); used.add(key(x, y)); }
  for (let x = 4; x <= 12; x++) { put('fence', x, 15); put('fence', x, 25); }
  for (let y = 15; y <= 25; y++) { put('fence', 4, y); put(y === 18 ? 'gate' : 'fence', 12, y); }
  put('scarecrow', 5, 16); put('hay', 18, 10); put('hay', 18, 11); put('barrel', 17, 8); put('well', 16, 16);
  for (const [k, x, y] of [
    ['oak', 5, 5], ['apple', 8, 6], ['birch', 4, 8], ['oak', 26, 12], ['apple', 25, 15], ['apple', 27, 16], ['birch', 17, 27], ['oak', 9, 27],
    ['pine', 26, 5], ['pine', 27, 8], ['birch', 20, 18], ['oak', 5, 28], ['bush', 16, 6], ['bush', 9, 10], ['hydrangea', 10, 10], ['hydrangea', 16, 9],
    ['rock', 20, 21], ['rock', 27, 25], ['stump', 23, 16], ['bush', 25, 26], ['bush', 18, 22], ['flowers_blue', 21, 26], ['flowers_yellow', 19, 24],
    ['flowers_red', 24, 17], ['flowers_yellow', 16, 20], ['flowers_red', 15, 24],
  ] as [ObjectKind, number, number][]) put(k, x, y);
  return { plots, objects, inventory: { seed_wheat: 8, seed_carrot: 4 }, wild: 0 };
}
