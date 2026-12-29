import { describe, expect, it } from 'vitest';
import * as F from '../src/index';
import { applyAction, basketFor, CHAPTERS, chapterDone, DEFAULT_AVATAR, FEST_GOALS, festAt, dayStart, glassLook, itemDef, isItem, keepMail, lettersFor, mergePatch, NEW_LIFE, NPC_IDS, npcAt, RuleError, shopperFor, stallWares, starterFarm, storyOf, unopened, villageGifts, wishesOf, type Action, type FarmState, type NpcId } from '../src/index';

let ids = 0; const newId = () => `n${ids++}`;
const DAY = 700, T = dayStart(DAY), H = F.DAY_MS / 24;
function fresh(level = 5, coins = 2000, now = T): FarmState {
  const s = starterFarm(now), objects = Object.fromEntries(s.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 2, life: NEW_LIFE }, plots: {}, objects, inventory: {}, bonds: {}, animals: {}, jobs: {}, furniture: {} };
}
const run = (s: FarmState, a: Action, now = T) => mergePatch(s, applyAction(s, a, now, newId));
/** Eine Zeit am selben Tag, zu der jemand ansprechbar ist. */
const free = (n: NpcId, s: FarmState, day = DAY) => { for (let h = 6; h < 21; h += 0.25) { const t = dayStart(day) + h * H; if (!npcAt(n, t, s.objects).inside) return t; } throw new Error(n); };

