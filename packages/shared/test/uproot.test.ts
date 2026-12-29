import { describe, expect, it } from 'vitest';
import { applyAction, DAY_MS, DEFAULT_AVATAR, key, mergePatch, morningOf, NEW_LIFE, realDay, starterFarm, type Action, type FarmState } from '../src';

const T = morningOf(0), at = { x: 6, y: 17 };
let n = 0;
function fresh(): FarmState {
  const f = starterFarm(T);
  return {
    player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 100, gems: 0, stats: {}, claimed: [], daily: { day: realDay(T), counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: NEW_LIFE, createdAt: T },
    plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])), objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory: f.inventory, furniture: {}, bonds: {}, animals: {}, jobs: {},
  };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));

describe('Aushacken', () => {
  it('gibt am selben Tag die Saat zurück, auch nach dem Gießen', () => {
    const s = fresh(), seeds = s.inventory.seed_wheat; let t = run(s, { type: 'plant', ...at, crop: 'wheat' }); expect(t.inventory.seed_wheat).toBe(seeds - 1);
    t = run(t, { type: 'water', ...at }, T + DAY_MS / 24); t = run(t, { type: 'uproot', ...at }, T + DAY_MS / 12);
    expect(t.inventory.seed_wheat).toBe(seeds); expect(t.plots['6,17'].crop).toBeNull(); expect(t.plots['6,17'].wetUntil).toBeGreaterThan(T); expect(t.player.stats.plant).toBe(0);
    expect(() => run(t, { type: 'uproot', ...at })).toThrow('nichts');
    expect(run(t, { type: 'plant', ...at, crop: 'wheat' }).plots['6,17'].crop).toBe('wheat');
  });
  it('verlangt später eine Bestätigung und gibt nichts zurück', () => {
    const s = run(fresh(), { type: 'plant', ...at, crop: 'wheat' }), later = T + DAY_MS, seeds = s.inventory.seed_wheat;
    expect(() => run(s, { type: 'uproot', ...at }, later)).toThrow('verloren');
    const wet = run(s, { type: 'water', ...at }, later); expect(() => run(wet, { type: 'uproot', ...at }, later)).toThrow('verloren');
    const t = run(wet, { type: 'uproot', ...at, sure: true }, later); expect(t.inventory.seed_wheat).toBe(seeds); expect(t.plots['6,17'].crop).toBeNull();
  });
  it('lässt Reifes stehen', () => {
    const s = run(fresh(), { type: 'plant', ...at, crop: 'wheat' }); s.plots['6,17'] = { ...s.plots['6,17'], wetUntil: T + 30 * DAY_MS };
    expect(() => run(s, { type: 'uproot', ...at, sure: true }, T + 20 * DAY_MS)).toThrow('reif');
  });
  it('merkt sich die Saat beim Verschieben des Beets', () => {
    let s = run(fresh(), { type: 'plant', ...at, crop: 'wheat' }); const free = (() => { for (let y = 10; y < 40; y++) for (let x = 5; x < 40; x++) try { run(s, { type: 'till', x, y }); return { x, y }; } catch { /* belegt */ } throw new Error('kein Platz'); })();
    s = run(s, { type: 'design', add: [], paint: [], move: [], stow: [], plots: [{ ...at, tx: free.x, ty: free.y }] }); expect(s.player.life.sown.at).toEqual([key(free.x, free.y)]);
    const seeds = s.inventory.seed_wheat; expect(run(s, { type: 'uproot', ...free }).inventory.seed_wheat).toBe(seeds + 1);
  });
});
