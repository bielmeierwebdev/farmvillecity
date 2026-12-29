import { hash } from './config';
import type { Area } from './map';
import type { Player } from './state';
import { gameTime, PACE, weatherOf, type Season } from './time';

export const FISH_IDS = ['perch', 'carp', 'trout', 'pike', 'moonfish', 'goldfish', 'herring', 'flounder', 'mackerel', 'seabass', 'tuna', 'swordfish', 'lanternfish'] as const;
/** Sagenhafte Fische. Jeden gibt es nur ein einziges Mal. */
export const LEGEND_IDS = ['old_wels', 'mist_queen', 'storm_ray', 'ghost_squid'] as const;
export type LegendId = (typeof LEGEND_IDS)[number];
export type FishId = (typeof FISH_IDS)[number] | LegendId;
export const isLegend = (f: string): f is LegendId => (LEGEND_IDS as readonly string[]).includes(f);
/** Wie ein Fisch kämpft: ruhige Zeit und Zeit, in der er zieht (ms), und wie kräftig. */
export interface Fight { calm: number; pull: number; power: number; text: string }
export interface FishDef { /** Häufigkeit */ weight: number; /** So lange zappelt der Schwimmer, in ms */ window: number; fight: Fight; where: Area[]; seasons?: Season[]; /** Spielstunden von, bis */ hours?: [number, number]; /** beißt bei Regen zu jeder Stunde, mit `hours` [0, 0] nur dann */ rain?: boolean; hint: string }
export const FISH: Record<FishId, FishDef> = {
  perch: { weight: 50, window: 1900, fight: { calm: 1700, pull: 450, power: 0.7, text: 'zappelt ein bisschen' }, where: ['lake', 'village', 'farm'], hint: 'Beißt in jedem Teich und jederzeit.' },
  carp: { weight: 28, window: 1700, fight: { calm: 1500, pull: 1200, power: 0.65, text: 'stemmt sich lange dagegen' }, where: ['lake', 'village', 'farm'], seasons: ['spring', 'summer', 'autumn'], hint: 'Mag es warm, auch in deinem Farmteich. Im Winter ruht er.' },
  trout: { weight: 26, window: 1500, fight: { calm: 800, pull: 480, power: 1, text: 'schlägt einen Haken nach dem anderen' }, where: ['lake'], hours: [4, 10], rain: true, hint: 'Früh am Morgen im Spiegelsee, bei Regen den ganzen Tag.' },
  pike: { weight: 14, window: 1300, fight: { calm: 2100, pull: 850, power: 1.5, text: 'lauert und reißt dann plötzlich' }, where: ['lake'], seasons: ['autumn', 'winter'], hint: 'Der Jäger im Spiegelsee. Kommt, wenn es kalt wird.' },
  moonfish: { weight: 16, window: 1200, fight: { calm: 1200, pull: 900, power: 0.95, text: 'gleitet in weiten Bögen' }, where: ['lake'], hours: [21, 4], hint: 'Schimmert nur nachts im Spiegelsee.' },
  goldfish: { weight: 2, window: 1100, fight: { calm: 650, pull: 600, power: 1.25, text: 'will auf keinen Fall in den Korb' }, where: ['lake', 'village'], hint: 'Ben sagt, es gibt ihn. Sonst sagt das niemand.' },
  herring: { weight: 46, window: 1800, fight: { calm: 1500, pull: 400, power: 0.7, text: 'zuckt mit dem Schwarm' }, where: ['beach', 'sea'], hint: 'Zieht in Schwärmen durch die Muschelbucht.' },
  flounder: { weight: 24, window: 1600, fight: { calm: 2200, pull: 1500, power: 0.7, text: 'klebt am Grund fest' }, where: ['beach', 'sea'], hint: 'Liegt im Sand vor der Muschelbucht.' },
  mackerel: { weight: 24, window: 1400, fight: { calm: 700, pull: 420, power: 1.05, text: 'flitzt hin und her' }, where: ['beach', 'sea'], seasons: ['spring', 'summer', 'autumn'], hint: 'Flitzt durchs Meer, solange es nicht friert.' },
  seabass: { weight: 14, window: 1300, fight: { calm: 1300, pull: 900, power: 1.15, text: 'stemmt sich in die Strömung' }, where: ['beach', 'sea'], hours: [17, 7], rain: true, hint: 'Kommt abends und nachts in die Bucht, bei Regen auch am Tag.' },
  tuna: { weight: 14, window: 1200, fight: { calm: 1500, pull: 1300, power: 1.3, text: 'zieht das ganze Boot' }, where: ['sea'], hint: 'Nur weit draußen. Dafür brauchst du ein Boot.' },
  swordfish: { weight: 6, window: 1100, fight: { calm: 900, pull: 700, power: 1.6, text: 'ficht mit der Schnur' }, where: ['sea'], hours: [6, 20], hint: 'Jagt am Tag auf dem offenen Meer.' },
  lanternfish: { weight: 12, window: 1100, fight: { calm: 1000, pull: 1000, power: 1.1, text: 'taucht einfach ab' }, where: ['sea'], hours: [20, 5], hint: 'Leuchtet nachts tief unter dem Boot.' },
  old_wels: { weight: 3, window: 1500, fight: { calm: 1500, pull: 1500, power: 1.35, text: 'hat schon viele Angeln gesehen' }, where: ['village'], seasons: ['autumn'], hint: 'Er soll im Herbst im Dorfteich gründeln. Ben senkt dabei immer die Stimme.' },
  mist_queen: { weight: 3, window: 1400, fight: { calm: 900, pull: 800, power: 1.45, text: 'tanzt mit der Schnur' }, where: ['lake'], seasons: ['winter', 'spring'], hours: [5, 9], hint: 'Früh am Morgen, wenn es kalt ist, tanzt etwas unter dem Spiegelsee.' },
  storm_ray: { weight: 4, window: 1300, fight: { calm: 1100, pull: 1100, power: 1.6, text: 'schlägt mit den Flügeln' }, where: ['beach'], rain: true, hours: [0, 0], hint: 'Kommt nur bei Regen in die Muschelbucht.' },
  ghost_squid: { weight: 3, window: 1200, fight: { calm: 750, pull: 750, power: 1.7, text: 'ist da, dann weg, dann wieder da' }, where: ['sea'], hours: [22, 4], hint: 'Tief in der Nacht, weit draußen, ganz ohne Licht.' },
};
/** So viele Fische muss man gefangen haben, bevor sich ein sagenhafter zeigt. */
export const LEGEND_AFTER = 15;
/** Ausgeworfene Angel. `bite` kennt nur der Server: Wann etwas beißt und was, erfährt das Spiel erst im selben Moment. */
/** `fight` steht darin, solange ein Fisch am Haken kämpft. */
export interface Cast { x: number; y: number; area?: Area; bite?: Bite; fight?: { fish: FishId; at: number } }
export interface Bite { at: number; until: number; fish: FishId }
export function fishNow(area: Area, now: number, legends: readonly LegendId[] = []): FishId[] {
  const g = gameTime(now), wet = weatherOf(g.dayIndex) === 'rain';
  return [...FISH_IDS, ...legends].filter((f) => { const d = FISH[f], [a, b] = d.hours ?? [0, 24]; return d.where.includes(area) && (!d.seasons || d.seasons.includes(g.season)) && ((a === b ? false : a < b ? g.clock >= a && g.clock < b : g.clock >= a || g.clock < b) || (!!d.rain && wet)); });
}
/** Zu Hause und vor allem auf See beißt es schneller. */
const HASTE: Partial<Record<Area, number>> = { farm: 0.75, sea: 0.5 };
/** Wirft die Angel aus. Was wann beißt, steht damit fest. */
export function castLine(area: Area, x: number, y: number, now: number, seed: number, caught = 0, pace = 1, legends: readonly LegendId[] = [], /** Glück, 0 bis 2 */ luck = 0): Cast {
  const heavy = (f: FishId) => FISH[f].weight * (isLegend(f) ? 1 + luck : 1), list = fishNow(area, now, legends), sum = list.reduce((n, f) => n + heavy(f), 0), ms = Math.floor(now) % 1e9;
  let r = hash(seed, ms, 3) * sum, fish = list[0];
  for (const f of list) { r -= heavy(f); if (r < 0) { fish = f; break; } }
  const at = Math.floor(now + PACE * (3500 + hash(seed, ms, 9) * 8500) * (HASTE[area] ?? 1) * pace + Math.min(60_000, Math.max(0, caught - SHY_AFTER) * 2000));
  return { x, y, area, bite: { at, until: at + Math.floor(FISH[fish].window * PACE), fish } };
}
/** Spielraum für die Leitung zwischen Spiel und Server. */
export const LAG = 600;
/** Schneller reagiert kein Mensch. Wer so früh zieht, hat geraten. */
export const REFLEX = 110;
/** Nach so vielen Fängen in einer Stunde werden die Fische scheu und lassen länger auf sich warten. */
export const SHY_AFTER = 25;
/** Nimmt aus allem, was das Spiel verlässt, das Geheimnis der Angel heraus. */
export function veil<T>(d: T): T {
  if (!d || typeof d !== 'object') return d;
  const o = d as { player?: Player; patch?: unknown; state?: unknown };
  let r = o;
  if (o.player?.life?.cast?.bite) r = { ...r, player: { ...o.player, life: { ...o.player.life, cast: { x: o.player.life.cast.x, y: o.player.life.cast.y } } } };
  for (const k of ['patch', 'state'] as const) if (o[k]) { const v = veil(o[k]); if (v !== o[k]) r = { ...r, [k]: v }; }
  return r as T;
}

