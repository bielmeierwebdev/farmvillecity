import { describe, expect, it } from 'vitest';
import { applyAction, DEFAULT_AVATAR, EXHIBITS, EXHIBIT_ITEMS, graded, INNER, itemDef, mergePatch, MUSEUM_GOALS, NEW_LIFE, type FarmState } from '../src';

const state = (inventory: Record<string, number>, museum: string[] = []): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 0, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: 2, life: { ...NEW_LIFE, museum } }, objects: {}, plots: {}, inventory, animals: {}, jobs: {}, bonds: {}, furniture: {} });
const give = (s: FarmState, item: string) => mergePatch(s, applyAction(s, { type: 'donate', item }, 1e12, () => 'x'));

describe('Talmuseum', () => {
  it('jede Vitrine im Raum hat ihre drei Stücke, nichts kommt doppelt vor', () => {
    expect(Object.values(INNER.museum.furniture).filter((o) => o.kind === 'vitrine')).toHaveLength(EXHIBITS.length); expect(new Set(EXHIBIT_ITEMS).size).toBe(42); for (const i of EXHIBIT_ITEMS) expect(itemDef(i)).toBeTruthy(); expect(MUSEUM_GOALS.at(-1)!.n).toBe(42);
  });
  it('stiften kostet das Stück, geht je Sorte einmal, auch mit besserer Qualität', () => {
    const s = give(state({ [graded('honey', 1)]: 1, quartz: 2 }), 'honey'); expect(s.player.life.museum).toEqual(['honey']); expect(s.inventory[graded('honey', 1)] ?? 0).toBe(0); expect(() => give(s, 'honey')).toThrow('schon in der Vitrine'); expect(() => give(s, 'opal')).toThrow(); expect(() => give(s, 'bread')).toThrow('nicht ins Museum');
  });
  it('alle Stücke bringen alle Belohnungen genau einmal', () => {
    let s = state(Object.fromEntries(EXHIBIT_ITEMS.map((i) => [i, 1]))); for (const i of EXHIBIT_ITEMS) s = give(s, i); const sum = (k: 'coins' | 'gems' | 'vigor') => MUSEUM_GOALS.reduce((n, g) => n + (g[k] ?? 0), 0);
    expect(s.player.coins).toBe(sum('coins')); expect(s.player.gems).toBe(sum('gems')); expect(s.player.life.vigor).toBe(sum('vigor')); expect(s.inventory.star_compost).toBe(6);
  });
});
