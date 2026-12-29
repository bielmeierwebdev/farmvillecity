import { create } from 'zustand';
import { type FishId, PACE, type DayReport, type GameClock } from '@fl/shared';
import type { Scene, Brush, GnomeId, SpiritId, GroupHome, Area, ChatLine, CropId, DealsView, FarmState, FestState, Message, NpcId, ObjectKind, Paintwork, PhotoMeta, Social, Visit } from '@fl/shared';

export type Tool = 'hand' | 'hoe' | 'seeds' | 'can' | 'sickle' | 'basket' | 'deco' | 'axe' | 'pick' | /** Wände und Böden im Haus */ 'paint';
export type Panel = 'shop' | 'storage' | 'settings' | 'wardrobe' | 'stable' | 'work' | 'fest' | 'boat' | 'rooms' | 'story' | 'gnome' | 'smithy' | 'cook' | 'tv' | 'serve' | 'exhibit' | 'trader' | 'cradle' | 'uproot' | 'elves' | 'bedtime' | 'lift' | 'spirit' | 'pot' | 'chest' | 'tower' | null;
export type AppId = 'home' | 'map' | 'story' | 'calendar' | 'profile' | 'camera' | 'album' | 'contacts' | 'messages' | 'market' | 'trophies' | 'fest' | 'estate' | 'shop' | 'curios' | 'gnomes' | 'spirits';
/** Was im Dekorationsmodus gerade am Zeiger hängt. */
export type Deco = { kind: ObjectKind; rot: number; moveId?: string; /** Anstrich für neue Teile */ look?: Paintwork | null } | null;
export interface Toast { id: number; text: string; icon?: string; bad?: boolean }
/** Größte Vergrößerung. Halbe Schritte halten die Pixel gleich groß. */
export const MAX_ZOOM = 4;
interface Settings { volume: number; /** Lautstärke der Musik, 0 ist aus */ music: number; zoom: number; grid: boolean; chat: boolean; /** Angeln ohne Geschicklichkeitsspiel */ easyFish?: boolean; /** Farm, auf der die Hinweise für den Anfang ausgeblendet sind */ guideOff?: number }

interface Store {
  phase: 'connecting' | 'create' | 'play' | 'replaced';
  online: boolean;
  state: FarmState | null;
  /** Spielzeit `base` zum Zeitpunkt `at` der eigenen Uhr */ clock: { base: number; at: number; paused: boolean };
  tool: Tool; seed: CropId; deco: Deco; selected: string | null;
  /** Pinsel beim Gestalten: einzeln, Linie oder Fläche */ brush: Brush; /** Gewählte Breite je Werkzeug, sonst so breit wie möglich */ breadth: Partial<Record<Tool, number>>; /** Mit einem Rahmen auswählen */ framing: boolean; /** Ausgewählte Dinge und Beete */ picked: { ids: string[]; plots: string[] } | null; /** So viele Umbauten lassen sich zurücknehmen */ undo: number;
  /** Elfe im offenen Fenster, `fresh` direkt nach dem Finden */ gnome: { id: GnomeId; fresh: boolean } | null; /** Wesen im Gespräch */ spirit: SpiritId | null;
  /** Etwas aus dem Rucksack, das man in der Hand hält */ hand: string | null; /** Tier, vor dem man steht */ beast: string | null; /** Menü für Haustier oder Kind */ kin: 'buddy' | 'horse' | 'kid' | null;
  /** Pflanze, die ausgehackt werden soll */ uproot: { x: number; y: number } | null;
  panel: Panel; /** Stall oder Betrieb, dessen Fenster offen ist */ building: string | null; shopTab: 'seeds' | 'sell'; marketTab: 'village' | 'buy' | 'sell' | 'deals';
  /** Angebote, Tausch und Geschenke */ deals: DealsView | null; /** Offenes Tauschfenster */ barter: { id: string; name: string; kind: 'trade' | 'gift' } | null; phone: AppId | null;
  toasts: Toast[];
  photos: PhotoMeta[] | null;
  /** Gebiet, in dem die Figur gerade steht */ area: Area;
  /** Fremde Farm, auf der man gerade zu Besuch ist */ visit: Visit | null;
  /** Die Kamera wurde von der Figur weggeschoben */ panned: boolean;
  /** Die Figur liegt in einem Bett */ bed: boolean; /** Schlafansicht. Der Bericht kommt, sobald der neue Tag beginnt */ sleep: { since: number; report: DayReport | null } | null; /** Tanzspiel läuft, die Zeit geht dabei weiter */ dancing: boolean;
  /** Angel im Wasser: warten oder ziehen */ fishing: 'wait' | 'bite' | null; /** Fisch am Haken */ fight: { fish: FishId; seed: number } | null;
  /** Dorfziel des laufenden Festes */ fest: FestState | null;
  /** Offenes Gespräch */ talk: NpcId | null;
  /** Laufende Herzszene */ scene: Scene | null; /** Anfangsszene: erst die Bilder, dann der Empfang auf dem Hof */ intro: 'film' | 'farm' | null;
  social: Social | null; chat: ChatLine[]; /** Gruppe, Einladungen und eigene Anfragen */ group: GroupHome | null; /** Reiter in der Chatleiste */ chatTab: 'here' | 'group' | 'all'; /** Reiter in den Kontakten */ contacts: 'friends' | 'group' | 'folk';
  /** Private Nachrichten je Person, `thread` ist der offene Verlauf */ threads: Record<string, Message[]>; thread: string | null;
  /** Offene Spielerkarte */ card: string | null;
  /** Einmalig gezeigter Wiederherstellungscode */ recovery: string | null;
  hover: { x: number; y: number; title: string; text: string } | null;
  settings: Settings;
}
// Der Chat war früher von selbst offen. Einmalig zuklappen, danach gilt wieder die eigene Wahl.
const saved = (() => { try { const s = JSON.parse(localStorage.getItem('fl_settings') ?? '{}') as Partial<Settings> & { solo?: boolean }; if (!s.solo) delete s.chat; return s; } catch { return {}; } })();

