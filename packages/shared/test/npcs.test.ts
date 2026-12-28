import { describe, expect, it } from 'vitest';
import {
  AREAS, areaBlocked, GATHER, nodeDef, CARE_MS, CHECK_PRICE, moodOf, settle, WELL_MS, type Animal, applyAction, canTalk, CROPS, isCrop, RECIPES, ANIMALS, type ItemId, DAY_MS, dayStart, DEFAULT_AVATAR, FAVORS, findPath, EXITS, gate, greeting, heartsOf, isPartyDay, legsOf, MAP_SIZE, mergePatch, NPC_IDS, NPC_SPEED, npcAt, NPCS, openTopic, PLACES, realDay, NEW_LIFE,
  RuleError, starterFarm, VILLAGE, villageBlocked, VOICES, weatherOf, type Action, type Bond, type FarmState, type Memory, type NpcId, type SharedArea } from '../src';

const T = dayStart(0), H = DAY_MS / 24, f = starterFarm(T);
const farm = Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
const at = (day: number, hour: number) => dayStart(day) + hour * H;
function fresh(): FarmState {
  return { player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 100, gems: 0, xp: 0, stats: {}, claimed: [], daily: { day: realDay(T), counts: {}, claimed: [] }, playSeconds: 0, store: 0, life: NEW_LIFE, createdAt: T }, plots: {}, objects: farm, inventory: { wheat: 40, carrot: 20 }, furniture: {}, bonds: {}, animals: {}, jobs: {} };
}
const run = (s: FarmState, a: Action, now: number) => mergePatch(s, applyAction(s, a, now, () => 'x'));
/** Zeitpunkt an einem Tag, zu dem jemand draußen steht. */
const out = (id: NpcId, day = 0) => { for (let h = 6; h < 22; h += 0.25) { const p = npcAt(id, at(day, h), farm); if (!p.inside && !p.moving) return at(day, h); } throw new Error(id); };

