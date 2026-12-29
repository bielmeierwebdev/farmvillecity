import { hash } from './config';
import { festAt } from './fests';
import { itemName, type ItemId } from './goods';
import { layout } from './layout';
import { isBlocked, occupancy, type Area, terrainAt, DECK, type Occupancy, type InnerArea, type SharedArea } from './map';
import type { FarmObject, ObjectKind } from './objects';
import { gameTime, SEASON_NAMES, SEASONS, type Season } from './time';
import { PLACES, VILLAGE, VILLAGE_OCC, type PlaceId } from './village';
import { INNER, innerOcc } from './inner';

export interface AreaDef { name: string; icon: string; text: string }
export const AREAS: Record<SharedArea, AreaDef> = { ...(Object.fromEntries(Object.entries(PLACES).map(([k, p]) => [`in_${k}`, { name: p.name, icon: 'home', text: '' }])) as Record<InnerArea, AreaDef>),
  village: { name: 'Sonnental', icon: 'village', text: 'Das Dorf mit Bäckerei, Schmiede, Rathaus und Wirtshaus.' },
  forest: { name: 'Flüsterwald', icon: 'mushroom', text: 'Holz, Pilze, Beeren und Heddas Zimmerei. Der Weg beginnt im Westen des Dorfs.' },
  lake: { name: 'Spiegelsee', icon: 'perch', text: 'Hier beißen die Fische. Der Weg beginnt im Osten des Dorfs.' },
  orchard: { name: 'Obstplantage', icon: 'apple', text: 'Obst und Honig, je nach Jahreszeit, dazu Aylas Gärtnerei. Du erreichst sie über den Nordweg am Spiegelsee.' },
  quarry: { name: 'Alter Steinbruch', icon: 'stone', text: 'Stein, Erz und das Labor von Professor Blitz. Du erreichst ihn durch den Wald.' },
  fair: { name: 'Festwiese', icon: 'fest', text: 'In jeder Jahreszeit feiert hier das ganze Tal. Der Weg beginnt im Süden des Dorfs.' },
  beach: { name: 'Muschelbucht', icon: 'shell', text: 'Sand, Wellen, Meeresfische und Jontes Hütte. Am Steg liegt der Kutter „Möwe“. Der Weg führt am Südufer des Spiegelsees entlang.' },
  sea: { name: 'Offenes Meer', icon: 'boat', text: 'Hier draußen beißt es schneller, und manche Fische gibt es nur hier.' },
};
const MIN = 60_000;

