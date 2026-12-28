import { hash, MAP_SIZE } from './config';
import type { ItemId } from './goods';
import { AREAS, MAPS, OCCS } from './areas';
import { EXITS, gate, isBlocked, occupancy, SPAWN, type Area, type Occupancy, type SharedArea } from './map';
import { footprint, objectDef, type FarmObject, type ObjectKind } from './objects';
import type { Pt } from './path';
import { gameTime, weatherOf, type Weather } from './time';

/** Versteckte Wichtel. Jeder hat sein Gebiet, seine Zeit und jeden Spieltag ein anderes Versteck. Wer gefunden ist, zieht auf die Farm und hilft einmal am Spieltag. */
export interface GnomeDef {
  name: string; /** Farben für Mütze, Kittel und Bart. Ohne Bart gibt es Zöpfe. */ cap: string; coat: string; beard: string | null;
  area: Exclude<Area, 'house' | 'sea'>; /** Uhrzeit von, bis (auch über Mitternacht) */ from: number; to: number; /** Bei diesem Wetter auch außerhalb der Uhrzeit */ also?: Weather[]; /** Nur bei diesem Wetter nicht */ never?: Weather[];
  hint: string; hello: string; text: string; /** Was er kann */ skill: string; ask: string; thanks: string;
  job: 'water' | 'harvest' | 'brush' | 'bring'; items?: Partial<Record<ItemId, number>>; coins?: number;
}
export const GNOMES = {
  krume: { name: 'Krume', cap: '#d9483f', coat: '#5b8bc9', beard: '#fbf4e6', area: 'village', from: 6, to: 18, hint: 'Er riecht frisches Brot auf hundert Schritt und lässt sich nur am Tag blicken.', hello: 'Erwischt! Ich wollte nur ganz kurz an Marthas Brötchen riechen!', text: 'Schläft am liebsten im Brotkorb und kennt jeden Krümel beim Namen.', skill: 'Bringt Futter und ein Brot', ask: 'Gehst du für mich einkaufen?', thanks: 'Eins für dich, ein halbes für mich!', job: 'bring', items: { feed: 5, bread: 1 } },
  knolle: { name: 'Knolle', cap: '#e8893a', coat: '#6f8f4a', beard: '#e9c79a', area: 'farm', from: 15, to: 22, hint: 'Ganz in deiner Nähe! Kommt heraus, wenn die Arbeit auf dem Hof fast getan ist.', hello: 'Was, du siehst mich? Ich wohne hier doch schon länger als du!', text: 'Redet mit Rüben. Die Rüben antworten, sagt Knolle.', skill: 'Erntet bis zu 20 reife Felder', ask: 'Hilfst du mir bei der Ernte?', thanks: 'Zack, zack, alles im Korb!', job: 'harvest' },
  moos: { name: 'Moosbert', cap: '#5f9a4c', coat: '#8a5f42', beard: '#cfe0b4', area: 'forest', from: 7, to: 20, hint: 'Im Flüsterwald ist nicht alles Moos, was grün ist.', hello: 'Pssst! Ich spiele Moos. Seit elf Jahren. Bis gerade eben lief es super.', text: 'Bewegt sich so wenig, dass ihm manchmal Pilze auf der Mütze wachsen.', skill: 'Bringt Holz und Waldpilze', ask: 'Schaust du nach Holz?', thanks: 'Der Wald gibt gern, wenn man höflich fragt.', job: 'bring', items: { wood: 5, mushroom: 2 } },
  tropf: { name: 'Tropf', cap: '#4f7fc4', coat: '#7cc4d8', beard: '#dcecf5', area: 'lake', from: 5, to: 10, also: ['rain', 'snow'], hint: 'Mag es nass. Schau früh am Morgen am Spiegelsee nach oder wenn es regnet.', hello: 'Plitsch! Du hast ja ganz trockene Schuhe. Das lässt sich ändern!', text: 'Zählt Regentropfen. Ist bei vier Millionen und verzählt sich nie.', skill: 'Gießt alle trockenen Felder', ask: 'Gießt du heute die Felder?', thanks: 'Platsch, platsch, fertig! Du bist auch ein bisschen nass geworden. Hihi.', job: 'water' },
  flausch: { name: 'Flausch', cap: '#ef86ab', coat: '#f3d9e2', beard: null, area: 'orchard', from: 8, to: 19, never: ['rain'], hint: 'Summt mit den Bienen auf der Obstplantage. Bei Regen bleibt sie zu Hause.', hello: 'Oh! Du hast so leise geschaut, das mögen die Bienen. Und ich auch.', text: 'Flicht den Schafen heimlich Zöpfe und schwört, dass es der Wind war.', skill: 'Striegelt alle Tiere', ask: 'Kümmerst du dich um die Tiere?', thanks: 'Alle weich, alle glücklich, alle mit Schleifchen!', job: 'brush' },
  kiesel: { name: 'Kiesel', cap: '#8a7fa8', coat: '#6b6f7d', beard: '#c9c3cf', area: 'quarry', from: 9, to: 21, hint: 'Im Steinbruch klopft es manchmal, obwohl niemand arbeitet.', hello: 'Hart wie Stein, still wie Stein … und jetzt gefunden wie ein Stein. Na gut.', text: 'Sammelt Steine nach Geschmack. Granit schmeckt nach Montag.', skill: 'Bringt Stein und Erz', ask: 'Findest du ein paar Steine?', thanks: 'Nur die besten. An dem hier habe ich geleckt.', job: 'bring', items: { stone: 5, ore: 1 } },
  perle: { name: 'Perle', cap: '#35a99b', coat: '#f1c98a', beard: null, area: 'beach', from: 10, to: 20, hint: 'In der Muschelbucht baut nachts jemand die Sandburgen fertig. Tagsüber ruht sie sich dort aus.', hello: 'Ahoi! Ich dachte, du wärst eine Möwe. Eine sehr große, nette Möwe.', text: 'Hört in jeder Muschel ein anderes Lied und singt alle gleichzeitig.', skill: 'Bringt Muscheln und einen Fisch', ask: 'Gehst du für mich an den Strand?', thanks: 'Die Muscheln rauschen noch. Den Fisch habe ich überredet.', job: 'bring', items: { shell: 4, mackerel: 1 } },
  funkel: { name: 'Funkel', cap: '#f0c03c', coat: '#5a4f96', beard: '#fff3c4', area: 'fair', from: 20, to: 5, hint: 'Wenn es dunkel ist, tanzt auf der Festwiese ein einzelnes Licht.', hello: 'Du bist noch wach? Wunderbar! Nachts gehören die Sterne uns ganz allein!', text: 'Poliert nachts die Sterne. Darum fällt manchmal einer herunter.', skill: 'Findet verlorene Münzen', ask: 'Hast du etwas Glitzerndes gefunden?', thanks: 'Lag alles unter der Tanzfläche. Ich habe es poliert!', job: 'bring', coins: 60 },
} as const satisfies Record<string, GnomeDef>;
export type GnomeId = keyof typeof GNOMES;
export const GNOME_IDS = Object.keys(GNOMES) as [GnomeId, ...GnomeId[]];
export const gnomeDef = (id: GnomeId): GnomeDef => GNOMES[id];
/** Belohnung fürs Finden und für alle zusammen. Knolle schafft so viele Felder. */
export const GNOME_FIND = { coins: 60, gems: 1, xp: 25 }, GNOME_ALL = { coins: 500, gems: 5, xp: 100 }, GNOME_REAP = 20;
export type Gnomes = Partial<Record<GnomeId, number>>;
export const gnomePlace = (id: GnomeId) => { const { area } = gnomeDef(id); return area === 'farm' ? 'Deine Farm' : AREAS[area].name; };

