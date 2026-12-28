import { describe, expect, it } from 'vitest';
import { ActionSchema, applyAction, boxKey, canPlace, connections, dayStart, DEFAULT_AVATAR, designFits, groundAt, isBlocked, key, LAND_PLAN, landSize, mergePatch, NEW_LIFE, NO_DESIGN, occupancy, pickArea, planCells, rateFarm, shift, SOUTH_X, starterFarm, terrainAt, undoDesign, xpForLevel, type Action, type Design, type FarmState, isWild } from '../src/index';

const now = dayStart(3); let n = 0;
const farm = (level = 9): FarmState => {
  const f = starterFarm(now), objects = Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 90000, gems: 20, xp: xpForLevel(level), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 5, life: NEW_LIFE }, objects, plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])), inventory: { wood: 900, stone: 900, ore: 90 }, bonds: {}, animals: {}, jobs: {}, furniture: {} };
};
const run = (s: FarmState, a: Action) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));
const build = (s: FarmState, d: Partial<Design>) => run(s, { type: 'design', ...NO_DESIGN, ...d });
const paint = (s: FarmState, kind: Parameters<typeof planCells>[1], cells: [number, number][]) => planCells(s, kind, 0, cells.map(([x, y]) => ({ x, y })), now);
const wet = (s: FarmState) => Object.values(s.objects).filter((o) => o.kind === 'water');
/** Freie Wiese im Zaun, 5 x 3 */
const F: [number, number][] = [6, 7, 8, 9, 10].flatMap((x) => [20, 21, 22].map((y) => [x, y] as [number, number]));

