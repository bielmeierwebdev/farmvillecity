import { hash } from './config';

const MIN = 60_000;
export const DAY_MS = 48 * MIN;
export const DAYS_PER_SEASON = 30;
export const EPOCH = Date.UTC(2026, 11, 26);
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];
export const SEASON_NAMES: Record<Season, string> = { spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst', winter: 'Winter' };
export type Weather = 'sun' | 'cloud' | 'rain' | 'snow';
export const WEATHER_NAMES: Record<Weather, string> = { sun: 'Sonnig', cloud: 'Bewölkt', rain: 'Regen', snow: 'Schnee' };

export interface GameTime { dayIndex: number; day: number; season: Season; year: number; hour: number; minute: number; /** 0..24 */ clock: number }

export const dayIndexOf = (now: number) => Math.floor((now - EPOCH) / DAY_MS);
export const dayStart = (dayIndex: number) => EPOCH + dayIndex * DAY_MS;

export function gameTime(now: number): GameTime {
  const dayIndex = dayIndexOf(now);
  const clock = ((now - dayStart(dayIndex)) / DAY_MS) * 24;
  const mod = (a: number, b: number) => ((a % b) + b) % b;
  return {
    dayIndex, day: mod(dayIndex, DAYS_PER_SEASON) + 1, season: seasonOf(dayIndex),
    year: Math.floor(dayIndex / (DAYS_PER_SEASON * 4)) + 1,
    hour: Math.floor(clock), minute: Math.floor((clock % 1) * 60), clock,
  };
}
export function seasonOf(dayIndex: number): Season {
  return SEASONS[((Math.floor(dayIndex / DAYS_PER_SEASON) % 4) + 4) % 4];
}
export function weatherOf(dayIndex: number): Weather {
  const r = hash(dayIndex, 77);
  switch (seasonOf(dayIndex)) {
    case 'spring': return r < 0.25 ? 'rain' : r < 0.5 ? 'cloud' : 'sun';
    case 'summer': return r < 0.12 ? 'rain' : r < 0.3 ? 'cloud' : 'sun';
    case 'autumn': return r < 0.35 ? 'rain' : r < 0.65 ? 'cloud' : 'sun';
    case 'winter': return r < 0.45 ? 'snow' : r < 0.75 ? 'cloud' : 'sun';
  }
}
/** Echter Kalendertag (UTC), Takt der Tagesaufgaben. */
export const realDay = (now: number) => Math.floor(now / 86_400_000);
/** Echte Kalenderwoche (UTC, ab Montag), Takt der Wochenaufgaben. */
export const realWeek = (now: number) => Math.floor((realDay(now) + 3) / 7);
export const weekEnd = (now: number) => ((realWeek(now) + 1) * 7 - 3) * 86_400_000;
