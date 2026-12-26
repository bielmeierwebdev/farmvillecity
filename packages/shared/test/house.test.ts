import { describe, expect, it } from 'vitest';
import {
  AREAS, applyAction, arrival, boxKey, canFurnish, comfortOf, CURIO_COINS, CURIO_IDS, CURIOS, curiosIn, dayStart, DEFAULT_AVATAR, doorOf, findPath, FLOORS, homeMask, HOUSE_EXIT, HOUSE_IN, houseOcc, isBlocked, key, layerOf, MAP_SIZE, MAPS, mergePatch, NEW_LIFE, objectDef, OBJECT_KINDS, OCCS, planOf, playOf, PLAY_MS, PLAY_XP, PLAYS, PLAYS_PER_HOUR,
  realDay, ROOM_IDS, ROOMS, roomMask, RuleError, seatOn, SEATS, starterFarm, STARTER_HOME, stored, terrainAt, WALLS, wallFor, xpForLevel, type Action, type FarmState, type ObjectKind, type RoomId, type SharedArea,
} from '../src';

const T = dayStart(3) + 1000; let n = 0;
function fresh(level = 1, coins = 10_000): FarmState {
  const f = starterFarm(T);
  return {
    player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins, gems: 20, xp: xpForLevel(level), stats: {}, claimed: [], daily: { day: realDay(T), counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: { ...NEW_LIFE, home: { ...NEW_LIFE.home, ready: true } }, createdAt: T },
    plots: {}, objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory: { wood: 500, stone: 500, ore: 50 }, bonds: {}, animals: {}, jobs: {}, furniture: Object.fromEntries(STARTER_HOME.map((o, i) => [`f${i}`, { ...o, id: `f${i}` }])),
  };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));
const all = (Object.keys(ROOMS) as RoomId[]).filter((r) => r !== 'living');
const find = (s: FarmState, k: ObjectKind) => Object.values(s.furniture).find((o) => o.kind === k)!;

