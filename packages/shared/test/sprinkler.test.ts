import { describe, expect, it } from 'vitest';
import { applyAction, boxKey, CROPS, DAY_MS, dayStart, DEFAULT_AVATAR, isWet, key, levelOf, mergePatch, NEW_LIFE, NO_DESIGN, objectDef, planCells, progressAt, rateFarm, ripeAt, sprayCells, SPRINKLER_KINDS, SPRINKLERS, SPRAY_FROM, SPRAY_TO, weatherOf, WET_MS, xpForLevel, type Action, type FarmState, type Plot } from '../src/index';

let d0 = 50; while ([0, 1, 2].some((i) => weatherOf(d0 + i) === 'rain')) d0++;
const at = (h: number, day = 0) => dayStart(d0 + day) + DAY_MS * h / 24; let n = 0;
const base = (o: Partial<FarmState> = {}, level = 9): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 5000, gems: 0, xp: xpForLevel(level), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: 5, life: NEW_LIFE }, objects: {}, plots: {}, inventory: {}, bonds: {}, animals: {}, jobs: {}, furniture: {}, ...o });
const run = (s: FarmState, a: Action, t: number) => mergePatch(s, applyAction(s, a, t, () => `n${n++}`));
const plot = (x: number, y: number, e: Partial<Plot> = {}): Plot => ({ x, y, crop: 'pumpkin' in CROPS ? 'pumpkin' as Plot['crop'] : 'wheat', progress: 0, at: at(0), wetUntil: 0, ...e });
const field = () => { const plots: Record<string, Plot> = {}; for (let x = 10; x < 15; x++) for (let y = 10; y < 15; y++) if (x !== 12 || y !== 12) plots[key(x, y)] = plot(x, y); return plots; };
const put = (s: FarmState, kind: (typeof SPRINKLER_KINDS)[number], t: number) => run({ ...s, inventory: { ...s.inventory, [boxKey(kind)]: 1 } }, { type: 'design', ...NO_DESIGN, add: [{ kind, x: 12, y: 12, rot: 0 }] }, t);
const wet = (s: FarmState, t: number) => Object.values(s.plots).filter((p) => isWet(p, t)).length;

describe('Sprenger', () => {
  it('gießen 4, 8 und 24 Felder, immer von 6 bis 16 Uhr', () => {
    for (const [k, c] of [['sprinkler', 4], ['sprinkler_steel', 8], ['sprinkler_gold', 24]] as const) {
      expect(sprayCells({ kind: k, x: 12, y: 12 })).toHaveLength(c); const s = put(base({ plots: field() }), k, at(3));
      for (const day of [0, 1, 2]) { expect(wet(s, at(5.9, day))).toBe(0); expect(wet(s, at(6.1, day))).toBe(c); expect(wet(s, at(15.9, day))).toBe(c); expect(wet(s, at(16.1, day))).toBe(0); }
    }
  });
  it('lassen auch ohne Besuch schneller wachsen, und die Reifezeit stimmt', () => {
    const p = plot(1, 1, { spray: true }), dry = plot(1, 1), ten = SPRAY_TO - SPRAY_FROM, goal = CROPS[p.crop!].minutes * 60_000, one = Math.min(goal, DAY_MS + ten);
    expect(progressAt(p, at(0, 1))).toBeCloseTo(one, 3); expect(progressAt(dry, at(0, 1))).toBeCloseTo(Math.min(goal, DAY_MS), 3);
    for (const c of Object.keys(CROPS) as (keyof typeof CROPS)[]) for (const h of [0, 7, 20]) for (const w of [0, WET_MS]) { const e = plot(1, 1, { crop: c, spray: true, at: at(h), wetUntil: w && at(h) + w }), r = ripeAt(e), g = CROPS[c].minutes * 60_000; expect(progressAt(e, r)).toBeCloseTo(g, 2); expect(progressAt(e, r - 1000)).toBeLessThan(g); expect(r).toBeLessThanOrEqual(ripeAt({ ...e, spray: false })); }
  });
  it('Aufstellen und Wegnehmen rechnen das Gewachsene richtig ab', () => {
    const s = put(base({ plots: field() }), 'sprinkler_gold', at(10)), k = key(11, 11), id = Object.keys(s.objects)[0]; expect(s.plots[k]).toMatchObject({ spray: true, at: at(10) }); expect(s.plots[k].progress).toBeCloseTo(Math.min(at(10) - at(0), CROPS[s.plots[k].crop!].minutes * 60_000), 3);
    const before = progressAt(s.plots[k], at(12)), c = run(s, { type: 'design', ...NO_DESIGN, stow: [id] }, at(12)); expect(c.plots[k].spray).toBe(false); expect(c.plots[k].progress).toBeCloseTo(before, 3); expect(wet(c, at(12.1))).toBe(0);
    const m = run(s, { type: 'design', ...NO_DESIGN, move: [{ id, x: 16, y: 12, rot: 0 }] }, at(12)); expect(Object.values(m.plots).filter((p) => p.spray)).toHaveLength(5); // nur x = 14 liegt noch im Umkreis
    expect(Object.values(run(s, { type: 'remove', id }, at(12)).plots).some((p) => p.spray)).toBe(false);
  });
  it('neue und versetzte Beete werden gleich mitgegossen', () => {
    let s = put(base(), 'sprinkler_steel', at(3)); s = run(s, { type: 'till', x: 11, y: 12 } as Action, at(8)); s = run(s, { type: 'till', x: 9, y: 12 } as Action, at(8)); expect(s.plots[key(11, 12)].spray).toBe(true); expect(s.plots[key(9, 12)].spray).toBeFalsy();
    s = run(s, { type: 'design', ...NO_DESIGN, plots: [{ x: 9, y: 12, tx: 13, ty: 12 }, { x: 11, y: 12, tx: 8, ty: 12 }] }, at(9)); expect(s.plots[key(13, 12)].spray).toBe(true); expect(s.plots[key(8, 12)].spray).toBe(false);
  });
  it('baut nur Oskar, und kaufen geht nicht', () => {
    const items = { wood: 100, stone: 100, ore: 20 };
    for (const k of SPRINKLER_KINDS) {
      const d = SPRINKLERS[k], s = base({ inventory: items }), c = run(s, { type: 'forge', kind: k }, at(9)); expect(c.inventory[boxKey(k)]).toBe(1); expect(c.player.coins).toBe(5000 - d.coins); expect(c.player.stats.spray).toBe(1); expect(objectDef(k).price! / 2).toBeLessThan(d.coins);
      expect(() => run(base(), { type: 'forge', kind: k }, at(9))).toThrow('Dafür fehlt dir'); const low = base({ inventory: items }, d.level - 1); expect(levelOf(low.player.xp)).toBe(d.level - 1); expect(() => run(low, { type: 'forge', kind: k }, at(9))).toThrow(`Stufe ${d.level}`);
      for (const a of [{ type: 'place', kind: k, x: 12, y: 12, rot: 0 }, { type: 'design', ...NO_DESIGN, add: [{ kind: k, x: 12, y: 12, rot: 0 }] }] as Action[]) expect(() => run(s, a, at(9))).toThrow('Oskar'); expect(planCells(s, k, 0, [{ x: 12, y: 12 }], at(9)).design.add).toHaveLength(0);
    }
    const s = base({ plots: field(), inventory: { [boxKey('sprinkler')]: 1 } }); expect(planCells(s, 'sprinkler', 0, [{ x: 11, y: 11 }], at(9)).why).toContain('Beet'); expect(rateFarm(put(base(), 'sprinkler', at(9))).points).toBe(rateFarm(base()).points);
  });
});
