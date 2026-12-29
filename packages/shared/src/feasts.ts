import { FOLK_DOING } from './folk';
import type { Face } from './avatar';
import { areaBlocked, MAPS, OCCS } from './areas';
import { hash, MAP_SIZE } from './config';
import { baseOf, isWare, valueOf } from './goods';
import { EXITS, gate, terrainAt, type PublicArea } from './map';
import type { NpcId } from './npcs';
import { isPath, type FarmObject } from './objects';
import { findPath, type Pt } from './path';
import type { AnimName } from './pixel';
import { NEW_FEAST, type FeastPart, type Player } from './state';
import { DAY_MS, dayIndexOf, dayStart, FEAST_DAYS, gameTime, isFeastDay, seasonOf, type Season } from './time';

/** Stadtfeste: An vier festen Tagen je Jahreszeit kommt das ganze Dorf zusammen. Ein neues Fest braucht nur einen Eintrag. */
export const FEAST_KINDS = ['hunt', 'dance', 'pot', 'catch'] as const;
export type FeastKind = (typeof FEAST_KINDS)[number];
export interface FeastDef { name: string; kind: FeastKind; area: PublicArea; /** Spielstunden */ from: number; to: number; /** Mitte des Geschehens */ at: Pt; text: string; /** Was man sucht, in Ein- und Mehrzahl */ find?: [string, string] }
const f = (name: string, kind: FeastKind, area: PublicArea, from: number, to: number, x: number, y: number, text: string, find?: [string, string]): FeastDef => ({ name, kind, area, from, to, at: { x, y }, text, find });
export const FEASTS: Record<Season, [FeastDef, FeastDef, FeastDef, FeastDef]> = {
  spring: [
    f('Nestersuche', 'hunt', 'fair', 10, 14, 13, 17, 'Auf der ganzen Festwiese sind bunte Nester versteckt.', ['Nest', 'Nester']),
    f('Blütentanz', 'dance', 'fair', 15, 19, 13, 17, 'Alle tanzen zwischen Blüten und Lichterketten.'),
    f('Große Suppe', 'pot', 'village', 17, 21.5, 16, 17, 'Jeder wirft etwas in den Dorfkessel, und dann wird gemeinsam gelöffelt.'),
    f('Angeltag', 'catch', 'lake', 9, 13, 9, 14, 'Das ganze Dorf steht mit der Angel am Spiegelsee.'),
  ],
  summer: [
    f('Fischerfest', 'catch', 'beach', 10, 14, 11, 16, 'Wer zieht in der Muschelbucht die meisten Fische an Land?'),
    f('Tanz unter Lampions', 'dance', 'beach', 18, 22, 12, 14, 'Barfuß im Sand, bis der Mond über der Bucht steht.'),
    f('Grillabend', 'pot', 'beach', 17, 21.5, 25, 13, 'Am Strand brennt das große Feuer. Alle bringen etwas zum Grillen mit.'),
    f('Glühwürmchennacht', 'hunt', 'forest', 18.5, 22, 17, 18, 'Im dunklen Wald blinken Glühwürmchen. Wer findet sie alle?', ['Glühwürmchen', 'Glühwürmchen']),
  ],
  autumn: [
    f('Erntetafel', 'pot', 'village', 16, 21, 16, 17, 'Die Ernte ist im Haus. Jetzt wird geteilt, gekocht und gelacht.'),
    f('Kürbissuche', 'hunt', 'orchard', 10, 14, 13, 14, 'Zwischen den Obstbäumen haben sich kleine Kürbisse versteckt.', ['Kürbis', 'Kürbisse']),
    f('Laternentanz', 'dance', 'fair', 18, 22, 13, 17, 'Bunte Laternen, bunte Blätter und Musik bis in den Abend.'),
    f('Karpfentag', 'catch', 'lake', 9, 13, 9, 14, 'Die Karpfen sind rund und der See ist still. Noch.'),
  ],
  winter: [
    f('Sternsuche', 'hunt', 'forest', 17, 21, 17, 18, 'Heute Nacht sind kleine Sterne in den Wald gefallen.', ['Stern', 'Sterne']),
    f('Eisangeln', 'catch', 'lake', 10, 14, 9, 14, 'Dicke Mützen, heißer Tee und lauter kleine Löcher im Eis.'),
    f('Wintertafel', 'pot', 'village', 16, 21, 16, 17, 'Draußen ist es kalt, am Kessel ist es warm.'),
    f('Lichtertanz', 'dance', 'fair', 18.5, 22, 13, 17, 'Das Jahr geht zu Ende. Das wird durchgetanzt.'),
  ],
};
export interface Feast { key: string; day: number; def: FeastDef; season: Season; start: number; end: number }
/** Das Fest an einem Spieltag. */
export function feastOn(day: number): Feast | null {
  if (!isFeastDay(day)) return null;
  const season = seasonOf(day), g = gameTime(dayStart(day)), def = FEASTS[season][FEAST_DAYS.indexOf(g.day)], at = (h: number) => dayStart(day) + (h / 24) * DAY_MS;
  return { key: `${g.year}-${season}-${g.day}`, day, def, season, start: at(def.from), end: at(def.to) };
}
/** Läuft gerade ein Fest? */
export function feastAt(now: number): Feast | null { const e = feastOn(dayIndexOf(now)); return e && now >= e.start && now < e.end ? e : null; }
/** Laufendes oder nächstes Fest. */
export function nextFeast(now: number): Feast { let d = dayIndexOf(now); for (;; d++) { const e = feastOn(d); if (e && now < e.end) return e; } }
/** Alle Feste der laufenden Jahreszeit */
export const feastsOf = (now: number): Feast[] => { const g = gameTime(now), first = g.dayIndex - g.day + 1; return FEAST_DAYS.map((d) => feastOn(first + d - 1)!); };
export const feastHours = (d: FeastDef) => { const h = (v: number) => (v % 1 ? `${Math.floor(v)}:30` : `${v}`); return `${h(d.from)} bis ${h(d.to)} Uhr`; };

