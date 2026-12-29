import { describe, expect, it } from 'vitest';
import {
  applyAction, canPlace, CROPS, DAY_MS, DEFAULT_AVATAR, findPath, isBlocked, isRipe, key, MAP_SIZE, mergePatch, morningOf, wetTill, isDead, endDay, maxEnergy, energyOf, chestOf, BAG_ROOM, ITEM_IDS, occupancy, progressAt,
  realDay, NEW_LIFE, ripeAt, RuleError, SPAWN, starterFarm, weatherOf, type Action, type FarmState, type Plot,
} from '../src';

const dry = (() => { let d = 0; while (weatherOf(d) === 'rain' || weatherOf(d + 1) === 'rain') d++; return d; })();
const rainy = (() => { let d = 0; while (weatherOf(d) !== 'rain') d++; return d; })();
const T = morningOf(dry);
let n = 0;
function fresh(now = T): FarmState {
  const f = starterFarm(now);
  return {
    player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 100, gems: 0, stats: {}, claimed: [], daily: { day: realDay(now), counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: NEW_LIFE, createdAt: now },
    plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])),
    objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory: f.inventory, furniture: {}, bonds: {}, animals: {}, jobs: {},
  };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));
const plot = (o: Partial<Plot>): Plot => ({ x: 0, y: 0, crop: 'potato', progress: 0, at: T, wetUntil: 0, ...o });

describe('Wachstum', () => {
  const night = (d: number) => morningOf(d) + 60_000;
  it('eine Nacht je gegossenem Tag, trocken geht nichts weiter', () => {
    expect(progressAt(plot({ at: night(dry) }), night(dry + 1))).toBe(0); expect(progressAt(plot({ at: night(dry), wetUntil: wetTill(night(dry)) }), night(dry + 1))).toBe(1);
    expect(progressAt(plot({ at: night(dry), wetUntil: wetTill(night(dry)) }), night(dry) + DAY_MS / 2)).toBe(0);
  });
  it('Regen gießt', () => expect(progressAt(plot({ at: night(rainy) }), night(rainy + 1))).toBe(1));
  it('ripeAt passt zu progressAt, wenn jeden Tag gegossen wird', () => {
    let p = plot({ at: night(dry) }); const goal = ripeAt(p, night(dry)); for (let day = dry; night(day) < goal; day++) { expect(isRipe(p, night(day))).toBe(false); p = { ...p, progress: progressAt(p, night(day)), at: night(day), wetUntil: wetTill(night(day)) }; }
    expect(isRipe(p, goal + 1)).toBe(true); expect(progressAt({ ...p, wetUntil: goal * 2 }, goal + DAY_MS * 5)).toBe(CROPS.potato.days);
  });
  it('in der falschen Jahreszeit verwelkt alles', () => { const p = plot({ at: night(28) }); expect(isDead(p, night(29))).toBe(false); expect(isDead(p, night(30))).toBe(true); expect(isRipe({ ...p, progress: 99 }, night(30))).toBe(false); });
});

