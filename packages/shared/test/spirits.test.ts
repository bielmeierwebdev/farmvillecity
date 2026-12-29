import { describe, expect, it } from 'vitest';
import { applyAction, countOf, PACE, boxKey, caveOf, caveCode, DAY_MS, dayStart, DEFAULT_AVATAR, EXITS, findPath, gate, growDays, isBlocked, ITEM_IDS, isWet, MAP_SIZE, mergePatch, mineObjects, mineOcc, NEW_LIFE, NEW_TOOLS, objectDef, OCCS, progressAt, SPIRIT_FLOOR, SPIRIT_IDS, SPIRIT_STAGES, spiritAwake, spiritDef, spiritSpot, spiritStage, spiritTalk, weatherOf, type Action, type FarmState, type Plot, type SpiritId } from '../src/index';

const dry = (from: number) => { let d = from; while (weatherOf(d) === 'rain') d++; return d; }, DAY = dry(60);
const at = (id: SpiritId, d = DAY) => dayStart(d) + ({ mirabel: 22, quilla: 6, glimma: 12, nox: 22 }[id] / 24) * DAY_MS;
const plot = (x: number, crop: Plot['crop'], p: Partial<Plot> = {}): Plot => ({ x, y: 12, crop, at: dayStart(DAY), progress: 0, wetUntil: 0, ...p } as Plot);
const base = (o: Partial<FarmState> = {}): FarmState => ({ player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 0, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: 0, store: 2, life: { ...NEW_LIFE, tools: { ...NEW_TOOLS }, mine: { ...NEW_LIFE.mine, day: DAY, floor: SPIRIT_FLOOR, deepest: SPIRIT_FLOOR } } }, objects: {}, plots: {}, inventory: {}, animals: {}, jobs: {}, bonds: {} as never, furniture: {}, ...o });
const run = (s: FarmState, a: Action, t: number) => mergePatch(s, applyAction(s, a, t, () => 'x'));
const withPoints = (s: FarmState, id: SpiritId, points: number): FarmState => ({ ...s, player: { ...s.player, life: { ...s.player.life, spirits: { [id]: { points, talk: -1, gift: -1, bless: -1, until: 0 } } } } });