// ---------- Sammelstellen ----------
export interface NodeDef { name: string; verb: string; item: ItemId | 'marks'; qty: [number, number]; minutes: number; anim: 'hammer' | 'harvest'; /** Dann gibt es mehr */ rich?: Season; /** Dann ruht die Stelle */ rest?: Season[] }
export const NODES = {
  log: { name: 'Totholz', verb: 'Holz hacken', item: 'wood', qty: [2, 3], minutes: 30, anim: 'hammer' },
  mushrooms: { name: 'Waldpilze', verb: 'Pilze sammeln', item: 'mushroom', qty: [1, 2], minutes: 25, anim: 'harvest', rich: 'autumn', rest: ['winter'] },
  berrybush: { name: 'Beerenstrauch', verb: 'Beeren pflücken', item: 'berry', qty: [2, 4], minutes: 25, anim: 'harvest', rich: 'summer', rest: ['winter'] },
  boulder: { name: 'Felsbrocken', verb: 'Stein brechen', item: 'stone', qty: [2, 3], minutes: 30, anim: 'hammer' },
  ore: { name: 'Erzader', verb: 'Erz schlagen', item: 'ore', qty: [1, 2], minutes: 60, anim: 'hammer' },
  cherry_tree: { name: 'Kirschbaum', verb: 'Kirschen pflücken', item: 'cherry', qty: [2, 4], minutes: 40, anim: 'harvest', rich: 'summer', rest: ['autumn', 'winter'] },
  apple_tree: { name: 'Apfelbaum', verb: 'Äpfel pflücken', item: 'apple', qty: [2, 4], minutes: 40, anim: 'harvest', rich: 'autumn', rest: ['spring', 'winter'] },
  plum_tree: { name: 'Pflaumenbaum', verb: 'Pflaumen pflücken', item: 'plum', qty: [2, 4], minutes: 40, anim: 'harvest', rich: 'autumn', rest: ['spring', 'winter'] },
  hive: { name: 'Bienenstock', verb: 'Honig ernten', item: 'honey', qty: [1, 1], minutes: 60, anim: 'harvest', rich: 'spring', rest: ['winter'] },
  shells: { name: 'Muscheln', verb: 'Muscheln sammeln', item: 'shell', qty: [1, 3], minutes: 25, anim: 'harvest', rich: 'summer' },
  driftwood: { name: 'Treibholz', verb: 'Treibholz aufheben', item: 'wood', qty: [2, 3], minutes: 30, anim: 'harvest', rich: 'autumn' },
  find: { name: 'Festfund', verb: 'Mitnehmen', item: 'marks', qty: [1, 1], minutes: 45, anim: 'harvest' },
} satisfies Partial<Record<ObjectKind, NodeDef>>;
export type NodeKind = keyof typeof NODES;
export const isNode = (k: ObjectKind): k is NodeKind => k in NODES;
export const nodeDef = (k: NodeKind): NodeDef => NODES[k];
/** Sagt, in welchen Jahreszeiten eine ruhende Stelle wieder etwas hergibt. */
export function seasonHint(k: NodeKind): string { const d = nodeDef(k), l = SEASONS.filter((s) => !d.rest?.includes(s)).map((s) => SEASON_NAMES[s]); return `${itemName(d.item)} gibt es nur im ${l.length > 1 ? `${l.slice(0, -1).join(', ')} und ` : ''}${l[l.length - 1]}.`; }

