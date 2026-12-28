import { describe, expect, it } from 'vitest';
import { applyAction, canStow, dayStart, DEFAULT_AVATAR, extraOf, footprint, isWild, key, LAND_PLAN, mergePatch, NEW_LIFE, NEW_TOOLS, NO_DESIGN, objectDef, occupancy, overgrow, pickArea, reachCells, sizeOf, starterFarm, STORY_QUESTS, stored, terrainAt, TOOL_IDS, TOOL_MAX, TOOL_PLAN, TOOLS, WET_MS, wildDef, xpForLevel, type Action, type FarmState, type ToolId, type WildKind } from '../src/index';

const now = dayStart(3); let n = 0; const nid = () => `n${n++}`;
const base = (level = 8): FarmState => {
  const f = starterFarm(now), objects = Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 90000, gems: 0, xp: xpForLevel(level), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 10, life: NEW_LIFE }, objects, plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])), inventory: { wood: 90, stone: 90, ore: 30 }, bonds: {}, animals: {}, jobs: {}, furniture: {} };
};
const farm = (level?: number) => { const s = base(level); return mergePatch(s, overgrow(s, nid)!); };
const run = (s: FarmState, a: Action, t = now) => mergePatch(s, applyAction(s, a, t, nid));
const tools = (s: FarmState, t: Partial<Record<ToolId, number>>): FarmState => ({ ...s, player: { ...s.player, life: { ...s.player.life, tools: { ...NEW_TOOLS, ...t } } } });
const wilds = (s: FarmState) => Object.values(s.objects).filter((o) => isWild(o.kind));
const lay = (s: FarmState, kind: WildKind, x: number, y: number, id = `${kind}${x},${y}`): FarmState => ({ ...s, objects: { ...s.objects, [id]: { id, kind, x, y, rot: 0 } } });