describe('Geheimnisvolle Wesen', () => {
  it('erscheinen an erreichbaren Plätzen, nur zu ihrer Zeit', () => {
    for (const id of SPIRIT_IDS) {
      const d = spiritDef(id); let seen = 0;
      for (let day = DAY; day < DAY + 40; day++) {
        const p = spiritSpot(id, at(id, day), { day, floor: SPIRIT_FLOOR }); if (!p) continue; seen++;
        if (d.area === 'mine') { const c = caveOf(caveCode(day, SPIRIT_FLOOR)), occ = mineOcc({ day, floor: SPIRIT_FLOOR, got: {}, chests: [] }); expect(findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y, 'mine'), () => 1, c.start, [p]), `${id} ${day}`).not.toBeNull(); }
        else { const area = d.area; expect(findPath(MAP_SIZE, (x, y) => isBlocked(OCCS[area], x, y, area), () => 1, gate(EXITS[area][0]).inner, [p]), `${id} ${day}`).not.toBeNull(); }
      }
      expect(seen, id).toBeGreaterThan(20); if (d.area !== 'mine') for (const [x, y] of d.spots) expect(isBlocked(OCCS[d.area], x, y, d.area), `${id} ${x},${y}`).toBe(false);
    }
    const noon = dayStart(DAY) + DAY_MS / 2; expect(SPIRIT_IDS.filter((id) => spiritAwake(id, noon))).toEqual(['glimma']);
    let wet = 60; while (weatherOf(wet) !== 'rain') wet++; expect(spiritAwake('quilla', dayStart(wet) + DAY_MS / 2)).toBe(true); expect(spiritAwake('mirabel', dayStart(wet) + DAY_MS * 0.9)).toBe(false); expect(spiritSpot('glimma', noon, { day: DAY, floor: 9 })).toBeNull();
  });
  it('kennen gültige Vorlieben und haben genug zu erzählen', () => {
    for (const id of SPIRIT_IDS) { const d = spiritDef(id); for (const i of [...d.love, ...d.like]) expect(ITEM_IDS).toContain(i); expect(d.love.some((i) => d.like.includes(i))).toBe(false); expect(d.rise).toHaveLength(SPIRIT_STAGES.length); expect(d.talk).toHaveLength(SPIRIT_STAGES.length + 1); expect(objectDef(d.keepsake).spirit).toBe(d.name); for (let st = 0; st < 5; st++) for (let n = 0; n < 8; n++) expect(spiritTalk(id, st, at(id), n)).toBeTruthy(); }
  });
  it('Reden und Schenken zählen einmal am Tag, mit dem Vertrauen kommen Belohnung und Andenken', () => {
    const t = at('mirabel'); let s = base({ inventory: { amethyst: 9 } }); expect(() => run(s, { type: 'spirit', id: 'mirabel', step: 'gift', item: 'amethyst' }, t)).toThrow('kennen');
    expect(() => run(s, { type: 'spirit', id: 'mirabel', step: 'talk' }, dayStart(DAY) + DAY_MS / 2)).toThrow('Luft');
    s = run(s, { type: 'spirit', id: 'mirabel', step: 'talk' }, t); s = run(s, { type: 'spirit', id: 'mirabel', step: 'talk' }, t); expect(s.player.life.spirits.mirabel!.points).toBe(10);
    s = run(s, { type: 'spirit', id: 'mirabel', step: 'gift', item: 'amethyst' }, t); expect(s.inventory.amethyst).toBe(8); expect(() => run(s, { type: 'spirit', id: 'mirabel', step: 'gift', item: 'amethyst' }, t)).toThrow('heute schon'); expect(() => run(s, { type: 'spirit', id: 'mirabel', step: 'bless' }, t)).toThrow('noch nicht genug');
    for (const [i, need] of SPIRIT_STAGES.entries()) { const next = run(withPoints(s, 'mirabel', need - 1), { type: 'spirit', id: 'mirabel', step: 'talk' }, t); expect(spiritStage(next.player.life.spirits.mirabel)).toBe(i + 1); expect(next.player.gems).toBeGreaterThan(s.player.gems); expect(next.inventory[boxKey('moon_lamp')] ?? 0).toBe(i === 2 ? 1 : 0); }
    // Das Andenken lässt sich aufstellen, aber nicht kaufen
    expect(() => run(s, { type: 'place', kind: 'moon_lamp', x: 20, y: 20, rot: 0 }, t)).toThrow('Geschenk von Mirabel');
  });
  it('Segen: Wachstum, nasse Felder, doppelter Fang und doppelte Ausbeute', () => {
    const fields = { '20,12': plot(20, 'carrot'), '21,12': plot(21, 'pumpkin' as never), '22,12': plot(22, null) }, bless = (id: SpiritId, points = 120) => run(withPoints(base({ plots: fields }), id, points), { type: 'spirit', id, step: 'bless' }, at(id));
    const crop = (s: FarmState) => s.plots['20,12'], t = at('mirabel'), young = { ...base(), plots: { '20,12': plot(20, 'carrot', { at: t }) } }, grown = run(withPoints(young, 'mirabel', 120), { type: 'spirit', id: 'mirabel', step: 'bless' }, t); expect(progressAt(crop(grown), t)).toBe(Math.ceil(growDays(crop(grown)) * 0.4)); expect(() => run(grown, { type: 'spirit', id: 'mirabel', step: 'bless' }, t)).toThrow('heute schon');
    expect(() => run(withPoints(base(), 'mirabel', 120), { type: 'spirit', id: 'mirabel', step: 'bless' }, t)).toThrow('wächst gerade nichts');
    const dawn = at('quilla'), misty = run(withPoints({ ...base(), plots: { '20,12': plot(20, 'carrot', { at: dawn }) } }, 'quilla', 120), { type: 'spirit', id: 'quilla', step: 'bless' }, dawn); expect(isWet(crop(misty), dawn + DAY_MS * 0.9)).toBe(true);
    const noon = at('glimma'), rock = Object.values(mineObjects(base().player.life.mine)).find((o) => o.kind === 'mine_rock')!, dig: Action = { type: 'dig', floor: SPIRIT_FLOOR, id: rock.id }, plain = run(base(), dig, noon).inventory.stone; expect(run(bless('glimma'), dig, noon).inventory.stone).toBe(plain * 2); expect(run(bless('glimma', 400), dig, noon).inventory.stone).toBe(plain * 3); expect(run(bless('glimma'), dig, noon + DAY_MS + 1).inventory.stone).toBe(plain);
    const night = at('nox'), b = bless('nox'), hook = (s: FarmState): FarmState => ({ ...s, player: { ...s.player, life: { ...s.player.life, cast: { x: 1, y: 1, bite: { fish: 'perch', at: night, until: night + 2000 } } as never } } });
    const pull = (s: FarmState) => countOf(run(run(hook(s), { type: 'reel' }, night + 500), { type: 'land', won: true }, night + 500 + 4000 * PACE).inventory, 'perch'); expect(pull(b)).toBe(2); expect(pull(base())).toBe(1);
  });
});
