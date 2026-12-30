import { FEAST_WEATHER, WEATHER_CHANCES, type Weather } from '@fc/content';
import { dateOf, feastOn } from './calendar';

/** Liefert eine Zahl von 0 bis unter 1. Auf dem Server steckt der sichere Zufall dahinter, in Tests eine feste Folge. */
export type Random = () => number;

export function rollWeather(dayIndex: number, random: Random): Weather {
  const { season, day } = dateOf(dayIndex);
  if (feastOn(season, day)) return FEAST_WEATHER[season];
  let left = random() * 100;
  const chances = Object.entries(WEATHER_CHANCES[season]) as [Weather, number][];
  for (const [weather, chance] of chances) { left -= chance; if (left < 0) return weather; }
  return chances[0]![0];
}
