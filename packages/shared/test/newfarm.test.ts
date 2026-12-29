import { describe, expect, it } from 'vitest';
import { isPond, isWild, REGROW, MAPS, SWATH, ZONES, zoneAt, sprout, applyAction, boxKey, canPlace, dayStart, DEFAULT_AVATAR, farmGround, isBlocked, mergePatch, newFarm, NEW_LIFE, NO_DESIGN, objectDef, occupancy, planCells, SPAWN, starterFarm, stored, type Action, type FarmObject, type FarmState } from '../src/index';

const now = dayStart(50); let n = 0;
const state = (f: ReturnType<typeof starterFarm>): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 500, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: 0, life: NEW_LIFE }, objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), plots: Object.fromEntries(f.plots.map((p) => [`${p.x},${p.y}`, p])), inventory: f.inventory, bonds: {}, animals: {}, jobs: {}, furniture: {} });
const run = (s: FarmState, a: Action) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`)), kindsOf = (s: FarmState) => Object.values(s.objects).map((o) => o.kind).sort(), dry = (s: FarmState) => Object.values(s.objects).filter((o) => !isPond(o) && o.kind !== 'soil_earth').map((o) => o.kind).sort();
const add = (kind: FarmObject['kind'], x: number, y: number): Action => ({ type: 'design', ...NO_DESIGN, add: [{ kind, x, y, rot: 0 }] });

describe('Farm selbst bestimmen', () => {
  it('neue Farmen haben nur Haus, Verkaufsstand und den kleinen Teich, der Rest liegt im Lager', () => {
    const f = newFarm(now), old = starterFarm(now), s = state(f); expect(dry(s)).toEqual(['house', 'stall']); expect(f.objects.filter(isPond).length).toBeGreaterThan(30); expect(f.plots).toEqual([]);
    const box = Object.entries(f.inventory).filter(([k]) => k.startsWith('home_')).reduce((a, [, q]) => a + q, 0); expect(box).toBe(old.objects.length - f.objects.filter((o) => o.kind !== 'soil_earth').length); expect(f.inventory[boxKey('barn')]).toBe(1); expect(stored(f.inventory)).toBe(stored(old.inventory));
    expect(isBlocked(occupancy(s.objects), Math.floor(SPAWN.x), Math.floor(SPAWN.y))).toBe(false); const g = farmGround(s.objects); for (const p of [g.spot, g.yard, g.garden]) expect(isBlocked(occupancy(s.objects), p.x, p.y)).toBe(false);
  });
  it('Scheune und Brett lassen sich hinstellen, verschieben und einlagern, aber nicht kaufen oder verkaufen', () => {
    let s = run(state(newFarm(now)), add('barn', 14, 18)); expect(dry(s)).toEqual(['barn', 'house', 'stall']); expect(s.inventory[boxKey('barn')]).toBe(0); expect(s.player.stats.place).toBe(1);
    expect(() => run(s, add('barn', 14, 23))).toThrow('nicht kaufen'); expect(() => run(s, { type: 'sellStored', kind: 'board' })).toThrow('nicht verkaufen');
    s = run(s, add('board', 16, 14)); expect(planCells(s, 'board', 0, [{ x: 17, y: 14 }], now).design.add).toHaveLength(0); const id = Object.values(s.objects).find((o) => o.kind === 'barn')!.id; s = run(s, { type: 'design', ...NO_DESIGN, stow: [id] }); expect(s.inventory[boxKey('barn')]).toBe(1);
    for (const k of ['house', 'stall']) { const o = Object.values(s.objects).find((e) => e.kind === k)!; expect(() => run(s, { type: 'design', ...NO_DESIGN, stow: [o.id] })).toThrow('nicht einlagern'); expect(run(s, { type: 'move', id: o.id, x: 22, y: 20, rot: 0 }).objects[o.id]).toMatchObject({ x: 22, y: 20 }); }
  });
  it('Leerräumen bringt alles ins Lager und lässt Bepflanztes und Bewohntes stehen', () => {
    const o = state(starterFarm(now)), k = Object.keys(o.plots)[0], s: FarmState = { ...o, objects: { ...o.objects, w: { id: 'w', kind: 'trunk', x: 26, y: 8, rot: 0 }, c: { id: 'c', kind: 'coop', x: 20, y: 27, rot: 0 }, m: { id: 'm', kind: 'marker', x: 28, y: 2, rot: 0 } }, plots: { ...o.plots, [k]: { ...o.plots[k], crop: 'wheat' } }, animals: { a: { id: 'a', home: 'c' } as never } };
    const some = run(s, { type: 'sweep', wild: false }); expect(dry(some)).toEqual(['coop', 'house', 'marker', 'stall', 'trunk']); expect(Object.keys(some.plots)).toEqual([k]);
    const all = run(s, { type: 'sweep', wild: true }); expect(dry(all)).toEqual(['coop', 'house', 'marker', 'stall']); expect(all.inventory.wood ?? 0).toBe(s.inventory.wood ?? 0);
    for (const [e, q] of Object.entries(newFarm(now).inventory)) expect(all.inventory[e], e).toBe(q); expect(all.player.coins).toBe(500); expect(() => run(all, { type: 'sweep', wild: true })).toThrow('nichts mehr');
    expect(canPlace(all, 'barn', 6, 18, 0)).toBe(true); expect(objectDef('barn').price).toBeUndefined();
  });
  it('in den Ecken wachsen Gras, Bäume und Steine, jeden Morgen kommt etwas dazu', () => {
    let s = run(state(newFarm(now)), { type: 'dawn' }); const wild = (q: FarmState) => Object.values(q.objects).filter((o) => isWild(o.kind)), of = (q: FarmState, z: (typeof ZONES)[number]) => wild(q).filter((o) => zoneAt(o.x, o.y) === z);
    for (const z of ZONES) { expect(of(s, z).length, z.name).toBeGreaterThan(z.most / 2); expect(of(s, z).length).toBeLessThanOrEqual(z.most); } for (const o of wild(s)) expect(zoneAt(o.x, o.y)).toBeDefined();
    expect(() => run(s, { type: 'dawn' })).toThrow('schon alles gewachsen');
    // Nichts davon versperrt einen Weg
    for (const o of wild(s)) if (objectDef(o.kind).solid) for (const q of wild(s)) if (q !== o && objectDef(q.kind).solid) expect(Math.max(Math.abs(o.x - q.x), Math.abs(o.y - q.y))).toBeGreaterThan(1);
    const g = wild(s).find((o) => o.kind === 'tallgrass')!, before = wild(s).length; s = run(s, { type: 'cut', id: g.id, size: 1 }); expect(before - wild(s).length).toBeGreaterThanOrEqual(1); expect(s.inventory.feed).toBe(before - wild(s).length);
    s = run(s, { type: 'cut', id: wild(s).find((o) => o.kind === 'wild_oak')!.id, size: 1 }); expect(s.inventory.wood).toBeGreaterThanOrEqual(3); s = run(s, { type: 'cut', id: wild(s).find((o) => o.kind === 'wild_rock')!.id, size: 1 }); expect(s.inventory.stone).toBeGreaterThanOrEqual(2);
    s = run(s, { type: 'sweep', wild: true }); expect(wild(s)).toHaveLength(0); const next = mergePatch(s, sprout(s, dayStart(51), () => `s${n++}`)!); expect(of(next, ZONES[0])).toHaveLength(ZONES[0].daily); expect(wild(next).length).toBeLessThanOrEqual(ZONES.reduce((a, z) => a + z.daily, 0));
  });
  it('das große Feld lässt sich freiräumen und beackern', () => {
    let s = run(state(newFarm(now)), { type: 'dawn' }); expect(Object.values(s.objects).filter((o) => o.kind === 'soil_earth').length).toBeGreaterThan(450); expect(farmGround(s.objects)).toBeTruthy();
    const o = Object.values(s.objects).find((e) => e.kind === 'weeds' && zoneAt(e.x, e.y) === ZONES[0])!; expect(() => run(s, { type: 'till', x: o.x, y: o.y, size: 1 })).toThrow('wuchert'); s = run(s, { type: 'cut', id: o.id, size: 1 }); s = run(s, { type: 'till', x: o.x, y: o.y, size: 1 }); expect(s.plots[`${o.x},${o.y}`]).toBeDefined();
    for (let y = 10; y < 29; y++) expect(isBlocked(occupancy(s.objects), 13, y)).toBe(false);
  });
  it('eine alte Farm lässt sich ganz neu anlegen, höchstens einmal am Tag', () => {
    const a: Action = { type: 'sweep', wild: true, fresh: true }, s = run(state(starterFarm(now)), a), f = state(newFarm(now)); expect(kindsOf(s)).toEqual(kindsOf(f)); expect(() => run(s, a)).toThrow('Morgen geht es wieder'); expect(Object.values(run(s, { type: 'dawn' }).objects).some((o) => o.kind === 'wild_oak')).toBe(true);
  });
  it('wo jemand baut, wächst nichts, und Wildes lässt sich nicht zu Geld machen', () => {
    let s = run(state(newFarm(now)), { type: 'dawn' }); s = run(s, { type: 'sweep', wild: true }); s = run(s, add('barn', 20, 3)); const q = mergePatch(s, sprout(s, dayStart(60), () => `s${n++}`)!);
    for (const o of Object.values(q.objects)) if (isWild(o.kind)) expect(o.x < 19 || o.x > 25 || o.y > 8).toBe(true);
    const t = Object.values(q.objects).find((o) => isWild(o.kind))!; expect(() => run(q, { type: 'design', ...NO_DESIGN, stow: [t.id] })).toThrow();
  });
  it('draußen gibt es Wiesen zum Mähen, sie wachsen nach', () => {
    const n = (a: keyof typeof MAPS, k: string) => Object.values(MAPS[a]).filter((o) => o.kind === k).length; for (const a of ['forest', 'lake', 'orchard', 'fair'] as const) expect(n(a, 'tallgrass'), a).toBeGreaterThan(12); expect(n('quarry', 'rock')).toBeGreaterThan(15);
    const g = Object.values(MAPS.fair).find((o) => o.kind === 'tallgrass')!, a: Action = { type: 'chop', id: g.id, area: 'fair' }, s = run(state(newFarm(now)), a), q = s.inventory.feed; expect(q).toBeGreaterThan(1); expect(q).toBeLessThanOrEqual(SWATH * SWATH); expect(() => run(s, a)).toThrow(`Noch ${REGROW} Tage`);
  });
});
