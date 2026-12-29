import { describe, expect, it } from 'vitest';
import { applyAction, ActionSchema, AvatarSchema, BABY_DAYS, BUDDY_MAX, buddyFind, dayStart, DAY_MS, DEFAULT_AVATAR, gaitOf, HORSE_PACE, HORSE_PRICE, itemDef, isBaby, key, KID_AFTER, kidGift, kidLook, lettersFor, mergePatch, NEW_LIFE, newsText, step, starterFarm, OCCS, WALK_SPEED, type Action, type FarmState, type Life, type Plot } from '../src';

let id = 0; const next = () => `f${id++}`, D = 40, noon = dayStart(D) + DAY_MS / 2, six = (d: number) => dayStart(d) + DAY_MS / 4 + 5;
const farm = (life: Partial<Life> = {}, more: Partial<FarmState> = {}): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 9000, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: dayStart(D - 1), store: 2, life: { ...NEW_LIFE, grown: D - 1, ...life } }, objects: Object.fromEntries(starterFarm(0).objects.map((o) => { const k = next(); return [k, { ...o, id: k }]; })), plots: {}, inventory: {}, animals: {}, jobs: {}, bonds: {}, furniture: {}, ...more });
const run = (s: FarmState, a: Action, t = noon) => mergePatch(s, applyAction(s, a, t, next)), wed = (since: number): Partial<Life> => ({ love: { npc: 'martha', stage: 'married', since, wedding: since, helped: -1 } });

describe('Haustier und Pferd', () => {
  it('eines aufnehmen, täglich einmal kuscheln, mit der Zeit mehr Funde', () => {
    let s = run(farm(), { type: 'adopt', kind: 'dog', name: 'Krümel' }); expect(s.player.coins).toBe(8600); expect(() => run(s, { type: 'adopt', kind: 'cat', name: 'Mimi' })).toThrow('allein');
    s = run(s, { type: 'cuddle', who: 'buddy' }); expect(s.player.life.buddy).toMatchObject({ love: 1, day: D }); expect(() => run(s, { type: 'cuddle', who: 'buddy' })).toThrow('schon genug');
    const finds = (love: number) => Array.from({ length: 400 }, (_, d) => buddyFind({ kind: 'cat', name: 'Mimi', love, day: -1 }, d)).filter(Boolean); expect(finds(BUDDY_MAX).length).toBeGreaterThan(finds(0).length * 2); for (const i of finds(BUDDY_MAX)) expect(itemDef(i!)).toBeTruthy();
    expect(ActionSchema.safeParse({ type: 'adopt', kind: 'dog', name: '<b>' }).success).toBe(false); expect(ActionSchema.safeParse({ type: 'adopt', kind: 'dog', name: 'Bello' }).success).toBe(true);
  });
  it('zu Pferd draußen schneller, drinnen nicht, und der Server lässt genau das Tempo zu', () => {
    expect(() => run(farm(), { type: 'mount', on: true })).toThrow('kein Pferd'); let s = run(farm(), { type: 'buyHorse', name: 'Haselnuss' }); expect(s.player.coins).toBe(9000 - HORSE_PRICE); s = run(s, { type: 'mount', on: true });
    expect(gaitOf(s.player.life, noon, 'village')).toBe(HORSE_PACE); expect(gaitOf(s.player.life, noon, 'farm')).toBe(HORSE_PACE); for (const a of ['house', 'mine', 'in_bakery', 'sea'] as const) expect(gaitOf(s.player.life, noon, a)).toBe(1);
    const b = { x: 16.5, y: 16.5, dir: 0, anim: 'walk' as const, at: 0, budget: 0 }, m = { x: 16.5 + WALK_SPEED * 1.5 * 0.2, y: 16.5, dir: 0, anim: 'walk' as const }; expect(step(b, m, 200, OCCS.fair, 'fair', 1)).toBeNull(); expect(step(b, m, 200, OCCS.fair, 'fair', HORSE_PACE)).toBeTruthy();
    s = run(s, { type: 'mount', on: false }); expect(gaitOf(s.player.life, noon, 'farm')).toBe(1);
  });
});
describe('Familie', () => {
  it('ein Kind zieht erst einige Tage nach der Hochzeit ein, mit Wiege', () => {
    const cradle = { c: { id: 'c', kind: 'cradle' as const, x: 13, y: 14, rot: 0 } }, hi: Action = { type: 'welcome', id: 'c', name: 'Mika' };
    expect(() => run(farm({}, { furniture: cradle }), hi)).toThrow('zu früh'); expect(() => run(farm(wed(D - KID_AFTER + 1), { furniture: cradle }), hi)).toThrow('zu früh'); const ready = farm(wed(D - KID_AFTER)); expect(() => run(ready, hi)).toThrow('Wiege');
    const l = lettersFor(ready, noon).find((e) => e.id === 'kid'); expect(l?.items).toEqual({ home_cradle: 1 }); expect(run(ready, { type: 'letter', id: 'kid' }).inventory.home_cradle).toBe(1);
    let s = run({ ...ready, furniture: cradle }, hi); expect(s.player.life.kid).toMatchObject({ name: 'Mika', since: D }); expect(() => run(s, hi)).toThrow('schon'); s = run(s, { type: 'cuddle', who: 'kid' }); expect(s.inventory).toEqual({}); expect(() => run(s, { type: 'cuddle', who: 'kid' })).toThrow('fest gedrückt');
    const old = noon + BABY_DAYS * DAY_MS; expect(isBaby(s.player.life.kid!, D + BABY_DAYS)).toBe(false); s = run(s, { type: 'cuddle', who: 'kid' }, old); expect(s.inventory[kidGift(s.player.life.kid!, D + BABY_DAYS)]).toBe(1);
  });
  it('jedes Kind sieht gültig aus', () => { for (let i = 0; i < 200; i++) expect(AvatarSchema.safeParse(kidLook(i * 7919)).success).toBe(true); });
  it('eine Wiege kann man nicht einfach umsonst aufstellen', () => { expect(() => run(farm(), { type: 'furnish', kind: 'cradle', x: 13, y: 14, rot: 0 })).toThrow('nicht kaufen'); });
  it('der Partnermensch erledigt jeden Morgen etwas, allein passiert nichts', () => {
    const plot = { x: 18, y: 14, crop: 'carrot', progress: 0, at: 0, wetUntil: 0 } as Plot, seen = new Set<string>();
    for (let d = D; d < D + 25; d++) {
      const s = run(farm({ ...wed(d - 1), grown: d - 1 }, { plots: { [key(18, 14)]: { ...plot, at: dayStart(d - 1) } } }), { type: 'dawn' }, six(d)), w = s.player.life.news.what.filter((e) => e.startsWith('mate')); expect(w).toHaveLength(1); seen.add(w[0]);
      if (w[0] === 'mate_water') expect(Object.values(s.plots)[0].wetUntil).toBeGreaterThan(six(d)); if (w[0] === 'mate_food') expect(s.player.life.buff?.kind).toBe('strong'); expect(newsText(w[0], 'Martha')).toContain('Martha');
    }
    expect(seen.has('mate_water')).toBe(true); expect(seen.has('mate_food')).toBe(true); expect(run(farm(), { type: 'dawn' }, six(D)).player.life.news.what.some((e) => e.startsWith('mate'))).toBe(false);
  });
});
