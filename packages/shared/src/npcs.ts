import type { Avatar, Face } from './avatar';
import { MAP_SIZE } from './config';
import type { ItemId } from './goods';
import { doorOf, EXITS, exitTo, gate, isBlocked, occupancy, type SharedArea } from './map';
import { areaBlocked, OCCS } from './areas';
import { festAt } from './fests';
import { isHouse } from './estate';
import { isHome } from './animals';
import { footprint, isPath, type FarmObject } from './objects';
import { findPath, type Pt } from './path';
import type { AnimName } from './pixel';
import { DAY_MS, dayIndexOf, dayStart, DAYS_PER_SEASON, gameTime, seasonOf, SEASONS, weatherOf, type Season } from './time';
import { PLACES, type PlaceId } from './village';
import type { Area } from './map';

export const NPC_IDS = ['martha', 'ben', 'clara', 'oskar', 'finn', 'emma'] as const;
export type NpcId = (typeof NPC_IDS)[number];
/** Ort und Tätigkeit. x, y ist die Kachel, von der aus gehandelt wird. */
interface Spot { x: number; y: number; dir: number; anim: AnimName; text: string; face?: Face; /** genaue Sitzposition */ seat?: Pt; farm?: 'mailbox' | 'stable' | 'garden' | /** vor der Haustür */ 'home'; /** außerhalb des Dorfs */ area?: SharedArea }
interface Stop { h: number; spots: Spot[]; /** im Haus, nicht ansprechbar */ inside?: string }
export interface NpcDef {
  name: string; job: string; home: PlaceId; look: Avatar; about: string;
  love: ItemId[]; like: ItemId[]; dislike: ItemId[]; birthday: { season: Season; day: number };
}

const L = (o: Partial<Avatar>): Avatar => ({ skin: 1, hair: 'short', hairColor: 1, eyes: 0, face: 'smile', top: 'shirt', topColor: 0, bottom: 'pants', bottomColor: 10, shoes: 'boots', shoesColor: 9, hat: 'none', hatColor: 0, acc: 'none', accColor: 0, ...o });
export const NPCS: Record<NpcId, NpcDef> = {
  martha: {
    name: 'Martha', job: 'Bäckerin', home: 'bakery', about: 'Steht vor allen anderen auf und kennt jeden Appetit im Dorf.',
    look: L({ skin: 1, hair: 'buns', hairColor: 2, eyes: 2, top: 'sweater', topColor: 7, bottom: 'longskirt', bottomColor: 8, shoes: 'sneaker', shoesColor: 0, hat: 'beanie', hatColor: 8 }),
    love: ['strawberry', 'flour', 'berry'], like: ['wheat', 'sunflower', 'egg', 'milk'], dislike: ['corn'], birthday: { season: 'spring', day: 12 },
  },
  ben: {
    name: 'Ben', job: 'Fischer', home: 'fisher_hut', about: 'Redet wenig, hört viel und weiß, wann es regnet.',
    look: L({ skin: 3, hair: 'curly', hairColor: 0, eyes: 0, face: 'neutral', top: 'overall', topColor: 4, bottom: 'pants', bottomColor: 4, shoes: 'boots', shoesColor: 2, hat: 'cap', hatColor: 10 }),
    love: ['corn', 'bread', 'pike'], like: ['potato', 'tomato', 'goat_cheese', 'mackerel', 'fish_soup'], dislike: ['sunflower'], birthday: { season: 'summer', day: 21 },
  },
  clara: {
    name: 'Clara', job: 'Bürgermeisterin', home: 'cottage', about: 'Hat für alles eine Liste und für alle ein offenes Ohr.',
    look: L({ skin: 4, hair: 'long', hairColor: 0, eyes: 0, top: 'sweater', topColor: 6, bottom: 'skirt', bottomColor: 10, shoes: 'sneaker', shoesColor: 6, acc: 'glasses', accColor: 2 }),
    love: ['sunflower', 'cloth'], like: ['tomato', 'strawberry', 'jam', 'truffle', 'mushroom_pie', 'shell'], dislike: ['potato'], birthday: { season: 'autumn', day: 8 },
  },
  oskar: {
    name: 'Oskar', job: 'Schmied', home: 'smithy', about: 'Große Hände, lautes Lachen, sehr weiches Herz.',
    look: L({ skin: 0, hair: 'short', hairColor: 4, eyes: 1, top: 'overall', topColor: 9, bottom: 'pants', bottomColor: 9, shoes: 'boots', shoesColor: 10, acc: 'scarf', accColor: 0 }),
    love: ['potato', 'cheese', 'ore'], like: ['carrot', 'corn', 'bread', 'egg'], dislike: ['strawberry'], birthday: { season: 'winter', day: 17 },
  },
  finn: {
    name: 'Finn', job: 'Postbote', home: 'post', about: 'Immer in Eile, nie zu spät und furchtbar neugierig.',
    look: L({ skin: 2, hair: 'pony', hairColor: 3, eyes: 2, face: 'smile', top: 'tee', topColor: 5, bottom: 'shorts', bottomColor: 10, shoes: 'sneaker', shoesColor: 0, hat: 'cap', hatColor: 5, acc: 'backpack', accColor: 1 }),
    love: ['carrot', 'jam', 'berry_jam'], like: ['strawberry', 'wheat', 'wool', 'goat_milk', 'shell'], dislike: ['tomato'], birthday: { season: 'spring', day: 25 },
  },
  emma: {
    name: 'Emma', job: 'Tierärztin', home: 'vet', about: 'Versteht jedes Muhen, trägt Leckerli in allen Taschen und sagt Tieren immer die Wahrheit.',
    look: L({ skin: 2, hair: 'bob', hairColor: 3, eyes: 1, top: 'shirt', topColor: 3, bottom: 'pants', bottomColor: 4, shoes: 'boots', shoesColor: 7, acc: 'scarf', accColor: 7 }),
    love: ['apple', 'honey', 'apple_pie'], like: ['carrot', 'feed', 'cherry', 'plum', 'goat_cheese'], dislike: ['smoked_fish'], birthday: { season: 'summer', day: 9 },
  },
};
export const isNpc = (s: string): s is NpcId => (NPC_IDS as readonly string[]).includes(s);

