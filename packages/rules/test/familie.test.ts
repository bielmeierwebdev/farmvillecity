import { DECOR, KID_TALK, MONSTERS, NPCS, PARENT_COLORS, findItem, TREE, ZONES } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, blocked, feastGood, kidArrived, kidHurdle, kidStage, mineLayout, newSave, readSave, SaveSchema, type Args, type Command, type CommandType, type SaveState } from '../src';

const start = () => newSave({ playerName: 'Mia', farmName: 'Testhof', birthday: { season: 'sommer', day: 3 } }, () => 0.1);
const run = <K extends CommandType>(s: SaveState, type: K, args: Args<K>, random = () => 0.5) => { const r = applyCommand(s, { type, at: 0, ...args } as unknown as Command, random).state; const p = SaveSchema.safeParse(r); if (!p.success) throw new Error(`${type}: ${p.error.message}`); return r; };
const night = (s: SaveState, n = 1) => { for (let i = 0; i < n; i++) s = run(s, 'sleep', { collapsed: false }); return s; };
const pair = (days = 14) => { const s = start(); s.farm.buildings.haus = 3; s.clock.dayIndex = days; s.social.married = 'ines'; s.social.since = 0; return s; };

describe('Kinder', () => {
  it('kommen nur zu zweit, im großen Haus und nach zwei Wochen Ehe', () => {
    expect(kidHurdle(start())).toContain('zu zweit'); const small = pair(); small.farm.buildings.haus = 2; expect(() => run(small, 'askKid', {})).toThrow('große Haus'); expect(() => run(pair(13), 'askKid', {})).toThrow('zwei Wochen');
    const s = run(pair(), 'askKid', {}); expect(s.social.expect).toBe(28); expect(() => run(s, 'askKid', {})).toThrow('Wiege'); expect(() => run(s, 'welcomeKid', { name: 'Ida', hair: 'zopf' })).toThrow('leer');
  });
  it('wachsen heran, bekommen je Tag eine Umarmung und höchstens ein Geschwister', () => {
    let s = night(run(pair(), 'askKid', {}), 14); expect(kidArrived(s)).toBe(true); s = night(s, 2); expect(kidArrived(s)).toBe(true); expect(() => run(s, 'welcomeKid', { name: '<b>', hair: 'zopf' })).toThrow(); s = run(s, 'welcomeKid', { name: '  Ida ', hair: 'zopf' });
    const k = s.social.kids[0]!; expect(k).toMatchObject({ id: 1, name: 'Ida', born: 30, love: 0 }); expect(kidStage(s, k)).toBe('baby'); s = run(s, 'hugKid', { id: 1 }); expect(s.social.kids[0]!.love).toBe(25); expect(() => run(s, 'hugKid', { id: 1 })).toThrow('heute schon'); expect(() => run(s, 'hugKid', { id: 2 })).toThrow('niemand');
    expect(() => run(s, 'askKid', {})).toThrow('laufen'); s = night(s, 14); expect(kidStage(s, s.social.kids[0]!)).toBe('krabbelt'); s = night(s, 14); expect(kidStage(s, s.social.kids[0]!)).toBe('kind');
    s = night(run(s, 'askKid', {}), 14); expect(() => run(s, 'welcomeKid', { name: 'Ida', hair: 'kurz' })).toThrow('erstes Kind'); s = run(s, 'welcomeKid', { name: 'Ole', hair: 'kurz' }); expect(s.social.kids.map((q) => q.name)).toEqual(['Ida', 'Ole']); expect(s.social.kids[0]!.top).not.toBe(s.social.kids[1]!.top); expect(kidHurdle(night(s, 30))).toContain('voll');
  });
  it('haben zu jedem möglichen Partner Farben und Worte', () => { for (const n of NPCS.filter((x) => x.marry)) { expect(PARENT_COLORS[n.id], n.id).toBeDefined(); expect(KID_TALK[n.id], n.id).toBeDefined(); } });
});
it('Der Hochzeitstag wird gemerkt', () => { const s = start(); s.social.wedding = { who: 'ines', day: 1 }; expect(night(s).social).toMatchObject({ married: 'ines', since: 1 }); });

describe('Spielstand Version 3', () => {
  const old = (things: SaveState['farm']['things'] = {}) => { const s = structuredClone(start()) as unknown as { version: number; profile: { look: Record<string, unknown> }; social: Record<string, unknown>; farm: { things: unknown; tiles: Record<string, unknown> } }; s.version = 2; delete s.profile.look.hat; delete s.profile.look.extra; for (const k of ['since', 'kids', 'expect']) delete s.social[k]; s.farm.things = things; s.farm.tiles = { [`${TREE.x},${TREE.y}`]: { w: true } }; return s; };
  it('ergänzt Aussehen und Familie und macht dem Baum Platz', () => { const s = readSave(old()); expect(s.profile.look).toMatchObject({ hat: 'ohne', extra: 'ohne', hair: 'kurz' }); expect(s.social).toMatchObject({ since: null, kids: [], expect: null }); expect(s.farm.tiles).toEqual({}); expect(blocked(s, TREE.x, TREE.y)).toBe(true); });
  it('verliert nichts, was auf dem Platz stand', () => {
    const at = `${TREE.x},${TREE.y}`, chest = readSave(old({ [at]: { k: 'truhe', items: [{ id: 'holz', q: 0, n: 40 }, null] } })), l = chest.mail.find((m) => m.id === 'baumplatz')!; expect(l.items).toEqual([{ id: 'truhe', q: 0, n: 1 }, { id: 'holz', q: 0, n: 40 }]); expect(chest.farm.things).toEqual({});
    const oven = readSave(old({ [at]: { k: 'schmelzofen', t: 1, job: { r: 'kupferbarren', ready: 99, n: 1 } } })), [k, t] = Object.entries(oven.farm.things)[0]!, [x, y] = k.split(',').map(Number) as [number, number]; expect(k).not.toBe(at); expect(t).toMatchObject({ k: 'schmelzofen', t: 1, job: { r: 'kupferbarren' } }); expect(DECOR[y]![x]).toBe(' ');
  });
});
describe('Mine', () => {
  it('kennt zwölf Wesen, jedes kommt irgendwo vor und lässt echte Dinge fallen', () => {
    expect(MONSTERS).toHaveLength(12); const seen = new Set<string>(); for (let level = 1; level <= 60; level++) for (let seed = 1; seed < 12; seed++) for (const f of mineLayout(seed, level).foes) seen.add(f.id); expect([...seen].sort()).toEqual(MONSTERS.map((m) => m.id).sort());
    for (const z of ZONES) for (const m of z.monsters) expect(MONSTERS.some((q) => q.id === m), m).toBe(true); for (const m of MONSTERS) for (const [id] of m.loot) expect(findItem(id), `${m.id}: ${id}`).toBeDefined();
  });
});
it('Das Mitbringsel ist etwas Wertvolles vom eigenen Hof', () => { expect(feastGood({}, 1, 'a')).toBe('pastinake'); const seen = { sorten: ['pastinake', 'kuerbis', 'kartoffel'], gerichte: ['kuerbissuppe'] }, all = new Set(Array.from({ length: 40 }, (_, d) => feastGood(seen, d, 'a'))); expect(all.has('kuerbis')).toBe(true); expect(feastGood(seen, 3, 'a')).toBe(feastGood(seen, 3, 'a')); });
