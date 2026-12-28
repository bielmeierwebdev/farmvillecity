import { describe, expect, it } from 'vitest';
import {
  applyAction, areaBlocked, arrival, BOND_NAMES, canTalk, DAY_MS, dayStart, DEFAULT_AVATAR, findPath, greeting, HEARTS, heartsOf, indoors, KEEPSAKES, legsOf, lettersFor, xpForLevel, LOVE, MAP_SIZE, mateOf, mergePatch, nextScene, NEW_LIFE, NO_BOND, NPC_IDS, npcAt, NPCS, OCCS, openScenes,
  RuleError, SCENES, sceneNow, starterFarm, WED_AFTER, weddingScene, whyNotPropose, type Action, type Bond, type FarmState, type NpcId, type Scene } from '../src';

const DAY = 3, T = dayStart(DAY), H = DAY_MS / 24, at = (h: number, d = DAY) => dayStart(d) + h * H, f = starterFarm(T);
const objects = Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
const knows = (points: number): Bond => ({ ...NO_BOND, points, memories: { 'met:first': { kind: 'met', ref: 'first', value: '', count: 1, at: T } } });
function state(points = 0): FarmState {
  return { player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 9000, gems: 0, xp: xpForLevel(12), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, store: 3, life: NEW_LIFE, createdAt: T }, plots: {}, objects, inventory: { sunflower: 14, ore: 20 }, furniture: {}, bonds: Object.fromEntries(NPC_IDS.map((n) => [n, knows(points)])), animals: {}, jobs: {} };
}
let ids = 0; const run = (s: FarmState, a: Action, now: number) => mergePatch(s, applyAction(s, a, now, () => `n${ids++}`));
/** Uhrzeit, zu der jemand ansprechbar ist */
const free = (n: NpcId, d = DAY) => { for (let h = 6; h < 22; h += 0.25) if (!npcAt(n, at(h, d), objects).inside) return at(h, d); throw new Error(n); };
const big = (s: FarmState): FarmState => ({ ...s, objects: Object.fromEntries(Object.entries(s.objects).map(([k, o]) => [k, o.kind === 'house' ? { ...o, kind: 'house2' as const } : o])) });

