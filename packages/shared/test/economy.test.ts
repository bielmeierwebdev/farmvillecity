import { describe, expect, it } from 'vitest';
import {
  animalAt, applyAction, ANIMALS, CARE_MS, CROPS, dayStart, DEFAULT_AVATAR, FEED_PRICE, FOOD_MS, isBlocked, itemDef, jobsAt, key, MAP_SIZE, mergePatch, moodOf, occupancy, realDay, NEW_LIFE, RECIPE_IDS, recipe, RuleError, settle,
  starterFarm, stored, storePrice, storeRoom, xpForLevel, yardOf, type Action, type Animal, type FarmState, type ItemId,
} from '../src';

const T = dayStart(0), MIN = 60_000, H = 60 * MIN;
let n = 0;
function fresh(level = 6, inventory: Record<string, number> = {}): FarmState {
  const f = starterFarm(T);
  return {
    player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 5000, gems: 0, xp: xpForLevel(level), stats: {}, claimed: [], daily: { day: realDay(T), counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: NEW_LIFE, createdAt: T },
    plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])), objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory, furniture: {}, bonds: {}, animals: {}, jobs: {},
  };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));
const built = (s: FarmState, kind: 'coop' | 'shed' | 'mill' | 'oven', x = 16, y = 24): [FarmState, string] => { const next = run(s, { type: 'place', kind, x, y, rot: 0 }); return [next, Object.values(next.objects).find((o) => o.kind === kind)!.id]; };
const one = (s: FarmState) => Object.values(s.animals)[0];

