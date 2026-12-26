import type { ItemId } from './goods';
import type { QuestDef } from './quests';
import { DAYS_PER_SEASON, dayStart, gameTime, type Season } from './time';

/** Ein Fest je Jahreszeit. Neue Feste sind reine Daten: Aufgaben, Spenden, Fundstücke und Texte. */
export interface FestDef { name: string; text: string; find: string; /** Spenden für das Dorfziel mit Punkten je Stück */ wants: Partial<Record<ItemId, number>>; tasks: QuestDef[] }
/** Ein Fest beginnt am 4. und endet mit dem 27. Tag der Jahreszeit. */
export const FEST_FROM = 4, FEST_TO = 27;
const t = (id: string, title: string, text: string, stat: QuestDef['stat'], goal: number, marks: number, coins: number, xp: number): QuestDef => ({ id, title, text, stat, goal, marks, coins, xp });
export const FESTS: Record<Season, FestDef> = {
  spring: {
    name: 'Blütenfest', find: 'Blütenkranz', text: 'Das Tal erwacht. Alle backen, pflanzen und binden Kränze.', wants: { strawberry: 1, egg: 2, flour: 2, bread: 5 },
    tasks: [t('fs_plant', 'Frische Saat', 'Säe während des Festes 25 Pflanzen.', 'plant', 25, 5, 80, 20), t('fs_harvest', 'Festernte', 'Ernte während des Festes 30 Pflanzen.', 'harvest', 30, 6, 100, 25), t('fs_gather', 'Kranzbinderei', 'Sammle in Wald und Wiese 10-mal etwas.', 'gather', 10, 5, 80, 20), t('fs_gift', 'Blumengrüße', 'Verschenke im Dorf 3 Dinge.', 'gift', 3, 4, 60, 15)],
  },
  summer: {
    name: 'Sonnenwendfest', find: 'Sonnenmuschel', text: 'Lange Nächte, warmes Wasser und der Duft von Marmelade.', wants: { berry: 1, perch: 2, sunflower: 5, jam: 5 },
    tasks: [t('fu_fish', 'Fisch für alle', 'Fange während des Festes 6 Fische.', 'fish', 6, 6, 100, 25), t('fu_water', 'Kühles Nass', 'Gieße während des Festes 30 Felder.', 'water', 30, 5, 80, 20), t('fu_harvest', 'Sonnengereift', 'Ernte während des Festes 35 Pflanzen.', 'harvest', 35, 6, 100, 25), t('fu_place', 'Festschmuck', 'Stelle auf deiner Farm 3 Dekorationen auf.', 'place', 3, 4, 60, 15)],
  },
  autumn: {
    name: 'Erntefest', find: 'Zierkürbis', text: 'Die Speicher sind voll. Jetzt wird geteilt, gekocht und getanzt.', wants: { potato: 1, corn: 1, mushroom: 2, tomato: 2, cheese: 7 },
    tasks: [t('fa_harvest', 'Volle Körbe', 'Ernte während des Festes 50 Pflanzen.', 'harvest', 50, 7, 120, 30), t('fa_gather', 'Pilzsaison', 'Sammle in Wald und Wiese 12-mal etwas.', 'gather', 12, 5, 80, 20), t('fa_craft', 'Selbst gemacht', 'Stelle in deinen Betrieben 5 Waren her.', 'craft', 5, 5, 90, 25), t('fa_sell', 'Festmarkt', 'Verkaufe während des Festes 40 Waren.', 'sell', 40, 4, 60, 15)],
  },
  winter: {
    name: 'Lichterfest', find: 'Glitzerstern', text: 'Tausend kleine Lichter gegen die lange Nacht.', wants: { wood: 1, wool: 3, bread: 5, cloth: 9 },
    tasks: [t('fw_gather', 'Holz für die Feuer', 'Sammle in Wald und Steinbruch 12-mal etwas.', 'gather', 12, 6, 90, 25), t('fw_gift', 'Warme Herzen', 'Verschenke im Dorf 3 Dinge.', 'gift', 3, 5, 60, 20), t('fw_photo', 'Wintermärchen', 'Mach während des Festes 2 Fotos.', 'photo', 2, 4, 50, 15), t('fw_harvest', 'Wintervorrat', 'Ernte während des Festes 25 Pflanzen.', 'harvest', 25, 6, 100, 25)],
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