// ---------- Der Kampf an der Angel ----------
/** Abstand (0 = im Korb, 1 = weg) und Spannung der Schnur (1 = reißt). `peak` ist die höchste Spannung bisher. */
export interface Tug { far: number; tense: number; peak: number; ms: number; over: 'won' | 'snap' | 'away' | null }
export const TUG_START: Tug = { far: 0.62, tense: 0.15, peak: 0, ms: 0, over: null };
/** Bleibt die Spannung darunter, war es ein perfekter Fang. */
export const PERFECT = 0.8;
/** Kürzer kann kein Kampf dauern, länger lässt sich kein Fisch bitten. Echte Millisekunden. */
export const MIN_TUG = 2800, MAX_TUG = 90_000;
/** Zieht der Fisch gerade? `soon` kündigt es kurz vorher an. */
export function tugAt(fish: FishId, seed: number, ms: number): { pull: boolean; soon: boolean } {
  const { calm, pull } = FISH[fish].fight; let t = ms;
  for (let i = 0; i < 400; i++) {
    const c = calm * (0.65 + hash(seed, i, 5) * 0.8), p = pull * (0.7 + hash(seed, i, 6) * 0.7);
    if (t < c) return { pull: false, soon: c - t < 260 }; t -= c; if (t < p) return { pull: true, soon: false }; t -= p;
  }
  return { pull: false, soon: false };
}
/** Ein Augenblick des Kampfes. `hold` heißt: die Person kurbelt gerade. */
export function tug(s: Tug, fish: FishId, seed: number, hold: boolean, dt: number, easy = false): Tug {
  if (s.over) return s;
  const { power } = FISH[fish].fight, { pull } = tugAt(fish, seed, s.ms), sec = Math.min(dt, 100) / 1000, k = easy ? 0.8 : 1;
  const far = s.far + (hold ? (pull ? -0.03 : -0.17) : pull ? 0.055 * power * k : 0.02) * sec, tense = Math.max(0, s.tense + (hold ? (pull ? 0.75 + power * 0.55 : 0.16) * k : -0.95) * sec);
  return { far, tense, peak: Math.max(s.peak, tense), ms: s.ms + sec * 1000, over: far <= 0 ? 'won' : tense >= 1 ? 'snap' : far >= 1 ? 'away' : null };
}
/** Die ruhige Hand, die für einen kurbelt, wenn man das Geschicklichkeitsspiel abgeschaltet hat. */
export const calmHand = (s: Tug, fish: FishId, seed: number) => { const t = tugAt(fish, seed, s.ms); return !t.pull && !t.soon && s.tense < 0.65; };
