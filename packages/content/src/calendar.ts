export const SEASONS = ['fruehling', 'sommer', 'herbst', 'winter'] as const;
export type Season = (typeof SEASONS)[number];
export const SEASON_NAMES: Record<Season, string> = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' };

export const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'] as const;
export const DAYS_PER_SEASON = 28;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * SEASONS.length;

export interface Feast { id: string; name: string; season: Season; day: number; /** letzter Tag, wenn das Fest mehrere Tage dauert */ until?: number }
export const FEASTS: readonly Feast[] = [
  { id: 'eierfestival', name: 'Eierfestival', season: 'fruehling', day: 7 },
  { id: 'blumenfest', name: 'Blumenfest', season: 'fruehling', day: 16 },
  { id: 'fruehlingsfest', name: 'Frühlingsfest', season: 'fruehling', day: 25 },
  { id: 'strandfest', name: 'Strandfest', season: 'sommer', day: 5 },
  { id: 'angelwettbewerb', name: 'Angelwettbewerb', season: 'sommer', day: 12 },
  { id: 'tierfestival', name: 'Tierfestival', season: 'sommer', day: 19 },
  { id: 'sommernachtfest', name: 'Sommernachtfest', season: 'sommer', day: 27 },
  { id: 'kuerbisfestival', name: 'Kürbisfestival', season: 'herbst', day: 9 },
  { id: 'kochwettbewerb', name: 'Kochwettbewerb', season: 'herbst', day: 17 },
  { id: 'erntefest', name: 'Erntefest', season: 'herbst', day: 26 },
  { id: 'schneefestival', name: 'Schneefestival', season: 'winter', day: 8 },
  { id: 'weihnachtsmarkt', name: 'Weihnachtsmarkt', season: 'winter', day: 15, until: 17 },
  { id: 'winterfest', name: 'Winterfest', season: 'winter', day: 22 },
  { id: 'neujahrsfest', name: 'Neujahrsfest', season: 'winter', day: 28 },
];
