import { INTRO, NPCS } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, introHidden, introStep, newSave, unwelcomed, type Args, type Command, type CommandType, type SaveState } from '../src';

const start = () => newSave({ playerName: 'Mia', farmName: 'Testhof', birthday: { season: 'sommer', day: 3 } }, () => 0.1);
const run = <K extends CommandType>(s: SaveState, type: K, args: Args<K>, at = 0) => applyCommand(s, { type, at, ...args } as unknown as Command, () => 0.5).state;
const tiles: [number, number][] = [[125, 68]];

describe('Erste Schritte', () => {
  it('führt der Reihe nach vom ersten Beet bis zum Verkauf', () => {
    let s = start(); const seen = [introStep(s)], note = () => { const n = introStep(s); if (n !== seen.at(-1)) seen.push(n); };
    s = run(s, 'till', { tiles, green: false }); note(); s = run(s, 'plant', { tiles, i: 0, green: false }); note(); s = run(s, 'water', { tiles, green: false }); note();
    const met = [0, 240, 480].flatMap((m) => NPCS.map((n) => { try { return run(s, 'talk', { npc: n.id }, m); } catch { return null; } })).find((q) => q !== null); expect(met).toBeDefined(); s = met!; note();
    for (let d = 0; d < 4; d++) { if (!s.farm.tiles['125,68']!.w) s = run(s, 'water', { tiles, green: false }); s = run(s, 'sleep', { collapsed: false }); note(); }
    s = run(s, 'harvest', { x: 125, y: 68, green: false }); note(); s = run(s, 'ship', { i: s.bag.slots.findIndex((x) => x?.id === 'pastinake'), n: 1 }); note();
    expect(seen).toEqual([...INTRO.map((q) => q.id), null]); s = run(s, 'sleep', { collapsed: false }); expect(introStep(s)).toBeNull();
  });
  it('fällt nicht zurück, wenn das Beet wieder eingeebnet wird', () => { let s = run(run(start(), 'till', { tiles, green: false }), 'plant', { tiles, i: 0, green: false }); s = run(s, 'untill', { x: 125, y: 68, green: false }); expect(introStep(s)).toBe('giessen'); });
  it('begrüßt nur neue Farmen und merkt sich den weggelegten Zettel', () => {
    let s = start(); expect([unwelcomed(s), introHidden(s)]).toEqual([true, false]); s = run(s, 'intro', { on: false }); expect([unwelcomed(s), introHidden(s)]).toEqual([false, true]);
    s = run(run(s, 'intro', { on: false }), 'intro', { on: true }); expect(introHidden(s)).toBe(false); expect(new Set(s.world.flags).size).toBe(s.world.flags.length);
    const old = start(); old.clock.dayIndex = 12; expect(unwelcomed(old)).toBe(false);
  });
});