const HOUR = DAY_MS / 24;
const s = (x: number, y: number, dir: number, anim: AnimName, text: string, o: Partial<Spot> = {}): Spot => ({ x, y, dir, anim, text, ...o });
const COUNTER = [s(6, 9, 2, 'idle', 'verkauft Brot'), s(7, 9, 2, 'use', 'legt frische Brote aus'), s(6, 9, 1, 'use', 'zählt die Brezeln')];
const FORGE = [s(23, 15, 2, 'hammer', 'hämmert am Amboss', { face: 'neutral' }), s(24, 15, 0, 'use', 'schürt das Schmiedefeuer', { face: 'neutral' })];
const FISH = [s(22, 24, 0, 'fish', 'angelt vom Steg')];
/** Sitzplätze: Bank bei (11,12), Bank bei (16,12) und die Bank am Brunnen */
const sit = (bench: 'west' | 'east' | 'side', seat: 0 | 1, text: string) => {
  const u = seat ? 1.45 : 0.55;
  if (bench === 'side') return s(12, 15 + seat, 0, 'sit', text, { seat: { x: 11.52, y: 15 + u } });
  const x = bench === 'west' ? 11 : 16;
  return s(x + seat, 13, 2, 'sit', text, { seat: { x: x + u, y: 12.52 } });
};
const PARTY: Record<NpcId, Spot> = {
  martha: s(13, 13, 1, 'wave', 'feiert den Dorfabend', { face: 'laugh' }), ben: s(16, 16, 1, 'idle', 'feiert den Dorfabend', { face: 'smile' }), clara: s(13, 16, 0, 'wave', 'eröffnet den Dorfabend', { face: 'laugh' }),
  oskar: s(16, 14, 1, 'idle', 'feiert den Dorfabend', { face: 'laugh' }), finn: s(14, 17, 1, 'wave', 'feiert den Dorfabend', { face: 'laugh' }), emma: s(17, 15, 4, 'idle', 'feiert den Dorfabend', { face: 'smile' }),
};
/** Jeder siebte Tag endet mit einem Fest am Brunnen, wenn das Wetter mitspielt. */
export const PARTY_START = 17.5, PARTY_END = 21.5;
export const isPartyDay = (day: number) => ((day % 7) + 7) % 7 === 6 && !['rain', 'snow'].includes(weatherOf(day));

