import { describe, expect, it } from 'vitest';
import { applyAction, caveCode, caveOf, crack, CRACK_PRICE, crittersOf, CRITTERS, DAY_MS, dayStart, DEFAULT_AVATAR, digDef, energyOf, INSIDE, isStop, itemDef, mergePatch, MINE_DEPTH, mineObjects, NEW_LIFE, type Action, type FarmState, type MineLife } from '../src';

const DAY = 50, NOON = dayStart(DAY) + DAY_MS / 2;
const base = (mine: Partial<MineLife> = {}, o: { coins?: number; items?: Record<string, number>; energy?: number } = {}): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: o.coins ?? 0, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 7, store: 2, life: { ...NEW_LIFE, energy: o.energy ?? null, mine: { ...NEW_LIFE.mine, day: DAY, ...mine } } }, objects: {}, plots: {}, inventory: o.items ?? {}, animals: {}, jobs: {}, bonds: {}, furniture: {} });
const run = (s: FarmState, a: Action, t = NOON) => mergePatch(s, applyAction(s, a, t, () => 'x'));

describe('Höhlenwesen', () => {
  it('wohnen auf freiem Boden, weg von der Leiter, und werden nach unten mehr', () => {
    let up = 0, down = 0; const seen = new Set<string>();
    for (let day = 40; day < 80; day++) for (let floor = 1; floor <= MINE_DEPTH; floor++) {
      const l = crittersOf({ day, floor, got: {} }), c = caveOf(caveCode(day, floor)); if (floor < 2 || isStop(floor)) { expect(l).toEqual([]); continue; }
      expect(l.length, `${day}/${floor}`).toBeGreaterThan(0); if (floor < 8) up += l.length; if (floor > 12) down += l.length;
      for (const e of l) { seen.add(e.kind); expect(floor).toBeGreaterThanOrEqual(CRITTERS[e.kind].from); expect(c.floor.has(`${e.home.x},${e.home.y}`)).toBe(true); expect(c.objects.some((o) => o.x === e.home.x && o.y === e.home.y)).toBe(false); expect(Math.hypot(e.home.x - c.start.x, e.home.y - c.start.y)).toBeGreaterThan(5); }
    }
    expect(seen.size).toBe(3); expect(down).toBeGreaterThan(up);
  });
  it('lassen sich genau einmal verscheuchen und lassen etwas da', () => {
    let s = base({ floor: 12 }); const l = crittersOf(s.player.life.mine), [c] = l; s = run(s, { type: 'shoo', floor: 12, id: c.id }); expect(crittersOf(s.player.life.mine)).toHaveLength(l.length - 1); expect(s.player.stats.shoo).toBe(1);
    expect(() => run(s, { type: 'shoo', floor: 12, id: c.id })).toThrow('schon weg'); expect(() => run(s, { type: 'shoo', floor: 11, id: '~1' })).toThrow('nicht mehr');
    let goo = 0, geode = 0; for (let day = 0; day < 80; day++) { const t = base({ day, floor: 13 }), g = run(t, { type: 'shoo', floor: 13, id: '~0' }).inventory; goo += g.goo ?? 0; geode += g.geode ?? 0; } expect(goo).toBeGreaterThan(20); expect(geode).toBeGreaterThan(5); expect(geode).toBeLessThan(50);
  });
  it('kosten Kraft, aber nie mehr, als da ist', () => {
    const s = base({ floor: 12 }), [c] = crittersOf(s.player.life.mine), t = run(s, { type: 'ouch', floor: 12, id: c.id }); expect(energyOf(t.player)).toBe(energyOf(s.player) - CRITTERS[c.kind].bite); expect(energyOf(run(base({ floor: 12 }, { energy: 3 }), { type: 'ouch', floor: 12, id: c.id }).player)).toBe(0);
  });
});
describe('Knollensteine', () => {
  it('stecken in manchen Steinen, unten öfter', () => {
    const count = (floor: number) => { let n = 0; for (let day = 0; day < 60; day++) { const s = base({ day, floor }); for (const o of Object.values(mineObjects(s.player.life.mine))) if (o.kind === 'mine_rock' && digDef(o.kind)) n += run(s, { type: 'dig', floor, id: o.id }).inventory.geode ?? 0; } return n; };
    const a = count(2), b = count(18); expect(a).toBeGreaterThan(5); expect(b).toBeGreaterThan(a);
  });
  it('Quirin knackt sie gegen Geld, in seinen Öffnungszeiten', () => {
    const s = base({}, { coins: 100, items: { geode: 2 } }), t = run(s, { type: 'crack' }); expect(t.player.coins).toBe(100 - CRACK_PRICE); expect(t.inventory.geode).toBe(1); const got = INSIDE.filter(([i]) => t.inventory[i]); expect(got).toHaveLength(1);
    expect(() => run(base({}, { coins: 100 }), { type: 'crack' })).toThrow('Knollenstein'); expect(() => run(base({}, { items: { geode: 1 } }), { type: 'crack' })).toThrow('Münzen'); expect(() => run(s, { type: 'crack' }, dayStart(DAY) + DAY_MS / 12)).toThrow();
    const all = new Set<string>(); for (let i = 0; i < 1000; i++) all.add(crack(i / 1000)); expect(all.size).toBe(INSIDE.length); expect(INSIDE.reduce((n, [i, w]) => n + itemDef(i).sellPrice * w, 0) / 100).toBeGreaterThan(CRACK_PRICE + 30);
  });
});
