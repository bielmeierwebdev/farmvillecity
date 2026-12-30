import { canTurn, defaultHome, furnKind, HOME_ROOMS, homeArts, roomById, turned, type Placed } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, homeFurn, homeItems, homeReach, homeSeats, homeSpots, misfit, newSave, readSave, wakeSpot, type Args, type Command, type CommandType, type SaveState } from '../src';

const start = (tier = 1): SaveState => { const s = newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.1); s.farm.buildings.haus = tier; return s; };
const run = <K extends CommandType>(s: SaveState, type: K, args: Args<K>) => applyCommand(s, { type, at: 10, ...args } as unknown as Command, () => 0.5).state;
const find = (s: SaveState, room: string, a: string) => homeItems(s, room).findIndex((p) => p.a.startsWith(a));
describe('Möbel im eigenen Haus', () => {
  it.each(HOME_ROOMS)('%s: jedes Möbel passt an seinen ersten Platz', (room) => { const l = defaultHome(room), bad = l.map((p, i) => [p.a, p.x * 2 === Math.round(p.x * 2) ? misfit(room, l, i, p) : misfit(room, l, i, { ...p, x: Math.round(p.x * 2) / 2 })]).filter((q) => q[1]); expect(bad).toEqual([]); });
  it.each(HOME_ROOMS)('%s: man wacht neben dem Bett auf', (room) => { const s = start(HOME_ROOMS.indexOf(room) + 1), [x, y] = wakeSpot(s, room), b = roomById.get(room)!.furn.find((f) => f.use === 'bett')!; expect(homeReach(s, room, x, y)).toBe(true); expect([x, y]).toEqual([b.x + b.w, b.y]); });
  it('verschiebt, dreht, lagert ein und stellt wieder auf, ohne dass etwas verloren geht', () => {
    let s = start(); const all = (q: SaveState) => [...homeItems(q, 'haus').map((p) => p.a.replace(/-[vhlr]\//, '/')), ...q.farm.home.store.map((a) => a.replace(/-[vhlr]\//, '/'))].sort(), before = all(s), i = find(s, 'haus', 'zimmerpflanze/busch');
    s = run(s, 'furnMove', { i, x: 2, y: 5, turn: 0 }); expect(homeItems(s, 'haus')[i]).toEqual({ a: 'zimmerpflanze/busch', x: 2, y: 5 });
    const c = find(s, 'haus', 'stuhl-r'), old = homeItems(s, 'haus')[c]!; s = run(s, 'furnMove', { i: c, x: old.x, y: old.y, turn: 1 }); expect(homeItems(s, 'haus')[c]!.a).toBe('stuhl-v/kiefer'); expect(homeSeats(s, 'haus')).toContainEqual([old.x, old.y, 'down']);
    s = run(s, 'furnStore', { i }); expect(s.farm.home.store).toEqual(['zimmerpflanze/busch']); s = run(s, 'furnPlace', { k: 0, x: 1, y: 5, turn: 0 }); expect(s.farm.home.store).toEqual([]); expect(all(s)).toEqual(before); expect(readSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('sagt, warum etwas nicht geht', () => {
    const s = start(), i = find(s, 'haus', 'zimmerpflanze/busch'), rug = find(s, 'haus', 'teppich'), pic = find(s, 'haus', 'bild'), bed = find(s, 'haus', 'bett');
    expect(() => run(s, 'furnMove', { i, x: 7, y: 4, turn: 0 })).toThrow('schon etwas'); expect(() => run(s, 'furnMove', { i, x: 4, y: 5, turn: 0 })).toThrow('Haustür'); expect(() => run(s, 'furnMove', { i, x: 30, y: 5, turn: 0 })).toThrow('kein Platz'); expect(() => run(s, 'furnMove', { i, x: 2.5, y: 5, turn: 0 })).toThrow('kein Platz');
    expect(() => run(s, 'furnMove', { i: rug, x: 8, y: 1, turn: 0 })).toThrow('kein Platz'); expect(() => run(s, 'furnMove', { i: pic, x: 5, y: 2, turn: 0 })).toThrow('Wand'); expect(() => run(s, 'furnMove', { i: pic, x: 9, y: -1, turn: 0 })).toThrow('hängt schon'); expect(() => run(s, 'furnStore', { i: bed })).toThrow('Bett muss'); expect(() => run(s, 'furnMove', { i: 99, x: 1, y: 1, turn: 0 })).toThrow('nicht mehr'); expect(() => run(s, 'furnPlace', { k: 0, x: 1, y: 1, turn: 0 })).toThrow('Lager');
    const b = start(3); expect(misfit('haus3', homeItems(b, 'haus3'), -1, { a: 'korb', x: 11, y: 1 })).toMatch('Kinderbett');
  });
  it('lässt niemanden das Bett zustellen', () => { let s = start(); const spots = [[2, 1], [2, 2], [1, 3], [0, 3]] as const, stuff = ['nachttisch', 'kiste', 'zimmerpflanze/busch', 'zimmerpflanze/blume']; const go = () => { for (const [n, a] of stuff.entries()) s = run(s, 'furnMove', { i: find(s, 'haus', a), x: spots[n]![0], y: spots[n]![1], turn: 0 }); }; expect(go).toThrow('Bett'); });
  it('legt beim Ausbau alles Alte ins Lager', () => {
    let s = start(); s = run(s, 'furnStore', { i: find(s, 'haus', 'kiste') }); const n = homeItems(s, 'haus').length + 1; s.farm.site = { id: 'haus', days: 1 }; const t = run(s, 'sleep', { collapsed: false }); expect(t.farm.buildings.haus).toBe(2); expect(t.farm.home.store).toHaveLength(n); expect(t.farm.home.rooms).toEqual({}); expect(homeFurn(t, 'haus2').some((f) => f.use === 'kueche')).toBe(true);
    // Das alte Bett passt auch im neuen Haus
    const l = t.farm.home.store.findIndex((a) => a.startsWith('bett')); expect(run(t, 'furnPlace', { k: l, x: 7, y: 5, turn: 0 }).farm.home.store).toHaveLength(n - 1);
  });
  it('findet nach dem Umräumen neue Plätze für die Familie', () => { let s = start(3); const want = roomById.get('haus3')!.kids!, i = find(s, 'haus3', 'korb'); s = run(s, 'furnMove', { i, x: want[0]![0], y: want[0]![1], turn: 0 }); const got = homeSpots(s, 'haus3', want); expect(new Set(got.map(String)).size).toBe(2); expect(got[0]).not.toEqual(want[0]); for (const [x, y] of got) expect(homeReach(s, 'haus3', x, y)).toBe(true); });
  it('hebt alte Spielstände an', () => { const s = JSON.parse(JSON.stringify(start())) as Record<string, unknown> & { farm: { home?: unknown } }; delete s.farm.home; s.version = 4; expect(readSave(s).farm.home).toEqual({ rooms: {}, store: [] }); });
  it('hält auch tausend zufällige Umzüge aus', () => {
    let s = start(3), seed = 7; const r = (n: number) => { seed = (seed * 16807) % 2147483647; return seed % n; }, total = defaultHome('haus3').length; let done = 0; for (let n = 0; n < 1000; n++) { const l = homeItems(s, 'haus3'), st = s.farm.home.store; try { const wall = (a: string) => (furnKind(a) === 'wand' ? 2 : 1); if (r(5) === 0 && l.length) s = run(s, 'furnStore', { i: r(l.length) }); else if (st.length && r(2)) { const k = r(st.length); s = run(s, 'furnPlace', { k, x: r(36) / wall(st[k]!), y: r(16) - 1, turn: r(4) }); } else { const i = r(l.length); s = run(s, 'furnMove', { i, x: r(36) / wall(l[i]!.a), y: r(16) - 1, turn: r(4) }); } done++; } catch (e) { if ((e as Error).constructor.name !== 'RuleError') throw e; } const now: readonly Placed[] = homeItems(s, 'haus3'); expect(now.length + s.farm.home.store.length).toBe(total); }
    expect(done).toBeGreaterThan(100); const [x, y] = wakeSpot(s, 'haus3'); expect(homeReach(s, 'haus3', x, y)).toBe(true); expect(homeItems(s, 'haus3').some((p) => /bett\//.test(p.a))).toBe(true);
  });
  it('kennt zu jedem drehbaren Stück alle Richtungen', () => { const arts = new Set(homeArts()); for (const a of arts) if (canTurn(a)) expect(arts.has(turned(a))).toBe(true); expect(arts.has('stuhl-l/kirsch')).toBe(true); });
});