describe('Verwilderte Ecken', () => {
  it('wachsen genau einmal, nur auf freier Wiese und mit Abstand zu allem Gebauten', () => {
    const s = farm(), l = wilds(s); expect(l.length).toBeGreaterThan(20); expect(l.length).toBeLessThanOrEqual(55); expect(overgrow(s, nid)).toBeNull();
    const old = base(), occ = occupancy(old.objects), used = new Set<string>();
    for (const o of l) { const [w, h] = footprint(o.kind, 0); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = key(o.x + i, o.y + j); expect(used.has(k)).toBe(false); used.add(k); expect(terrainAt(o.x + i, o.y + j)).toBe('grass'); expect(occ.has(k) || occ.ground.has(k) || !!old.plots[k]).toBe(false); for (const c of reachCells(o.x + i, o.y + j, 5)) { const q = occ.get(key(c.x, c.y)); expect(q && ['building', 'fence', 'decor'].includes(objectDef(q.kind).category), `${o.kind} ${k}`).toBeFalsy(); } } }
    expect(l.filter((o) => wildDef(o.kind as WildKind).tier === 1).length).toBeGreaterThan(15);
  });
  it('was schon gestaltet ist, bleibt frei, auch hinter Zäunen', () => {
    const s = base(); for (let x = 3; x < 29; x++) for (let y = 3; y < 29; y++) { const k = key(x, y); if (!occupancy(s.objects).has(k) && !s.plots[k] && (x + y) % 3 === 0) s.objects[k] = { id: k, kind: 'bench', x, y, rot: 0 }; }
    expect(Object.keys(overgrow(s, nid)!.objects!)).toHaveLength(0);
    for (const o of wilds(farm())) expect(o.x > 4 && o.x < 12 && o.y > 15 && o.y < 25).toBe(false);
  });
  it('neues Land kommt verwildert dazu, der alte Teil bleibt aufgeräumt', () => {
    let s = farm(20); for (const o of wilds(s)) delete s.objects[o.id];
    for (let i = 0; i < LAND_PLAN.length; i++) { s = { ...s, inventory: { wood: 200, stone: 200, ore: 30 } }; const before = new Set(Object.keys(s.objects)); s = run(s, { type: 'expand', what: 'land' }); const add = wilds(s).filter((o) => !before.has(o.id)); expect(add.length).toBeGreaterThan(12); expect(add.length).toBeLessThanOrEqual(45); expect(s.player.life.wild).toBe(i + 2); for (const o of add) expect(terrainAt(o.x, o.y, 'farm', i)).not.toBe('grass'); }
  });
  it('Freiräumen bringt Material, Erfahrung und zählt mit', () => {
    const s = farm(); let c = s; for (const o of wilds(s).filter((e) => wildDef(e.kind as WildKind).tier === 1)) c = run(c, { type: 'cut', id: o.id });
    expect(c.inventory.wood).toBeGreaterThan(s.inventory.wood); expect(c.inventory.stone).toBeGreaterThan(s.inventory.stone); expect(c.inventory.feed).toBeGreaterThan(5); expect(c.player.xp).toBeGreaterThan(s.player.xp); expect(c.player.stats.clear).toBeGreaterThanOrEqual(STORY_QUESTS.find((q) => q.id === 's_clear')!.goal);
    expect(() => run(c, { type: 'cut', id: wilds(s).find((e) => e.kind === 'weeds')!.id })).toThrow('schon weggeräumt'); expect(() => run(s, { type: 'cut', id: Object.values(s.objects).find((o) => o.kind === 'house')!.id })).toThrow('schon weggeräumt');
  });
  it('große Brocken brauchen Kupfer, ein volles Lager hält auf', () => {
    const s = lay(lay(base(), 'trunk', 24, 4), 'crag', 24, 26); expect(() => run(s, { type: 'cut', id: 'trunk24,4' })).toThrow('Axt aus Kupfer'); expect(() => run(s, { type: 'cut', id: 'crag24,26' })).toThrow('Spitzhacke aus Kupfer');
    const t = tools(s, { axe: 2, pick: 2 }); expect(run(t, { type: 'cut', id: 'trunk24,4' }).inventory.wood).toBeGreaterThanOrEqual(97); expect(run(t, { type: 'cut', id: 'crag24,26' }).inventory.ore).toBeGreaterThan(30);
    const full = { ...t, inventory: { wheat: 99999 } }; expect(() => run(full, { type: 'cut', id: 'trunk24,4' })).toThrow('Lager ist voll');
  });
  it('lässt sich nicht verschieben, einlagern, kaufen oder überbauen', () => {
    const s = lay(base(), 'weeds', 24, 5), id = 'weeds24,5', design = (d: object): Action => ({ type: 'design', ...NO_DESIGN, ...d }) as Action;
    expect(() => run(s, design({ move: [{ id, x: 25, y: 5, rot: 0 }] }))).toThrow('mit der Hand'); expect(() => run(s, design({ stow: [id] }))).toThrow('nicht einlagern'); expect(() => run(s, design({ add: [{ kind: 'weeds', x: 25, y: 5, rot: 0 }] }))).toThrow('von ganz allein');
    expect(() => run(s, { type: 'place', kind: 'weeds', x: 25, y: 5, rot: 0 })).toThrow('von ganz allein'); expect(() => run(s, { type: 'remove', id })).toThrow('mit der Hand'); expect(() => run(s, { type: 'move', id, x: 25, y: 5, rot: 0 })).toThrow('mit der Hand');
    expect(() => run(s, design({ add: [{ kind: 'barrel', x: 24, y: 5, rot: 0 }] }))).toThrow('kein Platz'); expect(() => run(s, { type: 'till', x: 24, y: 5 })).toThrow('wuchert'); expect(canStow(s, s.objects[id])).toBe(false); expect(pickArea(s, { x: 24, y: 5 }, { x: 24, y: 5 }).ids).toHaveLength(0);
  });
});
describe('Werkzeuge', () => {
  const s = base();
  it('Oskar verbessert Stufe für Stufe gegen Münzen und Material', () => {
    let c: FarmState = { ...s, inventory: { wood: 93, stone: 93, ore: 26 }, player: { ...s.player, xp: xpForLevel(10), coins: 5900 } }; for (const p of TOOL_PLAN) { void p; c = run(c, { type: 'upgradeTool', tool: 'hoe' }); }
    expect(c.player.life.tools).toEqual({ ...NEW_TOOLS, hoe: TOOL_MAX }); expect(c.player.coins).toBe(0); expect(c.inventory).toMatchObject({ wood: 0, stone: 0, ore: 0 }); expect(c.player.stats.tool).toBe(3); expect(() => run(c, { type: 'upgradeTool', tool: 'hoe' })).toThrow('Besser geht es nicht');
    expect(NEW_LIFE.tools).toEqual(NEW_TOOLS); expect(() => run({ ...s, player: { ...s.player, xp: 0 } }, { type: 'upgradeTool', tool: 'can' })).toThrow('Stufe 2'); expect(() => run({ ...s, inventory: { wood: 8 } }, { type: 'upgradeTool', tool: 'can' })).toThrow('Stein'); expect(() => run({ ...s, player: { ...s.player, coins: 199 } }, { type: 'upgradeTool', tool: 'can' })).toThrow('Münzen');
  });
  it('größer als die Stufe arbeitet kein Werkzeug', () => {
    for (const a of [{ type: 'till', x: 24, y: 9, size: 2 }, { type: 'water', x: 6, y: 17, size: 3 }, { type: 'harvest', x: 6, y: 17, size: 3 }] as Action[]) expect(() => run(s, a)).toThrow('bessere');
    for (const t of TOOL_IDS) { expect(TOOLS[t].size[0]).toBe(1); for (let i = 1; i < 4; i++) expect(TOOLS[t].size[i]).toBeGreaterThanOrEqual(TOOLS[t].size[i - 1]); expect(sizeOf(s.player, t)).toBe(1); }
    for (const k of [1, 2, 3, 5]) expect(new Set(reachCells(9, 9, k).map((c) => key(c.x, c.y))).size).toBe(k * k);
  });
  it('Hacken achtet auf die Feldgrenze, Gold gießt gleich mit', () => {
    const empty = { ...s, plots: {}, objects: {} }, a = run(tools(empty, { hoe: 3 }), { type: 'till', x: 20, y: 10, size: 3 }); expect(Object.keys(a.plots)).toHaveLength(9); expect(a.player.stats.till).toBe(9); expect(Object.values(a.plots)[0].wetUntil).toBe(0);
    expect(Object.values(run(tools(empty, { hoe: 4 }), { type: 'till', x: 20, y: 10, size: 3 }).plots).every((p) => p.wetUntil === now + WET_MS)).toBe(true);
    const low = tools({ ...empty, player: { ...s.player, xp: 0 }, plots: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [key(5 + i, 5), { x: 5 + i, y: 5, crop: null, progress: 0, at: now, wetUntil: 0 }])) }, { hoe: 3 }); expect(Object.keys(run(low, { type: 'till', x: 20, y: 10, size: 3 }).plots)).toHaveLength(16);
  });
  it('Gießen und Ernten auf größerer Fläche, Gold wirkt länger und bringt mehr', () => {
    const plots = Object.fromEntries(Array.from({ length: 25 }, (_, i) => { const x = 8 + (i % 5), y = 8 + Math.floor(i / 5); return [key(x, y), { x, y, crop: 'wheat' as const, progress: 1e9, at: now, wetUntil: 0 }]; })), f = { ...s, plots };
    const w = run(tools(f, { can: 4 }), { type: 'water', x: 10, y: 10, size: 5 }); expect(Object.values(w.plots).every((p) => p.wetUntil === now + 2 * WET_MS)).toBe(true); expect(w.player.stats.water).toBe(25);
    const one = run(tools(f, { can: 4 }), { type: 'water', x: 10, y: 10 }); expect(Object.values(one.plots).filter((p) => p.wetUntil)).toHaveLength(1);
    const steel = run(tools(f, { sickle: 3 }), { type: 'harvest', x: 10, y: 10, size: 5 }), gold = run(tools(f, { sickle: 4 }), { type: 'harvest', x: 10, y: 10, size: 5 }); expect(steel.player.stats.harvest).toBe(25); expect(gold.inventory.wheat).toBe(steel.inventory.wheat + 8);
    const basket = run(f, { type: 'harvest', x: 10, y: 10, area: true }); expect(basket.player.stats.harvest).toBe(9);
  });
  it('eine bessere Sichel mäht Unkraut im Umkreis, Axt und Spitzhacke bringen überall mehr', () => {
    let f = base(); for (let i = 0; i < 3; i++) f = lay(f, 'weeds', 23 + i, 5); f = lay(f, 'twigs', 24, 6);
    const c = run(tools(f, { sickle: 2 }), { type: 'cut', id: 'weeds24,5', size: 3 }); expect(wilds(c).map((o) => o.kind)).toEqual(['twigs']); expect(c.player.stats.clear).toBe(3); expect(wilds(run(f, { type: 'cut', id: 'weeds24,5' }))).toHaveLength(3);
    const p = tools(f, { axe: 3, pick: 4 }).player; expect([extraOf(p, 'wood'), extraOf(p, 'stone'), extraOf(p, 'ore'), extraOf(p, 'berry')]).toEqual([2, 3, 2, 0]); expect(stored(c.inventory)).toBeGreaterThan(stored(f.inventory));
  });
});