/** Tagesablauf eines verheirateten Bewohners: morgens und abends auf der gemeinsamen Farm, dazwischen bei der Arbeit. */
function shared(l: Stop[], id: NpcId, wet: boolean): Stop[] {
  const HOME: Record<NpcId, [AnimName, string]> = { martha: ['water', 'gießt eure Kräuter'], ben: ['idle', 'schaut in den Abendhimmel über eurem Hof'], clara: ['use', 'schreibt eine sehr kurze Liste'], oskar: ['hammer', 'repariert etwas auf eurem Hof'], finn: ['wave', 'winkt den Wolken nach'], emma: ['harvest', 'sammelt Kräuter neben eurem Haus'] };
  const inn = (h: number, inside: string): Stop => ({ h, inside, spots: [s(0, 0, 1, 'idle', inside, { farm: 'home' })] }), out = (h: number, anim: AnimName, text: string): Stop => ({ h, spots: [s(0, 0, 1, anim, text, { farm: 'garden', face: 'smile' })] });
  const work = l.filter((e) => e.h <= 9).at(-1)!, [anim, text] = HOME[id];
  return [inn(0, 'kuschelt sich zu Hause ins Kissen'), ...(wet ? [] : [out(6.5, 'idle', 'genießt den Morgen auf eurem Hof')]), { ...work, h: 9 }, ...l.filter((e) => e.h > 9 && e.h < 16.5), ...(wet ? [] : [out(17, anim, text)]), inn(wet ? 17 : 20.5, 'macht es sich bei euch zu Hause gemütlich')];
}
function plan(id: NpcId, day: number, mate = false): Stop[] {
  const wet = ['rain', 'snow'].includes(weatherOf(day)), winter = seasonOf(day) === 'winter', P = PLACES;
  /** Reihum schaut nachmittags jemand auf der Farm vorbei. */
  const guest = ({ 1: 'martha', 2: 'ben', 3: 'oskar', 4: 'clara' } as Record<number, NpcId>)[((day % 5) + 5) % 5] === id && !wet;
  const visit = (h: number, anim: AnimName, text: string): Stop => ({ h, spots: [s(0, 0, 1, anim, text, { farm: 'garden', face: 'smile' })] });
  const home = (h: number, inside: string): Stop => ({ h, inside, spots: [s(P[NPCS[id].home].door.x, P[NPCS[id].home].door.y, 2, 'idle', inside)] });
  let l: Stop[];
  switch (id) {
    case 'martha': l = [
      home(0, 'schläft'), home(3.5, 'backt in der Backstube'), { h: 5.5, spots: COUNTER },
      wet ? home(12, 'macht drinnen Mittagspause') : { h: 12, spots: [sit('west', 0, 'macht Mittagspause')] }, { h: 13, spots: COUNTER }, ...(guest ? [visit(13.75, 'idle', 'bewundert deinen Hof'), { h: 15.25, spots: COUNTER }] : []),
      { h: 16.5, spots: winter ? [s(9, 10, 2, 'harvest', 'räumt den Weg frei')] : [s(8, 10, 5, 'water', 'gießt die Blumen'), s(9, 10, 1, 'idle', 'genießt die Abendluft')] },
      ...(wet ? [] : [{ h: 18, spots: [s(18, 25, 0, 'idle', 'schaut auf den See')] }]), home(19.5, 'rührt den Teig für morgen an'), home(21, 'schläft'),
    ]; break;
    case 'ben': l = [
      home(0, 'schläft'), { h: 4.5, spots: FISH }, { h: 10, spots: [s(7, 11, 6, 'idle', 'bringt Martha Fisch und nimmt Brot mit')] },
      { h: 11, spots: wet ? [s(15, 23, 2, 'use', 'flickt Netze unter dem Vordach')] : [sit('east', 0, 'döst in der Sonne')] }, { h: 12.5, spots: [s(15, 23, 2, 'use', 'flickt seine Netze'), s(17, 23, 1, 'harvest', 'sortiert Schwimmer')] },
      ...(guest ? [visit(13.75, 'idle', 'schaut sich deinen Teich an'), { h: 15.5, spots: FISH }] : day % 2 ? [{ h: 13.5, spots: [s(13, 17, 0, 'fish', 'angelt am Spiegelsee', { area: 'lake' })] }, { h: 17, spots: FISH }] : [{ h: 15, spots: FISH }]), { h: 19, spots: [s(18, 26, 0, 'idle', 'lauscht dem See')] }, home(21.5, 'schläft'),
    ]; break;
    case 'clara': l = [
      home(0, 'schläft'), { h: 6.75, spots: winter ? [s(5, 23, 2, 'idle', 'trinkt Tee vor der Tür')] : [s(5, 23, 2, 'water', 'gießt ihren Vorgarten'), s(6, 25, 4, 'harvest', 'zupft Unkraut')] },
      { h: 8.5, spots: [s(18, 12, 7, 'use', 'hängt Neuigkeiten ans Brett')] }, { h: 9.5, inside: 'arbeitet im Rathaus', spots: [s(P.townhall.door.x, P.townhall.door.y, 2, 'idle', 'arbeitet im Rathaus')] },
      { h: 11, spots: [s(13, 16, 1, 'idle', 'hört sich im Dorf um'), s(16, 16, 1, 'wave', 'grüßt alle auf dem Platz'), s(17, 16, 2, 'idle', 'macht sich Notizen')] },
      { h: 13, spots: wet ? [s(18, 10, 2, 'idle', 'wartet den Schauer ab')] : [sit('side', 0, 'isst ihr Pausenbrot')] }, festAt(dayStart(day) + 14 * HOUR) ? { h: 14, spots: [s(8, 13, 4, 'use', 'schmückt den Feststand', { area: 'fair' }), s(12, 13, 1, 'wave', 'begrüßt die Festgäste', { area: 'fair', face: 'laugh' })] } : { h: 14, inside: 'arbeitet im Rathaus', spots: [s(P.townhall.door.x, P.townhall.door.y, 2, 'idle', 'arbeitet im Rathaus')] },
      guest ? visit(14.75, 'idle', 'macht sich Notizen über deine Farm') : { h: 15.25, spots: [s(7, 11, 6, 'idle', 'holt sich ein Stück Kuchen')] }, { h: 16.5, spots: [s(22, 17, 7, 'idle', 'plaudert mit Oskar')] },
      { h: 18.25, spots: wet ? [s(18, 10, 2, 'idle', 'schließt das Rathaus ab')] : [sit('east', 0, 'liest auf der Bank')] }, home(20.5, 'schreibt Listen'), home(22, 'schläft'),
    ]; break;
    case 'oskar': l = [
      home(0, 'schläft'), { h: 7.5, spots: FORGE }, { h: 11.25, spots: [s(6, 11, 6, 'idle', 'holt sich ein großes Brot')] }, { h: 12, spots: [s(13, 15, 0, 'use', 'kühlt sich am Brunnen ab')] },
      { h: 13, spots: FORGE }, ...(guest ? [visit(13.75, 'use', 'prüft deine Zäune'), { h: 15.25, spots: FORGE }] : []), { h: 18.5, spots: wet ? [s(22, 15, 2, 'idle', 'schaut dem Wetter zu')] : [sit('side', 1, 'ruht sich am Brunnen aus')] },
      { h: 20.5, spots: [s(19, 23, 1, 'idle', 'sucht Sternbilder')] }, home(23, 'schläft'),
    ]; break;
    case 'emma': {
      const clinic = [s(24, 9, 2, 'use', 'rollt Verbände auf'), s(26, 9, 1, 'water', 'füllt die Wassernäpfe')];
      l = [
        home(0, 'schläft'), home(6, 'füttert ihre Pfleglinge'), { h: 7, spots: clinic }, { h: 10, spots: [s(0, 0, 1, 'use', 'sieht nach deinen Tieren', { farm: 'stable' })] },
        { h: 11.75, spots: [s(5, 11, 6, 'idle', 'holt sich ein Rosinenbrötchen')] }, { h: 12.75, spots: wet ? clinic : [sit('east', 1, 'macht Pause in der Sonne')] },
        { h: 14, spots: winter ? [s(8, 14, 1, 'idle', 'lauscht dem verschneiten Garten', { area: 'orchard' })] : [s(13, 24, 1, 'harvest', 'sammelt Kräuter', { area: 'orchard' }), s(15, 21, 0, 'idle', 'beobachtet die Bienen', { area: 'orchard' })] },
        { h: 17, spots: clinic }, ...(wet ? [] : [{ h: 18.5, spots: [s(17, 25, 0, 'idle', 'zählt Enten')] }]), home(20.5, 'schreibt Patientenakten'), home(22.5, 'schläft'),
      ]; break;
    }
    case 'finn': {
      const sort = [s(5, 16, 2, 'use', 'sortiert Briefe'), s(7, 17, 1, 'use', 'stempelt Pakete')];
      const farm = (text: string) => [s(0, 0, 1, 'use', text, { farm: 'mailbox' as const })];
      l = [
        home(0, 'schläft'), { h: 6, spots: sort }, { h: 7.5, spots: farm('bringt dir die Post') },
        { h: 9.25, spots: [s(18, 11, 6, 'use', 'bringt Post ins Rathaus'), s(8, 11, 6, 'use', 'bringt Post zur Bäckerei'), s(22, 16, 7, 'use', 'bringt Post zur Schmiede'), s(8, 24, 6, 'use', 'bringt Post zu Clara'), s(17, 24, 6, 'use', 'bringt Post zu Ben')] },
        { h: 12, spots: wet ? sort : [sit('west', 1, 'macht Pause auf der Bank')] }, { h: 13, spots: sort }, { h: 15.5, spots: farm('schaut auf deiner Farm vorbei') },
        { h: 17.25, spots: [s(20, 24, 0, 'idle', 'schaut Ben beim Angeln zu')] }, { h: 19.5, spots: wet ? sort : [sit('east', 1, 'erzählt Neuigkeiten')] }, home(21.5, 'schläft'),
      ]; break;
    }
  }
  if (mate) l = shared(l, id, wet);
  if (isPartyDay(day)) {
    const after = l.filter((e) => e.h <= PARTY_END).at(-1)!;
    l = [...l.filter((e) => e.h < PARTY_START), { h: PARTY_START, spots: [PARTY[id]] }, { ...after, h: PARTY_END }, ...l.filter((e) => e.h > PARTY_END)];
  }
  return l;
}
export interface Leg { /** Aufbruch, ms seit Tagesbeginn */ t: number; spot: Spot; area: Area; inside?: string }
const CYCLE = 38_000, legCache = new Map<string, Leg[]>();
/** Tagesablauf als Liste von Aufbrüchen. Für alle Spieler gleich, ganz ohne laufende Simulation. */
export function legsOf(id: NpcId, day: number, mate = false): Leg[] {
  const k = `${id}:${day}${mate ? ':m' : ''}`;
  let r = legCache.get(k);
  if (r) return r;
  r = [];
  const stops = plan(id, day, mate);
  stops.forEach((p, i) => {
    const t0 = p.h * HOUR, t1 = (stops[i + 1]?.h ?? 24) * HOUR;
    for (let t = t0, n = 0; t === t0 || (p.spots.length > 1 && t < t1 - 30_000); t += CYCLE, n++) { const spot = p.spots[n % p.spots.length]; r!.push({ t, spot, area: spot.farm ? 'farm' : (spot.area ?? 'village'), inside: p.inside }); }
  });
  if (legCache.size > 60) legCache.clear();
  legCache.set(k, r);
  return r;
}