/** Ist der Wichtel gerade in seinem Versteck? */
export function gnomeAwake(id: GnomeId, now: number): boolean {
  const d = gnomeDef(id), { clock, dayIndex } = gameTime(now), w = weatherOf(dayIndex);
  if (d.never?.includes(w)) return false; if (d.also?.includes(w)) return true;
  return d.from < d.to ? clock >= d.from && clock < d.to : clock >= d.from || clock < d.to;
}
/** Dahinter passt ein Wichtel. Die Zahl sagt, wie viele Pixel er zur Seite herausschaut. */
export const HIDEOUTS: Partial<Record<ObjectKind, number>> = {
  barrel: 11, crate: 12, hay: 14, rock: 14, stump: 12, bush: 15, hydrangea: 15, planter: 11, berrybush: 15, boulder: 16, log: 15, hive: 12, sandcastle: 15, oak: 11, birch: 9, apple: 10, palm: 9, cherry_tree: 10, apple_tree: 10, plum_tree: 10, scarecrow: 9, snowman: 11, pumpkins: 14,
};
/** `x`, `y`: wo er steht. `side`: zu welcher Seite er herausschaut. `at`: Kachel des Verstecks. */
export interface Hideout { x: number; y: number; side: 1 | -1; at: Pt; object: string }
function hideouts(objects: Record<string, FarmObject>, occ: Occupancy, area: Area, start: Pt): FarmObject[] {
  const bad = (x: number, y: number) => x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE || isBlocked(occ, x, y, area), seen = new Set([`${start.x},${start.y}`]), todo = [start];
  for (const p of todo) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + a, y = p.y + b, k = `${x},${y}`; if (!seen.has(k) && !bad(x, y)) { seen.add(k); todo.push({ x, y }); } }
  const open = (x: number, y: number) => seen.has(`${x},${y}`);
  // Kacheln, die ein Haus oder Baum davor auf dem Bildschirm verdeckt
  const covered = new Set<string>();
  for (const o of Object.values(objects)) {
    const [w, h] = footprint(o.kind, o.rot), big = objectDef(o.kind).solid && w * h >= 4, tree = /^(oak|birch|pine|palm|apple|.*_tree)$/.test(o.kind); if (!big && !tree) continue;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 1; k <= (big ? 6 : 2); k++) for (const [a, b] of big ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]]) covered.add(`${o.x + i - k + a},${o.y + j - k + b}`);
  }
  // Vorn und an den Seiten frei, damit man die Mütze sehen und hinlaufen kann
  return Object.values(objects).filter((o) => HIDEOUTS[o.kind] && !covered.has(`${o.x},${o.y}`) && open(o.x + 1, o.y + 1) && open(o.x + 1, o.y) && open(o.x, o.y + 1) && !bad(o.x + 1, o.y - 1) && !bad(o.x - 1, o.y + 1)).sort((a, b) => (a.id < b.id ? -1 : 1));
}
const cache = new WeakMap<object, FarmObject[]>();
function placesIn(area: Area, objects: Record<string, FarmObject>): FarmObject[] {
  let l = cache.get(objects);
  if (!l) cache.set(objects, l = hideouts(objects, area === 'farm' ? occupancy(objects) : OCCS[area as SharedArea], area, area === 'farm' ? { x: Math.floor(SPAWN.x), y: Math.floor(SPAWN.y) } : gate(EXITS[area][0]).inner));
  return l;
}
/** Wo der Wichtel gerade steckt, oder null, wenn er nicht da ist. `farm` sind die Dinge auf der eigenen Farm. */
export function gnomeSpot(id: GnomeId, now: number, farm: Record<string, FarmObject>): Hideout | null {
  if (!gnomeAwake(id, now)) return null;
  const { area, from, to } = gnomeDef(id), n = GNOME_IDS.indexOf(id), { clock, dayIndex } = gameTime(now), night = from > to && clock < to ? dayIndex - 1 : dayIndex, l = placesIn(area, area === 'farm' ? farm : MAPS[area]);
  if (!l.length) return null;
  const o = l[Math.floor(hash(night, n, 91) * l.length)], side = hash(night, n, 92) < 0.5 ? 1 : -1, s = (HIDEOUTS[o.kind]! / 64) * side;
  return { x: o.x + 0.5 + s - 0.12, y: o.y + 0.5 - s - 0.12, side, at: { x: o.x, y: o.y }, object: o.id };
}