describe('Tiere', () => {
  it('brauchen Futter, geben Ertrag und danken gute Pflege', () => {
    let [s, home] = built(fresh(6, { feed: 10 }), 'coop');
    s = run(s, { type: 'buyAnimal', home, kind: 'chicken' });
    expect(() => run(s, { type: 'collect', home }, T + 14 * MIN)).toThrow(RuleError);
    s = run(s, { type: 'collect', home }, T + 15 * MIN);
    expect(s.inventory.egg).toBe(2); // zufrieden: ein Ei mehr
    expect(() => run(s, { type: 'collect', home }, T + 15 * MIN)).toThrow(RuleError);
    expect(() => run(s, { type: 'feed', home }, T + 15 * MIN)).toThrow('satt');
    const late = T + 13 * H, m = moodOf(one(s), late);
    expect(m).toMatchObject({ food: 0, care: 0, ready: true, hungry: true, dirty: true });
    const c = run(s, { type: 'collect', home }, late); expect(c.inventory.egg).toBe(3); // unzufrieden: nur eines
    const fed = run(run(c, { type: 'feed', home }, late), { type: 'brush', home }, late);
    expect(fed.inventory.feed).toBe(8); expect(moodOf(one(fed), late).joy).toBe(1);
  });
  it('hungrig geht es nicht weiter, und Zwischenstände ändern das Ergebnis nicht', () => {
    const a: Animal = { id: 'a', home: 'h', kind: 'pig', name: 'A', food: 30 * MIN, care: CARE_MS, progress: 0, well: 0, at: T };
    expect(settle(a, T + 5 * H).progress).toBe(30 * MIN); expect(moodOf(a, T).readyAt).toBeNull();
    let b: Animal = { ...a, food: FOOD_MS }; const whole = settle(b, T + 80 * MIN); for (let i = 1; i <= 80; i++) b = settle(b, T + i * MIN);
    expect(b).toEqual(whole); expect(settle(whole, T).at).toBe(whole.at); // Zeit läuft nie rückwärts
  });
  it('wohnen im passenden Stall und haben begrenzt Platz', () => {
    let [s, home] = built(fresh(), 'coop');
    expect(() => run(s, { type: 'buyAnimal', home, kind: 'cow' })).toThrow(RuleError); expect(() => run(s, { type: 'buyAnimal', home: 'o0', kind: 'chicken' })).toThrow(RuleError);
    expect(() => run({ ...s, player: { ...s.player, xp: 0 } }, { type: 'buyAnimal', home, kind: 'chicken' })).toThrow('Stufe 2');
    for (let i = 0; i < 4; i++) s = run(s, { type: 'buyAnimal', home, kind: 'chicken' }, T + i);
    expect(new Set(Object.values(s.animals).map((a) => a.name)).size).toBe(4);
    expect(() => run(s, { type: 'buyAnimal', home, kind: 'chicken' })).toThrow('kein Platz');
    expect(() => run(s, { type: 'remove', id: home })).toThrow('wohnen');
    for (const a of Object.values(s.animals)) s = run(s, { type: 'sellAnimal', home, animal: a.id });
    expect(run(s, { type: 'remove', id: home }).objects[home]).toBeUndefined();
  });
  it('bleiben im Auslauf und stehen für alle an derselben Stelle', () => {
    const [s, home] = built(fresh(), 'coop'), occ = occupancy(s.objects), yard = yardOf(occ, s.objects[home], s.plots), inside = new Set(yard.map((p) => key(p.x, p.y)));
    expect(yard.length).toBeGreaterThan(8);
    // Ein Zaun direkt vor dem Tor sperrt niemanden ein
    const { x, y } = s.objects[home], fenced = { ...s.objects, ...Object.fromEntries([0, 1, 2].map((i) => [`z${i}`, { id: `z${i}`, kind: 'fence' as const, x: x + i, y: y + 2, rot: 0 }])) };
    expect(yardOf(occupancy(fenced), s.objects[home], s.plots).length).toBeGreaterThan(8);
    let last: { x: number; y: number } | null = null, jump = 0;
    for (let t = T; t < T + 20 * MIN; t += 250) {
      const p = animalAt({ id: 'abc', kind: 'chicken' }, t, yard, false)!;
      expect(isBlocked(occ, Math.floor(p.x), Math.floor(p.y))).toBe(false); expect(inside.has(key(Math.floor(p.x), Math.floor(p.y)))).toBe(true);
      if (last) jump = Math.max(jump, Math.hypot(p.x - last.x, p.y - last.y)); last = p;
    }
    expect(jump).toBeLessThan(0.6); expect(MAP_SIZE).toBeGreaterThan(0);
  });
});
describe('Betriebe und Lager', () => {
  it('arbeiten der Reihe nach, auch wenn niemand da ist', () => {
    let [s, at] = built(fresh(6, { wheat: 9 }), 'mill');
    for (let i = 0; i < 4; i++) s = run(s, { type: 'craft', at, recipe: 'flour' });
    expect(s.inventory.wheat).toBe(1); expect(jobsAt(s.jobs, at).map((j) => (j.end - T) / MIN)).toEqual([2, 4, 6, 8]);
    expect(() => run({ ...s, inventory: { wheat: 9 } }, { type: 'craft', at, recipe: 'flour' })).toThrow('belegt');
    expect(() => run(s, { type: 'fetch', at }, T + MIN)).toThrow(RuleError); expect(() => run(s, { type: 'remove', id: at })).toThrow(RuleError);
    s = run(s, { type: 'fetch', at }, T + 5 * MIN); expect(s.inventory.flour).toBe(2);
    expect(() => run(s, { type: 'craft', at, recipe: 'bread' })).toThrow('nicht hergestellt');
    s = run(s, { type: 'fetch', at }, T + H); expect(s.inventory.flour).toBe(4); expect(s.jobs).toEqual({});
  });
  it('ein volles Lager nimmt nichts mehr auf, verliert aber nichts', () => {
    let s = fresh(6, { wheat: storeRoom(0) - 2, seed_wheat: 5 });
    for (const x of [6, 7]) s = run(s, { type: 'plant', x, y: 17, crop: 'wheat' });
    s = run(s, { type: 'harvest', x: 6, y: 17, area: true }, T + 5 * MIN);
    expect(stored(s.inventory)).toBe(storeRoom(0)); expect(s.plots['7,17'].crop).toBe('wheat');
    expect(() => run(s, { type: 'harvest', x: 7, y: 17 }, T + 5 * MIN)).toThrow('voll'); expect(() => run(s, { type: 'buyFeed', qty: 1 })).toThrow('voll');
    const up = run(s, { type: 'upgradeStore' }); expect(s.player.coins - up.player.coins).toBe(storePrice(0));
    expect(run(up, { type: 'harvest', x: 7, y: 17 }, T + 5 * MIN).inventory.wheat).toBe(storeRoom(0) + 2);
    // Ein alter Spielstand über der Grenze darf weiter verkaufen
    expect(run(fresh(6, { wheat: 400 }), { type: 'sell', item: 'wheat', qty: 10 }).inventory.wheat).toBe(390);
  });
  it('Verarbeiten lohnt sich, Kaufen und Weiterverkaufen nicht', () => {
    for (const r of RECIPE_IDS) {
      const d = recipe(r), value = (i: string) => (i === 'feed' ? FEED_PRICE : itemDef(i as ItemId).sellPrice), cost = Object.entries(d.needs).reduce((k, [i, q]) => k + value(i) * q!, 0);
      expect(value(d.makes) * d.qty, r).toBeGreaterThan(cost); expect(d.level).toBeGreaterThanOrEqual(1);
    }
    expect(FEED_PRICE).toBeGreaterThan(itemDef('feed').sellPrice);
    // Futter kostet weniger, als ein sattes Tier in dieser Zeit einbringt
    for (const a of Object.values(ANIMALS)) expect((FOOD_MS / (a.minutes * MIN)) * itemDef(a.product).sellPrice).toBeGreaterThan(a.feed * FEED_PRICE * 2);
    expect(CROPS.wheat.sellPrice * 2).toBeLessThan(itemDef('flour').sellPrice);
  });
});