/** Wege auf der Farm hängen davon ab, was dort steht. */
type Ground = { spot: Pt; /** vor dem ersten Stall */ yard: Pt; /** wo Besuch steht */ garden: Pt; /** vor der Haustür */ door: Pt; route: (a: Pt, b: Pt) => Pt[] };
const grounds = new WeakMap<object, Ground>();
function router(blocked: (x: number, y: number) => boolean, cost: (x: number, y: number) => number) {
  const memo = new Map<string, Pt[]>();
  return (a: Pt, b: Pt): Pt[] => {
    const k = `${a.x},${a.y},${b.x},${b.y}`;
    let p = memo.get(k);
    // Ist alles zugestellt, geht es geradeaus: Bewohner dürfen nie festsitzen.
    if (!p) { p = [a, ...(findPath(MAP_SIZE, blocked, cost, a, [b]) ?? [b])]; memo.set(k, p); }
    return p;
  };
}
const routers = new Map<SharedArea, (a: Pt, b: Pt) => Pt[]>();
function areaRoute(area: SharedArea): (a: Pt, b: Pt) => Pt[] {
  let r = routers.get(area);
  if (!r) { r = router(areaBlocked(area), (x, y) => (isPath(OCCS[area].get(`${x},${y}`)?.kind ?? 'house') ? 0.8 : 1.2)); routers.set(area, r); }
  return r;
}
/** Kürzeste Folge von Gebieten zwischen zwei Orten. */
export function areaPath(from: Area, to: Area): Area[] {
  const queue: Area[][] = [[from]], seen = new Set<Area>([from]);
  for (let l = queue.shift(); l; l = queue.shift()) { const at = l[l.length - 1]; if (at === to) return l; for (const e of EXITS[at]) if (!seen.has(e.to)) { seen.add(e.to); queue.push([...l, e.to]); } }
  return [from];
}
export function farmGround(objects: Record<string, FarmObject>): Ground {
  let g = grounds.get(objects);
  if (!g) {
    const occ = occupancy(objects), all = Object.values(objects), o = all.find((e) => e.kind === 'mailbox') ?? all.find((e) => isHouse(e.kind));
    const blocked = (x: number, y: number) => isBlocked(occ, x, y), base = o ? (isHouse(o.kind) ? { x: o.x + 2, y: o.y + 4 } : { x: o.x + 1, y: o.y }) : gate(EXITS.farm[0]).inner;
    const free = (b: Pt, taken: Pt[] = []): Pt => { let r = gate(EXITS.farm[0]).inner, best = 1e9; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = b.x + i, y = b.y + j, d = i * i + j * j; if (d < best && !blocked(x, y) && !taken.some((t) => t.x === x && t.y === y)) { best = d; r = { x, y }; } } return r; };
    const stable = all.filter((e) => isHome(e.kind)).sort((a, b) => a.x - b.x || a.y - b.y)[0], spot = free(base), yard = stable ? free({ x: stable.x + 1, y: stable.y + footprint(stable.kind, stable.rot)[1] }) : spot, garden = free({ x: spot.x + 2, y: spot.y + 1 }, [spot, yard]), door = free(doorOf(objects));
    g = { spot, yard, garden, door, route: router(blocked, (x, y) => (isPath(occ.get(`${x},${y}`)?.kind ?? 'house') ? 0.8 : 1.2)) };
    grounds.set(objects, g);
  }
  return g;
}
export interface NpcPose { area: Area; x: number; y: number; dir: number; anim: AnimName; moving: boolean; text: string; face?: Face; seated: boolean; /** nicht ansprechbar */ inside: boolean }
export const NPC_SPEED = 1.7;
const dirOf = (dx: number, dy: number) => (Math.round((Math.atan2(dy, dx) / Math.PI) * 4) + 8) % 8;

