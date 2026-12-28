import { describe, expect, it } from 'vitest';
import { applyAction, boxKey, canPlace, dayStart, DEFAULT_AVATAR, farmGround, isBlocked, mergePatch, newFarm, NEW_LIFE, NO_DESIGN, objectDef, occupancy, planCells, SPAWN, starterFarm, stored, type Action, type FarmObject, type FarmState } from '../src/index';

const now = dayStart(50); let n = 0;
const state = (f: ReturnType<typeof starterFarm>): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 500, gems: 0, xp: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: 0, life: NEW_LIFE }, objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), plots: Object.fromEntries(f.plots.map((p) => [`${p.x},${p.y}`, p])), inventory: f.inventory, bonds: {}, animals: {}, jobs: {}, furniture: {} });
const run = (s: FarmState, a: Action) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`)), kinds = (s: FarmState) => Object.values(s.objects).map((o) => o.kind).sort();
const add = (kind: FarmObject['kind'], x: number, y: number): Action => ({ type: 'design', ...NO_DESIGN, add: [{ kind, x, y, rot: 0 }] });

describe('Farm selbst bestimmen', () => {
  it('neue Farmen haben nur Haus und Verkaufsstand, der Rest liegt im Lager', () => {
    const f = newFarm(now), old = starterFarm(now), s = state(f); expect(kinds(s)).toEqual(['house', 'stall']); expect(f.plots).toEqual([]);
    const box = Object.entries(f.inventory).filter(([k]) => k.startsWith('home_')).reduce((a, [, q]) => a + q, 0); expect(box).toBe(old.objects.length - 2); expect(f.inventory[boxKey('barn')]).toBe(1); expect(stored(f.inventory)).toBe(stored(old.inventory));
    expect(isBlocked(occupancy(s.objects), Math.floor(SPAWN.x), Math.floor(SPAWN.y))).toBe(false); const g = farmGround(s.objects); for (const p of [g.spot, g.yard, g.garden]) expect(isBlocked(occupancy(s.objects), p.x, p.y)).toBe(false);
  });
  it('Scheune und Brett lassen sich hinstellen, verschieben und einlagern, aber nicht kaufen oder verkaufen', () => {
    let s = run(state(newFarm(now)), add('barn', 20, 18)); expect(kinds(s)).toEqual(['barn', 'house', 'stall']); expect(s.inventory[boxKey('barn')]).toBe(0); expect(s.player.stats.place).toBe(1);
    expect(() => run(s, add('barn', 5, 20))).toThrow('nicht kaufen'); expect(() => run(s, { type: 'sellStored', kind: 'board' })).toThrow('nicht verkaufen');
    s = run(s, add('board', 16, 14)); expect(planCells(s, 'board', 0, [{ x: 17, y: 14 }], now).design.add).toHaveLength(0); const id = Object.values(s.objects).find((o) => o.kind === 'barn')!.id; s = run(s, { type: 'design', ...NO_DESIGN, stow: [id] }); expect(s.inventory[boxKey('barn')]).toBe(1);
    for (const k of ['house', 'stall']) { const o = Object.values(s.objects).find((e) => e.kind === k)!; expect(() => run(s, { type: 'design', ...NO_DESIGN, stow: [o.id] })).toThrow('nicht einlagern'); expect(run(s, { type: 'move', id: o.id, x: 6, y: 20, rot: 0 }).objects[o.id]).toMatchObject({ x: 6, y: 20 }); }
  });
  it('Leerräumen bringt alles ins Lager und lässt Bepflanztes und Bewohntes stehen', () => {
    const o = state(starterFarm(now)), k = Object.keys(o.plots)[0], s: FarmState = { ...o, objects: { ...o.objects, w: { id: 'w', kind: 'trunk', x: 26, y: 8, rot: 0 }, c: { id: 'c', kind: 'coop', x: 20, y: 27, rot: 0 }, m: { id: 'm', kind: 'marker', x: 28, y: 2, rot: 0 } }, plots: { ...o.plots, [k]: { ...o.plots[k], crop: 'wheat' } }, animals: { a: { id: 'a', home: 'c' } as never } };
    const some = run(s, { type: 'sweep', wild: false }); expect(kinds(some)).toEqual(['coop', 'house', 'marker', 'stall', 'trunk']); expect(Object.keys(some.plots)).toEqual([k]);
    const all = run(s, { type: 'sweep', wild: true }); expect(kinds(all)).toEqual(['coop', 'house', 'marker', 'stall']); expect(all.inventory.wood ?? 0).toBe(s.inventory.wood ?? 0);
    for (const [e, q] of Object.entries(newFarm(now).inventory)) expect(all.inventory[e], e).toBe(q); expect(all.player.coins).toBe(500); expect(() => run(all, { type: 'sweep', wild: true })).toThrow('nichts mehr');
    expect(canPlace(all, 'barn', 19, 18, 0)).toBe(true); expect(objectDef('barn').price).toBeUndefined();
  });
});
