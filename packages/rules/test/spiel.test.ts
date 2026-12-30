import { ELVES, NPCS, SCENES, SPOTS, TALK } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, blocked, CommandSchema, forageOf, mineLayout, newSave, readSave, RuleError, SaveSchema, whereIs, type Args, type Command, type CommandType, type SaveState } from '../src';

const profile = { playerName: 'Mia', farmName: 'Testhof', birthday: { season: 'sommer' as const, day: 3 } };
const start = () => newSave(profile, () => 0.1);
const run = <K extends CommandType>(s: SaveState, type: K, args: Args<K>, random = () => 0.5) => applyCommand(s, { type, at: 0, ...args } as unknown as Command, random).state;
const night = (s: SaveState) => run(s, 'sleep', { collapsed: false });

describe('Ein Tag auf der Farm', () => {
  it('hackt, sät, gießt, erntet und verkauft', () => {
    let s = start(); const tiles: [number, number][] = [[125, 68]];
    s = run(s, 'till', { tiles, green: false }); s = run(s, 'plant', { tiles, i: 0, green: false }); expect(s.bag.slots[0]?.n).toBe(14);
    expect(() => run(s, 'harvest', { x: 125, y: 68, green: false })).toThrow(RuleError);
    for (let d = 0; d < 4; d++) { if (!s.farm.tiles['125,68']!.w) s = run(s, 'water', { tiles, green: false }); s = night(s); }
    s = run(s, 'harvest', { x: 125, y: 68, green: false }); const i = s.bag.slots.findIndex((x) => x?.id === 'pastinake'); expect(i).toBeGreaterThan(0);
    const coins = s.wallet.coins; s = run(s, 'ship', { i, n: 1 }); s = night(s); expect(s.wallet.coins).toBeGreaterThanOrEqual(coins + 35); expect(SaveSchema.safeParse(s).success).toBe(true);
  });
  it('lässt den übergebenen Stand unverändert und gibt nichts umsonst', () => { const s = start(), before = structuredClone(s); run(s, 'till', { tiles: [[125, 68]], green: false }); expect(s).toEqual(before); expect(() => run(s, 'buyBackpack', {})).toThrow(RuleError); expect(() => run(s, 'cook', { id: 'spiegelei', n: 1 })).toThrow('Küche'); expect(CommandSchema.safeParse({ type: 'ship', at: 0, i: 0, n: -5 }).success).toBe(false); });
  it('übersteht ein ganzes Jahr', () => { let s = start(); for (let d = 0; d < 112; d++) s = applyCommand(s, { type: 'sleep', at: 900, collapsed: false }, Math.random).state; expect(SaveSchema.safeParse(s).success).toBe(true); expect(s.clock.dayIndex).toBe(112); });
});
it('übernimmt Farmen aus Version 1', () => { const s = readSave({ version: 1, profile, clock: { dayIndex: 9, weather: 'regen', tomorrow: 'sonnig' }, wallet: { coins: 777 } }); expect([s.clock.dayIndex, s.wallet.coins, s.profile.farmName, s.bag.slots.length]).toEqual([9, 777, 'Testhof', 12]); });
it('hat für jeden Bewohner Gespräche, Szenen und einen Tagesablauf mit bekannten Orten', () => {
  const s = start(); for (const n of NPCS) { expect(TALK[n.id], n.id).toBeDefined(); expect(SCENES.filter((x) => x.npc === n.id).length, n.id).toBe(n.marry ? 5 : 2); for (let m = 0; m < 1200; m += 60) { const w = whereIs(s, n.id, m); if (w && !w.spot.startsWith('in:')) expect(SPOTS[w.spot], `${n.id} ${w.spot}`).toBeDefined(); } }
});
it('legt Funde und Elfen auf begehbare Kacheln', () => { const s = start(); expect(forageOf(s).length).toBeGreaterThan(25); for (const f of forageOf(s)) expect(blocked(s, f.x, f.y), `${f.id} ${f.x},${f.y}`).toBe(false); expect(ELVES.filter((e) => !e.level && blocked({ ...s, world: { ...s.world, flags: ['hecke', 'moorpfad', 'felssturz'] } }, e.x, e.y)).map((e) => `${e.name} ${e.x},${e.y}`)).toEqual([]); });
it('baut jede Minenebene mit Steinen und Platz', () => { for (let l = 1; l <= 60; l++) { const m = mineLayout(12345, l); expect(m.open[m.start[1]]![m.start[0]], `Ebene ${l}`).toBe(true); expect(m.rocks.length).toBeGreaterThan(12); } });
