import { DISH_IDS } from './cook';
import { hash } from './config';
import { itemDef, type ItemId } from './goods';
import { houseOcc, type Furniture } from './house';
import type { InnerArea, Occupancy, PublicArea } from './map';
import type { ObjectKind } from './objects';
import type { Pt } from './path';
import { roomMask, type FloorId, type Home, type RoomId, type WallId } from './rooms';
import { gameTime } from './time';
import { isPlace, PLACES, type PlaceId } from './village';

/** Dorfhäuser von innen. Sie benutzen denselben Grundriss wie das eigene Haus und sind für alle gleich eingerichtet. */
export interface Inner {
  home: Pick<Home, 'rooms' | 'look'>; furniture: Furniture; mask: number;
  /** geöffnet von, bis */ hours: [number, number];
  /** Platz der Person, der das Haus gehört, und Plätze für Gäste */ host: Pt; guests: Pt[];
}
type Row = [kind: ObjectKind, x: number, y: number, rot?: number, on?: 1];
const COUNTER: Row[] = [['shop_counter', 13, 14], ['shop_counter', 15, 14]];
function room(id: PlaceId, hours: [number, number], look: Partial<Record<RoomId, [WallId, FloorId]>>, rows: Row[], host: Pt = { x: 14, y: 13 }, guests: Pt[] = [{ x: 17, y: 16 }, { x: 13, y: 16 }, { x: 16, y: 17 }]): Inner {
  const rooms = Object.keys(look) as RoomId[], mask = roomMask(rooms);
  return { home: { rooms, look: Object.fromEntries(Object.entries(look).map(([r, [wall, floor]]) => [r, { wall, floor }])) }, mask, hours, host, guests, furniture: Object.fromEntries(rows.map(([kind, x, y, rot = 0, on], i) => [`i_${id}${i}`, { id: `i_${id}${i}`, kind, x, y, rot, ...(on ? { on: true } : {}) }])) };
}
export const INNER: Record<PlaceId, Inner> = {
  bakery: room('bakery', [6, 18], { living: ['sun', 'checker'] }, [['bake_oven', 12, 12], ['bread_shelf', 14, 12], ['bread_shelf', 16, 12], ...COUNTER, ['house_plant', 12, 17], ['side_table', 18, 17], ['chair', 18, 16, 0], ['window', 12, 15, 1], ['rug_round', 14, 15]]),
  inn: room('inn', [10, 24], { living: ['timber', 'walnut'], kitchen: ['timber', 'walnut'] }, [['bar_shelf', 12, 12], ['bar_shelf', 14, 12], ['shop_counter', 12, 14], ['shop_counter', 14, 14], ['stool', 12, 15], ['stool', 13, 15], ['fireplace', 17, 12, 0, 1], ['table', 22, 13], ['chair', 22, 12, 0], ['chair', 23, 14, 2], ['table', 21, 16], ['chair', 21, 15, 0], ['chair', 21, 17, 2], ['candles', 24, 17, 0, 1], ['fern', 12, 17], ['window', 12, 16, 1], ['window', 21, 12], ['rug_long', 16, 14, 0]], { x: 14, y: 13 }, [{ x: 17, y: 15 }, { x: 20, y: 13 }, { x: 24, y: 15 }]),
  townhall: room('townhall', [8, 18], { living: ['sage', 'parquet'], kitchen: ['sage', 'parquet'] }, [['bookshelf', 12, 12], ['bookshelf', 14, 12], ['globe', 17, 12], ...COUNTER, ['house_plant', 18, 17], ['fern', 12, 17], ['desk', 22, 14], ['chair', 22, 13, 0], ['armchair', 23, 16, 2], ['bookshelf', 23, 12], ['wall_clock', 21, 12], ['picture_farm', 12, 15, 1], ['rug_flower', 21, 15]]),
  post: room('post', [6, 20], { living: ['sky', 'oak'] }, [['mail_shelf', 12, 12], ['mail_shelf', 14, 12], ['mail_shelf', 16, 12], ...COUNTER, ['chest', 18, 16], ['chest', 18, 17], ['house_plant', 12, 17], ['picture_sea', 12, 15, 1]]),
  smithy: room('smithy', [8, 19], { living: ['brick', 'flagstone'] }, [['tool_rack', 12, 12], ['tool_rack', 14, 12], ['forge', 18, 12], ['anvil', 18, 14], ...COUNTER, ['barrel', 12, 17], ['hay', 18, 17], ['window', 12, 15, 1]]),
  vet: room('vet', [7, 19], { living: ['cream', 'checker'] }, [['cabinet', 12, 12], ['bookshelf', 13, 12], ['cabinet', 15, 12], ['exam_table', 18, 12, 1], ...COUNTER, ['pet_bed', 12, 16], ['pet_bed', 12, 17], ['house_plant', 18, 17], ['window', 16, 12], ['window', 12, 14, 1]]),
  workshop: room('workshop', [8, 18], { living: ['timber', 'oak'] }, [['tool_rack', 12, 12], ['tool_rack', 14, 12], ['log_pile', 17, 12], ['log_pile', 18, 12], ...COUNTER, ['log_pile', 18, 16], ['stool', 12, 16], ['window', 12, 15, 1]]),
  lab: room('lab', [9, 22], { living: ['night', 'flagstone'] }, [['lab_machine', 12, 12], ['lab_machine', 14, 12], ['globe', 17, 12], ['candles', 18, 12, 0, 1], ...COUNTER, ['aquarium', 17, 17], ['bookshelf', 12, 15, 1], ['rug_round', 15, 15]]),
  nursery: room('nursery', [7, 19], { living: ['sage', 'terracotta'] }, [['plant_table', 12, 12], ['plant_table', 14, 12], ['plant_table', 16, 12], ...COUNTER, ['plant_table', 18, 14, 1], ['house_plant', 12, 17], ['fern', 18, 17], ['cactus', 12, 16], ['window', 12, 14, 1]]),
  beach_hut: room('beach_hut', [9, 21], { living: ['sky', 'walnut'] }, [['net_rack', 12, 12], ['aquarium', 13, 12], ['sofa', 16, 12], ['gramophone', 18, 12], ['shop_counter', 13, 14], ['side_table', 18, 15], ['cactus', 12, 17], ['stool', 18, 16], ['picture_sea', 12, 15, 1], ['rug_round', 16, 14]]),
  fisher_hut: room('fisher_hut', [9, 20], { living: ['timber', 'oak'] }, [['net_rack', 12, 12], ['net_rack', 13, 12], ['aquarium', 14, 12], ['stove', 17, 12], ['icebox', 18, 12], ...COUNTER, ['barrel', 18, 17], ['stool', 12, 16], ['picture_sea', 12, 15, 1]]),
  cottage: room('cottage', [9, 20], { living: ['rose', 'plum'], kitchen: ['rose', 'checker'] }, [['bookshelf', 12, 12], ['desk', 14, 12], ['chair', 14, 13, 2], ['fireplace', 17, 12, 0, 1], ['armchair', 17, 14, 2], ['house_plant', 12, 17], ['stove', 21, 12], ['counter', 22, 12], ['sink', 23, 12], ['table', 22, 15], ['chair', 22, 16, 2], ['chair', 23, 14, 0], ['window', 12, 15, 1], ['wall_clock', 16, 12], ['rug_flower', 13, 14]], { x: 15, y: 14 }, [{ x: 21, y: 16 }, { x: 13, y: 16 }, { x: 24, y: 15 }]),
  museum: room('museum', [9, 19], { living: ['sky', 'parquet'], kitchen: ['sky', 'parquet'], bedroom: ['night', 'plum'], study: ['cream', 'parquet'] }, [
    ['vitrine', 12, 12], ['vitrine', 16, 12], ['vitrine', 12, 14, 1], ['vitrine', 12, 6], ['vitrine', 14, 6], ['vitrine', 16, 6], ['vitrine', 13, 8], ['vitrine', 16, 8], ['vitrine', 20, 6], ['vitrine', 22, 6], ['vitrine', 23, 8], ['vitrine', 23, 12], ['vitrine', 23, 14], ['vitrine', 21, 16],
    ['shop_counter', 17, 15], ['globe', 18, 17], ['fern', 12, 17], ['fern', 18, 10], ['candles', 12, 10, 0, 1], ['house_plant', 24, 17], ['house_plant', 24, 10], ['rug_long', 14, 9]], { x: 17, y: 14 }, [{ x: 14, y: 15 }, { x: 20, y: 9 }, { x: 22, y: 14 }]),
};
export const isInner = (a: string): a is InnerArea => a.startsWith('in_') && isPlace(a.slice(3));
export const placeIn = (a: InnerArea) => a.slice(3) as PlaceId;
export const innerOf = (p: PlaceId): InnerArea => `in_${p}`;
/** Gebiet, in das die Haustür führt */
export const outside = (a: InnerArea): PublicArea => PLACES[placeIn(a)].area;
export const innerOcc = (p: PlaceId): Occupancy => houseOcc(INNER[p].furniture, INNER[p].mask);
/** Ab so vielen Herzen darf man auch nach Feierabend herein. */
export const KEY_HEARTS = 4;
/** Ist offen? Sonst steht hier, was an der Tür hängt. */
export function shut(p: PlaceId, hearts: number, now: number): string | null {
  const { hour } = gameTime(now), [a, b] = INNER[p].hours; if ((hour >= a && hour < b) || hearts >= KEY_HEARTS) return null;
  return `${PLACES[p].name}: Geschlossen. Geöffnet ist von ${a} bis ${b} Uhr. Gute Freunde (${KEY_HEARTS} Herzen) dürfen immer herein.`;
}
export interface CounterWare { item: ItemId; price: number }
const at = (item: ItemId, k = 1.5): CounterWare => ({ item, price: Math.ceil(itemDef(item).sellPrice * k) });
/** Was es heute am Tresen zu kaufen gibt */
export function waresAt(p: PlaceId, day: number): CounterWare[] {
  switch (p) {
    case 'bakery': return [at('bread'), at('flour', 1.8), at('apple_pie'), at('plum_cake')];
    case 'inn': return DISH_IDS.map((d, i) => ({ d, h: hash(i, day, 77) })).sort((a, b) => a.h - b.h).slice(0, 3).map(({ d }) => at(d));
    case 'fisher_hut': return [at('smoked_fish'), at('fish_soup')];
    case 'smithy': return [at('ore', 1.9)];
    case 'workshop': return [at('wood', 2), at('stone', 2)];
    case 'nursery': return [at('compost', 3), at('star_compost', 2)];
    case 'lab': return [at('star_compost', 2), at('glowcap', 2)];
    case 'vet': return [at('feed', 2)];
    case 'beach_hut': return [at('shell', 2)];
    default: return [];
  }
}