export const feastPart = (p: Pick<Player, 'life'>, key: string): FeastPart => (p.life.feast.key === key ? p.life.feast : { ...NEW_FEAST, key });
/** Fürs Mitmachen, einmal je Fest */
export const FEAST_JOIN = { coins: 80, gems: 1, marks: 5, points: 12 };
export const FEAST_FINDS = 8, FIND_COINS = 15, FIND_ALL = { gems: 2, marks: 6 };
export const DANCES = 3, DANCE_MS = 9000;
/** Preise beim Angelfest, sobald so viele Fische im Eimer sind */
export const CATCH_PRIZES = [{ fish: 1, coins: 40, marks: 2, gems: 0 }, { fish: 3, coins: 80, marks: 4, gems: 0 }, { fish: 6, coins: 160, marks: 6, gems: 2 }];
/** Beim Fest beißt es schneller. */
export const FEAST_PACE = 0.55;
/** Was in den Topf darf */
const RAW = ['feed', 'wool', 'cloth', 'wood', 'stone', 'ore', 'silver', 'amethyst', 'starstone', 'shell', 'goldfish', 'sunflower', 'lanternfish', 'goo', 'geode', 'quartz', 'topaz', 'jade', 'opal', 'fossil_fern', 'fossil_fish', 'dragon_tooth', 'meteor', 'old_wels', 'mist_queen', 'storm_ray', 'ghost_squid'];
export const isTasty = (i: string) => isWare(i) && !RAW.includes(baseOf(i));
export const potStars = (i: string) => { const v = isWare(i) ? valueOf(i) : 0; return v >= 60 ? 3 : v >= 22 ? 2 : 1; };
/** Der Kessel im Dorf, am Strand das große Feuer */
export const potOf = (d: FeastDef): FarmObject | undefined => (d.kind === 'pot' ? Object.values(MAPS[d.area]).find((o) => (o.kind === 'kettle' || o.kind === 'campfire') && Math.hypot(o.x - d.at.x, o.y - d.at.y) < 1.5) : undefined);