describe('Gelände', () => {
  it('der Farmteich liegt als Kacheln da und ist nicht begehbar', () => {
    const s = farm(), occ = occupancy(s.objects); expect(wet(s).length).toBe(46);
    expect(groundAt(occ, 24, 21)).toBe('water'); expect(isBlocked(occ, 24, 21)).toBe(true); expect(terrainAt(24, 21)).toBe('grass'); expect(terrainAt(24, 23, 'village')).toBe('water');
  });
  it('Wasser malen, bezahlen, zuschütten und kostenlos woanders wieder anlegen', () => {
    const s = farm(), p = paint(s, 'water', F); expect(p.coins).toBe(45); const a = build(s, p.design); expect(a.player.coins).toBe(s.player.coins - 45);
    const dry = paint(a, 'lawn', F); expect(dry.design.stow.length).toBe(15); const b = build(a, dry.design); expect(b.inventory[boxKey('water')]).toBe(15); expect(isBlocked(occupancy(b.objects), 8, 21)).toBe(false);
    expect(paint(b, 'water', F)).toMatchObject({ coins: 0, stock: 15 }); expect(() => build(b, { add: [{ kind: 'lawn', x: 8, y: 21, rot: 0 }] })).toThrow();
  });
  it('Brücken gehören ins Wasser, machen es begehbar und halten es fest', () => {
    const s = farm(); expect(paint(s, 'bridge', [[8, 21]])).toMatchObject({ why: 'Das gehört ins Wasser.' });
    const a = build(s, paint(s, 'water', F).design), b = build(a, paint(a, 'bridge', [[8, 20], [8, 21], [8, 22]]).design), occ = occupancy(b.objects);
    expect(isBlocked(occ, 8, 21)).toBe(false); expect(isBlocked(occ, 9, 21)).toBe(true); expect(connections(occ, { kind: 'bridge', x: 8, y: 21 })).toBe(5); expect(connections(occ, { kind: 'bridge', x: 8, y: 20 })).toBe(5);
    expect(paint(b, 'lawn', F).design.stow.length).toBe(12); expect(paint(b, 'lawn', [[8, 21]]).why).toContain('Wasser');
    expect(() => build(b, { stow: [occ.ground.get('8,21')!.id] })).toThrow('kein Platz'); expect(canPlace(b, 'oak', 9, 21, 0)).toBe(false); expect(canPlace(b, 'lily', 9, 21, 0)).toBe(true);
  });
  it('der ganze Teich zieht samt Seerosen um, auch um eine Kachel, und wieder zurück', () => {
    let s = farm(); const sel = () => pickArea(s, { x: 19, y: 17 }, { x: 28, y: 26 }), stones = Object.values(s.objects).filter((o) => o.x > 17 && o.y > 14 && !['water', 'lily', 'reeds'].includes(o.kind)).map((o) => o.id); s = build(s, { stow: stones });
    const pond = sel(), d = shift(s, pond, -1, 1); expect(pond.ids.length).toBe(55); expect(designFits(s, d)).toBe(true);
    const t = build(s, d); expect(wet(t).length).toBe(46); expect(groundAt(occupancy(t.objects), 23, 22)).toBe('water');
    const u = build(t, undoDesign(s, d, [])); expect(u.objects).toEqual(s.objects); expect(u.player.coins).toBe(t.player.coins);
  });
  it('Beläge liegen unter Dingen, ersetzen sich und vertragen keine Beete', () => {
    const s = farm(), well = Object.values(s.objects).find((o) => o.kind === 'well')!, a = build(s, paint(s, 'soil_slab', [[well.x, well.y], [8, 21]]).design), occ = occupancy(a.objects);
    expect(occ.get(key(well.x, well.y))!.kind).toBe('well'); expect(isBlocked(occ, 8, 21)).toBe(false); expect(canPlace(a, 'oak', 8, 21, 0)).toBe(true);
    const p = paint(a, 'soil_deck', [[8, 21]]); expect(p.design.stow.length).toBe(1); expect(build(a, p.design).inventory[boxKey('soil_slab')]).toBe(1);
    expect(() => run(a, { type: 'till', x: 8, y: 21 })).toThrow('kein Feld'); expect(paint(a, 'soil_sand', [[6, 17]]).design.add).toEqual([]);
    expect(paint(a, 'soil_sand', [[24, 21]]).design.add).toEqual([]); expect(paint(a, 'water', [[well.x, well.y]]).design.add).toEqual([]); expect(rateFarm(a).points).toBeGreaterThanOrEqual(rateFarm(s).points);
  });
  it('Boden lässt sich nicht am Pinsel vorbei verkaufen oder verschieben', () => {
    const s = farm(), w = wet(s)[0]; expect(() => run(s, { type: 'remove', id: w.id })).toThrow('Geländepinsel'); expect(() => run(s, { type: 'move', id: w.id, x: 8, y: 21, rot: 0 })).toThrow('Geländepinsel');
  });
  it('sechs Erweiterungen: erst nach Osten, dann nach Süden neben der Straße', () => {
    let s = farm(20); expect(LAND_PLAN.length).toBe(6); const size = (l: number) => { let c = 0; for (let x = 0; x < 50; x++) for (let y = 0; y < 50; y++) if (terrainAt(x, y, 'farm', l) === 'grass') c++; return c; };
    for (let i = 0; i < 6; i++) { s = run(s, { type: 'expand', what: 'land' }); const occ = occupancy(s.objects); expect(occ.land).toBe(i + 1); expect(size(i + 1) - size(i)).toBe(i < 3 ? 156 : 180); }
    expect(landSize(6)).toEqual({ w: 50, h: 50 }); expect(terrainAt(SOUTH_X, 46, 'farm', 6)).toBe('grass'); expect(terrainAt(SOUTH_X - 1, 40, 'farm', 6)).toBe('forest'); expect(terrainAt(13, 31, 'farm', 6)).toBe('road');
    for (const o of Object.values(s.objects)) if (o.kind === 'marker') expect(terrainAt(o.x, o.y, 'farm', 6)).toBe('forest');
    for (const o of Object.values(s.objects)) if (isWild(o.kind)) delete s.objects[o.id];
    expect(canPlace({ ...s, objects: { ...s.objects } }, 'barn', 30, 38, 0)).toBe(true); expect(ActionSchema.safeParse({ type: 'design', ...NO_DESIGN, add: [{ kind: 'water', x: 46, y: 46, rot: 0 }] }).success).toBe(true);
  });
});