export const useStore = create<Store>(() => ({
  phase: 'connecting', online: false, state: null, clock: { base: 0, at: 0, paused: true },
  tool: 'hand', seed: 'wheat', deco: null, selected: null, brush: 'one', breadth: {}, framing: false, picked: null, undo: 0,
  hand: null, beast: null, kin: null, gnome: null, spirit: null, panel: null, uproot: null, building: null, shopTab: 'seeds', marketTab: 'village', deals: null, barter: null, phone: null, toasts: [], photos: null, hover: null, area: 'farm', panned: false, bed: false, sleep: null, dancing: false, fishing: null, fight: null, fest: null, talk: null, scene: null, intro: null, visit: null, social: null, chat: [], group: null, contacts: 'folk', chatTab: 'here', threads: {}, thread: null, card: null, recovery: null,
  settings: { volume: 0.5, music: 0.4, zoom: Math.min(innerWidth, innerHeight) < 600 ? 1 : 2, grid: false, chat: false, ...saved },
}));
export const get = useStore.getState;
export const set = useStore.setState;
/** Spielzeit auf der eigenen Farm */
export const now = () => { const { base, at, paused } = get().clock; return paused ? base : base + (Date.now() - at) * PACE; };
/** Spielzeit der Farm, auf der man steht. Bei Besuchen gilt die Uhr dort. */
export const farmNow = () => now() - (get().visit?.skew ?? 0);
/** Übernimmt die Uhr des Servers. Winzige Abweichungen bleiben, damit nichts ruckelt. */
export function setClock(c: GameClock, lag = 0) {
  const base = c.now + (c.paused ? 0 : lag * PACE); if (c.paused === get().clock.paused && Math.abs(base - now()) < 900) return;
  set({ clock: { base, at: Date.now(), paused: c.paused } });
}

let n = 0;
export function toast(text: string, o: { icon?: string; bad?: boolean } = {}) {
  const same = get().toasts.find((t) => t.text === text);
  if (same) return;
  const t = { id: ++n, text, ...o };
  set((s) => ({ toasts: [...s.toasts.slice(-2), t] }));
  setTimeout(() => set((s) => ({ toasts: s.toasts.filter((e) => e.id !== t.id) })), 3400);
}
export function setTool(tool: Tool) { set({ hand: null, beast: null, tool, deco: null, selected: null, picked: null, framing: false }); }
export function setSettings(p: Partial<Settings>) {
  set((s) => ({ settings: { ...s.settings, ...p } }));
  localStorage.setItem('fl_settings', JSON.stringify({ ...get().settings, solo: true }));
}
/** Steht die Figur auf der eigenen Farm? */
export const atHome = (s: Store) => s.area === 'farm' && !s.visit;
/** Steht die Figur im eigenen Haus? */
/** Draußen im Tal, wo man Axt und Spitzhacke braucht */
export const outdoors = (s: Store) => !['farm', 'house', 'sea'].includes(s.area) && !s.area.startsWith('in_');
export const inMyHouse = (s: Store) => s.area === 'house' && !s.visit;