describe('Grundriss', () => {
  it('jede Kombination ist zusammenhängend begehbar und hat eine Haustür', () => {
    const lone: string[] = [];
    for (let m = 0; m < 32; m++) {
      const rooms = all.filter((_, i) => m & (1 << i)); if (rooms.includes('study') && !rooms.some((r) => r === 'kitchen' || r === 'bedroom')) continue; if (rooms.includes('studio') && !rooms.some((r) => r === 'garden' || r === 'bedroom')) continue;
      const mask = roomMask(rooms), occ = houseOcc({}, mask), blocked = (x: number, y: number) => isBlocked(occ, x, y, 'house');
      expect(blocked(HOUSE_EXIT.x, HOUSE_EXIT.y)).toBe(false);
      for (const r of ['living', ...rooms] as RoomId[]) { const d = ROOMS[r]; if (!findPath(MAP_SIZE, blocked, () => 1, HOUSE_EXIT, [{ x: d.x + 1, y: d.y + 1 }])) lone.push(`${rooms} ${r}`); }
      for (const [k] of planOf(mask).inner) { const [x, y] = k.split(',').map(Number); expect(blocked(x, y)).toBe(true); }
      expect(planOf(mask).walls.some((w) => !w.low)).toBe(true);
    }
    expect(lone).toEqual([]);
  });
  it('die Startmöbel passen, versperren nichts und man kommt frei an', () => {
    const s = fresh(), mask = homeMask(s.player.life.home), occ = houseOcc(s.furniture, mask);
    for (const o of Object.values(s.furniture)) expect(canFurnish(s.furniture, mask, o.kind, o.x, o.y, o.rot, o.id), o.kind).toBe(true);
    expect(arrival(occ, 'house')).toEqual(HOUSE_IN); expect(isBlocked(occ, 15, 16, 'house')).toBe(false); expect(doorOf(s.objects)).toEqual({ x: 13, y: 10 });
    for (const o of Object.values(s.furniture)) if (layerOf(o.kind) === 'floor') { const goals = [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [2, 0]].map(([a, b]) => ({ x: o.x + a, y: o.y + b })).filter((p) => !isBlocked(occ, p.x, p.y, 'house')); expect(findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y, 'house'), () => 1, HOUSE_EXIT, goals), o.kind).toBeTruthy(); }
  });
});
describe('Einrichten', () => {
  it('kaufen, umstellen, einlagern, wieder aufstellen und verkaufen', () => {
    let s = run(fresh(), { type: 'furnish', kind: 'armchair', x: 14, y: 16, rot: 2 }); const o = find(s, 'armchair');
    expect(s.player.coins).toBe(10_000 - 90); expect(o).toMatchObject({ x: 14, y: 16, rot: 2 }); expect(s.player.stats.furnish).toBe(1);
    s = run(s, { type: 'arrange', id: o.id, x: 13, y: 16, rot: 3 }); expect(s.furniture[o.id]).toMatchObject({ x: 13, y: 16, rot: 3 });
    const used = stored(s.inventory); s = run(s, { type: 'stow', id: o.id }); expect(s.furniture[o.id]).toBeUndefined(); expect(s.inventory[boxKey('armchair')]).toBe(1); expect(stored(s.inventory)).toBe(used);
    s = run(s, { type: 'furnish', kind: 'armchair', x: 14, y: 16, rot: 0 }); expect(s.player.coins).toBe(10_000 - 90); expect(s.player.stats.furnish).toBe(1); expect(s.inventory[boxKey('armchair')] ?? 0).toBe(0);
    s = run(run(s, { type: 'stow', id: find(s, 'armchair').id }), { type: 'sellFurniture', kind: 'armchair' }); expect(s.player.coins).toBe(10_000 - 45); expect(() => run(s, { type: 'sellFurniture', kind: 'armchair' })).toThrow(RuleError);
  });
  it('weist unmögliche Plätze und Käufe ab', () => {
    const s = fresh(), no = (a: Action, st = s) => expect(() => run(st, a)).toThrow(RuleError);
    no({ type: 'furnish', kind: 'chair', x: 15, y: 17, rot: 0 }); no({ type: 'furnish', kind: 'chair', x: 15, y: 18, rot: 0 }); no({ type: 'furnish', kind: 'chair', x: 12, y: 12, rot: 0 }); no({ type: 'furnish', kind: 'chair', x: 30, y: 30, rot: 0 }); no({ type: 'furnish', kind: 'chair', x: 21, y: 13, rot: 0 });
    no({ type: 'furnish', kind: 'window', x: 14, y: 14, rot: 0 }); no({ type: 'furnish', kind: 'window', x: 13, y: 12, rot: 0 }); no({ type: 'furnish', kind: 'oak', x: 14, y: 16, rot: 0 }); no({ type: 'furnish', kind: 'piano', x: 13, y: 16, rot: 0 }); no({ type: 'furnish', kind: 'chair', x: 14, y: 16, rot: 0 }, fresh(1, 5)); no({ type: 'place', kind: 'chair', x: 14, y: 16, rot: 0 });
    no({ type: 'arrange', id: 'x', x: 14, y: 16, rot: 0 }); no({ type: 'toggle', id: find(s, 'bed').id }); no({ type: 'rest', id: find(s, 'chair').id });
    // Teppich unter Möbeln geht, zwei Teppiche übereinander nicht
    expect(run(s, { type: 'furnish', kind: 'rug_long', x: 12, y: 13, rot: 0 }).player.coins).toBe(9960); no({ type: 'furnish', kind: 'rug_long', x: 13, y: 14, rot: 0 });
  });
  it('Lampen schalten, Ausschlafen zählt einmal am Tag', () => {
    let s = fresh(); const l = find(s, 'floor_lamp'), b = find(s, 'bed'); expect(l.on).toBe(true); s = run(s, { type: 'toggle', id: l.id }); expect(s.furniture[l.id].on).toBe(false);
    const xp = s.player.xp; s = run(s, { type: 'rest', id: b.id }); const one = s.player.xp; expect(one).toBeGreaterThan(xp); s = run(s, { type: 'rest', id: b.id }); expect(s.player.xp).toBe(one); expect(run(s, { type: 'rest', id: b.id }, T + 86_400_000).player.xp).toBeGreaterThan(one);
  });
  it('Tapeten kauft man einmal und nutzt sie in jedem Zimmer', () => {
    let s = run(fresh(3), { type: 'wallpaper', room: 'living', style: 'rose' }); expect(s.player.coins).toBe(10_000 - WALLS.rose.price); s = run(s, { type: 'addRoom', room: 'bedroom' }); const c = s.player.coins;
    s = run(s, { type: 'wallpaper', room: 'bedroom', style: 'rose' }); expect(s.player.coins).toBe(c); s = run(s, { type: 'flooring', room: 'living', style: 'walnut' }); expect(s.player.coins).toBe(c - FLOORS.walnut.price); expect(s.player.life.home.look.living).toEqual({ wall: 'rose', floor: 'walnut' });
    expect(() => run(s, { type: 'wallpaper', room: 'study', style: 'cream' })).toThrow(RuleError); expect(() => run(s, { type: 'wallpaper', room: 'living', style: 'night' })).toThrow(RuleError);
  });
  it('Zimmer verlangen Stufe, Haus, Nachbarzimmer und Baustoffe. Wandschmuck im Weg wird eingelagert', () => {
    expect(() => run(fresh(1), { type: 'addRoom', room: 'kitchen' })).toThrow('Stufe'); expect(() => run(fresh(9), { type: 'addRoom', room: 'garden' })).toThrow('Veranda'); expect(() => run({ ...fresh(5), inventory: {} }, { type: 'addRoom', room: 'kitchen' })).toThrow(RuleError);
    let s = fresh(12); s.objects = Object.fromEntries(Object.entries(s.objects).map(([k, o]) => [k, o.kind === 'house' ? { ...o, kind: 'house3' as const } : o])); expect(() => run(s, { type: 'addRoom', room: 'study' })).toThrow('zuerst'); expect(() => run(s, { type: 'addRoom', room: 'studio' })).toThrow('zuerst');
    const before = Object.keys(s.furniture).length; s = run(s, { type: 'addRoom', room: 'bedroom' }); expect(s.inventory[boxKey('window')]).toBe(1); expect(s.inventory[boxKey('picture_farm')]).toBe(1); expect(Object.keys(s.furniture)).toHaveLength(before - 2); expect(() => run(s, { type: 'addRoom', room: 'bedroom' })).toThrow('schon');
    for (const r of ['kitchen', 'garden', 'study', 'studio'] as const) s = run(s, { type: 'addRoom', room: r }); expect(s.player.life.home.rooms).toHaveLength(ROOM_IDS.length - 1);
    for (const o of Object.values(s.furniture)) expect(canFurnish(s.furniture, homeMask(s.player.life.home), o.kind, o.x, o.y, o.rot, o.id)).toBe(true);
  });
  it('Vielfalt macht gemütlich', () => { const s = fresh(), a = comfortOf(s.furniture, s.player.life.home); expect(a.stars).toBe(1); const five = { ...s.furniture, ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`c${i}`, { id: `c${i}`, kind: 'chair' as const, x: 0, y: 0, rot: 0 }])) }; expect(comfortOf(five, s.player.life.home).points - a.points).toBeLessThan(15); expect(comfortOf(run(s, { type: 'furnish', kind: 'armchair', x: 14, y: 16, rot: 2 }).furniture, s.player.life.home).points).toBeGreaterThan(a.points); });
  it('auf jedem Sitzmöbel liegt der Platz auf dem Möbel, in jeder Drehung', () => {
    for (const k of OBJECT_KINDS) { const d = objectDef(k); if (!SEATS.has(d.use ?? '')) continue; for (let r = 0; r < (d.rots ?? 1); r++) { const o = { id: 'x', kind: k, x: 14, y: 14, rot: r }, p = seatOn(o, 15, 15); expect(houseOcc({ x: o }, 1).has(key(Math.floor(p.x), Math.floor(p.y))) || objectDef(k).category !== 'home', `${k} ${r}`).toBe(true); } }
  });
  it('jedes Möbel hat Preis, Reiter und passt ins Haus', () => { const mask = roomMask(all); for (const k of OBJECT_KINDS) { const d = objectDef(k); if (d.category !== 'home') continue; expect(d.tab, k).toBeTruthy(); expect((d.price ?? 0) + (d.gems ?? 0), k).toBeGreaterThan(0); let fits = false; for (let x = 6; x < 25 && !fits; x++) for (let y = 6; y < 18 && !fits; y++) fits = canFurnish({}, mask, k, x, y, 0) || canFurnish({}, mask, k, x, y, 1); expect(fits, k).toBe(true); } expect(wallFor(12, 14, 1, 1)).toBe(true); expect(terrainAt(12, 12, 'house', 1)).toBe('floor'); });
});
describe('Ausprobieren', () => {
  const at = (id: string, kind: ObjectKind, area: 'farm' | SharedArea = 'forest'): Action => ({ type: 'play', id, kind, area });
  it('bringt je Stelle nur ab und zu etwas, geht aber immer', () => {
    let s = run(fresh(), at('a', 'campfire')); const xp = s.player.xp; expect(xp).toBe(PLAY_XP); s = run(s, at('a', 'campfire'), T + 1000); expect(s.player.xp).toBe(xp); expect(applyAction(s, at('a', 'campfire'), T + 2000, () => 'x').played).toMatchObject({ kind: 'campfire' }); s = run(s, at('b', 'tent'), T + 3000); expect(s.player.xp).toBe(xp + PLAY_XP); expect(run(s, at('a', 'campfire'), T + PLAY_MS + 1000).player.xp).toBe(xp + 2 * PLAY_XP);
    for (let i = 0; i < 60; i++) s = run(s, at(`x${i}`, 'rock'), T + 5000 + i); expect(s.player.stats.play).toBeLessThanOrEqual(PLAYS_PER_HOUR); expect(Object.keys(s.player.life.played).length).toBeLessThanOrEqual(PLAYS_PER_HOUR);
  });
  it('der Brunnen kostet eine Münze', () => { const s = run(fresh(1, 1), at('w', 'well', 'village')); expect(s.player.life.played).toHaveProperty('village:w'); expect(() => run({ ...s, player: { ...s.player, coins: 0 } }, at('w', 'well', 'village'))).toThrow('Münze'); expect(() => run(fresh(), at('h', 'house', 'farm'))).toThrow(RuleError); });
  it('füllt mit der Zeit jede Sammlung und belohnt sie einmal', () => {
    let s = fresh(), sets = 0, twice = 0, ups = 0, now = T; const g0 = s.player.gems;
    for (let i = 0; i < 6000 && Object.keys(s.player.life.curios).length < CURIO_IDS.length; i++) { now += 3 * 60_000 + 7; const a = CURIOS[CURIO_IDS[i % CURIO_IDS.length]].area, p = applyAction(s, at(`i${i}`, 'rock', a as SharedArea), now, () => 'x'); if (p.played?.set) sets++; if (p.levelUp) ups++; if (p.played?.curio && !p.played.first) { twice++; expect(p.gains!.some((g) => g.coins === CURIO_COINS)).toBe(true); } s = mergePatch(s, p); }
    expect(Object.keys(s.player.life.curios)).toHaveLength(CURIO_IDS.length); expect(sets).toBe(8); expect(s.player.gems).toBe(g0 + 16 + ups); expect(twice).toBeGreaterThan(0);
  });
  it('an jedem Ort gibt es etwas zu tun und zu finden', () => { for (const a of Object.keys(AREAS) as SharedArea[]) { const l = Object.values(MAPS[a]).filter((o) => playOf(o.kind)); expect(l.length, a).toBeGreaterThan(0); if (a !== 'sea') expect(curiosIn(a).length, a).toBeGreaterThan(1); for (const o of l) { let near = false; for (let i = -3; i < 9; i++) for (let j = -3; j < 9; j++) near ||= !isBlocked(OCCS[a], o.x + i, o.y + j, a); expect(near, `${a} ${o.kind}`).toBe(true); } } for (const d of Object.values(PLAYS)) expect(d!.lines.length).toBeGreaterThan(1); });
});
