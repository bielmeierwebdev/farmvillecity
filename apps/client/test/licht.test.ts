import { describe, expect, it } from 'vitest';
import type { Season, Weather } from '@fc/content';
import { daylight, duskOf, isNight, nightness, roomlight } from '../src/game/light';

const SEASONS: Season[] = ['fruehling', 'sommer', 'herbst', 'winter'], WEATHER: Weather[] = ['sonnig', 'wolkig', 'regen', 'gewitter', 'wind', 'nebel', 'schnee'], light = (c: readonly number[]) => (c[0]! + c[1]! + c[2]!) / 3;
describe('Licht über den Tag', () => {
  it('ändert sich nie sprunghaft', () => { for (const q of SEASONS) for (const w of WEATHER) for (const f of [daylight, roomlight]) for (let m = 0; m < 1200; m++) { const a = f(m, q, w), b = f(m + 1, q, w); for (const i of [0, 1, 2]) expect(Math.abs(a[i]! - b[i]!)).toBeLessThan(3); } });
  it('zeigt mittags bei Sonne die echten Farben', () => { for (const q of SEASONS) { expect(daylight(360, q, 'sonnig')).toEqual([255, 255, 255]); expect(nightness(360, q)).toBe(0); } });
  it('bleibt nachts sichtbar, wird bläulich und ist draußen dunkler als drinnen', () => { for (const q of SEASONS) for (const w of WEATHER) { const n = daylight(1150, q, w); expect(light(n)).toBeGreaterThan(60); expect(n[2]).toBeGreaterThan(n[0]); expect(light(n)).toBeLessThan(light(roomlight(1150, q, w))); } });
  it('schaltet die Lampen erst in der Dämmerung an, im Winter früher', () => { for (const q of SEASONS) { expect(isNight(duskOf(q), q)).toBe(false); expect(isNight(duskOf(q) + 60, q)).toBe(true); expect(light(daylight(duskOf(q) + 55, q, 'sonnig'))).toBeLessThan(230); } expect(duskOf('winter')).toBeLessThan(duskOf('sommer')); });
});
