import { describe, expect, it } from 'vitest';
import { applyAction, areaObjects, CART, dayStart, DAY_MS, DEFAULT_AVATAR, isBlocked, key, mergePatch, NEW_LIFE, NPC_IDS, npcAt, OCCS, omenOf, starterFarm, traderOn, traderWares, TRADER_DAYS, valueOf, weatherOf, type Action, type CropId, type FarmState, type Plot } from '../src';

let id = 0; const next = () => `n${id++}`;
const farm = (born: number, plots: Record<string, Plot> = {}, day = -1): FarmState => { const s = starterFarm(born); return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 5000, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: born, store: 2, life: { ...NEW_LIFE, grown: day } }, objects: Object.fromEntries(s.objects.map((o) => { const k = next(); return [k, { ...o, id: k }]; })), plots, inventory: {}, animals: {}, jobs: {}, bonds: {}, furniture: {} }; };
const run = (s: FarmState, a: Action, t: number) => mergePatch(s, applyAction(s, a, t, next)), six = (d: number) => dayStart(d) + DAY_MS / 4 + 5;
const field = (crop: CropId, n: number, day: number, progress = 99, x = 18, y = 14) => Object.fromEntries(Array.from({ length: n * n }, (_, i) => { const p = { x: x + (i % n), y: y + Math.floor(i / n), crop, progress, at: dayStart(day) + DAY_MS / 3, wetUntil: 0 } as Plot; return [key(p.x, p.y), p]; }));
const find = (k: string) => { for (let b = 0; b < 200; b++) for (let d = 5; d < 60; d++) if (omenOf(dayStart(0) + b * 7000, d) === k) return { born: dayStart(0) + b * 7000, d }; throw new Error(k); };

describe('Überraschungen über Nacht', () => {
  it('sind selten, die ersten Nächte ruhig, Sturm nur nach Regen', () => {
    const n: Record<string, number> = {}; for (let b = 0; b < 40; b++) for (let d = 0; d < 120; d++) { const o = omenOf(dayStart(0) + b * 7000, d); if (!o) continue; n[o] = (n[o] ?? 0) + 1; expect(d).toBeGreaterThan(2); if (o === 'storm') expect(weatherOf(d - 1)).toBe('rain'); }
    for (const k of ['storm', 'meteor', 'dust']) { expect(n[k], k).toBeGreaterThan(40 * 120 * 0.01); expect(n[k], k).toBeLessThan(40 * 120 * 0.2); }
  });
  it('Meteorit: liegt frei erreichbar und bringt Sternenbrocken', () => {
    const { born, d } = find('meteor'), s = run(farm(born, {}, d - 1), { type: 'dawn' }, six(d)), m = Object.values(s.objects).find((o) => o.kind === 'meteorite')!; expect(m).toBeTruthy(); expect(s.player.life.news).toEqual({ day: d, what: expect.arrayContaining(['meteor']) });
    for (const o of Object.values(s.objects)) if (o.id !== m.id && o.kind !== 'soil_earth') expect(o.x >= m.x - 1 && o.x < m.x + 3 && o.y >= m.y - 1 && o.y < m.y + 3, `${o.kind}`).toBe(false);
    const swept = run(s, { type: 'sweep', wild: true }, six(d)); expect(Object.values(swept.objects).some((o) => o.kind === 'meteorite')).toBe(true);
    const cut = run(s, { type: 'cut', id: m.id }, six(d)); expect(cut.inventory.meteor).toBeGreaterThan(1); expect(cut.objects[m.id]).toBeUndefined();
  });
  it('Sturm bringt Äste, Elfenstaub lässt wachsen, nichts geht kaputt', () => {
    const a = find('storm'), s = farm(a.born, field('carrot', 3, a.d - 1, 1), a.d - 1), t = run(s, { type: 'dawn' }, six(a.d)), twigs = (e: FarmState) => Object.values(e.objects).filter((o) => o.kind === 'twigs').length; expect(twigs(t)).toBeGreaterThan(twigs(s) + 5); expect(Object.keys(t.plots)).toHaveLength(9);
    const b = find('dust'), u = farm(b.born, field('carrot', 3, b.d - 1, 0), b.d - 1), v = run(u, { type: 'dawn' }, six(b.d)); expect(Object.values(v.plots).every((p) => p.progress >= 1)).toBe(true);
  });
  it('neun reife Kürbisse wachsen manchmal zu einem Riesen zusammen', () => {
    let giants = 0; const day = 3 * 30 - 20; // Herbst
    for (let d = day; d < day + 15; d++) for (let x = 12; x < 20; x++) { const s = farm(dayStart(0), field('pumpkin', 3, d - 1, 99, x, 14), d - 1); let t: FarmState; t = run(s, { type: 'dawn' }, six(d)); const g = Object.values(t.objects).find((o) => o.kind === 'giant_pumpkin'); if (!g) { expect(Object.keys(t.plots)).toHaveLength(9); continue; } giants++; expect(Object.keys(t.plots)).toHaveLength(0); expect(run(t, { type: 'cut', id: g.id }, six(d)).inventory.pumpkin).toBeGreaterThan(14); }
    expect(giants).toBeGreaterThan(3); expect(giants).toBeLessThan(40);
  });
});
describe('Fahrender Händler', () => {
  it('kommt viermal je Jahreszeit und steht niemandem im Weg', () => {
    let n = 0; for (let d = 0; d < 120; d++) { const on = traderOn(d); if (on) n++; expect(!!areaObjects('village', {}, dayStart(d) + 1000)[CART.id]).toBe(on); } expect(n).toBe(4 * TRADER_DAYS.length);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) expect(isBlocked(OCCS.village, CART.x + i, CART.y + j, 'village')).toBe(false);
    for (let d = 0; d < 60; d++) if (traderOn(d)) for (const p of NPC_IDS) for (let t = 0; t < DAY_MS; t += DAY_MS / 600) { const e = npcAt(p, dayStart(d) + t, {}); if (e.area === 'village') expect(e.x > CART.x && e.x < CART.x + 3 && e.y > CART.y && e.y < CART.y + 2, p).toBe(false); }
  });
  it('verkauft Seltenes in kleiner Menge und nie billiger, als man es loswird', () => {
    let d = 0; while (!traderOn(d)) d++; const seen = new Set<string>(); for (let i = 0; i < 400; i++) if (traderOn(i)) for (const w of traderWares(i)) { seen.add(w.item); expect(w.price, w.item).toBeGreaterThan(valueOf(w.item)); } expect(seen.size).toBeGreaterThan(14);
    let s = farm(dayStart(0)); const w = traderWares(d)[0], noon = dayStart(d) + DAY_MS / 2; for (let i = 0; i < w.left; i++) s = run(s, { type: 'haggle', item: w.item }, noon); expect(s.inventory[w.item]).toBe(w.left); expect(s.player.coins).toBe(5000 - w.left * w.price);
    expect(() => run(s, { type: 'haggle', item: w.item }, noon)).toThrow('nichts mehr'); expect(() => run(s, { type: 'haggle', item: 'egg' }, noon)).toThrow('nicht dabei'); expect(() => run(s, { type: 'haggle', item: w.item }, noon + DAY_MS)).toThrow('nicht im Dorf');
  });
});
