import { describe, expect, it } from 'vitest';
import { applyAction, caveCode, caveOf, CHESTS, dayStart, DEFAULT_AVATAR, digDef, isBlocked, isStop, liftStops, mergePatch, MINE_DEPTH, mineObjects, mineOcc, mineStart, NEW_LIFE, NEW_TOOLS, objectDef, wayDown, type Action, type FarmState, type MineLife } from '../src/index';

const now = dayStart(50) + 1000;
const base = (o: { level?: number; pick?: number; mine?: Partial<MineLife>; store?: number } = {}): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 0, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: o.store ?? 10, life: { ...NEW_LIFE, tools: { ...NEW_TOOLS, pick: o.pick ?? 1 }, mine: { ...NEW_LIFE.mine, ...o.mine } } }, objects: {}, plots: {}, inventory: {}, animals: {}, jobs: {}, bonds: {} as never, furniture: {} });
const run = (s: FarmState, a: Action, t = now) => mergePatch(s, applyAction(s, a, t, () => 'x'));

describe('Alter Stollen', () => {
  it('jede Höhle ist zusammenhängend, und der Weg nach unten ist mit der ersten Spitzhacke zu schaffen', () => {
    for (let day = 40; day < 80; day++) for (let floor = 1; floor <= MINE_DEPTH; floor++) {
      const code = caveCode(day, floor), c = caveOf(code), name = `Tag ${day}, Ebene ${floor}`; expect(c.floor.size, name).toBeGreaterThan(50);
      const hard = new Set(c.objects.filter((o) => objectDef(o.kind).solid && (digDef(o.kind)?.tier ?? 9) > 1).map((o) => `${o.x},${o.y}`)), seen = new Set([`${c.start.x},${c.start.y}`]), todo = [c.start];
      for (const p of todo) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${p.x + a},${p.y + b}`; if (c.floor.has(k) && !hard.has(k) && !seen.has(k)) { seen.add(k); todo.push({ x: p.x + a, y: p.y + b }); } }
      const next = (o: { x: number; y: number }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(`${o.x + a},${o.y + b}`));
      for (const o of c.objects) { expect(c.floor.has(`${o.x},${o.y}`), `${name} ${o.kind}`).toBe(true); if (o.kind !== 'mine_lamp') expect(next(o), `${name} ${o.kind}`).toBe(true); }
      expect(new Set(c.objects.map((o) => `${o.x},${o.y}`)).size, name).toBe(c.objects.length);
      expect(c.hatch.length, name).toBe(isStop(floor) ? 0 : 2); if (isStop(floor)) { expect(c.objects.some((o) => o.kind === 'mine_chest') && !!CHESTS[floor], name).toBe(true); expect(c.objects.some((o) => o.kind === 'mine_down'), name).toBe(floor < MINE_DEPTH); }
      const p = mineStart(code); expect(isBlocked(mineOcc({ day, floor, got: {}, chests: [] }), Math.floor(p.x), Math.floor(p.y), 'mine'), name).toBe(false);
    }
  });
  it('hinab geht es erst, wenn die Leiter gefunden ist', () => {
    let s = run(base(), { type: 'delve', floor: 1, top: true }); expect(s.player.life.mine).toMatchObject({ day: 50, floor: 1, deepest: 1 }); expect(() => run(s, { type: 'delve', floor: 2, top: false })).toThrow('noch nicht gefunden'); expect(() => run(s, { type: 'delve', floor: 5, top: true })).toThrow('noch nicht gefunden');
    const c = caveOf(caveCode(50, 1)), id = `m1:${c.hatch[0]}`; s = run(s, { type: 'dig', floor: 1, id }); expect(wayDown(s.player.life.mine)).toBe(true); expect(s.inventory.stone).toBeGreaterThan(0); expect(s.player.stats.dig).toBe(1);
    expect(() => run(s, { type: 'dig', floor: 1, id })).toThrow('schon abgebaut'); expect(() => run(s, { type: 'dig', floor: 2, id })).toThrow('nicht mehr'); expect(() => run(s, { type: 'delve', floor: 3, top: false })).toThrow();
    s = run(s, { type: 'delve', floor: 2, top: false }); expect(s.player.life.mine).toMatchObject({ floor: 2, deepest: 2 }); s = run(s, { type: 'delve', floor: 1, top: false }); expect(mineObjects(s.player.life.mine)[id]).toBeUndefined();
    // Am selben Tag bleibt Abgebautes weg, am nächsten ist alles neu
    s = run(s, { type: 'delve', floor: 1, top: true }); expect(s.player.life.mine.got[1]).toHaveLength(1); s = run(s, { type: 'delve', floor: 1, top: true }, dayStart(51)); expect(s.player.life.mine).toMatchObject({ day: 51, got: {}, deepest: 2 });
  });
  it('Förderkorb und Schatztruhe', () => {
    let s = base({ mine: { day: 50, floor: 5, deepest: 7 } }); expect(liftStops(s.player.life.mine)).toEqual([1, 5]); const chest = Object.values(mineObjects(s.player.life.mine)).find((o) => o.kind === 'mine_chest')!;
    s = run(s, { type: 'dig', floor: 5, id: chest.id }); expect(s.player.coins).toBe(CHESTS[5].coins); expect(s.player.gems).toBe(CHESTS[5].gems); expect(() => run(s, { type: 'dig', floor: 5, id: chest.id })).toThrow('leer'); expect(() => run(run(s, { type: 'delve', floor: 5, top: true }, dayStart(51)), { type: 'dig', floor: 5, id: chest.id }, dayStart(51))).toThrow();
    s = run(s, { type: 'delve', floor: 5, top: true }, dayStart(51)); expect(s.player.life.mine.floor).toBe(5);
  });
  it('Silber und Sternensteine brauchen eine bessere Spitzhacke', () => {
    for (const [kind, tier] of [['mine_silver', 2], ['mine_star', 3]] as const) {
      let found = false; for (let day = 40; day < 80 && !found; day++) { const o = caveOf(caveCode(day, 17)).objects.find((e) => e.kind === kind); if (!o) continue; found = true; const at = { day, floor: 17, deepest: 17 }; expect(() => run(base({ pick: tier - 1, mine: at }), { type: 'dig', floor: 17, id: o.id })).toThrow('Spitzhacke aus'); expect(run(base({ pick: tier, mine: at }), { type: 'dig', floor: 17, id: o.id }).player.life.mine).not.toEqual(at); } expect(found).toBe(true);
    }
  });
});
