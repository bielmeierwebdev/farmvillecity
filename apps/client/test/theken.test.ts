import { COUNTERS, NPCS, roomById, SHOPS, shopHouse } from '@fc/content';
import { newSave, serving, shopOpen, type SaveState } from '@fc/rules';
import { describe, expect, it } from 'vitest';
import { newFrame, standOf } from '../src/game/people';
import { furnAt, placeOf } from '../src/game/places';

const start = (): SaveState => { const s = newSave({ playerName: 'Mia', farmName: 'Testhof', birthday: { season: 'sommer' as const, day: 3 } } as never, () => 0.1); s.world.done.push('bruecke', 'markt', 'hafen'); return s; };
const at = (s: SaveState, id: string, m: number) => { newFrame(); return standOf(s, id, m); };
const shops = SHOPS.filter((x) => x.id !== 'marktstand');
/** Offene Läden, hinter deren Theke gerade niemand steht. Wer im Raum schon auf dem Weg dorthin ist, zählt als da. */
function empty(s: SaveState, step = 20) {
  const out: string[] = []; for (const x of shops) for (let m = 0; m < 1200; m += step) { if (!shopOpen(s, x, m)) continue; const house = shopHouse(x.id), [X, Y] = roomById.get(house)!.spots[0]!, who = serving(s, house, m), w = who ? at(s, who, m) : null; if (!w || w.place !== house || (!w.moving && (w.x !== X || w.y !== Y))) out.push(`${x.id} ${m} ${who} ${w ? `${w.place} ${w.x.toFixed(1)},${w.y.toFixed(1)}` : ''}`); } return out;
}
describe('Theken', () => {
  for (const weather of ['sonnig', 'regen'] as const) it(`sind das ganze Jahr besetzt, wenn offen ist (${weather})`, () => { const s = start(), bad: string[] = []; s.clock.weather = weather as never; for (let d = 0; d < 112; d++) { s.clock.dayIndex = d; bad.push(...empty(s).map((t) => `Tag ${d}: ${t}`)); } expect(bad.slice(0, 12)).toEqual([]); }, 60_000);
  it('bleiben besetzt, wenn die Person hinter der Theke heiratet', () => { const s = start(), bad: string[] = []; for (const n of ['ines', 'tarek', 'jaro', 'levke']) { s.social.married = n; for (let d = 28; d < 42; d++) { s.clock.dayIndex = d; bad.push(...empty(s).map((t) => `${n} Tag ${d}: ${t}`)); } } expect(bad.slice(0, 12)).toEqual([]); }, 60_000);
  it('jeder hat drinnen einen eigenen freien Platz und wechselt ihn ohne Sprung', () => {
    const s = start(); for (let d = 0; d < 14; d++) { s.clock.dayIndex = d; const last = new Map<string, { place: string; x: number; y: number }>(); for (let m = 0; m < 1200; m++) { const seen = new Map<string, string>(); for (const n of NPCS) { const w = at(s, n.id, m); if (!w || w.place === 'welt') { last.delete(n.id); continue; } const p = placeOf(s, w.place), old = last.get(n.id); if (old && old.place === w.place) expect(Math.hypot(old.x - w.x, old.y - w.y), `Tag ${d} ${m} ${n.id} springt in ${w.place}`).toBeLessThan(5); last.set(n.id, w);
      if (w.moving) continue; const k = `${w.place} ${w.x},${w.y}`; expect(seen.get(k), `Tag ${d} ${m} ${k}: ${n.id} und`).toBeUndefined(); seen.set(k, n.id); if (w.sits) expect(furnAt(s, p.room!, w.x, w.y)!.art).toMatch(/^(stuhl|hocker|sessel)/); else expect(p.blocked(s, w.x, w.y), `${n.id} steht im Möbel ${k}`).toBe(false); } } }
  }, 60_000);
  it('kennen nur Menschen, die es gibt', () => { for (const [h, k] of Object.entries(COUNTERS)) { expect(roomById.has(h), h).toBe(true); for (const w of k.who) expect(NPCS.some((n) => n.id === w), w).toBe(true); } });
});
