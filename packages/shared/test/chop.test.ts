import { describe, expect, it } from 'vitest';
import { applyAction, areaBlocked, areaObjects, chopAt, chopDef, dayStart, DEFAULT_AVATAR, extraOf, footprint, key, litter, MAPS, mergePatch, NEW_LIFE, NEW_TOOLS, objectDef, objectDef as def, OCCS, PUBLIC_AREAS, REGROW, regrowIn, xpForLevel, type Action, type FarmState } from '../src/index';

const now = dayStart(50) + 1000; let n = 0;
const base = (level = 5, tools = {}): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 0, gems: 0, xp: xpForLevel(level), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 5, life: { ...NEW_LIFE, tools: { ...NEW_TOOLS, ...tools } } }, objects: {}, plots: {}, inventory: {}, bonds: {}, animals: {}, jobs: {}, furniture: {} });
const run = (s: FarmState, a: Action, t = now) => mergePatch(s, applyAction(s, a, t, () => `n${n++}`));
const of = (area: keyof typeof MAPS, kind: string) => Object.values(MAPS[area]).find((o) => o.kind === kind)!;

describe('Hacken überall', () => {
  it('jeder Baum und Findling in jedem Gebiet lässt sich hacken', () => {
    for (const area of PUBLIC_AREAS) { const l = Object.values(MAPS[area]).filter((o) => chopDef(o.kind)); expect(l.length, area).toBeGreaterThan(4); for (const o of l) expect(chopAt(area, o.id, now)?.wild).toBe(false); }
    const s = base(), o = of('forest', 'oak'), c = run(s, { type: 'chop', id: o.id, area: 'forest' }); expect(c.inventory.wood).toBeGreaterThanOrEqual(3); expect(c.player.stats.chop).toBe(1);
    const r = run(s, { type: 'chop', id: of('quarry', 'rock').id, area: 'quarry' }); expect(r.inventory.stone).toBeGreaterThanOrEqual(2);
    for (const k of ['log', 'mushrooms']) expect(() => run(s, { type: 'chop', id: of('forest', k).id, area: 'forest' })).toThrow('nichts mehr'); expect(() => run(s, { type: 'chop', id: o.id, area: 'lake' })).toThrow('nichts mehr');
    expect(() => run(base(1), { type: 'chop', id: of('quarry', 'rock').id, area: 'quarry' })).toThrow('Stufe');
  });
  it('wächst nach drei Tagen nach, und der Spielstand bleibt klein', () => {
    const o = of('forest', 'pine'), a: Action = { type: 'chop', id: o.id, area: 'forest' }; let s = run(base(), a); expect(regrowIn(o.id, s.player.life.cut, now)).toBe(REGROW);
    expect(() => run(s, a)).toThrow('Noch 3 Tage'); expect(() => run(s, a, dayStart(52))).toThrow('Noch 1 Tag.'); s = run(s, a, dayStart(53)); expect(s.player.stats.chop).toBe(2);
    const p = of('forest', 'birch'); s = run(s, { type: 'chop', id: p.id, area: 'forest' }, dayStart(60)); expect(Object.keys(s.player.life.cut)).toEqual([p.id]);
  });
  it('jeden Tag liegt Neues herum, frei und ohne einen Weg zu versperren', () => {
    for (const area of PUBLIC_AREAS) for (const d of [50, 51, 52, 53]) {
      const l = Object.values(litter(area, dayStart(d))), bad = areaBlocked(area); expect(l.length, area).toBeGreaterThan(3); expect(l.map((o) => key(o.x, o.y)).join()).not.toBe(Object.values(litter(area, dayStart(d + 1))).map((o) => key(o.x, o.y)).join());
      for (const o of l) { expect(footprint(o.kind, 0)).toEqual([1, 1]); expect(def(o.kind).category).toBe('wild'); expect(OCCS[area].has(key(o.x, o.y))).toBe(false); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) expect(bad(o.x + i, o.y + j)).toBe(false); }
      for (const o of l) for (const q of l) if (o !== q) expect(Math.max(Math.abs(o.x - q.x), Math.abs(o.y - q.y))).toBeGreaterThan(2);
    }
  });
  it('Aufgesammeltes ist weg, gestern Liegengebliebenes auch', () => {
    const o = Object.values(litter('forest', now))[0], a: Action = { type: 'chop', id: o.id, area: 'forest' }, s = run(base(), a); expect(s.player.stats.clear).toBe(1); expect(areaObjects('forest', s.player.life.cut, now)[o.id]).toBeUndefined(); expect(areaObjects('forest', {}, now)[o.id]).toBeDefined();
    expect(() => run(s, a)).toThrow('schon weggeräumt'); expect(() => run(base(), a, dayStart(51))).toThrow('nichts mehr');
  });
  it('besseres Werkzeug bringt draußen mehr, auf der Farm bleibt ein Stumpf', () => {
    const o = of('forest', 'birch'), a: Action = { type: 'chop', id: o.id, area: 'forest' }; expect(run(base(5, { axe: 4 }), a).inventory.wood).toBe(run(base(), a).inventory.wood + extraOf(base(5, { axe: 4 }).player, 'wood'));
    const s = { ...base(5, { axe: 4 }), objects: { t: { id: 't', kind: 'oak' as const, x: 20, y: 10, rot: 0 }, r: { id: 'r', kind: 'rock' as const, x: 22, y: 10, rot: 0 }, b: { id: 'b', kind: 'bush' as const, x: 24, y: 10, rot: 0 } } };
    let c = run(s, { type: 'chop', id: 't', area: 'farm' }); expect(c.objects.t).toBeUndefined(); expect(Object.values(c.objects).find((e) => e.x === 20)?.kind).toBe('old_stump'); expect(c.inventory.wood * 4).toBeLessThan(objectDef('oak').price!);
    c = run(c, { type: 'chop', id: 'r', area: 'farm' }); expect(Object.values(c.objects).some((e) => e.x === 22)).toBe(false); expect(() => run(c, { type: 'chop', id: 'b', area: 'farm' })).toThrow('nichts mehr');
    expect(() => run({ ...s, inventory: { wheat: 9999 } }, { type: 'chop', id: 't', area: 'farm' })).toThrow('Lager ist voll');
  });
});
