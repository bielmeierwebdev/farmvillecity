import type { Weather } from '@fc/content';

/** Bilder mit Windbildern, wie in landschaft/wind.mjs */
export const WINDY = /^(eiche|birke|fichte|kirsche|palme|apfel|obst|jung|freundschaftsbaum|hochgras\d?)(-\d+)?$/;
/** Wer Bewegung im System abgeschaltet hat, bekommt ruhige Bäume */
export const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const FORCE: Record<Weather, number> = { sonnig: 0, wolkig: 0.12, regen: 0.15, gewitter: 0.75, wind: 0.6, nebel: -0.6, schnee: 0.05 };
/** Biegung 0 bis 2 an einer Stelle der Karte (in Kacheln). Böen ziehen als breite Streifen von Westen nach Osten. */
export function bend(x: number, y: number, ms: number, weather: Weather): 0 | 1 | 2 {
  if (still) return 0; const f = FORCE[weather], t = ms / 1000, gust = Math.sin(t * 0.55 - x * 0.11 - y * 0.05) + Math.sin(t * 0.23 - x * 0.05 + 1.3) * 0.6, sway = Math.sin(t * (1.9 + Math.max(0, f)) - x * 0.45 - y * 0.2), v = gust * 0.62 + sway * 0.38 + f;
  return v > 1.05 ? 2 : v > 0.42 ? 1 : 0;
}
/** Seitlicher Versatz in Grafikpixeln, h = Höhe über dem Fuß geteilt durch die Höhe des Fußpunkts im Bild */
export const drift = (h: number, n: 0 | 1 | 2) => (n ? Math.round(Math.max(0, h) ** 1.6 * (n === 1 ? 1.4 : 2.9)) : 0);
