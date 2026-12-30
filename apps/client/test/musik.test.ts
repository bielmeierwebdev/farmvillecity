import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Season } from '@fc/content';
import { newSave } from '@fc/rules';
import { evenOut, pieceFor, TUNES } from '../src/game/tunes';

const save = newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.1), DIR = new URL('../src/musik/', import.meta.url), SEASONS: Season[] = ['fruehling', 'sommer', 'herbst', 'winter'];
describe('Hintergrundmusik', () => {
  it('hat zu jedem Stück eine echte Tondatei mit Herkunft', () => { const doc = fs.readFileSync(new URL('../../../docs/10-musik.md', import.meta.url), 'utf8'), files = fs.readdirSync(DIR); expect(files).toHaveLength(Object.keys(TUNES).length); for (const id of Object.keys(TUNES)) { const f = files.find((x) => x.startsWith(`${id}.`))!; expect(doc).toContain(`| ${f} |`); const head = fs.readFileSync(new URL(f, DIR)).subarray(0, 4); expect(f.endsWith('.ogg') ? head.toString('latin1') === 'OggS' : head.toString('latin1', 0, 3) === 'ID3' || head[0] === 0xff).toBe(true); } });
  it('klingt überall gleich laut, ohne zu übersteuern', () => { for (const t of Object.values(TUNES)) { expect(20 * Math.log10(evenOut(t)) + t.lufs).toBeCloseTo(-19); expect(evenOut(t)).toBeLessThan(1.65); } });
  it('spielt jedes Stück mindestens gut eine Minute am Stück', () => { for (const t of Object.values(TUNES)) { expect(t.len * t.runs).toBeGreaterThan(90); expect(t.fade).toBeLessThan(t.len); } });
  it('passt zu Ort, Tageszeit und Jahreszeit', () => { const at = (m: number, place: string, x: number, y: number, q: Season = 'fruehling') => pieceFor(save, q, m, place, x, y); for (const q of SEASONS) expect(at(300, 'welt', 150, 60, q)).toBe(q); expect(at(300, 'welt', 100, 120)).toBe('dorf'); expect(at(300, 'welt', 80, 80)).toBe('wald'); expect(at(300, 'welt', 100, 160)).toBe('meer'); expect(at(900, 'welt', 100, 120)).toBe('nacht'); expect(at(900, 'wirtshaus', 5, 5)).toBe('haus'); expect(at(900, 'mine:5', 5, 5)).toBe('mine'); });
});