/** Freie, erreichbare Kacheln eines Gebiets, ohne Wege */
const openTiles = new Map<PublicArea, Pt[]>();
function tiles(area: PublicArea): Pt[] {
  let l = openTiles.get(area);
  if (!l) {
    const blocked = areaBlocked(area), start = gate(EXITS[area][0]).inner, seen = new Set([`${start.x},${start.y}`]), queue = [start]; l = [];
    for (const p of queue) { l.push(p); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + i, y = p.y + j, k = `${x},${y}`; if (x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE || seen.has(k) || blocked(x, y)) continue; seen.add(k); queue.push({ x, y }); } }
    openTiles.set(area, l);
  }
  return l;
}
/** Hier liegen die versteckten Dinge. Für alle gleich, bei jedem Fest woanders und nie hinter etwas Hohem. */
const hidden = new Map<string, Pt[]>();
export function feastFinds(e: Feast): Pt[] {
  if (e.def.kind !== 'hunt') return [];
  let l = hidden.get(e.key);
  if (!l) {
    const { area, at } = e.def, occ = OCCS[area], busy = (x: number, y: number) => { const o = occ.get(`${x},${y}`); return !!o && !isPath(o.kind); };
    const all = tiles(area).filter((p) => p.x > 3 && p.y > 3 && p.x < 25 && p.y < 25 && !occ.get(`${p.x},${p.y}`) && ![[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]].some(([i, j]) => busy(p.x + i, p.y + j)) && Math.hypot(p.x - at.x, p.y - at.y) > 5)
      .map((p) => ({ p, h: hash(p.x, p.y, e.day + 5) })).sort((a, b) => a.h - b.h).map((q) => q.p);
    l = []; for (let gap = 6; l.length < FEAST_FINDS && gap >= 0; gap--) for (const p of all) if (l.length < FEAST_FINDS && !l.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < gap)) l.push(p);
    if (hidden.size > 8) hidden.clear(); hidden.set(e.key, l);
  }
  return l;
}
export interface FeastSpot { x: number; y: number; dir: number; anim: AnimName; text: string; face: Face; /** dreht sich zur Musik */ dance?: boolean }
const ORDER: NpcId[] = ['martha', 'ben', 'clara', 'oskar', 'finn', 'emma', 'quirin', 'hedda', 'thilda', 'jonte', 'ayla'];
const DOING: Record<FeastKind, Record<NpcId, [AnimName, string]>> = {
  hunt: { martha: ['harvest', 'schaut unter jeden Halm'], ben: ['idle', 'sucht mit den Händen in den Taschen'], clara: ['use', 'hakt gefundene Verstecke ab'], oskar: ['harvest', 'kriecht durchs Gras'], finn: ['wave', 'glaubt, er hätte etwas gesehen'], emma: ['harvest', 'hebt vorsichtig ein Blatt an'], ...FOLK_DOING.hunt },
  dance: { martha: ['idle', 'tanzt und lacht'], ben: ['idle', 'wippt im Takt'], clara: ['idle', 'zählt leise die Schritte mit'], oskar: ['idle', 'tanzt, dass der Boden bebt'], finn: ['idle', 'dreht sich viel zu schnell'], emma: ['idle', 'tanzt mit geschlossenen Augen'], ...FOLK_DOING.dance },
  pot: { martha: ['use', 'schmeckt die Suppe ab'], ben: ['idle', 'hält seine Schale fest'], clara: ['wave', 'begrüßt alle am Kessel'], oskar: ['use', 'schürt das Feuer'], finn: ['wave', 'will noch einen Nachschlag'], emma: ['idle', 'wärmt sich die Hände'], ...FOLK_DOING.pot },
  catch: { martha: ['fish', 'angelt mit einem Stück Brot'], ben: ['fish', 'angelt und schweigt zufrieden'], clara: ['fish', 'angelt streng nach Anleitung'], oskar: ['fish', 'angelt mit einem riesigen Haken'], finn: ['fish', 'zieht viel zu früh'], emma: ['fish', 'redet den Fischen gut zu'], ...FOLK_DOING.catch },
};
/** Wo das Dorf beim Fest steht. Je Person ein bis zwei Plätze rund um die Mitte. */
const placed = new Map<string, Record<NpcId, FeastSpot[]>>();
export function feastSpots(e: Feast): Record<NpcId, FeastSpot[]> {
  const known = placed.get(e.key); if (known) return known;
  const { area, at, kind } = e.def, taken: Pt[] = [], free = tiles(area).filter((p) => { const o = OCCS[area].get(`${p.x},${p.y}`); return !o || isPath(o.kind) || o.kind === 'jetty'; }), c = { x: at.x + (kind === 'dance' ? 0.5 : 0), y: at.y };
  const near = (x: number, y: number, ok: (p: Pt) => boolean = () => true): Pt => { let best = free[0], d = 1e9; for (const p of free) { const n = Math.hypot(p.x - x, p.y - y); if (n < d && ok(p) && !taken.some((t) => Math.hypot(t.x - p.x, t.y - p.y) < 1.4)) { d = n; best = p; } } taken.push(best); return best; };
  const look = (p: Pt, q: Pt) => (Math.round((Math.atan2(q.y - p.y, q.x - p.x) / Math.PI) * 4) + 8) % 8, wet = (p: Pt) => [[1, 0], [0, -1], [0, 1], [-1, 0]].find(([i, j]) => terrainAt(p.x + i, p.y + j, area) === 'water');
  const out = {} as Record<NpcId, FeastSpot[]>;
  ORDER.forEach((id, i) => {
    const [anim, text] = DOING[kind][id], face: Face = id === 'ben' ? 'smile' : 'laugh', spot = (p: Pt, q: Pt): FeastSpot => ({ ...p, dir: look(p, q), anim, text, face, ...(kind === 'dance' ? { dance: true } : {}) });
    if (kind === 'catch') { const p = near(c.x, c.y, (t) => !!wet(t)), w = wet(p) ?? [1, 0]; out[id] = [spot(p, { x: p.x + w[0], y: p.y + w[1] })]; return; }
    const at2 = (turn: number, r: number) => { const a = ((i + turn) / ORDER.length) * Math.PI * 2 + 0.4; return near(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r); };
    if (kind === 'hunt') { const a = at2(0, 5 + hash(i, e.day) * 4), b = at2(0.4, 6 + hash(e.day, i) * 4); out[id] = [spot(a, b), spot(b, { x: b.x + 1, y: b.y + 1 })]; }
    else { const p = at2(0, kind === 'dance' ? 3.4 : 2.9); out[id] = [spot(p, c)]; }
  });
  if (placed.size > 8) placed.clear(); placed.set(e.key, out);
  return out;
}
/** Fische der anderen beim Angelfest. Steigt mit der Zeit und ist für alle gleich. */
export function feastRivals(e: Feast, now: number): [NpcId, number][] {
  const done = Math.max(0, Math.min(1, (now - e.start) / (e.end - e.start)));
  return ORDER.map((id, i): [NpcId, number] => [id, Math.floor((id === 'ben' ? 6 + hash(e.day, 3) * 3 : 1 + hash(e.day, i, 8) * 4.5) * done)]).sort((a, b) => b[1] - a[1]);
}
/** Kommt man vom Eingang bis dorthin? Für Tests. */
export const feastReach = (area: PublicArea, p: Pt) => { const s = gate(EXITS[area][0]).inner; return (s.x === p.x && s.y === p.y) || !!findPath(MAP_SIZE, areaBlocked(area), () => 1, s, [p]); };
