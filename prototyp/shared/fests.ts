import type { ItemId } from './goods';
import { DAYS_PER_SEASON, dayStart, gameTime, type Season } from './time';

/** Ein Fest je Jahreszeit. Neue Feste sind reine Daten: Spenden, Fundstücke und Texte. */
export interface FestDef { name: string; text: string; find: string; /** Spenden für das Dorfziel mit Punkten je Stück */ wants: Partial<Record<ItemId, number>> }
/** Ein Fest beginnt am 4. und endet mit dem 27. Tag der Jahreszeit. */
export const FEST_FROM = 4, FEST_TO = 27;
export const FESTS: Record<Season, FestDef> = {
  spring: {
    name: 'Blütenfest', find: 'Blütenkranz', text: 'Das Tal erwacht. Alle backen, pflanzen und binden Kränze.', wants: { strawberry: 1, egg: 2, flour: 2, bread: 5 },
  },
  summer: {
    name: 'Sonnenwendfest', find: 'Sonnenmuschel', text: 'Lange Nächte, warmes Wasser und der Duft von Marmelade.', wants: { berry: 1, perch: 2, sunflower: 5, jam: 5 },
  },
  autumn: {
    name: 'Erntefest', find: 'Zierkürbis', text: 'Die Speicher sind voll. Jetzt wird geteilt, gekocht und getanzt.', wants: { potato: 1, corn: 1, mushroom: 2, tomato: 2, cheese: 7 },
  },
  winter: {
    name: 'Lichterfest', find: 'Glitzerstern', text: 'Tausend kleine Lichter gegen die lange Nacht.', wants: { wood: 1, wool: 3, bread: 5, cloth: 9 },
  },
};
/** Dorfziel: Diese Punkte sammeln alle gemeinsam. Wer etwas gespendet hat, holt sich je Stufe die Belohnung ab. */
export const FEST_GOALS = [{ points: 30, marks: 5, coins: 100, gems: 0 }, { points: 100, marks: 8, coins: 200, gems: 2 }, { points: 250, marks: 12, coins: 400, gems: 4 }];
/** Eigene Spenden bringen alle 5 Punkte eine Festmarke, höchstens bis zu dieser Punktzahl. */
export const GIFT_STEP = 5, GIFT_CAP = 200;
export const giftMarks = (given: number) => Math.floor(Math.min(given, GIFT_CAP) / GIFT_STEP);

export interface Fest { season: Season; key: string; def: FestDef; start: number; end: number }
function festOf(first: number): Fest {
  const g = gameTime(dayStart(first));
  return { season: g.season, key: `${g.year}-${g.season}`, def: FESTS[g.season], start: dayStart(first + FEST_FROM - 1), end: dayStart(first + FEST_TO) };
}
const firstDay = (now: number) => { const g = gameTime(now); return g.dayIndex - g.day + 1; };
/** Läuft gerade ein Fest? */
export function festAt(now: number): Fest | null { const f = festOf(firstDay(now)); return now >= f.start && now < f.end ? f : null; }
/** Laufendes oder nächstes Fest. */
export function nextFest(now: number): Fest { const d = firstDay(now), f = festOf(d); return now < f.end ? f : festOf(d + DAYS_PER_SEASON); }
