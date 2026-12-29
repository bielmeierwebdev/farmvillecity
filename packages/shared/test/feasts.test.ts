import { describe, expect, it } from 'vitest';
import * as F from '../src';
import { applyAction, DEFAULT_AVATAR, feastAt, feastFinds, feastOn, feastReach, feastSpots, FEASTS, mergePatch, NEW_LIFE, NPC_IDS, npcAt, RuleError, starterFarm, type Action, type FarmState, type FeastKind } from '../src';

let ids = 0; const newId = () => `n${ids++}`, H = F.DAY_MS / 24, YEAR = F.DAYS_PER_SEASON * 4;
const farm = Object.fromEntries(starterFarm(0).objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
const known = Object.fromEntries(NPC_IDS.map((n) => [n, { ...F.NO_BOND, memories: { 'met:first': { kind: 'met', ref: 'first', value: '', count: 1, at: 1 } } }])) as FarmState['bonds'];
const fresh = (o: Partial<FarmState> = {}, coins = 1000): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: 2, life: NEW_LIFE }, plots: {}, objects: farm, inventory: {}, bonds: known, animals: {}, jobs: {}, furniture: {}, ...o });
const run = (s: FarmState, a: Action, now: number) => mergePatch(s, applyAction(s, a, now, newId));
const all = Array.from({ length: YEAR * 2 }, (_, d) => feastOn(d)).filter((e) => !!e), first = (k: FeastKind) => all.find((e) => e.def.kind === k)!;

