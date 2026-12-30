import { DAYS_PER_SEASON, DAYS_PER_YEAR, FEASTS, RESIDENTS, SEASONS, SEASON_NAMES, WEEKDAYS, type Feast, type Resident, type Season } from '@fc/content';

export interface GameDate { year: number; season: Season; day: number; weekday: (typeof WEEKDAYS)[number] }

/** Der Spielstand kennt nur fortlaufende Tage ab 0. Jahr, Jahreszeit und Wochentag folgen daraus. */
export function dateOf(dayIndex: number): GameDate {
  if (!Number.isInteger(dayIndex) || dayIndex < 0) throw new RangeError(`Ungültiger Tag: ${dayIndex}`);
  const inYear = dayIndex % DAYS_PER_YEAR;
  return {
    year: Math.floor(dayIndex / DAYS_PER_YEAR) + 1,
    season: SEASONS[Math.floor(inYear / DAYS_PER_SEASON)]!,
    day: (inYear % DAYS_PER_SEASON) + 1,
    weekday: WEEKDAYS[dayIndex % WEEKDAYS.length]!,
  };
}
export const formatDate = (dayIndex: number) => { const d = dateOf(dayIndex); return `${d.weekday}, ${d.day}. ${SEASON_NAMES[d.season]}, Jahr ${d.year}`; };

export const feastOn = (season: Season, day: number): Feast | undefined => FEASTS.find((f) => f.season === season && day >= f.day && day <= (f.until ?? f.day));
export const birthdaysOn = (season: Season, day: number): Resident[] => RESIDENTS.filter((r) => r.birthday.season === season && r.birthday.day === day);
