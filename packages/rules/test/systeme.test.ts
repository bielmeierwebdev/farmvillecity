import { FEAST_PLANS, FEASTS, HOUSES, ROOMS, SCENES, SEASONS, WORKSHOPS, CRAFTS, DISHES, FARM, findItem, PROJECTS, npcById, toolGain, TOOLS } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { applyCommand, blocked, canMow, feastNow, hearts, houseAt, mineLayout, newSave, partnerOf, rivals, RuleError, SaveSchema, sceneFor, shaftAt, stillNeeded, whereIs, type Args, type Command, type CommandType, type SaveState } from '../src';

const start = () => { const s = newSave({ playerName: 'Mia', farmName: 'Testhof', birthday: { season: 'sommer', day: 3 } }, () => 0.1); s.wallet.coins = 1e6; return s; };
const run = <K extends CommandType>(s: SaveState, type: K, args: Args<K>, at = 0, random = () => 0.5) => { const r = applyCommand(s, { type, at, ...args } as unknown as Command, random).state; const p = SaveSchema.safeParse(r); if (!p.success) throw new Error(`${type}: ${p.error.message}`); return r; };
const night = (s: SaveState, random = () => 0.5) => run(s, 'sleep', { collapsed: false }, 0, random);
const bag = (s: SaveState, id: string, n = 1, q = 0) => { const i = s.bag.slots.findIndex((x) => !x); s.bag.slots[i] = { id, q, n }; return i; };
const has = (s: SaveState, id: string) => s.bag.slots.reduce((a, x) => a + (x?.id === id ? x.n : 0), 0);
const setDay = (s: SaveState, season: (typeof SEASONS)[number], day: number) => { s.clock.dayIndex = SEASONS.indexOf(season) * 28 + day - 1; return s; };