describe('Stadtfeste', () => {
  it('gibt es vier je Jahreszeit, an festen Tagen, immer trocken und jede Art einmal', () => {
    expect(all).toHaveLength(32); expect(new Set(all.map((e) => e.key)).size).toBe(32);
    for (const e of all) { expect(['rain', 'snow']).not.toContain(F.weatherOf(e.day)); expect(feastAt(e.start)?.key).toBe(e.key); expect(feastAt(e.end)).toBeNull(); expect(feastAt(e.start - 1)).toBeNull(); expect(F.nextFeast(e.start - H).key).toBe(e.key); }
    for (const l of Object.values(FEASTS)) expect(new Set(l.map((d) => d.kind)).size).toBe(4);
  });
  it('das ganze Dorf kommt, steht auf eigenen, erreichbaren Plätzen und ist ansprechbar', () => {
    for (const e of all) {
      const spots = feastSpots(e), firsts = NPC_IDS.map((n) => spots[n][0]); expect(new Set(firsts.map((p) => `${p.x},${p.y}`)).size, e.key).toBe(NPC_IDS.length);
      for (const n of NPC_IDS) {
        for (const p of spots[n]) { expect(feastReach(e.def.area, p), `${e.key} ${n}`).toBe(true); expect(Math.hypot(p.x - e.def.at.x, p.y - e.def.at.y), `${e.key} ${n}`).toBeLessThan(13); }
        for (const mate of [false, true]) { const at = npcAt(n, e.start + 1.2 * H, farm, mate); expect(at.area, `${e.key} ${n}`).toBe(e.def.area); expect(at.inside).toBe(false); }
        expect(npcAt(n, e.end + 1.5 * H, farm).text).not.toBe(spots[n][0].text);
      }
    }
  });
  it('versteckt acht Dinge offen und erreichbar, jedes Mal woanders', () => {
    const l = all.filter((e) => e.def.kind === 'hunt'); expect(l).toHaveLength(8);
    for (const e of l) { const f = feastFinds(e); expect(f, e.key).toHaveLength(8); expect(new Set(f.map((p) => `${p.x},${p.y}`)).size).toBe(8); for (const p of f) expect(feastReach(e.def.area, p)).toBe(true); }
    expect(feastFinds(l[0])).not.toEqual(feastFinds(l[4]));
  });
  it('Suche: jedes Fundstück zählt einmal, das Willkommen auch, alle acht geben einen Preis', () => {
    const e = first('hunt'), t = e.start + H; let s = run(fresh(), { type: 'feastFind', n: 0 }, t); expect(s.player.coins).toBe(1000 + F.FEAST_JOIN.coins + F.FIND_COINS); expect(s.player.stats.feast).toBe(1); expect(s.bonds.ben!.points).toBe(F.FEAST_JOIN.points);
    expect(() => run(s, { type: 'feastFind', n: 0 }, t)).toThrow('schon gefunden'); for (let n = 1; n < 8; n++) s = run(s, { type: 'feastFind', n }, t);
    expect(s.player.life.marks).toBe(F.FEAST_JOIN.marks + 8 + F.FIND_ALL.marks); expect(s.player.gems).toBe(F.FEAST_JOIN.gems + F.FIND_ALL.gems); expect(s.player.stats.feast).toBe(1);
    expect(() => run(s, { type: 'feastFind', n: 1 }, e.end)).toThrow('vorbei'); const again = all.filter((q) => q.def.kind === 'hunt')[1]; expect(run(s, { type: 'feastFind', n: 0 }, again.start).player.stats.feast).toBe(2);
  });
  it('Tanz: erst auffordern, dann tanzen, jede Person einmal und höchstens drei', () => {
    const e = first('dance'), t = e.start + H; let s = fresh(); expect(() => run(s, { type: 'feastDance', npc: 'emma', stars: 3 }, t)).toThrow('So schnell');
    s = run(s, { type: 'feastDance', npc: 'emma' }, t); expect(() => run(s, { type: 'feastDance', npc: 'emma', stars: 3 }, t + 500)).toThrow('So schnell'); expect(() => run(s, { type: 'feastDance', npc: 'ben', stars: 3 }, t + 20_000)).toThrow('So schnell');
    s = run(s, { type: 'feastDance', npc: 'emma', stars: 3 }, t + 30_000); expect(s.player.life.feast.danced).toEqual(['emma']); expect(s.bonds.emma!.points).toBe(F.FEAST_JOIN.points + 35); expect(() => run(s, { type: 'feastDance', npc: 'emma' }, t + 31_000)).toThrow('schon getanzt');
    for (const npc of ['ben', 'finn'] as const) { s = run(s, { type: 'feastDance', npc }, t + 31_000); s = run(s, { type: 'feastDance', npc, stars: 1 }, t + 61_000); } expect(() => run(s, { type: 'feastDance', npc: 'clara' }, t + 70_000)).toThrow('Füße');
    expect(() => run(fresh({ bonds: {} }), { type: 'feastDance', npc: 'emma' }, t)).toThrow('kennen');
  });
  it('Topf: eine Zutat je Fest, je feiner, desto mehr Freude', () => {
    const e = first('pot'), t = e.start + H, s = fresh({ inventory: { wheat: 1, bread: 1, apple_pie: 1, wood: 5 } }), a = run(s, { type: 'feastPot', item: 'wheat' }, t), b = run(s, { type: 'feastPot', item: 'apple_pie' }, t);
    expect(a.inventory.wheat).toBe(0); expect(b.bonds.clara!.points).toBeGreaterThan(a.bonds.clara!.points); expect(() => run(a, { type: 'feastPot', item: 'bread' }, t)).toThrow('schon etwas'); expect(() => run(s, { type: 'feastPot', item: 'wood' }, t)).toThrow('niemand essen'); expect(() => run(s, { type: 'feastPot', item: 'egg' }, t)).toThrow('fehlt');
    for (const q of all.filter((x) => x.def.kind === 'pot')) expect(F.potOf(q.def), q.def.name).toBeDefined();
  });
  it('Angelfest: nur Fische vom Festplatz zählen, Preise kommen von selbst', () => {
    const e = first('catch'), { area } = e.def, spot = feastSpots(e).ben[0], w = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => ({ x: spot.x + i, y: spot.y + j })).find((p) => F.terrainAt(p.x, p.y, area) === 'water')!;
    let s = fresh(), t = e.start + 1000; const pull = (ar: typeof area | 'farm') => { s = run(s, { type: 'cast', area: ar as typeof area, ...w }, t); const b = s.player.life.cast!.bite!; t = b.at + 500; s = run(s, { type: 'reel' }, t); t += 4000 * F.PACE; s = run(s, { type: 'land', won: true }, t); };
    for (let i = 0; i < 6; i++) pull(area); expect(s.player.life.feast.fish).toBe(6); expect(s.player.gems).toBe(F.FEAST_JOIN.gems + 2); expect(s.player.life.marks).toBeGreaterThanOrEqual(F.FEAST_JOIN.marks + 12);
    t = e.end + 1000; pull(area); expect(s.player.life.feast.fish).toBe(6);
    const r = F.feastRivals(e, e.end); expect(r[0][0]).toBe('ben'); expect(F.feastRivals(e, e.start).every(([, n]) => n === 0)).toBe(true);
  });
});

