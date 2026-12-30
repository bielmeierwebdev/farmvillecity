import type { Drop } from './drops';
import type { Buddy, Horse, Kid } from './family';
import type { Avatar } from './avatar';
import type { Bonds, Reward } from './bonds';
import type { NpcId } from './npcs';
import type { ItemId } from './goods';
import type { CropId } from './crops';
import type { FarmObject } from './objects';
import type { Animal } from './animals';
import type { Job } from './works';
import type { Cast, FishId } from './fishing';
import type { Trip } from './boat';
import { NEW_HOME, type Home } from './rooms';
import type { CurioId, Played } from './plays';
import type { Gnomes } from './gnomes';
import type { SpiritBonds } from './spirits';
import type { Order } from './orders';
import type { Held } from './bag';
import type { Buff } from './cook';
import type { Love } from './romance';
import { NEW_MINE, type MineLife } from './mine';
import type { NewsKind } from './nightly';
import { NEW_TOOLS, type Tools } from './tools';

export interface Plot { x: number; y: number; crop: CropId | null; /** gewachsene Nächte bis `at` */ progress: number; at: number; wetUntil: number; /** Ein Sprenger gießt hier jeden Morgen */ spray?: boolean }
export type StatKey = /** Höhlenwesen verscheucht */ 'shoo' | /** Knollensteine geknackt */ 'crack' | /** Dem Museum gestiftet */ 'museum' | 'till' | 'plant' | 'water' | 'harvest' | 'sell' | 'earned' | 'place' | 'photo' | 'meet' | 'gift' | 'favor' | 'animal' | 'feed' | 'collect' | 'craft' | 'trade' | /** Gesuche im Dorf erfüllt oder bei Freunden gegossen */ 'help' | 'gather' | 'fish' | /** Bootsfahrten */ 'sail' | /** Festaufgaben geschafft */ 'fest' | /** Dinge ausprobiert */ 'play' | /** Möbel aufgestellt */ 'furnish' | /** Wildwuchs weggeräumt */ 'clear' | /** Werkzeuge verbessert */ 'tool' | /** Bäume gefällt und Findlinge zerschlagen */ 'chop' | /** Sprenger bauen lassen */ 'spray' | /** In der Mine abgebaut */ 'dig' | /** Stadtfeste mitgefeiert */ 'feast' | /** Bäume gepflanzt */ 'tree' | /** Nächte am Fernrohr */ 'star' | /** Tiere gestreichelt */ 'pet' | /** Nächte geschlafen */ 'night' | /** Selbst gegessen */ 'eat' | /** Selbst gebaut */ 'make' | /** Am Herd gekocht */ 'cook';
export type Counters = Partial<Record<StatKey, number>>;
/** Was man bei einem Fest schon gemacht hat. */
export interface FeastPart { key: string; got: number[]; /** Zum Tanz aufgefordert */ ask: { npc: NpcId; at: number } | null; danced: NpcId[]; /** Zutat und Sterne */ brought: { item: string; stars: number } | null; fish: number }
export const NEW_FEAST: FeastPart = { key: '', got: [], ask: null, danced: [], brought: null, fish: 0 };
/** Langzeitstand: Sammelstellen, Angel, Erfolge und Feste. */
export interface Life {
  /** Sammelstelle und wann sie zuletzt geleert wurde */ gathered: Record<string, number>; cast: Cast | null; /** gefangene Arten */ fish: Partial<Record<FishId, number>>; /** Fänge in der laufenden Stunde */ haul: { hour: number; n: number };
  week: { week: number; counts: Counters; claimed: string[] }; trophies: string[]; title: string | null;
  /** bezahlte Bootsfahrt */ trip: Trip | null;
  /** Zimmer, Tapeten und Böden */ home: Home; /** Fundstücke der Sammlung */ curios: Partial<Record<CurioId, number>>; /** wann eine Stelle zuletzt etwas gebracht hat */ played: Record<string, number>; /** wie oft in der laufenden Stunde */ luck: { hour: number; n: number };
  /** Geschichte: geschaffte Schritte je Kapitel */ story: Record<string, number>; /** geöffnete Briefe */ mail: string[]; /** Spieltag des letzten Korbs aus dem Glashaus */ basket: number; /** Handel mit den Bewohnern am laufenden Spieltag */ stall: { day: number; bought: NpcId[]; filled: NpcId[] };
  /** Gefundene Elfen und der Spieltag, an dem sie zuletzt geholfen haben (-1: noch nie) */ gnomes: Gnomes;
  /** Freundschaft mit den geheimnisvollen Wesen */ spirits: SpiritBonds;
  /** Stufe je Werkzeug */ tools: Tools; /** wie viele Landstücke schon verwildert sind */ wild: number; /** Spieltag, an dem auf der Farm zuletzt etwas nachgewachsen ist (-1: noch nie) */ grown: number; /** Spieltag, an dem die Farm zuletzt ganz neu angelegt wurde */ fresh: number; /** in den Gebieten Gehacktes und Aufgesammeltes mit dem Tag */ cut: Record<string, number>;
  /** Alter Stollen */ mine: MineLife;
  /** Paar, Verlobung oder Ehe */ love: Love | null;
  /** Stadtfest, bei dem man zuletzt mitgemacht hat */ feast: FeastPart; /** Bestellungen beim Talversand */ orders: Order[];
  /** Anfangsszene gesehen */ intro: boolean;
  /** Ausdauer, null heißt ausgeruht */ energy: number | null; /** Zusätzliche Ausdauer */ vigor: number; /** Verkaufskiste, wird über Nacht abgeholt */ bin: Record<string, number>; /** Inhalt der Truhen, nach ihrer Kennung */ chests: Record<string, Record<string, number>>; /** Was man gerade in den Händen hält */ held: Held | null; /** Fallen gelassene Sachen */ drops: Record<string, Drop>; /** Gepflanzte Bäume: Tag der Pflanzung, beim Obstbaum der letzten Ernte */ trees: Record<string, number>; /** Baustellen und der Tag, an dem sie fertig sind */ sites: Record<string, number>; /** Fertige Abschnitte der Sternwarte und letzte Nacht am Fernrohr */ tower: { done: number; night: number }; /** Heute gestreichelte Tiere */ petted: { day: number; ids: string[] };
  /** Gedüngte Felder */ fert: Record<string, number>; /** Heute gesät, davon gibt die Hacke das Saatgut zurück */ sown: { day: number; at: string[] }; /** Wirkung des letzten guten Essens */ buff: Buff | null; /** Gelernte Rezepte der Kochsendung und der Tag, an dem man zuletzt geschaut hat */ tv: { day: number; dishes: string[] }; /** Vertrauen je Tier */ trust: Record<string, number>; /** Dem Museum gestiftet */ museum: string[]; /** Hund oder Katze */ buddy: Buddy | null; horse: Horse | null; kid: Kid | null; /** Überraschungen dieses Morgens */ news: { day: number; what: NewsKind[] }; /** Beim fahrenden Händler schon gekauft */ trader: { day: number; got: Record<string, number> };
  marks: number; fest: { key: string; counts: Counters; claimed: string[]; given: number };
}
export const NEW_LIFE: Life = { gathered: {}, cast: null, fish: {}, haul: { hour: 0, n: 0 }, week: { week: 0, counts: {}, claimed: [] }, trophies: [], title: null, trip: null, home: NEW_HOME, curios: {}, played: {}, luck: { hour: 0, n: 0 }, story: {}, mail: [], basket: -1, stall: { day: -1, bought: [], filled: [] }, gnomes: {}, spirits: {}, tools: NEW_TOOLS, wild: 0, grown: -1, fresh: -1, cut: {}, mine: NEW_MINE, love: null, feast: NEW_FEAST, orders: [], intro: false, energy: null, vigor: 0, bin: {}, chests: {}, held: null, drops: {}, petted: { day: -1, ids: [] }, trees: {}, sites: {}, tower: { done: 0, night: -1 }, fert: {}, sown: { day: -1, at: [] }, buff: null, tv: { day: -1, dishes: [] }, trust: {}, museum: [], buddy: null, horse: null, kid: null, news: { day: -1, what: [] }, trader: { day: -1, got: {} }, marks: 0, fest: { key: '', counts: {}, claimed: [], given: 0 } };
export interface Player {
  id: string; name: string; avatar: Avatar; coins: number; gems: number;
  stats: Counters; claimed: string[]; daily: { day: number; counts: Counters; claimed: string[] };
  playSeconds: number; createdAt: number; /** Größe des Rucksacks, 0 bis 2 */ store: number; life: Life;
}
export interface FarmState { player: Player; plots: Record<string, Plot>; objects: Record<string, FarmObject>; inventory: Record<string, number>; animals: Record<string, Animal>; /** Aufträge in den Betrieben */ jobs: Record<string, Job>; /** Beziehungen zu den Bewohnern */ bonds: Bonds; /** Möbel im Haus */ furniture: Record<string, FarmObject> }
export interface PhotoMeta { id: string; at: number; data: string; /** im Profil für Freunde sichtbar */ shared: boolean }
export interface Gain { x?: number; y?: number; item?: string; qty?: number; coins?: number; gems?: number; marks?: number; /** Freundschaft: Person und Punkte */ npc?: NpcId; points?: number }
/** Geänderte Teile. `null` bedeutet entfernt. */
export interface Patch {
  player?: Player; plots?: Record<string, Plot | null>; objects?: Record<string, FarmObject | null>; inventory?: Record<string, number>; bonds?: Bonds; animals?: Record<string, Animal | null>; jobs?: Record<string, Job | null>; furniture?: Record<string, FarmObject | null>;
  /** Rückmeldung für Effekte in der Spielwelt */
  gains?: Gain[];
  /** Neues Herz bei jemandem */ heartUp?: { npc: NpcId; hearts: number; reward: Reward };
  /** Ergebnis beim Einholen der Angel */ caught?: { fish: FishId | null; why: 'ok' | 'early' | 'late' | 'full' | /** hängt am Haken und kämpft */ 'hooked' | 'lost'; first?: boolean; /** Güte des Fangs */ item?: string };
  /** Was beim Ausprobieren passiert ist */ played?: Played;
  /** Mitbringsel eines Farmbesuchs */ brought?: { item: ItemId; qty: number };
  /** Dein Mensch hat heute auf der Farm geholfen */ helped?: NpcId;
}
export const key = (x: number, y: number) => `${x},${y}`;
export function mergePatch(s: FarmState, p: Patch): FarmState {
  const merge = <T>(base: Record<string, T>, ch?: Record<string, T | null>) => {
    if (!ch || !Object.keys(ch).length) return base;
    const out = { ...base };
    for (const [k, v] of Object.entries(ch)) if (v === null) delete out[k]; else out[k] = v as T;
    return out;
  };
  return { player: p.player ?? s.player, plots: merge(s.plots, p.plots), objects: merge(s.objects, p.objects), animals: merge(s.animals, p.animals), jobs: merge(s.jobs, p.jobs), furniture: merge(s.furniture, p.furniture), inventory: { ...s.inventory, ...p.inventory }, bonds: { ...s.bonds, ...p.bonds } };
}
