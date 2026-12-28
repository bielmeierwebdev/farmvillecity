import { describe, expect, it } from 'vitest';
import { ActionSchema, applyAction, areaCells, boxKey, dayStart, DEFAULT_AVATAR, key, lineCells, mergePatch, NEW_LIFE, NO_DESIGN, OBJECT_KINDS, objectDef, occupancy, pickArea, planCells, shift, starterFarm, storeRoom, stored, terrainAt, undoDesign, xpForLevel, type Design, type FarmState, type ObjectKind } from '../src/index';

const now = dayStart(700); let n = 0; const id = () => `n${n++}`;
function fresh(coins = 1000): FarmState {
  const objects = Object.fromEntries(starterFarm(now).objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins, gems: 0, xp: xpForLevel(6), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 5, life: NEW_LIFE }, plots: {}, objects, inventory: {}, bonds: {}, animals: {}, jobs: {}, furniture: {} };
}
/** Freies Rechteck auf der Startfarm. */
const spot = (s: FarmState, w: number, h: number) => { const occ = occupancy(s.objects); for (let y = 3; y < 29; y++) for (let x = 3; x < 29; x++) if (areaCells({ x, y }, { x: x + w - 1, y: y + h - 1 }, false).every((c) => !occ.has(key(c.x, c.y)) && !s.plots[key(c.x, c.y)] && terrainAt(c.x, c.y) === 'grass')) return { x, y }; throw new Error('kein Platz'); };
const run = (s: FarmState, d: Partial<Design>) => { const p = applyAction(s, { type: 'design', ...NO_DESIGN, ...d }, now, id); return { s: mergePatch(s, p), made: Object.entries(p.objects ?? {}).filter(([k, v]) => v && !s.objects[k]).map(([k]) => k) }; };
const count = (s: FarmState, k: ObjectKind) => Object.values(s.objects).filter((o) => o.kind === k).length;
const map = (s: FarmState) => Object.values(s.objects).map((o) => `${o.kind}:${o.x}:${o.y}:${o.rot}`).sort();

