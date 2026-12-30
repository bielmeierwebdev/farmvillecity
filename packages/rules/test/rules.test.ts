import { FEASTS, SEASONS, WEATHER_CHANCES } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, birthdaysOn, CommandSchema, dateOf, feastOn, formatDate, newSave, ProfileSchema, readSave, rollWeather, runUpgrades, SAVE_VERSION, SaveSchema } from '../src';

const profile = { playerName: 'Mara', farmName: 'Haselhof', birthday: { season: 'herbst' as const, day: 11 } };
const dice = (...n: number[]) => { let i = 0; return () => n[i++ % n.length]!; };

describe('Kalender', () => {
  it('rechnet Tage in Datum und Wochentag um', () => {
    expect(formatDate(0)).toBe('Montag, 1. Frühling, Jahr 1');
    expect(formatDate(27)).toBe('Sonntag, 28. Frühling, Jahr 1');
    expect(formatDate(28)).toBe('Montag, 1. Sommer, Jahr 1');
    expect(formatDate(111)).toBe('Sonntag, 28. Winter, Jahr 1');
    expect(formatDate(112)).toBe('Montag, 1. Frühling, Jahr 2');
    expect(() => dateOf(-1)).toThrow(RangeError);
    expect(() => dateOf(1.5)).toThrow(RangeError);
  });
  it('findet Feste, auch mehrtägige, und Geburtstage', () => {
    expect(feastOn('winter', 14)).toBeUndefined();
    for (const d of [15, 16, 17]) expect(feastOn('winter', d)?.id).toBe('weihnachtsmarkt');
    expect(feastOn('winter', 18)).toBeUndefined();
    expect(birthdaysOn('fruehling', 4).map((r) => r.id)).toEqual(['levke']);
    expect(birthdaysOn('fruehling', 5)).toEqual([]);
  });
});

describe('Wetter', () => {
  it('passt zur Jahreszeit und hält sich grob an die Wahrscheinlichkeiten', () => {
    SEASONS.forEach((season, s) => {
      const seen: Record<string, number> = {}, day = s * 28 + 1, n = 1000;
      for (let i = 0; i < n; i++) { const w = rollWeather(day, () => i / n); seen[w] = (seen[w] ?? 0) + 1; }
      expect(Object.keys(seen).sort()).toEqual(Object.keys(WEATHER_CHANCES[season]).sort());
      for (const [w, p] of Object.entries(WEATHER_CHANCES[season])) expect(Math.abs(seen[w]! / 10 - p)).toBeLessThanOrEqual(0.2);
    });
  });
  it('verregnet kein Fest', () => {
    for (const f of FEASTS) { const day = SEASONS.indexOf(f.season) * 28 + f.day - 1; for (const x of [0, 0.5, 0.7, 0.99]) expect(rollWeather(day, () => x)).toBe(f.season === 'winter' ? 'schnee' : 'sonnig'); }
  });
});

describe('Spielstand', () => {
  it('beginnt am 1. Frühling und ist gültig', () => {
    const s = newSave(profile, dice(0.99));
    expect(SaveSchema.parse(s)).toEqual(s);
    expect(s.clock).toMatchObject({ dayIndex: 0, weather: 'sonnig', tomorrow: 'nebel' });
    expect(readSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('räumt Namen auf und lehnt unpassende ab', () => {
    expect(ProfileSchema.parse({ ...profile, playerName: '  Anna   Lena ' }).playerName).toBe('Anna Lena');
    expect(ProfileSchema.parse({ ...profile, playerName: 'Zoë' }).playerName).toBe('Zoë');
    for (const bad of ['A', '', '   ', 'x'.repeat(17), '<b>Hof</b>', '--', 'a\u202eb', 'Hof\u0000']) expect(ProfileSchema.safeParse({ ...profile, farmName: bad }).success, JSON.stringify(bad)).toBe(false);
    expect(ProfileSchema.safeParse({ ...profile, birthday: { season: 'winter', day: 29 } }).success).toBe(false);
  });
  it('bringt alte Stände Schritt für Schritt auf den neuen Aufbau', () => {
    const steps = { 1: (o: Record<string, unknown>) => ({ ...o, a: 1 }), 2: (o: Record<string, unknown>) => ({ ...o, b: (o.a as number) + 1 }) };
    const old = { version: 1 };
    expect(runUpgrades(old, 3, steps)).toEqual({ version: 3, a: 1, b: 2 });
    expect(old).toEqual({ version: 1 });
    expect(() => runUpgrades({ version: 1 }, 3, { 1: steps[1] })).toThrow('Es fehlt der Schritt von Version 2 auf 3.');
  });
  it('weist neuere oder kaputte Stände ab', () => {
    const s = newSave(profile, dice(0));
    expect(() => readSave({ ...s, version: SAVE_VERSION + 1 })).toThrow('neuer als das Spiel');
    for (const bad of [null, 'x', {}, { ...s, version: '1' }, { ...s, wallet: { coins: -5 } }, { ...s, clock: undefined }]) expect(() => readSave(bad)).toThrow();
  });
});

describe('Schlafen', () => {
  it('beginnt den nächsten Tag mit dem angekündigten Wetter und lässt den alten Stand unverändert', () => {
    const s = newSave(profile, dice(0.7)), before = structuredClone(s), { state, events } = applyCommand(s, { type: 'sleep', at: 0, collapsed: false }, dice(0));
    expect(s).toEqual(before);
    expect(state.clock).toMatchObject({ dayIndex: 1, weather: s.clock.tomorrow, tomorrow: 'sonnig' });
    expect(events).toMatchObject([{ type: 'dayStarted', dayIndex: 1, weather: s.clock.tomorrow }]);
    expect(state.wallet).toEqual(s.wallet);
  });
  it('läuft ein ganzes Jahr lang mit gültigem Stand durch', () => {
    let s = newSave(profile, Math.random);
    for (let i = 0; i < 112; i++) s = applyCommand(s, { type: 'sleep', at: 0, collapsed: false }, Math.random).state;
    expect(SaveSchema.parse(s)).toEqual(s);
    expect(formatDate(s.clock.dayIndex)).toBe('Montag, 1. Frühling, Jahr 2');
  });
  it('nimmt keine unbekannten Befehle oder Zusatzangaben an', () => {
    for (const bad of [{ type: 'addCoins', coins: 9 }, { type: 'sleep', dayIndex: 90 }, {}, null]) expect(CommandSchema.safeParse(bad).success).toBe(false);
  });
});