describe('Aktionen', () => {
  it('säen, warten, ernten, verkaufen', () => {
    let s = run(fresh(), { type: 'plant', x: 6, y: 17, crop: 'wheat' }); s.plots['6,17'] = { ...s.plots['6,17'], wetUntil: T + 30 * DAY_MS };
    expect(s.inventory.seed_wheat).toBe(7);
    expect(() => run(s, { type: 'harvest', x: 6, y: 17 })).toThrow(RuleError);
    s = run(s, { type: 'harvest', x: 6, y: 17 }, T + 20 * DAY_MS);
    expect(s.inventory.wheat).toBe(CROPS.wheat.yield);
    expect(() => run(s, { type: 'sell', item: 'wheat', qty: 3 })).toThrow(RuleError);
    s = run(s, { type: 'sell', item: 'wheat', qty: 2 });
    expect(s.player.coins).toBe(100); expect(s.player.life.bin).toEqual({ wheat: 2 });
    const r = endDay(s, T + DAY_MS / 2, false); s = mergePatch(s, r.patch); expect(s.player.coins).toBe(112); expect(r.report.total).toBe(12); expect(s.player.life.bin).toEqual({});
    expect(s.player.stats).toMatchObject({ plant: 1, harvest: 1, sell: 2, earned: 12 });
  });
  it('Erntekorb erntet 3 x 3', () => {
    let s = fresh();
    for (const x of [6, 7, 8]) s = run(s, { type: 'plant', x, y: 17, crop: 'wheat' }); for (const k in s.plots) s.plots[k] = { ...s.plots[k], wetUntil: T + 30 * DAY_MS };
    expect(run(s, { type: 'harvest', x: 7, y: 18, area: true }, T + 9 * DAY_MS).inventory.wheat).toBe(6);
  });
  it('lehnt Ungültiges ab', () => {
    const s = fresh();
    const bad: Action[] = [
      { type: 'till', x: 0, y: 0 }, { type: 'till', x: 24, y: 21 }, { type: 'till', x: 12, y: 7 }, { type: 'plant', x: 6, y: 17, crop: 'corn' },
      { type: 'place', kind: 'house', x: 16, y: 24, rot: 0 }, { type: 'place', kind: 'well', x: 17, y: 24, rot: 0 }, { type: 'place', kind: 'fountain', x: 17, y: 24, rot: 0 },
      { type: 'buySeed', crop: 'wheat', qty: 999 }, { type: 'remove', id: 'o0' },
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
  it('Arbeit kostet Kraft, Essen und Schlaf bringen sie zurück', () => {
    let s = fresh(); s = run(s, { type: 'water', x: 6, y: 17 }); expect(energyOf(s.player)).toBe(maxEnergy(s.player) - 2);
    s = { ...s, player: { ...s.player, life: { ...s.player.life, energy: 0 } }, inventory: { ...s.inventory, bread: 1 } }; expect(() => run(s, { type: 'water', x: 7, y: 17 })).toThrow('erschöpft');
    s = run(s, { type: 'eat', item: 'bread' }); expect(energyOf(s.player)).toBeGreaterThan(30); expect(() => run(s, { type: 'eat', item: 'wood' })).toThrow('nicht essen');
    expect(endDay(s, T + DAY_MS / 2, false).patch.player!.life.energy).toBe(270); expect(endDay(s, T + DAY_MS / 2, true).patch.player!.life.energy).toBe(135);
  });
  it('Rucksack hat Fächer, Truhen nehmen den Rest', () => {
    const full = Object.fromEntries(ITEM_IDS.slice(0, BAG_ROOM[0]).map((i) => [i, 5])); let s: FarmState = { ...fresh(), inventory: { ...full, wood: 0 } }; s = { ...s, objects: { ...s.objects, w: { id: 'w', kind: 'twigs', x: 20, y: 20, rot: 0 }, c: { id: 'c', kind: 'store_chest', x: 21, y: 20, rot: 0 } } };
    expect(() => run(s, { type: 'cut', id: 'w' })).toThrow('Rucksack ist voll'); const first = ITEM_IDS[0];
    s = run(s, { type: 'stash', chest: 'c', item: first, qty: 5, out: false }); expect(chestOf(s, 'c')).toEqual({ [first]: 5 }); expect(s.inventory[first]).toBe(0); s = run(s, { type: 'cut', id: 'w' }); expect(s.inventory.wood).toBeGreaterThan(0);
    expect(() => run(s, { type: 'stash', chest: 'c', item: first, qty: 1, out: true })).toThrow('voll'); expect(() => run(s, { type: 'remove', id: 'c' })).toThrow('leer'); expect(() => run(s, { type: 'stash', chest: 'o0', item: first, qty: 1, out: true })).toThrow('Truhe');
    s = { ...s, player: { ...s.player, coins: 800 } }; s = run(s, { type: 'upgradeStore' }); expect(s.player).toMatchObject({ coins: 0, store: 1 }); s = run(s, { type: 'stash', chest: 'c', item: first, qty: 5, out: true }); expect(s.player.life.chests).toEqual({}); expect(s.inventory[first]).toBe(5);
  });
  it('Ast und Stein: aufheben, einstecken oder ablegen', () => {
    let s = fresh(); s = { ...s, inventory: {}, objects: { ...s.objects, w: { id: 'w', kind: 'twigs', x: 20, y: 20, rot: 0 }, r: { id: 'r', kind: 'rubble', x: 21, y: 20, rot: 0 } } };
    s = run(s, { type: 'lift', id: 'w', area: 'farm' }); expect(s.objects.w).toBeUndefined(); expect(() => run(s, { type: 'lift', id: 'r', area: 'farm' })).toThrow('schon etwas'); s = run(s, { type: 'pocket' }); expect(s.inventory.wood).toBe(1);
    s = run(s, { type: 'lift', id: 'r', area: 'farm' }); s = run(s, { type: 'letgo', x: 20, y: 20 }); expect(Object.values(s.objects).some((o) => o.kind === 'rubble' && o.x === 20)).toBe(true); expect(s.player.life.held).toBeNull(); expect(() => run(s, { type: 'pocket' })).toThrow();
    expect(() => run(s, { type: 'make', kind: 'store_chest' })).toThrow('fehlt'); s = run({ ...s, inventory: { wood: 20 } }, { type: 'make', kind: 'store_chest' }); expect(s.inventory.home_store_chest).toBe(1);
  });
  it('Tiere streicheln und auf den Arm nehmen', () => {
    let s = fresh(); const a = (id: string, kind: 'chicken' | 'cow') => ({ id, home: 'coop', kind, name: id, food: 0, care: 0, progress: 0, at: T, well: 0 }); s = { ...s, objects: { ...s.objects, coop: { id: 'coop', kind: 'coop', x: 20, y: 20, rot: 0 } }, animals: { h: a('h', 'chicken'), k: a('k', 'cow') } };
    s = run(s, { type: 'pet', home: 'coop', animal: 'h' }); expect(s.animals.h.care).toBeGreaterThan(0); expect(() => run(s, { type: 'pet', home: 'coop', animal: 'h' })).toThrow('gekuschelt'); expect(() => run(s, { type: 'carry', home: 'coop', animal: 'k' })).toThrow('schwer');
    s = run(s, { type: 'carry', home: 'coop', animal: 'h' }); expect(s.player.life.held).toEqual({ animal: 'h' }); s = run(s, { type: 'letgo' }); expect(s.player.life.held).toBeNull();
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
