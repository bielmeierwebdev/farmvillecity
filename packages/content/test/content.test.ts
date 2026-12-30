import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DAYS_PER_SEASON, FEASTS, RESIDENTS, SEASONS, SEASON_NAMES, WEATHER_CHANCES } from '../src';

const root = new URL('../../../', import.meta.url);
describe('Inhalte', () => {
  it('kennt 14 Feste ohne Überschneidung', () => {
    expect(FEASTS).toHaveLength(14);
    const days = FEASTS.flatMap((f) => Array.from({ length: (f.until ?? f.day) - f.day + 1 }, (_, i) => `${f.season}-${f.day + i}`));
    expect(new Set(days).size).toBe(days.length);
    for (const f of FEASTS) { expect(f.day).toBeGreaterThanOrEqual(1); expect(f.until ?? f.day).toBeLessThanOrEqual(DAYS_PER_SEASON); }
  });
  it('kennt 20 Bewohner mit denselben Geburtstagen wie das Bewohnerdokument', () => {
    const doc = fs.readFileSync(new URL('docs/03-bewohner.md', root), 'utf8');
    expect(new Set(RESIDENTS.map((r) => r.id)).size).toBe(20);
    for (const r of RESIDENTS) {
      const start = doc.search(new RegExp(`^### \\d+\\. ${r.name},`, 'm'));
      expect(start, r.name).toBeGreaterThan(-1);
      expect(doc.slice(start).match(/Geburtstag:\*\* (\d+\. \p{L}+)/u)?.[1], r.name).toBe(`${r.birthday.day}. ${SEASON_NAMES[r.birthday.season]}`);
    }
  });
  it('hat für jeden Bewohner Porträt, Mimik und Figur', () => {
    for (const r of RESIDENTS) for (const f of ['portraet.png', 'mimik.png', 'mimik.json', 'stehen.png', 'laufen.png']) expect(fs.existsSync(new URL(`figuren/assets/${r.id}-${f}`, root)), `${r.id}-${f}`).toBe(true);
  });
  it('verteilt das Wetter je Jahreszeit auf genau 100 Prozent', () => {
    for (const s of SEASONS) expect(Object.values(WEATHER_CHANCES[s]).reduce((a, b) => a + b, 0)).toBe(100);
  });
});
