import type { Season } from './calendar';

export const WEATHERS = ['sonnig', 'wolkig', 'regen', 'gewitter', 'wind', 'nebel', 'schnee'] as const;
export type Weather = (typeof WEATHERS)[number];
export const WEATHER_NAMES: Record<Weather, string> = { sonnig: 'Sonnig', wolkig: 'Wolkig', regen: 'Regen', gewitter: 'Gewitter', wind: 'Windig', nebel: 'Nebel', schnee: 'Schnee' };

/** Wahrscheinlichkeiten in Prozent, je Jahreszeit zusammen 100 */
export const WEATHER_CHANCES: Record<Season, Partial<Record<Weather, number>>> = {
  fruehling: { sonnig: 50, wolkig: 15, regen: 22, wind: 8, nebel: 5 },
  sommer: { sonnig: 62, wolkig: 12, regen: 13, gewitter: 13 },
  herbst: { sonnig: 42, wolkig: 17, regen: 22, wind: 10, nebel: 9 },
  winter: { sonnig: 35, wolkig: 15, schnee: 45, nebel: 5 },
};
/** An Festtagen soll das Wetter mitspielen. */
export const FEAST_WEATHER: Record<Season, Weather> = { fruehling: 'sonnig', sommer: 'sonnig', herbst: 'sonnig', winter: 'schnee' };