/** Wo ist wer, und was geschieht dort gerade? Reine Funktion der Serverzeit. `mate` heißt: Diese Person wohnt mit dir auf der Farm. */
export function npcAt(id: NpcId, now: number, farm: Record<string, FarmObject>, mate = false): NpcPose {
  const day = dayIndexOf(now), t = now - dayStart(day), legs = legsOf(id, day, mate);
  let i = 0;
  while (i + 1 < legs.length && legs[i + 1].t <= t) i++;
  const leg = legs[i], prev = legs[i - 1] ?? leg, g = farmGround(farm), tile = (l: Leg): Pt => (l.spot.farm ? (l.spot.farm === 'stable' ? g.yard : l.spot.farm === 'garden' ? g.garden : l.spot.farm === 'home' ? g.door : g.spot) : { x: l.spot.x, y: l.spot.y });
  const a = tile(prev), b = tile(leg), walk: { area: Area; pts: Pt[] }[] = [];
  const way = (area: Area, p: Pt, q: Pt) => walk.push({ area, pts: area === 'farm' ? g.route(p, q) : areaRoute(area as SharedArea)(p, q) });
  const chain = areaPath(prev.area, leg.area); let at = a;
  chain.forEach((area, n) => { const next = chain[n + 1]; if (!next) { way(area, at, b); return; } way(area, at, gate(exitTo(area, next)!).edge); at = gate(exitTo(next, area)!).edge; });
  let left = ((t - leg.t) / 1000) * NPC_SPEED;
  for (const { area, pts } of walk) for (let n = 1; n < pts.length; n++) {
    const p = pts[n - 1], q = pts[n], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
    if (!l) continue;
    if (left < l) return { area, x: p.x + 0.5 + (dx / l) * left, y: p.y + 0.5 + (dy / l) * left, dir: dirOf(dx, dy), anim: 'walk', moving: true, text: leg.inside ? 'ist auf dem Heimweg' : 'ist unterwegs', seated: false, inside: false };
    left -= l;
  }
  const { spot } = leg;
  return { area: leg.area, x: spot.seat?.x ?? b.x + 0.5, y: spot.seat?.y ?? b.y + 0.5, dir: spot.dir, anim: spot.anim, moving: false, text: leg.inside ?? spot.text, face: spot.face, seated: !!spot.seat, inside: !!leg.inside };
}
/** So lange darf ein begonnenes Gespräch weitergehen, wenn jemand schon nach Hause müsste. */
export const TALK_GRACE = 120_000;
/** Zu Hause im gemeinsamen Haus ist dein Mensch immer ansprechbar. */
export const indoors = (p: NpcPose) => p.inside && p.area === 'farm';
export const canTalk = (id: NpcId, now: number, farm: Record<string, FarmObject>, mate = false) => { const p = npcAt(id, now, farm, mate); return !p.inside || indoors(p) || !npcAt(id, now - TALK_GRACE, farm, mate).inside; };
/** Wann ist jemand wieder draußen? Liefert die Spielstunde des nächsten Aufbruchs. */
export function outAgain(id: NpcId, now: number, mate = false): number {
  const day = dayIndexOf(now), t = now - dayStart(day), l = [...legsOf(id, day, mate), ...legsOf(id, day + 1, mate).map((e) => ({ ...e, t: e.t + DAY_MS }))].find((e) => e.t > t && !e.inside);
  return l ? (l.t / HOUR) % 24 : 6;
}
export const isBirthday = (id: NpcId, now: number) => { const g = gameTime(now), b = NPCS[id].birthday; return g.season === b.season && g.day === b.day; };
/** Tag im laufenden oder nächsten Jahr, an dem jemand Geburtstag hat. */
export function nextBirthday(id: NpcId, now: number): number {
  const b = NPCS[id].birthday, len = DAYS_PER_SEASON * 4, day = dayIndexOf(now), d = SEASONS.indexOf(b.season) * DAYS_PER_SEASON + b.day - 1 + Math.floor(day / len) * len;
  return d < day ? d + len : d;
}