function forest() {
  const { out, put, row, all, scatter, meadow, grove } = layout('forest', 'f'); put('workshop', 22, 13); row('path_dirt', 22, 26, 16); all([['log', 27, 14], ['log', 21, 14]]);
  row('path_dirt', 10, 28, 17); row('path_dirt', 10, 10, 3, 24); row('path_dirt', 11, 20, 24); row('path_dirt', 20, 20, 18, 23);
  all([['signpost', 27, 16], ['signpost', 11, 16], ['campfire', 15, 20], ['bench', 14, 18], ['stump', 13, 21], ['stump', 17, 21], ['lantern', 21, 15], ['lantern', 9, 23], ['tent', 16, 13]]);
  all([['log', 7, 8], ['log', 13, 11], ['log', 23, 8], ['log', 24, 21], ['log', 6, 21], ['log', 17, 27], ['mushrooms', 5, 13], ['mushrooms', 13, 6], ['mushrooms', 19, 13], ['mushrooms', 26, 12], ['mushrooms', 8, 26], ['mushrooms', 22, 26], ['mushrooms', 7, 18],
    ['berrybush', 16, 9], ['berrybush', 27, 19], ['berrybush', 12, 26], ['berrybush', 26, 24], ['berrybush', 4, 10], ['find', 20, 6], ['find', 5, 16], ['find', 26, 27], ['find', 17, 22]]);
  // Holzschlag im Nordosten, Lichtung im Südwesten
  grove(18, 3, 28, 12, 0.85, ['oak', 'pine', 'oak', 'birch']); meadow(4, 19, 9, 27);
  scatter(0.42, 31, ['pine', 'oak', 'birch', 'pine', 'oak', 'bush']);
  all([['flowers_blue', 14, 15], ['flowers_red', 18, 19], ['flowers_yellow', 12, 19], ['flowers_blue', 22, 19], ['flowers_yellow', 8, 15], ['rock', 21, 11]]);
  return out;
}
function lake() {
  const { out, put, row, all, scatter, meadow } = layout('lake', 'l');
  row('path_dirt', 3, 9, 17); for (let x = 9; x <= 14; x++) put('jetty', x, 17);
  row('path_dirt', 6, 6, 3, 16); row('path_dirt', 7, 18, 6); row('path_dirt', 18, 18, 7, 8); for (let y = 8; y <= 11; y++) put('jetty', 18, y);
  // Uferweg zur Muschelbucht
  row('path_dirt', 6, 6, 18, 26); row('path_dirt', 7, 28, 26);
  all([['signpost', 4, 16], ['signpost', 7, 4], ['boat', 11, 19], ['campfire', 9, 28], ['stump', 8, 27], ['stump', 10, 27], ['signpost', 27, 25], ['bench', 9, 5], ['bench', 14, 5], ['lantern', 12, 7], ['lantern', 7, 16], ['lantern', 19, 7], ['barrel', 7, 18], ['tent', 4, 22]]);
  all([['log', 25, 6], ['log', 4, 28], ['berrybush', 27, 12], ['berrybush', 4, 12], ['berrybush', 17, 27], ['mushrooms', 23, 27], ['mushrooms', 27, 22], ['find', 21, 5], ['find', 27, 17], ['find', 12, 27], ['find', 4, 8]]);
  meadow(8, 24, 20, 28, 0.55); meadow(20, 3, 28, 8, 0.6);
  scatter(0.26, 41, ['birch', 'pine', 'birch', 'bush', 'hydrangea', 'oak']);
  all([['flowers_yellow', 11, 4], ['flowers_blue', 16, 4], ['flowers_red', 8, 7], ['flowers_blue', 5, 18], ['flowers_yellow', 20, 27]]);
  return out;
}
function orchard() {
  const { out, put, row, all, scatter, meadow } = layout('orchard', 'o'); put('nursery', 8, 19); row('path_dirt', 8, 11, 22); all([['planter', 12, 19], ['planter', 12, 20], ['flowers_red', 7, 20], ['flowers_blue', 7, 21]]);
  row('path_dirt', 6, 6, 6, 28); row('path_dirt', 7, 26, 14); row('path_dirt', 7, 21, 23);
  all([['signpost', 7, 27], ['press', 22, 22], ['crate', 24, 22], ['crate', 24, 23], ['crate', 8, 13], ['crate', 20, 15], ['cart', 5, 21], ['hay', 26, 25], ['hay', 25, 25], ['barrel', 21, 21], ['bench', 13, 15], ['bench', 12, 21], ['lantern', 7, 15], ['lantern', 26, 13], ['lantern', 7, 22], ['lantern', 20, 22], ['campfire', 21, 26], ['stump', 22, 27], ['stump', 20, 27]]);
  for (let x = 9; x <= 24; x += 3) all([['cherry_tree', x, 8], ['apple_tree', x, 11], ['plum_tree', x, 18]]);
  all([['hive', 10, 25], ['hive', 13, 25], ['hive', 16, 25], ['log', 4, 11], ['log', 27, 19], ['find', 4, 6], ['find', 27, 10], ['find', 17, 27], ['find', 4, 25]]);
  row('fence', 8, 26, 5); row('fence', 8, 8, 6, 7); row('fence', 26, 26, 6, 11);
  // Bienenwiese
  for (const [x, y] of [[9, 26], [11, 24], [12, 26], [14, 24], [15, 26], [17, 24], [18, 26], [11, 27], [14, 27]]) all([[(['flowers_red', 'flowers_yellow', 'flowers_blue'] as const)[(x + y) % 3], x, y]]);
  all([['flowers_yellow', 10, 13], ['flowers_red', 16, 13], ['flowers_blue', 22, 13], ['flowers_red', 11, 15], ['flowers_blue', 17, 15]]);
  meadow(20, 16, 28, 28, 0.55);
  scatter(0.14, 71, ['birch', 'hydrangea', 'bush', 'oak']);
  return out;
}
function quarry() {
  const { out, put, row, all, scatter, grove } = layout('quarry', 'q'); put('lab', 12, 22); row('path_dirt', 11, 17, 25); all([['barrel', 16, 23], ['lantern', 11, 24]]);
  all([['cliff', 4, 3], ['cliff', 7, 3], ['cliff', 10, 3], ['mine', 13, 3], ['cliff', 16, 3], ['cliff', 19, 3], ['cliff', 22, 3], ['cliff', 3, 6], ['cliff', 25, 6], ['cliff', 3, 11], ['cliff', 26, 11]]);
  all([['signpost', 11, 27], ['cart', 17, 8], ['cart', 8, 14], ['barrel', 18, 7], ['lantern', 12, 7], ['lantern', 17, 7], ['lantern', 11, 21], ['campfire', 20, 18], ['bench', 19, 20]]);
  all([['boulder', 7, 9], ['boulder', 10, 10], ['boulder', 21, 8], ['boulder', 23, 14], ['boulder', 15, 16], ['boulder', 7, 18], ['boulder', 24, 20], ['ore', 8, 6], ['ore', 21, 11], ['ore', 13, 12], ['ore', 23, 9], ['find', 5, 15], ['find', 26, 17], ['find', 16, 23]]);
  // Geröllhalde: hier liegt der meiste Stein im Tal
  grove(17, 12, 25, 19, 0.7, ['rock']); grove(5, 8, 12, 17, 0.4, ['rock']);
  // Ausgetretener Boden mit unregelmäßigem Rand
  for (let x = 4; x <= 27; x++) for (let y = 5; y <= 22; y++) if (((x - 15) / 11) ** 2 + ((y - 12.5) / 8.5) ** 2 < 1 + (hash(x, y, 7) - 0.5) * 0.2) put('path_dirt', x, y);
  row('path_dirt', 10, 10, 20, 28);
  all([['rock', 5, 21], ['rock', 14, 25], ['stump', 22, 25]]); scatter(0.24, 51, ['pine', 'rock', 'birch', 'bush', 'pine']);
  return out;
}
function fair() {
  const { out, row, all, scatter, meadow } = layout('fair', 'w');
  all([['fest_center', 13, 14], ['fest_stall', 5, 12], ['stage', 21, 11], ['garland', 9, 9], ['garland', 18, 9], ['garland', 9, 20], ['garland', 18, 20], ['garland', 9, 13], ['garland', 18, 17],
    ['fest_table', 11, 21], ['fest_table', 15, 21], ['fest_table', 11, 23], ['fest_table', 15, 23], ['bench', 20, 17], ['hay', 20, 11], ['hay', 25, 17], ['barrel', 8, 12], ['campfire', 21, 23], ['stump', 22, 24], ['stump', 20, 24], ['signpost', 14, 4], ['lantern', 12, 6], ['lantern', 15, 6]]);
  row('path_brick', 13, 13, 3, 9); row('path_stone', 10, 17, 10, 19); row('path_dirt', 5, 9, 15); row('path_dirt', 18, 24, 15); row('path_dirt', 13, 13, 20, 24);
  all([['find', 4, 6], ['find', 26, 8], ['find', 25, 26], ['find', 6, 25], ['flowers_red', 11, 8], ['flowers_yellow', 15, 8], ['flowers_blue', 16, 8], ['flowers_yellow', 10, 8], ['flowers_red', 7, 17], ['flowers_blue', 8, 18], ['planter', 12, 9], ['planter', 14, 9], ['planter', 9, 16], ['planter', 4, 14]]);
  meadow(3, 17, 9, 28, 0.6);
  scatter(0.16, 61, ['oak', 'apple', 'birch', 'apple', 'hydrangea', 'bush']);
  return out;
}
function beach() {
  const { out, put, row, all, scatter } = layout('beach', 'b'); put('beach_hut', 18, 4); row('path_dirt', 13, 21, 7);
  row('path_dirt', 3, 12, 7); for (let y = 8; terrainAt(12, y, 'beach') === 'grass'; y++) put('path_dirt', 12, y);
  for (let y = 17; y <= 26; y++) put('jetty', 12, y); row('jetty', 13, 20, 26); put('cutter', 13, 23);
  all([['signpost', 4, 6], ['signpost', 13, 16], ['lantern', 10, 8], ['lantern', 11, 16], ['barrel', 10, 16], ['crate', 10, 15], ['beach_chair', 16, 13], ['beach_chair', 20, 14], ['beach_chair', 6, 14], ['parasol', 18, 14], ['parasol', 8, 13], ['sandcastle', 23, 16], ['campfire', 25, 13], ['stump', 26, 14], ['stump', 24, 12],
    ['palm', 4, 13], ['palm', 9, 11], ['palm', 14, 12], ['palm', 19, 11], ['palm', 22, 12], ['palm', 27, 12], ['palm', 28, 15], ['palm', 3, 16], ['boat', 23, 20], ['buoy', 8, 23], ['buoy', 25, 24], ['buoy', 22, 27], ['buoy', 5, 20]]);
  all([['shells', 5, 17], ['shells', 8, 16], ['shells', 15, 16], ['shells', 18, 16], ['shells', 21, 17], ['shells', 26, 16], ['driftwood', 4, 15], ['driftwood', 17, 15], ['driftwood', 27, 14], ['berrybush', 24, 6], ['berrybush', 7, 4], ['find', 5, 11], ['find', 24, 15], ['find', 15, 14], ['find', 25, 5]]);
  scatter(0.2, 81, ['birch', 'hydrangea', 'bush', 'pine', 'oak']);
  all([['flowers_yellow', 8, 6], ['flowers_red', 14, 8], ['flowers_blue', 17, 7], ['flowers_yellow', 22, 8], ['bench', 15, 6]]);
  return out;
}
/** Der Kutter auf See. Der Rumpf liegt unter allem, was an Bord steht. */
function sea() {
  const { x, y } = DECK, list: [ObjectKind, number, number][] = [['ship', x, y], ['wheelhouse', x + 1, y], ['crate', x, y], ['bench', x + 4, y]];
  return Object.fromEntries(list.map(([kind, a, b]): [string, FarmObject] => { const id = `s_${kind}`; return [id, { id, kind, x: a, y: b, rot: 0 }]; }));
}
/** Die gemeinsamen Gebiete sind für alle gleich und stehen deshalb als Daten im Code. */
export const MAPS: Record<SharedArea, Record<string, FarmObject>> = { village: VILLAGE, forest: forest(), lake: lake(), orchard: orchard(), quarry: quarry(), fair: fair(), beach: beach(), sea: sea(), ...(Object.fromEntries(Object.entries(INNER).map(([k, v]) => [`in_${k}`, v.furniture])) as Record<InnerArea, Record<string, FarmObject>>) };
export const OCCS: Record<SharedArea, Occupancy> = { village: VILLAGE_OCC, forest: occupancy(MAPS.forest), lake: occupancy(MAPS.lake), orchard: occupancy(MAPS.orchard), quarry: occupancy(MAPS.quarry), fair: occupancy(MAPS.fair), beach: occupancy(MAPS.beach), sea: occupancy(MAPS.sea), ...(Object.fromEntries(Object.keys(INNER).map((k) => [`in_${k}`, innerOcc(k as PlaceId)])) as Record<InnerArea, Occupancy>) };
export const areaBlocked = (area: SharedArea) => (x: number, y: number) => isBlocked(OCCS[area], x, y, area);

