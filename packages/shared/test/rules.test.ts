import { describe, expect, it } from 'vitest';
import {
  activeQuests, applyAction, canPlace, CROPS, DAY_MS, dayStart, DEFAULT_AVATAR, findPath, isBlocked, isRipe, key, levelOf, MAP_SIZE, mergePatch, occupancy, progressAt,
  realDay, NEW_LIFE, ripeAt, RuleError, SPAWN, starterFarm, weatherOf, xpForLevel, type Action, type FarmState, type Plot,
} from '../src';

const dry = (() => { let d = 0; while (weatherOf(d) === 'rain' || weatherOf(d + 1) === 'rain') d++; return d; })();
const rainy = (() => { let d = 0; while (weatherOf(d) !== 'rain') d++; return d; })();
const T = dayStart(dry);
const MIN = 60_000;
let n = 0;
function fresh(now = T): FarmState {
  const f = starterFarm(now);
  return {
    player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 100, gems: 0, xp: 0, stats: {}, claimed: [], daily: { day: realDay(now), counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: NEW_LIFE, createdAt: now },
    plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])),
    objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory: f.inventory, furniture: {}, bonds: {}, animals: {}, jobs: {},
  };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));
const plot = (o: Partial<Plot>): Plot => ({ x: 0, y: 0, crop: 'potato', progress: 0, at: T, wetUntil: 0, ...o });

describe('Wachstum', () => {
  it('trocken einfach, nass doppelt', () => {
    expect(progressAt(plot({}), T + 4 * MIN)).toBe(4 * MIN);
    expect(progressAt(plot({ wetUntil: T + 2 * MIN }), T + 4 * MIN)).toBe(6 * MIN);
  });
  it('Regen gießt', () => expect(progressAt(plot({ at: dayStart(rainy) }), dayStart(rainy) + 3 * MIN)).toBe(6 * MIN));
  it('ripeAt passt zu progressAt, auch über Tagesgrenzen', () => {
    for (const p of [plot({}), plot({ crop: 'sunflower' }), plot({ crop: 'corn', at: T + DAY_MS - 5 * MIN, wetUntil: T + DAY_MS + 5 * MIN }), plot({ crop: 'sunflower', at: dayStart(rainy) - 9 * MIN })]) {
      expect(isRipe(p, ripeAt(p) + 1)).toBe(true);
      expect(isRipe(p, ripeAt(p) - 1000)).toBe(false);
    }
  });
  it('wächst nach langer Abwesenheit nicht über das Ziel', () => expect(progressAt(plot({}), T + 1e10)).toBe(10 * MIN));
});

describe('Aktionen', () => {
  it('säen, warten, ernten, verkaufen', () => {
    let s = run(fresh(), { type: 'plant', x: 6, y: 17, crop: 'wheat' });
    expect(s.inventory.seed_wheat).toBe(7);
    expect(() => run(s, { type: 'harvest', x: 6, y: 17 })).toThrow(RuleError);
    s = run(s, { type: 'harvest', x: 6, y: 17 }, T + 2 * MIN);
    expect(s.inventory.wheat).toBe(CROPS.wheat.yield);
    expect(() => run(s, { type: 'sell', item: 'wheat', qty: 3 })).toThrow(RuleError);
    s = run(s, { type: 'sell', item: 'wheat', qty: 2 });
    expect(s.player.coins).toBe(108);
    expect(s.player.stats).toMatchObject({ plant: 1, harvest: 1, sell: 2, earned: 8 });
  });
  it('Erntekorb erntet 3 x 3', () => {
    let s = fresh();
    for (const x of [6, 7, 8]) s = run(s, { type: 'plant', x, y: 17, crop: 'wheat' });
    expect(run(s, { type: 'harvest', x: 7, y: 18, area: true }, T + 3 * MIN).inventory.wheat).toBe(6);
  });
  it('lehnt Ungültiges ab', () => {
    const s = fresh();
    const bad: Action[] = [
      { type: 'till', x: 0, y: 0 }, { type: 'till', x: 24, y: 21 }, { type: 'till', x: 12, y: 7 }, { type: 'plant', x: 6, y: 17, crop: 'corn' },
      { type: 'place', kind: 'house', x: 16, y: 24, rot: 0 }, { type: 'place', kind: 'well', x: 17, y: 24, rot: 0 }, { type: 'place', kind: 'fountain', x: 17, y: 24, rot: 0 },
      { type: 'buySeed', crop: 'wheat', qty: 999 }, { type: 'claim', quest: 's_plant' }, { type: 'remove', id: 'o0' },
    ];
    for (const a of bad) expect(() => run(s, a), JSON.stringify(a)).toThrow(RuleError);
  });
  it('kaufen, verschieben, halbe Rückgabe', () => {
    let s = run(fresh(), { type: 'place', kind: 'bench', x: 17, y: 24, rot: 1 });
    const o = Object.values(s.objects).find((e) => e.id.startsWith('n'))!;
    expect(canPlace(s, 'bush', 17, 25, 0)).toBe(false);
    s = run(s, { type: 'move', id: o.id, x: 17, y: 25, rot: 1 });
    s = run(s, { type: 'remove', id: o.id });
    expect(s.player.coins).toBe(100 - 45 + 22);
  });
  it('Belohnung nur einmal, Stufenaufstieg gibt Sonnentaler', () => {
    let s = fresh();
    s.player.xp = xpForLevel(2) - 1;
    for (const x of [6, 7, 8, 9]) s = run(s, { type: 'plant', x, y: 17, crop: 'wheat' });
    s = run(s, { type: 'claim', quest: 's_plant' });
    expect(levelOf(s.player.xp)).toBe(2);
    expect(s.player.gems).toBe(1);
    expect(() => run(s, { type: 'claim', quest: 's_plant' })).toThrow(RuleError);
    expect(activeQuests(s.player, T).filter((q) => q.kind === 'story')).toHaveLength(3);
  });
});

describe('Startfarm', () => {
  it('Gebäude, Felder und Einfahrt sind erreichbar', () => {
    const s = fresh(), occ = occupancy(s.objects), start = { x: Math.floor(SPAWN.x), y: Math.floor(SPAWN.y) };
    const go = (x: number, y: number) => findPath(MAP_SIZE, (a, b) => isBlocked(occ, a, b), () => 1, start, [{ x, y }]);
    expect(isBlocked(occ, start.x, start.y)).toBe(false);
    for (const [x, y] of [[13, 10], [21, 10], [6, 13], [6, 17], [13, 28]]) expect(go(x, y), `${x},${y}`).not.toBeNull();
    for (const k of ['house', 'barn', 'stall', 'board']) expect(Object.values(s.objects).some((o) => o.kind === k)).toBe(true);
  });
});
