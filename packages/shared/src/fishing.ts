import { hash } from './config';
import type { Area } from './map';
import type { Player } from './state';
import { gameTime, weatherOf, type Season } from './time';

export const FISH_IDS = ['perch', 'carp', 'trout', 'pike', 'moonfish', 'goldfish', 'herring', 'flounder', 'mackerel', 'seabass', 'tuna', 'swordfish', 'lanternfish'] as const;
export type FishId = (typeof FISH_IDS)[number];
export interface FishDef { /** Häufigkeit */ weight: number; /** So lange zappelt der Schwimmer, in ms */ window: number; xp: number; where: Area[]; seasons?: Season[]; /** Spielstunden von, bis */ hours?: [number, number]; rain?: boolean; hint: string }
export const FISH: Record<FishId, FishDef> = {
  perch: { weight: 50, window: 1900, xp: 4, where: ['lake', 'village', 'farm'], hint: 'Beißt in jedem Teich und jederzeit.' },
  carp: { weight: 28, window: 1700, xp: 6, where: ['lake', 'village', 'farm'], seasons: ['spring', 'summer', 'autumn'], hint: 'Mag es warm, auch in deinem Farmteich. Im Winter ruht er.' },
  trout: { weight: 26, window: 1500, xp: 8, where: ['lake'], hours: [4, 10], rain: true, hint: 'Früh am Morgen im Spiegelsee, bei Regen den ganzen Tag.' },
  pike: { weight: 14, window: 1300, xp: 12, where: ['lake'], seasons: ['autumn', 'winter'], hint: 'Der Jäger im Spiegelsee. Kommt, wenn es kalt wird.' },
  moonfish: { weight: 16, window: 1200, xp: 16, where: ['lake'], hours: [21, 4], hint: 'Schimmert nur nachts im Spiegelsee.' },
  goldfish: { weight: 2, window: 1100, xp: 30, where: ['lake', 'village'], hint: 'Ben sagt, es gibt ihn. Sonst sagt das niemand.' },
  herring: { weight: 46, window: 1800, xp: 4, where: ['beach', 'sea'], hint: 'Zieht in Schwärmen durch die Muschelbucht.' },
  flounder: { weight: 24, window: 1600, xp: 6, where: ['beach', 'sea'], hint: 'Liegt im Sand vor der Muschelbucht.' },
  mackerel: { weight: 24, window: 1400, xp: 8, where: ['beach', 'sea'], seasons: ['spring', 'summer', 'autumn'], hint: 'Flitzt durchs Meer, solange es nicht friert.' },
  seabass: { weight: 14, window: 1300, xp: 11, where: ['beach', 'sea'], hours: [17, 7], rain: true, hint: 'Kommt abends und nachts in die Bucht, bei Regen auch am Tag.' },
  tuna: { weight: 14, window: 1200, xp: 18, where: ['sea'], hint: 'Nur weit draußen. Dafür brauchst du ein Boot.' },
  swordfish: { weight: 6, window: 1100, xp: 26, where: ['sea'], hours: [6, 20], hint: 'Jagt am Tag auf dem offenen Meer.' },
  lanternfish: { weight: 12, window: 1100, xp: 20, where: ['sea'], hours: [20, 5], hint: 'Leuchtet nachts tief unter dem Boot.' },
};
/** Ausgeworfene Angel. `bite` kennt nur der Server: Wann etwas beißt und was, erfährt das Spiel erst im selben Moment. */
export interface Cast { x: number; y: number; bite?: Bite }
export interface Bite { at: number; until: number; fish: FishId }
export function fishNow(area: Area, now: number): FishId[] {
  const g = gameTime(now), wet = weatherOf(g.dayIndex) === 'rain';
  return FISH_IDS.filter((f) => { const d = FISH[f], [a, b] = d.hours ?? [0, 24]; return d.where.includes(area) && (!d.seasons || d.seasons.includes(g.season)) && ((a < b ? g.clock >= a && g.clock < b : g.clock >= a || g.clock < b) || (!!d.rain && wet)); });
}
/** Zu Hause und vor allem auf See beißt es schneller. */
const PACE: Partial<Record<Area, number>> = { farm: 0.75, sea: 0.5 };
/** Wirft die Angel aus. Was wann beißt, steht damit fest. */
export function castLine(area: Area, x: number, y: number, now: number, seed: number, caught = 0): Cast {
  const list = fishNow(area, now), sum = list.reduce((n, f) => n + FISH[f].weight, 0), ms = Math.floor(now) % 1e9;
  let r = hash(seed, ms, 3) * sum, fish = list[0];
  for (const f of list) { r -= FISH[f].weight; if (r < 0) { fish = f; break; } }
  const at = now + Math.floor((3500 + hash(seed, ms, 9) * 8500) * (PACE[area] ?? 1)) + Math.min(60_000, Math.max(0, caught - SHY_AFTER) * 2000);
  return { x, y, bite: { at, until: at + FISH[fish].window, fish } };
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
