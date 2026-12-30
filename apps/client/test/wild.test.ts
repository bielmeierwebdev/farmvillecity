import { ANIMALS, SEASONS, WORLD_H, WORLD_W, type Weather } from '@fc/content';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { at } from '../src/game/ground';
import { bedVolume, climateFor, nearness, SOUND_NAMES, stepOn, voiceOf } from '../src/game/sound';
import { lives, WILD, wanted } from '../src/game/wild';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { JUNGTIERE } from '../../../landschaft/jungtiere.mjs';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { WILDTIERE } from '../../../landschaft/wildtiere.mjs';

const WEATHERS: Weather[] = ['sonnig', 'wolkig', 'regen', 'gewitter', 'schnee', 'wind', 'nebel'];
const spots = (ok: (x: number, y: number) => boolean) => { const o: [number, number][] = []; for (let y = 1; y < WORLD_H - 1; y++) for (let x = 1; x < WORLD_W - 1; x++) if (ok(x, y)) o.push([x, y]); return o; };

describe('Wildtiere', () => {
  it('finden alle irgendwo auf der Karte ihren Lebensraum', () => { for (const k of WILD) expect(spots((x, y) => lives(k, x, y)).length, k).toBeGreaterThan(30); });
  it('bleiben auf ihrem Boden', () => { for (const [x, y] of spots((x, y) => lives('libelle', x, y))) expect(at(x, y)).toBe('a'); for (const k of WILD) if (k !== 'libelle') for (const [x, y] of spots((q, r) => lives(k, q, r))) expect('~a^#'.includes(at(x, y)), `${k} ${x},${y}`).toBe(false); });
  it('kommen zur passenden Zeit', () => {
    for (const s of SEASONS) for (const w of WEATHERS) for (const m of [0, 300, 700, 1000]) for (const night of [false, true]) for (const [k, n] of Object.entries(wanted(s, w, m, night))) expect(Number.isInteger(n) && n >= 0, k).toBe(true);
    expect(wanted('sommer', 'sonnig', 960, true)).toMatchObject({ gluehwurm: 22, falter: 0, spatz: 0 }); expect(wanted('winter', 'schnee', 300, false)).toMatchObject({ falter: 0, frosch: 0, eichhorn: 0, gluehwurm: 0 }); expect(wanted('sommer', 'gewitter', 300, false)).toMatchObject({ spatz: 0, moewe: 0, falter: 0 });
    expect(wanted('fruehling', 'regen', 300, false).frosch).toBeGreaterThan(wanted('fruehling', 'sonnig', 300, false).frosch);
  });
  it('haben Bilder', () => { for (const k of WILD) if (k !== 'gluehwurm') expect(Object.keys(WILDTIERE).filter((q) => q.startsWith(k)).length, k).toBeGreaterThan(1); });
});
it('zeigt für jede Tierart ein eigenes Jungtier', () => { for (const a of ANIMALS) { const j = JUNGTIERE[`jung-${a.id}`]; expect(j, a.id).toBeDefined(); expect(j[0] * j[1], a.id).toBeGreaterThan(80); } });
it('hat alle neuen Bilder im gebauten Blatt', () => {
  const f = new URL('../public/assets/welt/fest.json', import.meta.url); if (!existsSync(f)) return; const frames = readFileSync(f, 'utf8');
  for (const a of ANIMALS) for (let r = 0; r < 3; r++) for (let n = 0; n < 4; n++) expect(frames.includes(`"t-jung-${a.id}-${r}-${n}"`), `${a.id} ${r} ${n}`).toBe(true); for (const k of Object.keys(WILDTIERE)) expect(frames.includes(`"wild-${k}"`), k).toBe(true);
});
describe('Geräusche', () => {
  it('kennen eine Stimme für jedes Tier', () => { for (const a of [...ANIMALS.map((q) => q.id), 'hund', 'katze', 'pferd']) { expect(SOUND_NAMES as string[], a).toContain(a); expect(voiceOf(a as never).cry!.length, a).toBeGreaterThan(0); } });
  it('passen zu Wetter und Ort', () => {
    const c = (w: Weather, place = 'welt', x = 131, y = 68, m = 300, night = false) => climateFor(w, 'sommer', m, night, place, x, y);
    expect(c('regen').regen).toBeGreaterThan(0); expect(c('regen').voegel).toBe(0); expect(bedVolume('regen', c('regen', 'haus'))).toBeLessThan(bedVolume('regen', c('regen'))); expect(c('regen', 'mine:3')).toMatchObject({ regen: 0, wind: 0, hoehle: true });
    expect(c('sonnig')).toMatchObject({ regen: 0, wind: 0, grillen: false }); expect(c('sonnig').voegel).toBeGreaterThan(0); expect(c('sonnig', 'welt', 131, 68, 960, true)).toMatchObject({ grillen: true, voegel: 0 }); expect(c('sonnig', 'welt', 123, 175).meer).toBeGreaterThan(0.7); expect(c('sonnig').meer).toBe(0); expect(nearness(166, 60, 'a', 7)).toBeGreaterThan(0.5);
  });
  it('unterscheiden den Boden unter den Füßen', () => { const s = (k: string) => spots((x, y) => at(x, y) === k)[0]!, on = (k: string, winter = false) => stepOn('welt', ...s(k), winter); expect([on('='), on('s'), on('p'), on('e'), on('g'), on('g', true), stepOn('haus', 3, 3, true), stepOn('mine:1', 3, 3, false)]).toEqual(['schritt-holz', 'schritt-sand', 'schritt-stein', 'schritt-erde', 'schritt-gras', 'schritt-schnee', 'schritt-holz', 'schritt-stein']); });
});
