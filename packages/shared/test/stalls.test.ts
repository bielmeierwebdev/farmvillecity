import { describe, expect, it } from 'vitest';
import { applyAction, canStow, dayStart, DAY_MS, DEFAULT_AVATAR, FOOD_MS, HOMES, mergePatch, moodOf, NEW_LIFE, NO_DESIGN, stallRoom, starterFarm, type Action, type Animal, type FarmState, type HomeKind } from '../src';

let id = 0; const six = (d: number) => dayStart(d) + DAY_MS / 4 + 5, T = six(0);
function farm(kind: HomeKind, rot = 0, inventory: Record<string, number> = {}): FarmState {
  const f = starterFarm(T);
  return {
    player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 20000, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: NEW_LIFE, createdAt: T },
    plots: {}, objects: { ...Object.fromEntries(f.objects.filter((o) => o.kind === 'house').map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), stall: { id: 'stall', kind, x: 18, y: 14, rot } }, inventory, furniture: {}, bonds: {}, animals: {}, jobs: {},
  };
}
const run = (s: FarmState, a: Action, t = T) => mergePatch(s, applyAction(s, a, t, () => `n${id++}`));
const hungry = (n: number): Record<string, Animal> => Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, { id: `a${i}`, home: 'stall', kind: 'chicken', name: `H${i}`, food: 0, care: 0, progress: 0, at: T, well: 0 }]));

describe('Stallausbau', () => {
  it.each([['coop', 'chicken', [4, 8, 12]], ['shed', 'goat', [5, 8, 12]]] as const)('%s wächst in zwei Stufen', (kind, animal, rooms) => {
    let s = farm(kind, 0, { wood: 300, stone: 200 }); const coins = s.player.coins;
    rooms.forEach((room, i) => {
      expect(stallRoom(s.objects.stall)).toBe(room); while (Object.keys(s.animals).length < room) s = run(s, { type: 'buyAnimal', home: 'stall', kind: animal });
      expect(() => run(s, { type: 'buyAnimal', home: 'stall', kind: animal })).toThrow('kein Platz');
      if (i < 2) { const c = HOMES[kind].costs[i], before = s; s = run(s, { type: 'extend', home: 'stall' }); expect(before.player.coins - s.player.coins).toBe(c.coins); expect(before.inventory.wood - s.inventory.wood).toBe(c.wood); expect(before.inventory.stone - s.inventory.stone).toBe(c.stone); expect(Object.keys(s.animals)).toHaveLength(room); }
    });
    expect(() => run(s, { type: 'extend', home: 'stall' })).toThrow('Größer'); expect(s.player.coins).toBeLessThan(coins);
  });
  it('kostet Münzen, Holz und Stein', () => {
    expect(() => run(farm('coop', 0, { wood: 39, stone: 99 }), { type: 'extend', home: 'stall' })).toThrow('fehlt'); expect(() => run(farm('coop', 0, { wood: 99, stone: 0 }), { type: 'extend', home: 'stall' })).toThrow('fehlt');
    const s = farm('coop', 0, { wood: 99, stone: 99 }); s.player.coins = 599; expect(() => run(s, { type: 'extend', home: 'stall' })).toThrow('Münzen');
    expect(() => run(farm('coop'), { type: 'extend', home: 'o0' })).toThrow('steht nicht');
  });
  it('behält die Stufe beim Umstellen und lässt sich nicht erschleichen', () => {
    const s = farm('coop', 2); expect(run(s, { type: 'move', id: 'stall', x: 19, y: 15, rot: 0 }).objects.stall).toMatchObject({ x: 19, rot: 2 });
    expect(run(s, { type: 'design', ...NO_DESIGN, move: [{ id: 'stall', x: 19, y: 15, rot: 0 }] }).objects.stall.rot).toBe(2);
    expect(run(farm('coop'), { type: 'move', id: 'stall', x: 19, y: 15, rot: 2 }).objects.stall.rot).toBe(0);
    const made = run({ ...farm('shed'), inventory: { wood: 99, stone: 99 } }, { type: 'place', kind: 'coop', x: 24, y: 14, rot: 2 }); expect(Object.values(made.objects).find((o) => o.kind === 'coop')!.rot).toBe(0);
    expect(canStow(s, s.objects.stall)).toBe(false); expect(run(s, { type: 'remove', id: 'stall' }).player.coins).toBe(s.player.coins + (120 + 600 + 2000) / 2);
  });
  it('die Krippe füttert am Morgen, solange Futter da ist', () => {
    const t = six(1), go = (level: number, feed: number) => run({ ...farm('coop', level, { feed }), animals: hungry(3) }, { type: 'dawn' }, t), full = (s: FarmState) => Object.values(s.animals).filter((a) => moodOf(a, t).food === 1).length;
    const a = go(2, 10); expect(full(a)).toBe(3); expect(a.inventory.feed).toBe(4); expect(a.player.life.news.what).toContain('trough'); expect(a.animals.a0.food).toBe(FOOD_MS);
    const b = go(2, 5); expect(full(b)).toBe(2); expect(b.inventory.feed).toBe(1); expect(b.player.life.news.what).toContain('trough_low');
    const c = go(1, 10); expect(full(c)).toBe(0); expect(c.inventory.feed).toBe(10);
  });
});