describe('Talversand', () => {
  const noon = F.dayStart(50) + 12 * H;
  it('hat gültige Artikel, vier Angebote am Tag und ist nie eine Geldquelle', () => {
    expect(new Set(F.ARTICLES.map((a) => a.id)).size).toBe(F.ARTICLES.length); for (const [t] of F.ORDER_TABS) expect(F.ARTICLES.filter((a) => a.tab === t).length, t).toBeGreaterThan(5);
    for (let d = 0; d < 60; d++) expect(new Set(F.dealsOf(d)).size).toBe(4);
    for (const a of F.ARTICLES) { const best = Math.max(1, Math.floor(a.price * 0.8)), back = F.isItem(a.stock) ? F.itemDef(a.stock).sellPrice : a.kind ? Math.floor(a.price / 2) : 0; expect(best, a.id).toBeGreaterThanOrEqual(back); }
  });
  it('kostet sofort, kommt morgens mit Finn und lässt sich erst dann auspacken', () => {
    const a: Action = { type: 'order', lines: [['s_wheat', 5], ['g_wood', 10], ['o_chair', 1]], ship: 'normal' }; let s = run(fresh(), a, noon); const [o] = s.player.life.orders;
    expect(s.player.coins).toBe(1000 - o.cost); expect(F.gameTime(o.at)).toMatchObject({ dayIndex: 51, hour: 7, minute: 30 }); expect(() => run(s, { type: 'unpack' }, o.at - 1)).toThrow('kein Paket');
    s = run(s, { type: 'unpack' }, o.at); expect(s.inventory).toMatchObject({ [F.seedId('wheat')]: 5, wood: 10, [F.boxKey('chair')]: 1 }); expect(s.player.life.orders).toEqual([]);
    expect(F.arrivesAt(F.dayStart(50) + 2 * H, 'normal')).toBe(F.dayStart(50) + 7.5 * H); expect(F.arrivesAt(noon, 'express')).toBe(noon + 4 * H);
  });
  it('weist zu viele, zu teure, doppelte und erfundene Bestellungen ab, volles Lager lässt das Paket stehen', () => {
    const one: Action = { type: 'order', lines: [['g_wood', 50]], ship: 'normal' }; let s = fresh({}, 90_000); for (let i = 0; i < F.MAX_ORDERS; i++) s = run(s, one, noon); expect(() => run(s, one, noon)).toThrow('Mehr als');
    expect(() => run(fresh({}, 10), one, noon)).toThrow('Münzen'); expect(() => run(fresh(), { type: 'order', lines: [['g_wood', 1], ['g_wood', 1]], ship: 'normal' }, noon)).toThrow(RuleError); expect(() => run(fresh(), { type: 'order', lines: [['o_house', 1]], ship: 'normal' }, noon)).toThrow('Artikel');
    const later = noon + F.DAY_MS, full = { ...s, inventory: Object.fromEntries(F.ITEM_IDS.filter((i) => i !== 'wood').map((i) => [i, 1])) }; expect(() => run(full, { type: 'unpack' }, later)).toThrow(RuleError); expect(run(s, { type: 'unpack' }, later).inventory.wood).toBe(50 * F.MAX_ORDERS);
  });
  it('das Paket steht frei neben der Haustür', () => { const p = F.parcelSpot(farm), g = F.farmGround(farm); expect(F.isBlocked(F.occupancy(farm), p.x, p.y)).toBe(false); expect(Math.hypot(p.x - g.door.x, p.y - g.door.y)).toBeLessThan(3); expect(p).not.toEqual(g.door); });
});