describe('Pinsel', () => {
  it('Linien sind lückenlos über Kanten verbunden', () => { for (const [x, y] of [[7, 3], [-4, 9], [5, 5], [0, -6], [-3, 0]]) { let p = { x: 0, y: 0 }; const l = lineCells(p, { x, y }); expect(l).toHaveLength(Math.abs(x) + Math.abs(y)); for (const c of l) { expect(Math.abs(c.x - p.x) + Math.abs(c.y - p.y)).toBe(1); p = c; } } });
  it('Flächen und Ränder', () => { expect(areaCells({ x: 4, y: 4 }, { x: 1, y: 2 }, false)).toHaveLength(12); expect(areaCells({ x: 1, y: 2 }, { x: 4, y: 4 }, true)).toHaveLength(10); });
  it('rechnet Lager und Münzen genau ab und hört auf, wenn das Geld alle ist', () => {
    const s = fresh(23); s.inventory = { [boxKey('path_stone')]: 2 }; const a = spot(s, 5, 2), p = planCells(s, 'path_stone', 0, areaCells(a, { x: a.x + 4, y: a.y + 1 }, false), now);
    expect(p).toMatchObject({ stock: 2, coins: 20 }); expect(p.design.add).toHaveLength(6); expect(p.why).toContain('Münzen');
    const r = run(s, p.design).s; expect(r.player.coins).toBe(3); expect(r.inventory[boxKey('path_stone')]).toBe(0); expect(count(r, 'path_stone') - count(s, 'path_stone')).toBe(6); expect(r.player.stats.place).toBe(4);
  });
  it('tauscht Beläge und Zäune aus, das Alte kommt ins Lager', () => {
    const s = fresh(), a = spot(s, 3, 1), cells = areaCells(a, { x: a.x + 2, y: a.y }, false), one = run(s, planCells(s, 'path_dirt', 0, cells, now).design).s, two = run(one, planCells(one, 'path_brick', 0, cells, now).design).s;
    expect(count(two, 'path_dirt')).toBe(count(s, 'path_dirt')); expect(two.inventory[boxKey('path_dirt')]).toBe(3); expect(planCells(two, 'oak', 0, cells, now).design.add).toHaveLength(0); expect(planCells(two, 'path_brick', 0, cells, now).design.add).toHaveLength(0);
  });
});
describe('Umbauen', () => {
  it('verschiebt eine Gruppe samt Beet mit Pflanze, auch wenn sich alter und neuer Platz überlappen', () => {
    const s = fresh(), a = spot(s, 6, 2); let t = run(s, { add: [{ kind: 'bench', x: a.x, y: a.y, rot: 0 }, { kind: 'bush', x: a.x + 1, y: a.y + 1, rot: 0 }] }).s;
    const taken = pickArea(t, a, { x: a.x + 4, y: a.y + 1 }); expect(taken.ids).toHaveLength(2);
    const bed = { x: a.x + 3, y: a.y + 1, crop: 'corn' as const, progress: 0.4, at: now, wetUntil: 0 }; t = { ...t, plots: { [key(bed.x, bed.y)]: bed } };
    const sel = pickArea(t, a, { x: a.x + 4, y: a.y + 1 }), r = run(t, shift(t, sel, 1, 0)).s;
    expect(r.plots).toEqual({ [key(bed.x + 1, bed.y)]: { ...bed, x: bed.x + 1 } }); for (const i of sel.ids) expect(r.objects[i].x).toBe(t.objects[i].x + 1); expect(r.player.coins).toBe(t.player.coins);
  });
  it('gilt ganz oder gar nicht', () => {
    const s = fresh(), a = spot(s, 2, 1), house = Object.values(s.objects).find((o) => o.kind === 'house')!;
    expect(() => run(s, { add: [{ kind: 'bush', ...a, rot: 0 }, { kind: 'bush', x: house.x, y: house.y, rot: 0 }] })).toThrow('kein Platz'); expect(() => run(s, { add: [{ kind: 'bush', ...a, rot: 0 }, { kind: 'bush', ...a, rot: 0 }] })).toThrow('kein Platz');
    expect(() => run(s, { add: [{ kind: 'house', ...a, rot: 0 }] })).toThrow(); expect(() => run(s, { stow: [house.id] })).toThrow('nicht einlagern'); expect(() => run(s, { move: [{ id: house.id, ...a, rot: 0 }], stow: [house.id] })).toThrow('zweimal'); expect(() => run(s, { stow: ['weg'] })).toThrow('nicht mehr'); expect(() => run(s, {})).toThrow();
  });
  it('lässt bewohnte Ställe stehen und hält Höchstzahlen ein', () => {
    const s = fresh(9000), k = OBJECT_KINDS.find((e) => objectDef(e).max === 1 && objectDef(e).category === 'decor' && !objectDef(e).gems)!, a = spot(s, 6, 2);
    expect(() => run(s, { add: [{ kind: k, ...a, rot: 0 }, { kind: k, x: a.x + 3, y: a.y, rot: 0 }] })).toThrow('höchstens'); expect(planCells(fresh(), 'bush', 0, areaCells({ x: 0, y: 0 }, { x: 31, y: 31 }, false), now).design.add.length).toBeLessThan(200);
    s.objects.h = { id: 'h', kind: 'shed', x: 14, y: 20, rot: 0 }; s.animals = { a: { id: 'a', home: 'h', kind: 'cow', name: 'Berta', food: 0, care: 0, progress: 0, at: now, well: 0 } }; expect(() => run(s, { stow: ['h'] })).toThrow('nicht einlagern');
  });
  it('Rückgängig stellt die Farm genau wieder her, und Gekauftes geht nicht verloren', () => {
    const s = fresh(), a = spot(s, 4, 1), cells = areaCells(a, { x: a.x + 3, y: a.y }, false), old = Object.values(s.objects).filter((o) => o.kind === 'fence').slice(0, 3).map((o) => o.id);
    const d: Design = { ...planCells(s, 'path_stone', 0, cells, now).design, stow: old }, r = run(s, d), b = run(r.s, undoDesign(s, d, r.made));
    expect(map(b.s)).toEqual(map(s)); expect(b.s.inventory[boxKey('path_stone')]).toBe(4); expect(b.s.inventory[boxKey('fence')]).toBe(0); const again = run(b.s, planCells(b.s, 'path_stone', 0, cells, now).design).s; expect(again.player.coins).toBe(b.s.player.coins);
  });
  it('Eingelagertes belegt keinen Lagerplatz und lässt sich zum halben Preis verkaufen', () => {
    const s = fresh(), f = Object.values(s.objects).find((o) => o.kind === 'fence')!, r = run(s, { stow: [f.id] }).s; expect(stored(r.inventory)).toBe(0); expect(storeRoom(5)).toBeGreaterThan(0);
    const v = mergePatch(r, applyAction(r, { type: 'sellStored', kind: 'fence' }, now, id)); expect(v.player.coins).toBe(1002); expect(() => applyAction(v, { type: 'sellStored', kind: 'fence' }, now, id)).toThrow('nichts');
  });
  it('das Schema begrenzt die Größe', () => { const add = Array.from({ length: 401 }, () => ({ kind: 'bush', x: 5, y: 5, rot: 0 })); expect(ActionSchema.safeParse({ type: 'design', ...NO_DESIGN, add }).success).toBe(false); expect(ActionSchema.safeParse({ type: 'design', ...NO_DESIGN, add: add.slice(1) }).success).toBe(true); });
});
