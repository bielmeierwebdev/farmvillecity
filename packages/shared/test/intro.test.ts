import { describe, expect, it } from 'vitest';
import { DAY_MS, applyAction, CROPS, dayStart, DEFAULT_AVATAR, guideOf, introOpen, introScene, mergePatch, met, newFarm, NEW_LIFE, realDay, type Action, type FarmState } from '../src';

const T = dayStart(1) + 20 * 60_000; let id = 0; const nid = () => `n${++id}`;
function farm(): FarmState {
  const f = newFarm(T);
  return { player: { id: 'a', name: 'Test', avatar: DEFAULT_AVATAR, coins: 150, gems: 5, stats: {}, claimed: [], daily: { day: realDay(T), counts: {}, claimed: [] }, playSeconds: 0, createdAt: T, store: 0, life: { ...NEW_LIFE } }, plots: {}, objects: Object.fromEntries(f.objects.map((o) => { const k = nid(); return [k, { ...o, id: k }]; })), inventory: f.inventory, animals: {}, jobs: {}, bonds: {}, furniture: {} };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, nid));

describe('Anfang', () => {
  it('stellt Clara und Finn vor und spielt nur einmal', () => {
    const s = farm(); expect(introOpen(s.player)).toBe(true); const n = run(s, { type: 'intro', option: 1 });
    expect(met(n.bonds.clara) && met(n.bonds.finn)).toBe(true); expect(n.player.stats.meet).toBe(2); expect(introOpen(n.player)).toBe(false); expect(() => run(n, { type: 'intro', option: 0 })).toThrow('schon erlebt'); expect(() => run(s, { type: 'intro', option: 3 })).toThrow();
  });
  it('lässt sich überspringen und stört Farmen nicht, auf denen schon gearbeitet wurde', () => {
    const n = run(farm(), { type: 'intro' }); expect(introOpen(n.player)).toBe(false); expect(met(n.bonds.clara)).toBe(false);
    const old = farm(); old.player.stats = { harvest: 12 }; expect(introOpen(old.player)).toBe(false); expect(guideOf(old, T)).toBeNull();
  });
  it('stellt nur Fragen, auf die es drei Antworten gibt, und spricht einen mit Namen an', () => {
    const e = introScene({ x: 1, y: 1, dir: 3 }, { x: 2, y: 2, dir: 7 }, { x: 0, y: 0 }); expect(e.options).toHaveLength(3); expect(e.after.some((b) => b.text.includes('{name}'))).toBe(true);
  });
  it('führt vom ersten Beet bis zum ersten Verkauf', () => {
    let s = run(farm(), { type: 'intro' }); const spots = [[4, 12], [5, 12], [4, 13], [5, 13], [15, 13], [16, 13], [15, 14], [16, 14], [17, 13], [17, 14]] as const, step = (now = T) => guideOf(s, now)?.id;
    expect(step()).toBe('till'); let n = 0; for (const [x, y] of spots) { if (n === 4) break; try { s = run(s, { type: 'till', x, y }); n++; } catch { /* besetzt */ } } expect(n).toBe(4); expect(step()).toBe('plant');
    for (const p of Object.values(s.plots)) s = run(s, { type: 'plant', x: p.x, y: p.y, crop: 'wheat' }); if (step() === 'water') for (const p of Object.values(s.plots)) s = run(s, { type: 'water', x: p.x, y: p.y });
    expect(step()).toBe('grow'); for (const k in s.plots) s.plots[k] = { ...s.plots[k], wetUntil: T + 30 * DAY_MS }; const late = T + (CROPS.wheat.days + 1) * DAY_MS; expect(step(late)).toBe('harvest');
    for (const p of Object.values(s.plots)) s = run(s, { type: 'harvest', x: p.x, y: p.y }, late); expect(step(late)).toBe('sell'); s = run(s, { type: 'sell', item: 'wheat', qty: 1 }, late); expect(guideOf(s, late)).toBeNull();
  });
});