describe('Herzen', () => {
  it('es gibt zehn, mit Namen, und Freundschaft allein reicht bis acht', () => {
    expect(HEARTS).toHaveLength(10); expect(BOND_NAMES).toHaveLength(11); expect([...HEARTS].sort((a, b) => a - b)).toEqual(HEARTS);
    let s = state(HEARTS[8] - 2); s = run(s, { type: 'talk', npc: 'ben' }, free('ben')); expect(s.bonds.ben!.points).toBe(HEARTS[8] - 1); expect(heartsOf(s.bonds.ben!.points)).toBe(8);
  });
});
describe('Szenen', () => {
  const all: Scene[] = [...SCENES, ...NPC_IDS.map(weddingScene)];
  it('jede Person hat vier, die letzte nur für Paare', () => {
    for (const n of NPC_IDS) expect(SCENES.filter((e) => e.npc === n).map((e) => e.hearts), n).toEqual([2, 5, 8, 9]);
    expect(new Set(SCENES.map((e) => e.id)).size).toBe(SCENES.length); for (const e of SCENES) { expect(e.options, e.id).toHaveLength(2); expect(e.before.length).toBeGreaterThan(2); expect(e.to - e.from).toBeGreaterThanOrEqual(3.9); }
  });
  it('alle Plätze sind frei, verschieden und zu Fuß erreichbar', () => {
    const bad: string[] = [];
    for (const e of all) {
      const spots = [e.me, e.at, ...Object.values(e.cast ?? {})], b = areaBlocked(e.area), from = arrival(OCCS[e.area], e.area);
      for (const p of spots) if (b(p.x, p.y)) bad.push(`${e.id} ${e.npc}: ${p.x},${p.y} ist belegt`);
      if (new Set(spots.map((p) => `${p.x},${p.y}`)).size !== spots.length) bad.push(`${e.id}: doppelt`);
      if (!findPath(MAP_SIZE, b, () => 1, { x: Math.floor(from.x), y: Math.floor(from.y) }, [e.me])) bad.push(`${e.id}: kein Weg`);
      if (Math.hypot(e.me.x - e.at.x, e.me.y - e.at.y) > 2.3) bad.push(`${e.id}: zu weit auseinander`);
    }
    expect(bad).toEqual([]);
  });
  it('kommen der Reihe nach, nur zur richtigen Zeit und nur einmal', () => {
    let s = state(HEARTS[4]); const [a, b, c] = SCENES.filter((e) => e.npc === 'clara');
    expect(nextScene(s, 'clara')!.id).toBe(a.id); expect(() => run(s, { type: 'scene', id: b.id, option: 0 }, at(13))).toThrow(RuleError); expect(() => run(s, { type: 'scene', id: a.id, option: 0 }, at(3))).toThrow('nicht dort'); expect(() => run(s, { type: 'scene', id: a.id, option: 3 }, at(12))).toThrow(RuleError);
    const before = s.bonds.clara!.points; s = run(s, { type: 'scene', id: a.id, option: 1 }, at(12)); expect(s.bonds.clara!.points).toBe(before + a.options[1].points);
    expect(() => run(s, { type: 'scene', id: a.id, option: 1 }, at(12))).toThrow(RuleError); expect(nextScene(s, 'clara')!.id).toBe(b.id);
    s = run(s, { type: 'scene', id: b.id, option: 0 }, at(13)); expect(nextScene(s, 'clara')).toBeNull(); expect(c.hearts).toBe(8);
    expect(openScenes(state(HEARTS[1]), at(10)).every((e) => sceneNow(e, at(10)))).toBe(true); expect(openScenes(state(0), at(10))).toEqual([]);
    // Wer kurz vor Schluss beginnt, darf zu Ende spielen
    expect(() => run(state(HEARTS[1]), { type: 'scene', id: a.id, option: 0 }, at(a.to + 1))).not.toThrow();
  });
  it('gesperrte Gebiete halten eine Szene zurück', () => { const s = state(HEARTS[7]); s.player.xp = 0; for (const e of SCENES.filter((x) => x.npc === 'emma' && x.hearts < 8)) s.bonds.emma!.memories[`scene:${e.id}`] = { kind: 'scene', ref: e.id, value: '0', count: 1, at: T }; expect(nextScene(s, 'emma')).toBeNull(); s.player.xp = xpForLevel(12); expect(nextScene(s, 'emma')!.id).toBe('emma_goat'); });
});
describe('Strauß, Ring und Hochzeit', () => {
  const pair = (n: NpcId, points = HEARTS[7]) => { let s = state(points); s = run(s, { type: 'keepsake', kind: 'bouquet' }, at(9)); return run(s, { type: 'court', npc: n }, free(n)); };
  it('der Strauß braucht acht Herzen, und es gibt nur ein Herz zu verschenken', () => {
    let s = run(state(HEARTS[6]), { type: 'keepsake', kind: 'bouquet' }, at(9)); expect(s.inventory).toMatchObject({ sunflower: 9, bouquet: 1 }); expect(s.player.coins).toBe(9000 - KEEPSAKES.bouquet.coins);
    expect(() => run(s, { type: 'keepsake', kind: 'bouquet' }, at(9))).toThrow('Einer reicht'); expect(() => run(s, { type: 'court', npc: 'emma' }, free('emma'))).toThrow('8 Herzen');
    expect(() => run(state(HEARTS[7]), { type: 'court', npc: 'emma' }, free('emma'))).toThrow('Blumenstrauß');
    s = pair('emma'); expect(s.inventory.bouquet).toBe(0); expect(s.player.life.love).toMatchObject({ npc: 'emma', stage: 'dating' }); s = run(s, { type: 'keepsake', kind: 'bouquet' }, at(9)); expect(() => run(s, { type: 'court', npc: 'ben' }, free('ben'))).toThrow('vergeben');
  });
  it.each(NPC_IDS)('mit %s geht es vom Strauß bis vor den Brunnen', (n) => {
    let s = pair(n); s.bonds[n] = { ...s.bonds[n]!, points: HEARTS[8] };
    for (const e of SCENES.filter((x) => x.npc === n)) s = run(s, { type: 'scene', id: e.id, option: 0 }, at(e.from + 1));
    expect(() => run(s, { type: 'propose', npc: n }, free(n))).toThrow('10 Herzen'); s.bonds[n] = { ...s.bonds[n]!, points: HEARTS[9] };
    expect(whyNotPropose(s, n)).toContain('zu klein'); s = big(s); expect(() => run(s, { type: 'propose', npc: n }, free(n))).toThrow('Verlobungsring');
    s = run(s, { type: 'keepsake', kind: 'ring' }, at(9)); s = run(s, { type: 'propose', npc: n }, free(n)); expect(s.player.life.love).toMatchObject({ stage: 'engaged', wedding: DAY + WED_AFTER }); expect(s.inventory.ring).toBe(0); expect(lettersFor(s, at(10)).some((e) => e.id.startsWith('plan:'))).toBe(true);
    expect(() => run(s, { type: 'wed' }, at(12))).toThrow('noch nicht'); const d = DAY + WED_AFTER; expect(() => run(s, { type: 'wed' }, at(4, d))).toThrow('zwischen');
    expect(openScenes(s, at(12, d)).map((e) => e.id)).toEqual(['wedding']); s = run(s, { type: 'wed' }, at(12, d)); expect(mateOf(s.player)).toBe(n); expect(s.player.gems).toBeGreaterThanOrEqual(15); expect(() => run(s, { type: 'wed' }, at(12, d))).toThrow();
    expect(lettersFor(s, at(13, d)).some((e) => e.id.startsWith('wedded:'))).toBe(true);
  });
  it('eine Trennung kostet Herzen, und das Dankeschön dafür gibt es nicht zweimal', () => {
    let s = run(pair('finn'), { type: 'part' }, at(12)); expect(s.player.life.love).toBeNull(); expect(heartsOf(s.bonds.finn!.points)).toBe(5); const { coins } = s.player;
    s.bonds.finn = { ...s.bonds.finn!, points: HEARTS[5] - 1 }; s = run(s, { type: 'talk', npc: 'finn' }, free('finn', DAY + 1)); expect(heartsOf(s.bonds.finn!.points)).toBe(6); expect(s.player.coins).toBe(coins); expect(() => run(s, { type: 'part' }, at(12))).toThrow();
  });
});
describe('Zusammen wohnen', () => {
  const wed = (n: NpcId): FarmState => { const s = state(HEARTS[9]); s.player.life = { ...NEW_LIFE, love: { npc: n, stage: 'married', since: DAY - 20, wedding: DAY - 20, helped: -1 } }; return s; };
  it('morgens und abends auf der Farm, tagsüber bei der Arbeit, ohne Sprünge', () => {
    const bad = new Set<string>();
    for (const n of NPC_IDS) for (let d = 0; d < 60; d++) {
      expect(indoors(npcAt(n, at(2, d), objects, true)) && indoors(npcAt(n, at(23, d), objects, true)), `${n} ${d}`).toBe(true);
      const legs = legsOf(n, d, true); if (!legs.some((l) => l.area !== 'farm')) bad.add(`${n} ${d}: geht nie aus dem Haus`);
      legs.forEach((l, i) => { const end = legs[i + 1]?.t ?? DAY_MS; if (end <= l.t) bad.add(`${n}: ${l.spot.text} hat keine Dauer`); else if (npcAt(n, dayStart(d) + end - 1, objects, true).moving) bad.add(`${n}: ${l.spot.text} (${l.t / H} Uhr) zu spät`); });
    }
    expect([...bad]).toEqual([]);
  });
  it('ist nachts im Haus ansprechbar, andere nicht', () => { expect(canTalk('ben', at(23), objects, true)).toBe(true); expect(canTalk('ben', at(23), objects)).toBe(false); expect(() => run(wed('ben'), { type: 'talk', npc: 'ben' }, at(23))).not.toThrow(); });
  it('hilft einmal am Tag auf der Farm', () => {
    let s = wed('oskar'); const t = at(7.5); s = run(s, { type: 'talk', npc: 'oskar' }, t); expect(s.inventory).toMatchObject({ wood: 5, stone: 5, ore: 21 }); s = run(s, { type: 'talk', npc: 'oskar' }, t); expect(s.inventory.wood).toBe(5);
    s = wed('finn'); s.plots = { '9,20': { x: 9, y: 20, crop: 'wheat', progress: 0, at: t, wetUntil: 0 } }; const p = applyAction(s, { type: 'talk', npc: 'finn' }, t, () => 'x'); expect(p.helped).toBe('finn'); expect(p.plots!['9,20']!.wetUntil).toBeGreaterThan(t);
    s = wed('emma'); expect(applyAction(s, { type: 'talk', npc: 'emma' }, t, () => 'x').helped).toBe('emma');
  });
  it('begrüßt dich als dein Mensch, und das Dorf redet darüber', () => {
    const s = wed('clara'), say = (n: NpcId, d: number, p = s.player) => greeting({ id: n, bond: { ...s.bonds[n]!, talkDay: -1 }, name: 'Test', now: at(12, d), player: p }, () => '')[0].text;
    expect([...Array(12)].some((_, i) => LOVE.clara.married.some((l) => l.text === say('clara', DAY + i)))).toBe(true);
    const news = { ...s.player, life: { ...s.player.life, love: { ...s.player.life.love!, since: DAY } } }; expect(say('ben', DAY, news)).toContain(NPCS.clara.name);
  });
});