describe('Dorf', () => {
  it('steht vollständig und alle Türen sind von der Landstraße erreichbar', () => {
    const kinds = Object.values(VILLAGE).map((o) => o.kind);
    for (const k of ['townhall', 'bakery', 'post', 'smithy', 'cottage', 'fisher_hut', 'fountain', 'bread_stand', 'anvil', 'forge', 'board'] as const) expect(kinds, k).toContain(k);
    expect(kinds.filter((k) => k === 'jetty')).toHaveLength(3);
    expect(kinds.filter((k) => k === 'bench')).toHaveLength(3);
    for (const p of Object.values(PLACES)) expect(findPath(MAP_SIZE, villageBlocked, () => 1, gate(EXITS.village[0]).edge, [p.door]), p.name).not.toBeNull();
  });
});
describe('Tagesabläufe', () => {
  const days = Array.from({ length: 130 }, (_, i) => i);
  it('jede Station ist begehbar und rechtzeitig erreichbar', () => {
    const bad = new Set<string>();
    for (const id of NPC_IDS) for (const d of days) {
      const legs = legsOf(id, d);
      legs.forEach((l, i) => {
        if (!l.spot.farm && areaBlocked(l.spot.area ?? 'village')(l.spot.x, l.spot.y)) bad.add(`${id}: ${l.spot.text} steht auf ${l.spot.x},${l.spot.y}`);
        const end = legs[i + 1]?.t ?? DAY_MS;
        if (end <= l.t) bad.add(`${id}: ${l.spot.text} hat keine Dauer`);
        else if (npcAt(id, dayStart(d) + end - 1, farm).moving) bad.add(`${id}: ${l.spot.text} (${l.t / H} Uhr) wird nicht rechtzeitig erreicht`);
      });
    }
    expect([...bad]).toEqual([]);
  });
  it('bewegen sich ohne Sprünge, auch über Mitternacht und zwischen den Gebieten', () => {
    const bad: string[] = [];
    for (const id of NPC_IDS) for (const d of [5, 6, 7, 95]) {
      let a = npcAt(id, dayStart(d), farm);
      for (let t = 500; t < DAY_MS + 5000; t += 500) {
        const b = npcAt(id, dayStart(d) + t, farm);
        // Hinsetzen verschiebt um höchstens gut eine Kachel
        if (a.area === b.area && Math.hypot(a.x - b.x, a.y - b.y) > (a.seated || b.seated ? 1.3 : 0.1) + NPC_SPEED * 0.5) bad.push(`${id} Tag ${d} ${t / H} Uhr springt`);
        if (b.moving && b.area !== 'farm' && areaBlocked(b.area as SharedArea)(Math.floor(b.x), Math.floor(b.y))) bad.push(`${id} läuft durch ${b.x},${b.y}`);
        a = b;
      }
    }
    expect(bad).toEqual([]);
  });
  it('niemand steht auf demselben Fleck wie jemand anderes', () => {
    const bad = new Set<string>();
    for (const d of days.slice(0, 40)) for (let h = 0; h < 24; h += 0.2) {
      const seen = new Map<string, string>();
      for (const id of NPC_IDS) {
        const p = npcAt(id, at(d, h), farm), k = `${p.area}:${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        if (p.moving || p.inside) continue;
        if (seen.has(k)) bad.add(`${id} und ${seen.get(k)} um ${h.toFixed(1)} Uhr auf ${k}`);
        seen.set(k, id);
      }
    }
    expect([...bad]).toEqual([]);
  });
  it('Finn kommt morgens zur Farm, auch wenn der Weg zugestellt ist', () => {
    expect(npcAt('finn', at(0, 8.5), farm)).toMatchObject({ area: 'farm', moving: false });
    const walled = { ...farm }; for (let x = 3; x < 29; x++) walled[`w${x}`] = { id: `w${x}`, kind: 'rock', x, y: 27, rot: 0 };
    expect(npcAt('finn', at(0, 8.9), walled)).toMatchObject({ area: 'farm', moving: false });
  });
  it('am Festtag treffen sich alle am Brunnen, bei Regen fällt es aus', () => {
    const d = days.find(isPartyDay)!, wet = days.find((e) => e % 7 === 6 && weatherOf(e) === 'rain');
    for (const id of NPC_IDS) { const p = npcAt(id, at(d, 19), farm); expect(p.text).toContain('Dorfabend'); expect(Math.hypot(p.x - 15, p.y - 15)).toBeLessThan(4); }
    if (wet !== undefined) expect(isPartyDay(wet)).toBe(false);
  });
  it('schläft nachts und ist dann nicht ansprechbar', () => {
    for (const id of NPC_IDS) { expect(canTalk(id, at(1, 1), farm)).toBe(false); expect(() => run(fresh(), { type: 'talk', npc: id }, at(1, 1))).toThrow(RuleError); }
  });
});
describe('Freundschaft', () => {
  it('Kennenlernen zählt einmal, Gespräche einmal je Tag', () => {
    const t = out('ben'); let s = run(fresh(), { type: 'talk', npc: 'ben' }, t);
    expect(s.player.stats.meet).toBe(1); expect(s.bonds.ben!.points).toBe(6);
    s = run(s, { type: 'talk', npc: 'ben' }, t); expect(s.bonds.ben!.points).toBe(6); expect(s.player.stats.meet).toBe(1);
    s = run(s, { type: 'talk', npc: 'ben' }, out('ben', 1)); expect(s.bonds.ben!.points).toBe(12);
  });
  it('Geschenke: Geschmack, ein Mal täglich, nur was man hat, und sie bleiben in Erinnerung', () => {
    const t = out('finn'); let s = fresh();
    expect(() => run(s, { type: 'gift', npc: 'finn', item: 'carrot' }, t)).toThrow('Stell dich zuerst vor');
    s = run(s, { type: 'talk', npc: 'finn' }, t);
    expect(() => run(s, { type: 'gift', npc: 'finn', item: 'corn' }, t)).toThrow(RuleError);
    s = run(s, { type: 'gift', npc: 'finn', item: 'carrot' }, t);
    expect(s.inventory.carrot).toBe(19); expect(s.bonds.finn!.points).toBe(24); expect(s.bonds.finn!.memories['gift:carrot']).toMatchObject({ value: 'love', count: 1 });
    expect(() => run(s, { type: 'gift', npc: 'finn', item: 'carrot' }, t)).toThrow('heute schon');
  });
  it('Antworten zählen nur einmal und nur, wenn das Thema dran ist', () => {
    const t = out('martha'); let s = run(fresh(), { type: 'talk', npc: 'martha' }, t);
    expect(() => run(s, { type: 'answer', npc: 'martha', topic: 'martha_oma', option: 0 }, t)).toThrow(RuleError);
    expect(() => run(s, { type: 'answer', npc: 'martha', topic: 'martha_bread', option: 3 }, t)).toThrow(RuleError);
    s = run(s, { type: 'answer', npc: 'martha', topic: 'martha_bread', option: 2 }, t);
    expect(s.bonds.martha!.points).toBe(13);
    expect(() => run(s, { type: 'answer', npc: 'martha', topic: 'martha_bread', option: 0 }, t)).toThrow(RuleError);
    expect(openTopic('martha', s.bonds.martha)).toBeNull();
  });
  it('Lieferauftrag: annehmen, abgeben, Herz mit Dankeschön, kein zweites Mal', () => {
    const t = out('martha'); let s = run(fresh(), { type: 'talk', npc: 'martha' }, t);
    expect(() => run(s, { type: 'favor', npc: 'martha', favor: 'martha1', step: 'deliver' }, t)).toThrow(RuleError);
    expect(() => run(s, { type: 'favor', npc: 'martha', favor: 'martha2', step: 'accept' }, t)).toThrow(RuleError);
    s = run(s, { type: 'favor', npc: 'martha', favor: 'martha1', step: 'accept' }, t);
    const p = applyAction(s, { type: 'favor', npc: 'martha', favor: 'martha1', step: 'deliver' }, t, () => 'x');
    expect(p.heartUp).toMatchObject({ npc: 'martha', hearts: 1 });
    s = mergePatch(s, p);
    expect(s.inventory.wheat).toBe(30); expect(s.player.coins).toBe(175); expect(s.player.stats.favor).toBe(1); expect(heartsOf(s.bonds.martha!.points)).toBe(1);
    expect(() => run(s, { type: 'favor', npc: 'martha', favor: 'martha1', step: 'deliver' }, t)).toThrow(RuleError);
    s = run(s, { type: 'favor', npc: 'martha', favor: 'martha2', step: 'accept' }, t);
    expect(() => run({ ...s, inventory: {} }, { type: 'favor', npc: 'martha', favor: 'martha2', step: 'deliver' }, t)).toThrow('fehlt dir noch');
  });
  it('Botengang endet am Ziel und zählt für die auftraggebende Person', () => {
    const t = out('finn'), t2 = out('ben', 1); let s = run(fresh(), { type: 'talk', npc: 'finn' }, t);
    s = run(s, { type: 'favor', npc: 'finn', favor: 'finn1', step: 'accept' }, t);
    const p = applyAction(s, { type: 'talk', npc: 'ben' }, t2, () => 'x'); s = mergePatch(s, p);
    expect(p.arrived).toEqual(['finn1']); expect(s.bonds.finn).toMatchObject({ favor: null, done: ['finn1'], points: 26 }); expect(s.player.coins).toBe(150);
    expect(applyAction(s, { type: 'talk', npc: 'ben' }, t2, () => 'x').arrived).toBeUndefined();
  });
  it('Inhalte sind vollständig: Aufträge erfüllbar, Begrüßungen ohne Platzhalter', () => {
    expect(new Set(FAVORS.map((e) => e.id)).size).toBe(FAVORS.length);
    for (const v of FAVORS) {
      expect(!!v.items !== !!v.visit, v.id).toBe(true); expect(v.visit ? v.answer : v.thanks, v.id).toBeTruthy();
      for (const c of Object.keys(v.items ?? {}) as ItemId[]) {
        const from = isCrop(c) ? [CROPS[c].level] : [...Object.values(RECIPES).filter((r) => r.makes === c), ...Object.values(ANIMALS).filter((a) => a.product === c), ...[...GATHER.values()].filter((g) => nodeDef(g.kind).item === c).map((g) => AREAS[g.area])].map((e) => e.level);
        expect(from.length, c).toBeGreaterThan(0); expect(Math.min(...from), v.id).toBeLessThanOrEqual(v.level);
      }
    }
    for (const id of NPC_IDS) {
      const n = NPCS[id], tastes = [...n.love, ...n.like, ...n.dislike];
      expect(new Set(tastes).size).toBe(tastes.length);
      const mem = (kind: Memory['kind'], ref: string, value = ''): [string, Memory] => [`${kind}:${ref}`, { kind, ref, value, count: 1, at: 1 }];
      const bond: Bond = { points: 400, talkDay: -1, giftDay: -1, favor: null, done: ['x'], memories: Object.fromEntries([mem('met', 'first'), mem('gift', 'carrot', 'love'), mem('favor', 'x'), ...VOICES[id].topics.map((t) => mem('choice', t.id, '0'))]) };
      const said = new Set<string>();
      for (let d = 0; d < 130; d++) for (const l of greeting({ id, bond, name: 'Test', now: at(d, 18) }, () => 'Auftrag')) { said.add(l.text); expect(l.text).not.toMatch(/[{}]|undefined/); }
      expect(said.size, id).toBeGreaterThan(8);
    }
  });
});
describe('Tierärztin Emma', () => {
  const beast = (id: string, t: number): Animal => ({ id, home: 'h', kind: 'cow', name: id, food: 0, care: 0, progress: 0, at: t, well: 0 });
  it('kommt vormittags auf die Farm, am liebsten zum Stall', () => {
    const d = Array.from({ length: 30 }, (_, i) => i).find((e) => !isPartyDay(e))!, stable = { ...farm, h: { id: 'h', kind: 'shed' as const, x: 14, y: 20, rot: 0 } };
    expect(npcAt('emma', at(d, 11), farm)).toMatchObject({ area: 'farm', moving: false });
    const p = npcAt('emma', at(d, 11), stable); expect(p.area).toBe('farm'); expect(Math.hypot(p.x - 15.5, p.y - 23.5)).toBeLessThan(3);
  });
  it('untersucht Tiere gegen Münzen, und sie bleiben zwei Tage gepflegt', () => {
    const t = out('emma'); let s: FarmState = { ...fresh(), animals: { a: beast('a', t), b: beast('b', t) } }; s.player.coins = 100;
    expect(() => run(s, { type: 'checkup', npc: 'emma' }, t)).toThrow('Stell dich zuerst vor');
    s = run(s, { type: 'talk', npc: 'emma' }, t); const poor = { ...s, player: { ...s.player, coins: 3 } }; expect(() => run(poor, { type: 'checkup', npc: 'emma' }, t)).toThrow('Münzen');
    expect(() => run({ ...s, animals: {} }, { type: 'checkup', npc: 'emma' }, t)).toThrow('keine Tiere');
    s = run(s, { type: 'checkup', npc: 'emma' }, t); expect(s.player.coins).toBe(100 - 2 * CHECK_PRICE);
    expect(moodOf(s.animals.a, t + WELL_MS - 1).care).toBe(1); expect(moodOf(s.animals.a, t + WELL_MS + CARE_MS / 2).care).toBeCloseTo(0.5);
    // Zwischendurch zu füttern darf die Wirkung weder verlängern noch verkürzen
    expect(settle(settle(s.animals.a, t + WELL_MS / 2), t + WELL_MS + CARE_MS / 2).care).toBeCloseTo(CARE_MS / 2);
    expect(() => run(s, { type: 'checkup', npc: 'emma' }, t + 1000)).toThrow('schon untersucht');
  });
});
