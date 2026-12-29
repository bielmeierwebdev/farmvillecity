import { describe, expect, it } from 'vitest';
import { applyAction, BUILD_DAYS, canPlace, DAY_MS, dayStart, DEFAULT_AVATAR, EVE_LINES, feastOn, greeting, HEARTS, mergePatch, NEW_LIFE, newFarm, NPC_IDS, saplingPrice, SEASON_LINES, SEEDLINGS, seasonOf, SEASONS, TOWER, type Action, type Bond, type FarmState } from '../src/index';

/** Erster Tag eines Frühlings */
const D0 = (() => { let d = 700; while (seasonOf(d) !== 'spring' || seasonOf(d - 1) === 'spring') d++; return d; })();
let n = 0;
function fresh(inventory: Record<string, number> = {}): FarmState {
  const f = newFarm(dayStart(D0));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 50000, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: dayStart(D0), store: 2, life: NEW_LIFE }, plots: {}, objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory, bonds: {}, animals: {}, jobs: {}, furniture: {} };
}
const run = (s: FarmState, a: Action, day = D0, h = 10) => mergePatch(s, applyAction(s, a, Math.floor(dayStart(day) + (h / 24) * DAY_MS), () => `n${n++}`));
const spot = (s: FarmState) => { for (let y = 12; y < 28; y++) for (let x = 12; x < 28; x++) if (canPlace(s, 'seedling_oak', x, y, 0) && canPlace(s, 'seedling_oak', x + 1, y, 0)) return { x, y }; throw new Error('kein Platz'); };
const rest = (s: FarmState): FarmState => ({ ...s, player: { ...s.player, life: { ...s.player.life, energy: null } } });
const sleep = (s: FarmState, from: number, to: number) => { for (let d = from; d <= to; d++) s = run(rest(s), { type: 'dawn' }, d, 6.1); return s; };
const friend = (points: number): Bond => ({ points, talkDay: -1, giftDay: -1, favor: null, done: [], memories: { 'met:first': { kind: 'met', ref: 'first', value: '', at: 1 } } }) as unknown as Bond;

describe('Bäume pflanzen', () => {
  it('Setzling kaufen, pflanzen, wachsen lassen, jeden Tag einmal pflücken', () => {
    let s = fresh(); s = run(s, { type: 'buySapling', seed: 'sapling_cherry' }); expect(s.player.coins).toBe(50000 - saplingPrice('sapling_cherry')); const p = spot(s);
    s = run(s, { type: 'sow', seed: 'sapling_cherry', ...p }); const tree = () => Object.values(s.objects).find((o) => o.x === p.x && o.y === p.y && o.kind !== 'soil_earth')!; expect(tree().kind).toBe('seedling_cherry'); expect(s.player.stats.tree).toBe(1);
    expect(() => run({ ...s, inventory: { acorn: 1 } }, { type: 'sow', seed: 'acorn', x: p.x + 1, y: p.y })).toThrow('zu dicht');
    const grown = D0 + SEEDLINGS.sapling_cherry.days; s = sleep(s, D0 + 1, grown - 1); expect(tree().kind).toBe('seedling_cherry'); s = sleep(s, grown, grown); expect(tree().kind).toBe('farm_cherry'); const id = tree().id;
    s = run(s, { type: 'pick', id }, grown); expect(s.inventory.cherry).toBeGreaterThan(0); expect(() => run(s, { type: 'pick', id }, grown)).toThrow('Morgen'); s = sleep(s, grown + 1, grown + 1); expect(() => run(s, { type: 'pick', id }, grown + 1)).not.toThrow();
    expect(() => run(s, { type: 'pick', id }, D0 + 95)).toThrow('Frühling');
  });
});
describe('Bauen und Sternwarte', () => {
  it('Hedda braucht Material und zwei Nächte', () => {
    const p = { type: 'place', kind: 'coop', x: 16, y: 24, rot: 0 } as const; expect(() => run(fresh(), p)).toThrow('Holz'); let s = run(fresh({ wood: 99, stone: 99 }), p); const id = Object.values(s.objects).find((o) => o.kind === 'coop')!.id;
    expect(s.inventory.wood).toBeLessThan(99); expect(() => run(s, { type: 'buyAnimal', home: id, kind: 'chicken' })).toThrow('gebaut'); s = sleep(s, D0 + 1, D0 + BUILD_DAYS); expect(s.player.life.sites).toEqual({}); s = run(s, { type: 'buyAnimal', home: id, kind: 'chicken' }, D0 + BUILD_DAYS); expect(Object.keys(s.animals)).toHaveLength(1);
  });
  it('die Ruine steht nach der ersten Nacht da und wird mit Quirin Stück für Stück wieder ganz', () => {
    let s = sleep(fresh(), D0, D0), day = D0; const ob = () => Object.values(s.objects).find((o) => o.kind === 'observatory')!; expect(ob()).toBeTruthy(); expect(() => run(s, { type: 'tower' })).toThrow('Quirin');
    expect(() => run(s, { type: 'stargaze' }, day, 22)).toThrow('Fernrohr'); s.bonds = { quirin: friend(HEARTS[7]) };
    for (let i = 0; i < TOWER.length; i++) {
      s = { ...s, inventory: { ...TOWER[i].items } as Record<string, number>, player: { ...s.player, coins: 9000 } }; s = run(s, { type: 'tower' }, day); expect(s.player.coins).toBe(9000 - TOWER[i].coins);
      if (i < TOWER.length) expect(() => run(s, { type: 'tower' }, day)).toThrow('gebaut'); day++; s = sleep(s, day, day); expect(s.player.life.tower.done).toBe(i + 1); expect(ob().rot).toBe(i + 1);
    }
    expect(s.player.life.vigor).toBe(40); expect(() => run(s, { type: 'stargaze' }, day, 12)).toThrow('hell'); s = run(s, { type: 'stargaze' }, day, 22); expect(s.player.stats.star).toBe(1); expect(() => run(s, { type: 'stargaze' }, day, 23)).toThrow('schon');
  });
});
describe('Gespräche', () => {
  it('alle haben etwas zur Jahreszeit und zum Abend vor dem Fest zu sagen', () => {
    for (const id of NPC_IDS) { for (const e of SEASONS) expect(new Set(SEASON_LINES[id][e].map((x) => x.text)).size).toBe(2); expect(EVE_LINES[id]).toContain('{feast}'); }
    let eve = 0; for (let d = D0; d < D0 + 120; d++) if (feastOn(d + 1)) for (const id of NPC_IDS) { const t = greeting({ id, name: 'Mia', now: dayStart(d) + DAY_MS / 2, bond: friend(10) })[0].text; expect(t).not.toContain('{'); if (t.includes(feastOn(d + 1)!.def.name)) eve++; }
    expect(eve).toBeGreaterThan(20);
  });
});