export interface GatherNode { id: string; kind: NodeKind; area: SharedArea; x: number; y: number }
export const GATHER = new Map<string, GatherNode>();
for (const [area, m] of Object.entries(MAPS)) for (const o of Object.values(m)) if (isNode(o.kind)) GATHER.set(o.id, { id: o.id, kind: o.kind, area: area as SharedArea, x: o.x, y: o.y });
/** Zustand einer Sammelstelle für eine Person. `at` nennt die Zeit, ab der es wieder etwas gibt. */
export function nodeState(id: string, gathered: Record<string, number>, now: number): { ready: boolean; at: number; why?: 'grow' | 'season' | 'fest' } {
  const n = GATHER.get(id)!, def = nodeDef(n.kind), at = (gathered[id] ?? 0) + def.minutes * MIN;
  if (n.kind === 'find' && !festAt(now)) return { ready: false, at: 0, why: 'fest' };
  if (def.rest?.includes(gameTime(now).season)) return { ready: false, at: 0, why: 'season' };
  return gathered[id] && at > now ? { ready: false, at, why: 'grow' } : { ready: true, at: now };
}
export const areaName = (a: Area) => (a === 'farm' ? 'Farm' : a === 'house' ? 'Haus' : a === 'mine' ? 'Alter Stollen' : AREAS[a].name);