describe('Kapitel 1', () => {
  it('lässt sich ganz allein von Anfang bis Ende spielen, und das Haus wächst dabei mit', () => {
    let s = fresh(); const c = CHAPTERS[0], looks = [glassLook(s.player)];
    for (const step of c.steps) {
      expect(storyOf(s.player)!.step.id).toBe(step.id); const now = step.npc ? free(step.npc, s) : T + 12 * H, a: Action = { type: 'story', step: step.id, npc: step.npc };
      if (step.npc) { if (!F.met(s.bonds[step.npc])) expect(() => run(s, a, now)).toThrow(RuleError); s = run(s, { type: 'talk', npc: step.npc }, now); expect(step.open).toBeTruthy(); } else expect(step.verb).toBeTruthy();
      if (step.items) { expect(() => run(s, a, now)).toThrow('fehlt'); s = { ...s, inventory: { ...s.inventory, ...step.items } }; }
      if (step.items || step.coins) expect(step.npc ? step.ask : step.text).toBeTruthy();
      const before = s; s = run(s, a, now); looks.push(glassLook(s.player)); for (const i of Object.keys(step.items ?? {})) expect(s.inventory[i]).toBe(0);
      if (step.coins && !step.id.startsWith('open')) expect(s.player.coins).toBe(before.player.coins - step.coins); expect(() => run(s, a, now)).toThrow('nicht dran');
    }
    expect([...new Set(looks)]).toEqual(['ruin', 'clear', 'frame', 'done']); expect(chapterDone(s.player, c)).toBe(true); expect(s.player.gems).toBeGreaterThanOrEqual(c.reward.gems);
    expect(NPC_IDS.filter((n) => s.bonds[n]).every((n) => s.bonds[n]!.points >= c.reward.points)).toBe(true);
    for (const n of NPC_IDS) expect(F.smallTalk({ id: n, name: 'Mia', now: 0 } as never, -F.gameTime(0).dayIndex * 2, s.player).text).toBe(c.chat[n].text);
    s = run(s, { type: 'basket' }); for (const [i, n] of basketFor(1)) expect(s.inventory[i]).toBe(n); expect(() => run(s, { type: 'basket' })).toThrow('morgen'.slice(1)); run(s, { type: 'basket' }, T + F.DAY_MS);
  });
  it('beginnt sofort und lässt nichts überspringen', () => {
    const low = fresh(2), t = free('clara', low), s = run(low, { type: 'talk', npc: 'clara' }, t); expect(() => run(s, { type: 'story', step: 'key', npc: 'clara' }, t)).not.toThrow();
    expect(() => run(fresh(), { type: 'story', step: 'open', npc: 'clara' }, t)).toThrow(); expect(() => run(fresh(), { type: 'story', step: 'key' }, t)).toThrow(); expect(() => run(fresh(), { type: 'basket' })).toThrow('noch nicht fertig');
  });
});
describe('Dorfmarkt', () => {
  it('jeder Tag hat gültige Angebote und Gesuche, und Hin- und Herhandeln lohnt nie', () => {
    const seen = new Set<string>();
    for (let d = 0; d < 400; d++) for (const l of [1, 3, 6, 15]) {
      const wares = stallWares(d), wishes = wishesOf(d, l); expect(wares).toHaveLength(4); expect(wishes).toHaveLength(3); expect(new Set(wishes.map((w) => w.npc)).size).toBe(3);
      for (const w of [...wares, ...wishes]) { expect(w.qty).toBeGreaterThan(0); expect(Number.isInteger(w.price)).toBe(true); seen.add(w.item); }
      for (const w of wishes) expect(w.price / w.qty).toBeGreaterThan(itemDef(w.item).sellPrice);
      for (const b of wares) { expect(b.price / b.qty).toBeGreaterThanOrEqual(itemDef(b.item).sellPrice * F.FAIR); for (const w of wishes) if (w.item === b.item) expect(b.price / b.qty).toBeGreaterThan(w.price / w.qty - 1); }
    }
    expect(seen.size).toBeGreaterThan(18);
  });
  it('kaufen und liefern klappt je Tag einmal und zählt für Aufgabe und Erfolge', () => {
    let s = fresh(); const [b] = stallWares(DAY), [w] = wishesOf(DAY, 1); s = run(s, { type: 'stall', npc: b.npc, day: DAY }); expect(s.inventory[b.item]).toBe(b.qty); expect(s.player.coins).toBe(2000 - b.price);
    expect(() => run(s, { type: 'stall', npc: b.npc, day: DAY })).toThrow('heute schon'); expect(() => run(s, { type: 'stall', npc: b.npc, day: DAY }, T + F.DAY_MS)).toThrow('gestern');
    s = { ...s, inventory: {} }; expect(() => run(s, { type: 'wish', npc: w.npc, day: DAY })).toThrow('fehlt');
    const c = s.player.coins; s = run({ ...s, inventory: { [w.item]: w.qty } }, { type: 'wish', npc: w.npc, day: DAY }); expect(s.player.coins).toBe(c + w.price); expect(s.player.stats).toMatchObject({ trade: 2, help: 1 }); expect(() => run({ ...s, inventory: { [w.item]: 99 } }, { type: 'wish', npc: w.npc, day: DAY })).toThrow('heute schon');
    expect(() => run(fresh(5, 0), { type: 'stall', npc: b.npc, day: DAY })).toThrow('Münzen');
  });
  it('am eigenen Stand geht Günstiges schneller weg und Überteuertes nie', () => {
    const at = (price: number, id: string) => shopperFor({ id, item: 'egg', qty: 10, price, at: 0 }), v = F.itemDef('egg').sellPrice * 10, avg = (p: number) => { let n = 0; for (let i = 0; i < 60; i++) n += at(p, `${(i * 7919 + 1e7).toString(16)}-x`)!.at; return n / 60; };
    expect(at(v * 1.8, 'abc')).toBeNull(); expect(avg(v)).toBeLessThan(avg(v * 1.25)); expect(avg(v * 1.25)).toBeLessThan(avg(v * 1.45)); expect(avg(v * 1.45)).toBeLessThan(F.OFFER_MS / 4);
  });
});
describe('Fest ohne Mitspieler', () => {
  it('das Dorf gibt nach und nach etwas dazu, den Rest schafft man allein', () => {
    const f = [...Array(28)].map((_, i) => festAt(dayStart(DAY + i))).find(Boolean)!, v = [0, 0.2, 0.5, 0.9].map((p) => villageGifts(f.start + (f.end - f.start) * p).points);
    expect(v[0]).toBe(0); expect(v[1]).toBeGreaterThan(FEST_GOALS[0].points); expect(v[3]).toBeGreaterThan(FEST_GOALS[1].points); expect(v[3]).toBeLessThan(FEST_GOALS[2].points); expect(FEST_GOALS[2].points - v[3]).toBeLessThanOrEqual(100); expect(villageGifts(f.end + 1).points).toBe(0);
  });
});
describe('Post', () => {
  const rich = () => { const s = fresh(9); for (const n of NPC_IDS) s.bonds[n] = { ...F.NO_BOND, points: 400, memories: { 'met:first': { kind: 'met', ref: 'first', value: '', count: 1, at: 0 } } }; s.player.stats = { fish: 99, harvest: 999, craft: 99 }; s.player.life = { ...s.player.life, story: { glass: 99 } }; return s; };
  it('jeder Brief ist vollständig, lässt sich einmal öffnen und legt nur bei, was es gibt', () => {
    let s = rich(); const now = T + 9 * F.DAY_MS, all = lettersFor(s, now); expect(all.length).toBeGreaterThan(20); expect(new Set(all.map((l) => l.id)).size).toBe(all.length);
    for (const l of all) { expect(l.text).not.toContain('{'); expect(l.id.length).toBeLessThan(40); for (const i of Object.keys(l.items ?? {})) expect(isItem(i) || i.startsWith('seed_')).toBe(true); const c = s.player.coins; s = run({ ...s, inventory: {} }, F.ActionSchema.parse({ type: 'letter', id: l.id }), now); expect(s.inventory).toMatchObject(l.items ?? {}); expect(s.player.coins).toBe(c + (l.coins ?? 0)); expect(() => run(s, { type: 'letter', id: l.id }, now)).toThrow('schon geöffnet'); }
    expect(unopened(s, now)).toHaveLength(0); expect(() => run(s, { type: 'letter', id: 'day:99999' }, now)).toThrow();
  });
  it('neue Farmen bekommen einen Willkommensbrief, und die Liste wächst nicht endlos', () => {
    expect(unopened(fresh(1), T).map((l) => l.id)).toEqual(expect.arrayContaining(['welcome'])); let m: string[] = ['welcome']; for (let i = 0; i < 300; i++) m = keepMail(m, `day:${i}`); expect(m).toHaveLength(25); expect(m[0]).toBe('welcome');
  });
});
describe('Besuch auf der Farm', () => {
  it('jeder schaut ab und zu vorbei und bringt beim ersten Gespräch etwas mit', () => {
    const came = new Set<NpcId>();
    for (let d = DAY; d < DAY + 60; d++) for (const n of ['martha', 'ben', 'clara', 'oskar'] as const) {
      const s = fresh(5, 0, dayStart(d)), t = dayStart(d) + 15 * H; if (npcAt(n, t, s.objects).area !== 'farm') continue; came.add(n);
      const p = applyAction(s, { type: 'talk', npc: n }, t, newId); expect(p.brought).toBeTruthy(); const after = mergePatch(s, p); expect(after.inventory[p.brought!.item]).toBe(p.brought!.qty); expect(applyAction(after, { type: 'talk', npc: n }, t, newId).brought).toBeUndefined();
    }
    expect(came.size).toBe(4);
  });
});