describe('Tiere', () => {
  it('ziehen ein, fressen, geben Milch und bleiben ohne Futter unzufrieden', () => {
    let s = start(); expect(() => run(s, 'buyAnimal', { kind: 'kuh', name: 'Paula' })).toThrow('Stall'); s.farm.buildings.stall = 1; s = run(s, 'buyAnimal', { kind: 'kuh', name: 'Paula' }); setDay(s, 'winter', 2);
    bag(s, 'heu', 20); for (let d = 0; d < 6; d++) { s = d ? run(s, 'feed', { home: 'stall' }) : s; s = run(s, 'pet', { id: 1 }); s = night(s); } expect(s.animals.list[0]!.love).toBeGreaterThan(100);
    s = run(s, 'gather', { id: 1 }); expect(has(s, 'milch')).toBe(1); expect(() => run(s, 'gather', { id: 1 })).toThrow('nichts für dich'); const before = s.animals.list[0]!.love; s = night(s); s = night(s); expect(s.animals.list[0]!.love).toBeLessThan(before + 5);
  });
  it('halten die Platzgrenze ein', () => { let s = start(); s.farm.buildings.huehnerhaus = 1; for (let i = 0; i < 4; i++) s = run(s, 'buyAnimal', { kind: 'huhn', name: `Huhn ${i + 1}` }); expect(() => run(s, 'buyAnimal', { kind: 'huhn', name: 'Fünf' })).toThrow('kein Platz'); });
});
describe('Werkstatt, Küche und Bau', () => {
  it('stellt nur nach Ablauf der Zeit etwas her', () => { let s = start(); const w = WORKSHOPS.find((x) => x.level <= 1)!, r = w.recipes[0]!; Object.entries(w.build).forEach(([k, n]) => bag(s, k, n)); s = run(s, 'buildWorkshop', { id: w.id, x: 125, y: 68 }); Object.entries(r.needs).forEach(([k, n]) => bag(s, k.startsWith('*') ? 'pastinake' : k, n)); s = run(s, 'workStart', { x: 125, y: 68, recipe: r.id, n: 1 }); expect(() => run(s, 'workTake', { x: 125, y: 68 })).toThrow('braucht noch'); s = night(s); s = night(s); s = run(s, 'workTake', { x: 125, y: 68 }); expect(has(s, r.out)).toBeGreaterThanOrEqual(r.n); });
  it('kennt zu jedem Rezept und jeder Anleitung alle Gegenstände', () => { const ids = [...DISHES.flatMap((d) => [d.id, ...Object.keys(d.needs)]), ...WORKSHOPS.flatMap((w) => [...Object.keys(w.build), ...w.recipes.flatMap((r) => [r.out, ...Object.keys(r.needs)])]), ...CRAFTS.flatMap((c) => [c.out, ...Object.keys(c.needs)]), ...PROJECTS.flatMap((p) => Object.keys(p.needs))]; expect(ids.filter((i) => !i.startsWith('*') && !findItem(i))).toEqual([]); });
  it('kocht erst mit Küche und nur bekannte Gerichte', () => { let s = start(); const d = DISHES.find((x) => x.from === 'start')!; Object.entries(d.needs).forEach(([k, n]) => bag(s, k === '*obst' ? 'apfel' : k === '*fisch' ? 'karpfen' : k === '*ernte' ? 'pastinake' : k, n)); expect(() => run(s, 'cook', { id: d.id, n: 1 })).toThrow('Küche'); s.farm.buildings.haus = 2; s = run(s, 'cook', { id: d.id, n: 1 }); expect(has(s, d.id)).toBe(1); s.player.energy = 10; s = run(s, 'eat', { i: s.bag.slots.findIndex((x) => x?.id === d.id) }); expect(s.player.energy).toBeGreaterThan(10); });
  it('baut alle Stadtprojekte nacheinander, danach steht jedes Haus', () => {
    let s = start(); for (const p of PROJECTS) { Object.entries(p.needs).forEach(([k, n]) => { s.bag.slots = [{ id: k, q: 0, n }, ...Array<null>(11).fill(null)]; s = run(s, 'donate', { id: p.id }); }); expect(stillNeeded(s, p.id).every(([, n]) => n === 0), p.id).toBe(true); s = run(s, 'startProject', { id: p.id }); for (let d = 0; d < p.days; d++) s = night(s); expect(s.world.done, p.id).toContain(p.id); }
    for (const h of HOUSES) if (!h.farm) { expect(ROOMS.some((r) => r.id === h.id), h.id).toBe(true); expect(blocked(s, h.x + h.door, h.y + h.h), `Tür ${h.id}`).toBe(false); expect(houseAt(h.x, h.y)?.id).toBe(h.id); }
  });
});
describe('Kochen und Werkzeuge', () => {
  it('macht mit einer goldenen Zutat nur ein goldenes Gericht', () => { let s = start(); s.farm.buildings.haus = 2; bag(s, 'ei', 19); bag(s, 'ei', 1, 2); s = run(s, 'cook', { id: 'spiegelei', n: 20 }); const made = (q: number) => s.bag.slots.reduce((a, x) => a + (x?.id === 'spiegelei' && x.q === q ? x.n : 0), 0); expect([made(0), made(1), made(2)]).toEqual([19, 0, 1]); expect(has(s, 'ei')).toBe(0); expect(() => run(s, 'cook', { id: 'spiegelei', n: 1 })).toThrow('Dir fehlt'); });
  it('lässt die bessere Sense mehrere Kacheln auf einmal mähen', () => {
    const s = start(); let at: [number, number] | null = null; for (let y = FARM.y; y < FARM.y + FARM.h && !at; y++) for (let x = FARM.x; x < FARM.x + FARM.w && !at; x++) if (canMow(s, x, y) && canMow(s, x + 1, y)) at = [x, y]; const [x, y] = at!, tiles: [number, number][] = [[x, y], [x + 1, y]];
    expect(() => run(s, 'mow', { tiles })).toThrow('zu klein'); s.player.tools.sense = 1; const r = run(s, 'mow', { tiles }); expect(tiles.some(([a, b]) => canMow(r, a, b))).toBe(false); expect(s.player.energy - r.player.energy).toBeLessThanOrEqual(1); expect(() => run(r, 'mow', { tiles })).toThrow('nichts zu mähen');
  });
  it('lässt beim Angeln Zeit vergehen, mit besserer Angel weniger, und nie über den Tag hinaus', () => { const s = start(); expect(run(s, 'cast', { water: 'fluss' }, 100).clock.minute).toBe(115); s.player.tools.angel = 4; expect(run(s, 'cast', { water: 'fluss' }, 100).clock.minute).toBe(110); expect(run(s, 'cast', { water: 'fluss' }, 1198).clock.minute).toBe(1200); });
  it('verspricht für jede Ausbaustufe eine Wirkung', () => { for (const t of TOOLS) if (t !== 'schwert') for (let i = 1; i < 5; i++) expect(toolGain(t, i), `${t} ${i}`).not.toBe(toolGain(t, i - 1)); });
});
describe('Angeln und Mine', () => {
  it('gibt den Fisch erst nach dem Tauziehen', () => { let s = start(); expect(() => run(s, 'reel', { won: true, perfect: true })).toThrow('nichts am Haken'); s = run(s, 'cast', { water: 'fluss' }, 100, () => 0.1); const h = s.player.hook!; expect(has(s, h.id)).toBe(0); expect(() => run(s, 'cast', { water: 'fluss' })).toThrow('schon einen Biss'); const lost = run(s, 'reel', { won: false, perfect: false }); expect(has(lost, h.id)).toBe(0); s = run(s, 'reel', { won: true, perfect: false }); expect(has(s, h.id)).toBe(1); });
  it('lässt niemanden Ebenen überspringen und findet über Steine den Schacht', () => {
    let s = start(); s.player.energy = 9999; s.player.tools.spitzhacke = 2; expect(() => run(s, 'mine', { level: 1 })).toThrow('verschüttet'); s.world.flags.push('felssturz'); s = run(s, 'mine', { level: 1 }); expect(() => run(s, 'mine', { level: 2 })).toThrow('Aufzug');
    let i = 0; for (const r of mineLayout(s.mine.seed, 1).rocks) { if (shaftAt(s)) break; s.player.energy = 200; s = run(s, 'rock', { i: r.i }, 0, () => (i++ % 7) / 7); } expect(shaftAt(s)).not.toBeNull(); s = run(s, 'mine', { level: 2 }); expect(s.mine.deepest).toBe(2); expect(() => run(s, 'rock', { i: 999 as never })).toThrow();
  });
  it('kämpft, verliert Lebenspunkte und fällt höchstens in Ohnmacht', () => { let s = start(); s.world.flags.push('felssturz'); s = run(s, 'mine', { level: 1 }); for (let k = 0; k < 10; k++) { try { s = run(s, 'swing', { i: 0 }); } catch { break; } } expect(s.mine.gone).toContain('1:m0'); s.mine.gone = []; const coins = s.wallet.coins; for (let k = 0; k < 60 && s.mine.level; k++) s = run(s, 'hurt', { i: 0 }); expect(s.mine.level).toBe(0); expect(s.player.health).toBeGreaterThan(0); expect(coins - s.wallet.coins).toBe(500); });
});
describe('Bewohner', () => {
  it('werden Freunde, erleben alle Szenen, heiraten und ziehen ein', () => {
    let s = start(); s.farm.buildings.haus = 2; const love = npcById.get('ines')!.love[0]!; let days = 0;
    for (; days < 400 && !s.social.married; days++) { s = run(s, 'talk', { npc: 'ines' }); while (sceneFor(s, 'ines')) s = run(s, 'scene', { npc: 'ines', choice: 0 }); s.bag.slots[0] = { id: love, q: 2, n: 5 }; try { s = run(s, 'gift', { npc: 'ines', i: 0 }); } catch (e) { expect(e).toBeInstanceOf(RuleError); }
      if (hearts(s, 'ines') === 8 && !s.social.people.ines!.dating) { s.bag.slots[1] = { id: 'blumenstrauss', q: 0, n: 1 }; s = run(s, 'gift', { npc: 'ines', i: 1 }); } if (hearts(s, 'ines') === 10 && !s.social.wedding && s.social.people.ines!.scenes.includes('ines-10')) { s.bag.slots[1] = { id: 'mondanhaenger', q: 0, n: 1 }; s = run(s, 'gift', { npc: 'ines', i: 1 }); } s = night(s); }
    expect(s.social.married).toBe('ines'); expect(days).toBeGreaterThan(20); expect(s.social.people.ines!.scenes).toEqual(SCENES.filter((x) => x.npc === 'ines').map((x) => x.id)); expect(whereIs(s, 'ines', 0)!.spot).toBe('in:haus');
  });
  it('lassen sich nicht mit Geschenken überhäufen', () => { let s = start(); const i = bag(s, 'honig', 9); s = run(s, 'gift', { npc: 'tarek', i }); expect(() => run(s, 'gift', { npc: 'tarek', i })).toThrow('Heute hast du'); });
});
describe('Feste', () => {
  it('laufen alle 14 mit ihrer Aktivität und zählen nur einmal am Tag', () => {
    for (const f of FEASTS) { const s = setDay(start(), f.season, f.day), p = feastNow(s)!; expect(p.id).toBe(FEAST_PLANS.find((x) => x.id === f.id)!.id); s.world.done.push('bruecke', 'markt', 'hafen'); s.bag.slots[0] = { id: { blume: 'tulpe', kuerbis: 'kuerbis', gericht: 'brot', ernte: 'pastinake' }[p.need as string] ?? 'honig', q: 1, n: 2 }; s.farm.buildings.stall = 1; let t = run(s, 'buyAnimal', { kind: 'kuh', name: 'Paula' }); const a = { score: 60, i: 0, animal: 1 };
      expect(() => run(t, 'feast', a, 0), f.id).toThrow('nicht im Gang'); t = run(t, 'feast', a, p.from + 5); expect(t.feast, f.id).toMatchObject({ played: true }); expect(t.wallet.tokens).toBeGreaterThan(0); expect(() => run(t, 'feast', a, p.from + 9)).toThrow('schon mitgemacht'); expect(rivals(t).length).toBe(3); expect(npcById.has(partnerOf(t))).toBe(true); }
  });
});
