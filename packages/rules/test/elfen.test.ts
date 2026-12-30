import { ELF_CREW, ELVES, findItem, PROPS, START, WELL_TILES } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, blocked, crewOf, elfHearts, elfHere, farmable, newSave, readSave, SaveSchema, type Args, type Command, type CommandType, type SaveState } from '../src';

const start = () => newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.1);
const run = <K extends CommandType>(s: SaveState, type: K, args: Args<K>, at = 0, random = () => 0.9) => applyCommand(s, { type, at, ...args } as unknown as Command, random).state;
const sleep = (s: SaveState) => applyCommand(s, { type: 'sleep', at: 900, collapsed: false }, () => 0.9);
const found = (ids: number[], love = 100) => { const s = start(); for (const id of ids) { s.world.elves[id] = 0; s.world.crew[id] = { love, job: null, days: 0, rest: 0, gift: -1 }; } return s; };

describe('Brunnen', () => {
  it('steht vor dem Haus, ist im Weg, aber erreichbar, und füllt die Kanne', () => { const s = start(), p = PROPS.find((q) => q.id === 'hofbrunnen')!; expect(p.use).toBe('brunnen'); for (const [x, y] of WELL_TILES) { expect(blocked(s, x, y)).toBe(true); expect(farmable(s, x, y)).toBe(false); } expect(blocked(s, 131, 69)).toBe(false); expect(blocked(s, START.x, START.y)).toBe(false); s.player.water = 3; expect(run(s, 'refill', {}).player.water).toBe(20); });
  it('macht auf alten Höfen Platz, ohne dass etwas verloren geht', () => {
    const s = structuredClone(start()) as unknown as { version: number; farm: SaveState['farm']; world: Record<string, unknown> }; s.version = 3; delete s.world.crew; s.world.elves = { 0: 4 };
    s.farm.tiles['131,68'] = { w: true, crop: { id: 'pastinake', age: 2 } }; s.farm.things['132,68'] = { k: 'truhe', items: [{ id: 'holz', q: 0, n: 40 }, null] }; const n = readSave(s);
    expect(n.farm.tiles).toEqual({}); expect(n.farm.things).toEqual({}); expect(n.mail.find((m) => m.id === 'brunnen')!.items).toEqual([{ id: 'saat-pastinake', q: 0, n: 1 }, { id: 'truhe', q: 0, n: 1 }, { id: 'holz', q: 0, n: 40 }]); expect(crewOf(n, 0)).toMatchObject({ love: 100, job: null });
    s.farm.things = { '132,68': { k: 'schmelzofen', t: 1, job: { r: 'kupferbarren', ready: 99, n: 1 } } }; const [k, t] = Object.entries(readSave(s).farm.things)[0]!; expect(k).not.toBe('132,68'); expect(t).toMatchObject({ job: { r: 'kupferbarren' } });
  });
});
describe('Elfen suchen', () => {
  it('haben vollständige Angaben, und genug davon sind ohne Sperre zu finden', () => { ELVES.forEach((e, i) => { expect(e.id).toBe(i); expect(findItem(e.love), e.name).toBeTruthy(); if (e.wants) expect(findItem(e.wants), e.name).toBeTruthy(); }); expect(ELVES.filter((e) => ['Farm', 'Dorf', 'Marktplatz', 'Wohnviertel', 'Wald', 'Strand', 'Hafen'].includes(e.area) && !e.friends).length).toBeGreaterThanOrEqual(10); expect(ELVES.filter((e) => !e.time && !e.weather && !e.wants && !e.friends && e.id < 14).length).toBeGreaterThanOrEqual(5); });
  it('zeigen sich nur zu ihrer Zeit, bei ihrem Wetter und mit dem richtigen Mitbringsel', () => {
    const s = start(); s.clock.weather = 'sonnig'; expect(() => run(s, 'elf', { id: 4 }, 600)).toThrow('rührt sich'); expect(run(s, 'elf', { id: 4 }, 950).world.elves).toHaveProperty('4'); expect(() => run(s, 'elf', { id: 8 })).toThrow('rührt sich'); s.clock.weather = 'regen'; expect(elfHere(s, ELVES[8]!)).toBe(true);
    expect(() => run(s, 'elf', { id: 2 })).toThrow('Brot'); s.bag.slots[1] = { id: 'brot', q: 0, n: 1 }; const n = run(s, 'elf', { id: 2 }); expect(n.world.elves).toHaveProperty('2'); expect(n.bag.slots.some((x) => x?.id === 'brot')).toBe(false); expect(elfHearts(n, 2)).toBe(1); expect(() => run(s, 'elf', { id: 23 })).toThrow('rührt sich'); expect(elfHere(found([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), ELVES[23]!)).toBe(true);
  });
  it('schicken ihre Liste mit der Post, der Knopf kommt nach dem Lesen', () => { let s = start(); for (let i = 0; i < 3; i++) s = sleep(s).state; expect(s.mail.some((m) => m.id === 'elfenliste')).toBe(true); expect(s.world.flags).not.toContain('elfenliste'); expect(run(s, 'read', { id: 'elfenliste' }).world.flags).toContain('elfenliste'); });
});
describe('Elfen auf dem Hof', () => {
  const beet = (s: SaveState, age: number, n = 20) => { for (let i = 0; i < n; i++) s.farm.tiles[`${112 + (i % 10)},${70 + Math.floor(i / 10)}`] = { w: false, crop: { id: 'pastinake', age } }; return s; };
  it('gießen am nächsten Morgen, bleiben die vereinbarte Zeit und ruhen sich dann aus', () => {
    let s = run(beet(found([0]), 0), 'elfHelp', { id: 0, job: 'giessen', days: 1 }); s.clock.tomorrow = 'sonnig'; expect(elfHere(s, ELVES[0]!)).toBe(false); expect(() => run(s, 'elfHelp', { id: 0, job: 'ernten', days: 1 })).toThrow('schon');
    s = sleep(s).state; expect(Object.values(s.farm.tiles).filter((t) => t.w).length).toBe(16); expect(crewOf(s, 0)).toMatchObject({ job: 'giessen', days: 0 }); s.clock.tomorrow = 'sonnig'; s = sleep(s).state; expect(Object.values(s.farm.tiles).some((t) => t.w)).toBe(false); expect(crewOf(s, 0)).toMatchObject({ job: null, days: 1 }); expect(() => run(s, 'elfHelp', { id: 0, job: 'giessen', days: 1 })).toThrow('ruht'); s = sleep(s).state; expect(crewOf(s, 0).days).toBe(0);
  });
  it('legen die Ernte in die Verkaufskiste, erst abends wird verkauft', () => { let s = run(beet(found([0]), 9, 5), 'elfHelp', { id: 0, job: 'ernten', days: 1 }); const coins = s.wallet.coins; s = sleep(s).state; expect(s.bag.bin.filter((x) => x.id === 'pastinake').reduce((a, x) => a + x.n, 0)).toBe(5); expect(s.wallet.coins).toBe(coins); expect(SaveSchema.safeParse(s).success).toBe(true); s = sleep(s).state; expect(s.wallet.coins).toBeGreaterThan(coins); });
  it('versorgen Tiere, solange Heu da ist', () => { const s = found([0]); s.animals.list = [1, 2].map((id) => ({ id, kind: 'huhn', name: `H${id}`, age: 99, love: 500, fed: true, petted: false, wait: 1, ready: 0 })); s.farm.hay = 1; const n = sleep(run(s, 'elfHelp', { id: 0, job: 'tiere', days: 1 })).state; expect(n.animals.list.map((a) => [a.petted, a.fed, a.ready])).toEqual([[true, true, 0], [true, false, 0]]); expect(n.bag.bin.reduce((a, x) => a + x.n, 0)).toBe(2); });
  it('brauchen Freundschaft und kommen nicht alle auf einmal', () => {
    let s = found([0, 1, 2, 3, 4, 5, 6]); expect(() => run(s, 'elfHelp', { id: 0, job: 'giessen', days: 3 })).toThrow('Herzen'); expect(() => run(s, 'elfHelp', { id: 9, job: 'giessen', days: 1 })).toThrow('kennst du noch nicht'); s.bag.slots[1] = { id: 'loewenzahn', q: 0, n: 2 }; s = run(s, 'elfGift', { id: 0, i: 1 }); expect(crewOf(s, 0).love).toBe(160); expect(() => run(s, 'elfGift', { id: 0, i: 1 })).toThrow('heute schon');
    for (let i = 0; i < ELF_CREW; i++) s = run(s, 'elfHelp', { id: i, job: 'giessen', days: 1 }); expect(() => run(s, 'elfHelp', { id: ELF_CREW, job: 'giessen', days: 1 })).toThrow('Gekicher'); s = run(s, 'elfHome', { id: 0 }); expect(crewOf(s, 0)).toMatchObject({ job: null, days: 0 });
  });
});
