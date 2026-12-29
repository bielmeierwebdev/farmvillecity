import { describe, expect, it } from 'vitest';
import { DAY_MS, weatherOf, MIN_TUG, MAX_TUG, calmHand, tugAt, tug, TUG_START, type Tug, type FishId, type LegendId, LEGEND_IDS, countOf, ITEM_IDS, PACE, isWild, applyAction, areaBlocked, areaPath, dayStart, DEFAULT_AVATAR, EXITS, exitTo, FEST_GOALS, festAt, festClaim, festGive, fieldLimit, findPath, FISH, FISH_IDS, fishNow, footprint, freeNear, gate, GATHER, isBlocked, LAND_PLAN, castLine, BOAT, TRIP_MS, boardBoat, arrival, veil, MAP_SIZE, MAPS, mergePatch, NEW_LIFE, nextFest, NODES, nodeState, NPC_IDS, npcAt, occupancy, OCCS, PUBLIC_AREAS, rateFarm, realDay, realWeek, RuleError, SEASONS, starterFarm, step, terrainAt, titlesOf, TROPHIES, trophies, weekEnd, key, type Action, type Area, type FarmState, type SharedArea } from '../src';

/** Erster Festtag im Frühling des fünften Jahres */
const FEST = dayStart(480 + 5), MIN = 60_000;
let n = 0;
function fresh(level = 6, inventory: Record<string, number> = {}, now = FEST): FarmState {
  const f = starterFarm(now);
  return {
    player: { id: 'p', name: 'Test', avatar: DEFAULT_AVATAR, coins: 50_000, gems: 0, stats: {}, claimed: [], daily: { day: realDay(now), counts: {}, claimed: [] }, playSeconds: 0, store: 2, life: NEW_LIFE, createdAt: now },
    plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])), objects: Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }])), inventory, furniture: {}, bonds: {}, animals: {}, jobs: {},
  };
}
const run = (s: FarmState, a: Action, now = FEST) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));

describe('Gebiete', () => {
  it('sind miteinander verbunden, Straßen passen zusammen und jede Sammelstelle ist erreichbar', () => {
    for (const from of ['farm', ...PUBLIC_AREAS] as Area[]) for (const e of EXITS[from]) { const back = exitTo(e.to, from); expect(back, `${e.to} -> ${from}`).toBeDefined(); if (e.to !== 'beach' && from !== 'beach') expect(back!.at).toBe(e.at); }
    for (const a of PUBLIC_AREAS) expect(areaPath('farm', a).at(-1)).toBe(a);
    for (const a of PUBLIC_AREAS) {
      const block = areaBlocked(a), start = gate(EXITS[a][0]).edge, reach = (x: number, y: number) => findPath(MAP_SIZE, block, () => 1, start, [{ x, y }]) !== null;
      for (const e of EXITS[a]) expect(reach(gate(e).edge.x, gate(e).edge.y), `${a} ${e.to}`).toBe(true);
      for (const o of Object.values(MAPS[a])) if (o.kind in NODES || o.kind === 'fest_stall' || o.kind === 'signpost') {
        const [w, h] = footprint(o.kind, o.rot); let ok = false;
        for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) ok ||= !block(o.x + i, o.y + j) && reach(o.x + i, o.y + j);
        expect(ok, `${a}: ${o.id}`).toBe(true);
      }
    }
  });
  it('enthalten alles, was sie versprechen', () => {
    const c = (a: 'forest' | 'lake' | 'quarry' | 'fair' | 'orchard' | 'beach', k: string) => Object.values(MAPS[a]).filter((o) => o.kind === k).length;
    expect([c('forest', 'log'), c('forest', 'mushrooms'), c('forest', 'berrybush'), c('quarry', 'boulder'), c('quarry', 'ore'), c('quarry', 'mine'), c('fair', 'fest_stall'), c('fair', 'stage'), c('lake', 'jetty')]).toEqual([8, 7, 5, 7, 4, 1, 1, 1, expect.any(Number)]);
    expect(c('lake', 'jetty')).toBeGreaterThan(5); expect([c('orchard', 'cherry_tree'), c('orchard', 'apple_tree'), c('orchard', 'plum_tree'), c('orchard', 'hive'), c('orchard', 'press')]).toEqual([6, 6, 6, 3, 1]); for (const a of ['forest', 'lake', 'quarry', 'fair', 'orchard', 'beach'] as const) expect(c(a, 'find')).toBeGreaterThan(1);
    expect([c('beach', 'shells'), c('beach', 'driftwood'), c('beach', 'cutter'), c('beach', 'beach_chair'), c('beach', 'boat'), c('beach', 'buoy')]).toEqual([6, 3, 1, 3, 1, 4]); expect(c('beach', 'jetty')).toBeGreaterThan(14); expect(c('beach', 'palm')).toBeGreaterThan(5);
  });
  it('Bewohner laufen auch durch die neuen Gebiete, ohne zu springen oder durch Wände zu gehen', () => {
    const seen = new Set<string>(), bad: string[] = [], farm = fresh().objects;
    for (const id of NPC_IDS) for (const d of [484, 485, 520, 521]) {
      let last = npcAt(id, dayStart(d), farm);
      for (let t = 200; t < 48 * MIN; t += 200) { const p = npcAt(id, dayStart(d) + t, farm); seen.add(p.area); if (p.area === last.area && Math.hypot(p.x - last.x, p.y - last.y) > 0.7 && !p.seated && !last.seated) bad.push(`${id} ${d} ${p.area} springt`); if (p.moving && p.area !== 'farm' && isBlocked(OCCS[p.area as SharedArea], Math.floor(p.x), Math.floor(p.y), p.area)) bad.push(`${id} ${p.area} ${p.x} ${p.y}`); last = p; }
    }
    expect(bad).toEqual([]); expect(seen).toContain('lake'); expect(seen).toContain('fair'); expect(seen).toContain('orchard');
  });
});
describe('Sammeln', () => {
  it('gibt Waren, wächst nach und ruht im Winter', () => {
    const log = [...GATHER.values()].find((e) => e.kind === 'log')!, berry = [...GATHER.values()].find((e) => e.kind === 'berrybush')!;
    let s = run(fresh(), { type: 'gather', node: log.id });
    expect(s.inventory.wood).toBeGreaterThanOrEqual(2); expect(s.player.stats.gather).toBe(1);
    expect(() => run(s, { type: 'gather', node: log.id }, FEST + 29 * MIN)).toThrow(RuleError);
    s = run(s, { type: 'gather', node: log.id }, FEST + 30 * MIN); expect(s.player.stats.gather).toBe(2);
    expect(nodeState(berry.id, {}, dayStart(480 + 95))).toMatchObject({ ready: false, why: 'season' });
    expect(() => run(s, { type: 'gather', node: 'q_gibtsnicht' })).toThrow(RuleError);
  });
  it('Steinbruch steht offen, Festfunde nur während des Festes', () => {
    const rock = [...GATHER.values()].find((e) => e.kind === 'boulder')!, find = [...GATHER.values()].find((e) => e.kind === 'find')!;
    expect(() => run(fresh(2), { type: 'gather', node: rock.id })).not.toThrow();
    expect(run(fresh(2), { type: 'gather', node: find.id }).player.life.marks).toBe(1);
    expect(() => run(fresh(2, {}, dayStart(480)), { type: 'gather', node: find.id }, dayStart(480))).toThrow(RuleError);
  });
  it('voller Lagerraum verhindert das Sammeln, ohne die Stelle zu leeren', () => {
    const s = fresh(6, Object.fromEntries(ITEM_IDS.filter((i) => i !== 'wood').map((i) => [i, 1]))), log = [...GATHER.values()].find((e) => e.kind === 'log')!;
    expect(() => run(s, { type: 'gather', node: log.id })).toThrow('voll'); expect(s.player.life.gathered).toEqual({}); expect(NEW_LIFE.marks).toBe(0); expect(NEW_LIFE.gathered).toEqual({});
  });
});
describe('Angeln', () => {
  const water = { x: 18, y: 14 }, bens = (s: FarmState): FarmState => ({ ...s, bonds: { ben: { points: 0, talkDay: -1, giftDay: -1, favor: null, done: [], memories: { 'met:first': { kind: 'met', ref: 'first', value: '', count: 1, at: 0 } } } } });
  it('braucht Bens Angel, Wasser und den richtigen Moment', () => {
    expect(terrainAt(water.x, water.y, 'lake')).toBe('water');
    expect(() => run(fresh(), { type: 'cast', area: 'lake', ...water })).toThrow('Ben');
    expect(() => run(bens(fresh()), { type: 'cast', area: 'lake', x: 4, y: 5 })).toThrow('beißt nichts');
    const s = run(bens(fresh()), { type: 'cast', area: 'lake', ...water }), c = s.player.life.cast!.bite!;
    expect(c.at - FEST).toBeGreaterThanOrEqual(3500 * PACE - 1); expect(c.at - FEST).toBeLessThanOrEqual(12_000 * PACE);
    expect(applyAction(s, { type: 'reel' }, c.at - 1, () => '').caught).toEqual({ fish: null, why: 'early' });
    expect(applyAction(s, { type: 'reel' }, c.until + 5000, () => '').caught).toEqual({ fish: null, why: 'late' });
    expect(applyAction(s, { type: 'reel' }, c.at + 60, () => '').caught).toEqual({ fish: null, why: 'early' });
    const h = applyAction(s, { type: 'reel' }, c.at + 500, () => ''), u = mergePatch(s, h); expect(h.caught).toEqual({ fish: null, why: 'hooked' }); expect(u.inventory[c.fish]).toBeUndefined(); const end = c.at + 500 + 4000 * PACE;
    expect(applyAction(u, { type: 'land', won: true }, c.at + 600, () => '').caught!.why).toBe('lost'); expect(applyAction(u, { type: 'land', won: false }, end, () => '').caught!.why).toBe('lost'); expect(applyAction(u, { type: 'land', won: true, perfect: true }, end, () => '').caught!.item).toMatch(/\+[12]$/);
    const p = applyAction(u, { type: 'land', won: true }, end, () => ''), t = mergePatch(u, p);
    expect(p.caught).toMatchObject({ fish: c.fish, why: 'ok', first: true }); expect(countOf(t.inventory, c.fish)).toBe(1); expect(t.player.life.cast).toBeNull(); expect(NEW_LIFE.fish).toEqual({});
    expect(() => run(t, { type: 'reel' }, c.at + 600)).toThrow(RuleError);
  });
  it('jede Art beißt irgendwann', () => {
    const seen = new Set<string>(); for (let d = 0; d < 120; d += 3) for (let h = 0; h < 24; h += 2) for (const a of ['lake', 'village', 'farm', 'beach', 'sea'] as const) { const l = fishNow(a, dayStart(d) + (h / 24) * 48 * MIN); expect(l.length).toBeGreaterThan(0); l.forEach((f) => seen.add(f)); }
    expect(seen.size).toBe(FISH_IDS.length); for (const f of FISH_IDS) expect(FISH[f].window).toBeGreaterThan(1000);
  });
  it('jeder Fisch kämpft anders: wer beim Ziehen loslässt, gewinnt, wer stur kurbelt, verliert die kräftigen', () => {
    const play = (f: FishId, seed: number, hand: (s: Tug) => boolean, easy = false) => { let s = TUG_START; while (!s.over && s.ms < MAX_TUG) s = tug(s, f, seed, hand(s), 16, easy); return s; };
    for (const f of [...FISH_IDS, ...LEGEND_IDS]) for (let seed = 1; seed < 30; seed++) {
      // reagiert erst nach einer Viertelsekunde
      const good = play(f, seed, (s) => !tugAt(f, seed, Math.max(0, s.ms - 250)).pull && s.tense < 0.6); expect(good.over, `${f} ${seed}`).toBe('won'); expect(good.ms).toBeGreaterThan(MIN_TUG);
      expect(play(f, seed, (s) => calmHand(s, f, seed), true).over, f).toBe('won'); expect(play(f, seed, () => false).over).toBe('away');
      if (FISH[f].fight.power > 1.2) expect(play(f, seed, () => true).over, f).not.toBe('won');
    }
  });
  it('sagenhafte Fische zeigen sich erst Geübten, zur rechten Zeit und nur einmal', () => {
    const when = (f: LegendId) => { for (let d = 0; d < 240; d++) for (let h = 0; h < 24; h++) { const t = dayStart(d) + ((h + 0.5) / 24) * DAY_MS; if (fishNow(FISH[f].where[0], t, [f]).includes(f)) return t; } return 0; };
    for (const f of LEGEND_IDS) { const t = when(f); expect(t, f).toBeGreaterThan(0); expect(fishNow(FISH[f].where[0], t)).not.toContain(f); let n = 0; for (let i = 0; i < 3000; i++) if (castLine(FISH[f].where[0], 1, 1, t, i, 0, 1, [f]).bite!.fish === f) n++; expect(n, f).toBeGreaterThan(20); expect(n, f).toBeLessThan(400); }
    let rain = 0; for (let d = 0; d < 120; d++) if (fishNow('beach', dayStart(d) + DAY_MS / 2, ['storm_ray']).includes('storm_ray')) { rain++; expect(weatherOf(d)).toBe('rain'); } expect(rain).toBeGreaterThan(5);
  });
  it('im Farmteich beißt nur Kleines, auf See geht es schneller', () => {
    const s = bens(fresh()), pond = run(s, { type: 'cast', area: 'farm', x: 24, y: 20 }); expect(pond.player.life.cast!.bite).toBeDefined();
    for (let i = 0; i < 200; i++) { expect(['perch', 'carp']).toContain(castLine('farm', 24, 20, FEST + i * 977, i).bite!.fish); expect(castLine('sea', 14, 18, FEST + i * 977, i).bite!.at - FEST - i * 977).toBeLessThanOrEqual(6000 * PACE); }
    for (const f of ['tuna', 'swordfish', 'lanternfish'] as const) expect(FISH[f].where).toEqual(['sea']);
    expect(() => run(s, { type: 'cast', area: 'farm', x: 13, y: 12 })).toThrow('beißt nichts');
  });
});
describe('Bootsfahrt', () => {
  const ben = { ben: { points: 0, talkDay: -1, giftDay: -1, favor: null, done: [], memories: { 'met:first': { kind: 'met' as const, ref: 'first', value: '', count: 1, at: 0 } } } }, sailor = (id: string, coins: number): FarmState => { const s = fresh(); return { ...s, bonds: ben, player: { ...s.player, id, coins } }; };
  it('kostet einmal, läuft ab und lässt sich nicht verlängern', () => {
    expect(() => run(fresh(), { type: 'sail' })).toThrow('Ben'); expect(() => run(sailor('a', BOAT.price - 1), { type: 'sail' })).toThrow('Münzen');
    expect(() => run(sailor('a', 100), { type: 'cast', area: 'sea', x: 14, y: 18 })).toThrow('vorbei');
    const s = run(sailor('a', 100), { type: 'sail' }); expect(s.player.coins).toBe(100 - BOAT.price); expect(s.player.stats.sail).toBe(1); expect(s.player.life.trip).toEqual({ host: 'a', until: FEST + TRIP_MS, crew: [] }); expect(NEW_LIFE.trip).toBeNull();
    expect(() => run(s, { type: 'sail' }, FEST + 1000)).toThrow('läuft noch');
    expect(run(s, { type: 'cast', area: 'sea', x: 14, y: 18 }, FEST + 1000).player.life.cast).not.toBeNull(); expect(() => run(s, { type: 'cast', area: 'sea', x: 14, y: 18 }, FEST + TRIP_MS)).toThrow('vorbei'); expect(() => run(s, { type: 'cast', area: 'sea', x: 14, y: 16 }, FEST + 1000)).toThrow('beißt nichts');
  });
  it('Mitfahrende zahlen an den Kapitän, bis das Boot voll ist', () => {
    let cap = run(sailor('a', 100), { type: 'sail' }).player; const before = cap.coins;
    for (let i = 0; i < BOAT.seats; i++) { const r = boardBoat(sailor(`r${i}`, 20).player, cap, FEST + 5000, FEST + 5000); expect(r.mine.player!.coins).toBe(20 - BOAT.share); expect(r.mine.player!.life.trip).toMatchObject({ host: 'a', until: FEST + TRIP_MS }); expect(() => boardBoat(sailor(`r${i}`, 99).player, r.theirs.player!, FEST + 6000, FEST + 6000)).toThrow('Mannschaft'); cap = r.theirs.player!; }
    expect(cap.coins).toBe(before + BOAT.seats * BOAT.share); expect(() => boardBoat(sailor('x', 99).player, cap, FEST + 6000, FEST + 6000)).toThrow('voll');
    const free = run(sailor('a', 100), { type: 'sail' }).player; expect(() => boardBoat(sailor('x', 3).player, free, FEST, FEST)).toThrow('Münzen'); expect(() => boardBoat(sailor('x', 99).player, free, FEST + TRIP_MS - 1000, FEST + TRIP_MS - 1000)).toThrow('Rückweg'); expect(() => boardBoat(free, free, FEST, FEST)).toThrow('Rückweg');
  });
  it('das Deck ist begehbar, das Wasser nicht, und zurück geht es an den Steg', () => {
    const at = arrival(OCCS.sea, 'sea'), back = arrival(OCCS.beach, 'beach', null, 'sea'), sea = areaBlocked('sea'); expect(sea(Math.floor(at.x), Math.floor(at.y))).toBe(false); expect(areaBlocked('beach')(Math.floor(back.x), Math.floor(back.y))).toBe(false);
    let deck = 0; for (let x = 0; x < 32; x++) for (let y = 0; y < 32; y++) if (!sea(x, y)) deck++; expect(deck).toBeGreaterThan(12); expect(deck).toBeLessThan(21); expect(sea(14, 18)).toBe(true);
    expect(findPath(MAP_SIZE, areaBlocked('beach'), () => 1, gate(EXITS.beach[0]).edge, [{ x: Math.floor(back.x), y: Math.floor(back.y) }])).not.toBeNull();
  });
});
describe('Ausbau', () => {
  it('Land kostet Material, öffnet genau sechs Spalten und bleibt begehbar', () => {
    const s = fresh(12, { wood: 200, stone: 200, ore: 20 });
    expect(() => run(fresh(12), { type: 'expand', what: 'land' })).toThrow('fehlt');
    expect(() => run(s, { type: 'till', x: 42, y: 10 })).toThrow(RuleError);
    let t = run(s, { type: 'expand', what: 'land' });
    expect(t.player.coins).toBe(50_000 - LAND_PLAN[0].coins); expect(t.inventory.wood).toBe(188);
    t = { ...t, objects: Object.fromEntries(Object.entries(t.objects).filter(([, o]) => !isWild(o.kind))) };
    t = run(t, { type: 'till', x: 46, y: 10 }); expect(t.plots['46,10']).toBeDefined(); expect(() => run(t, { type: 'till', x: 47, y: 10 })).toThrow(RuleError);
    const occ = occupancy(t.objects); expect(isBlocked(occ, 44, 12)).toBe(false); expect(isBlocked(occupancy(s.objects), 44, 12)).toBe(true);
    expect(findPath(MAP_SIZE, (x, y) => isBlocked(occ, x, y), () => 1, { x: 13, y: 11 }, [{ x: 43, y: 20 }])).not.toBeNull();
    const m = Object.values(t.objects).find((o) => o.kind === 'marker')!; expect(() => run(t, { type: 'remove', id: m.id })).toThrow(RuleError); expect(() => run(t, { type: 'move', id: m.id, x: 5, y: 26, rot: 0 })).toThrow(RuleError);
    t = run(run(t, { type: 'expand', what: 'land' }), { type: 'expand', what: 'land' }); expect(terrainAt(46, 10, 'farm', 3)).toBe('grass'); expect(() => run(t, { type: 'expand', what: 'land' })).toThrow('fehlt');
  });
  it('das Haus wächst in zwei Stufen und bringt Felder', () => {
    const s = fresh(10, { wood: 200, stone: 200, ore: 20 }), up = (e: FarmState): FarmState => { const id = Object.values(e.objects).find((o) => o.kind.startsWith('house'))!.id, w = run(e, { type: 'expand', what: 'house' }); expect(id in w.player.life.sites).toBe(true); return { ...w, player: { ...w.player, life: { ...w.player.life, sites: {} } }, objects: { ...w.objects, [id]: { ...w.objects[id], kind: w.objects[id].kind === 'house' ? 'house2' : 'house3' } } }; }, a = up(s), b = up(a);
    expect(Object.values(b.objects).filter((o) => o.kind.startsWith('house')).map((o) => o.kind)).toEqual(['house3']);
    expect(fieldLimit(b.objects)).toBe(fieldLimit(s.objects) + 32); expect(rateFarm(b).points).toBeGreaterThan(rateFarm(s).points); expect(() => run(b, { type: 'expand', what: 'house' })).toThrow('voll ausgebaut');
  });
});
describe('Feste', () => {
  it('jede Jahreszeit hat ihr Fest mit Anfang und Ende', () => {
    for (let i = 0; i < 4; i++) { const f = festAt(dayStart(480 + i * 30 + 10))!; expect(f.season).toBe(SEASONS[i]); expect(f.end).toBe(dayStart(480 + i * 30 + 27)); expect(festAt(f.start - 1)).toBeNull(); expect(festAt(f.end)).toBeNull(); expect(nextFest(f.end).season).toBe(SEASONS[(i + 1) % 4]); }
  });
  it('Festschmuck kostet Marken und gibt es nur zur richtigen Zeit', () => {
    const s = fresh(), rich = { ...s, player: { ...s.player, life: { ...NEW_LIFE, marks: 20 } } }, put = (kind: 'beehive' | 'snowman'): Action => ({ type: 'place', kind, x: 16, y: 24, rot: 0 });
    expect(() => run(s, put('beehive'))).toThrow('Festmarken'); expect(() => run(rich, put('snowman'))).toThrow('während'); expect(run(rich, put('beehive')).player.life.marks).toBe(11);
  });
  it('Spenden füllen das Dorfziel, Belohnungen gibt es einmal', () => {
    let s = fresh(6, { bread: 10, corn: 5 }); expect(() => festGive(s, 'corn', 1, FEST)).toThrow('nicht gebraucht'); expect(() => festGive(s, 'bread', 11, FEST)).toThrow(RuleError);
    const g = festGive(s, 'bread', 10, FEST); expect(g).toMatchObject({ points: 50, first: true }); expect(() => festClaim(s, 0, 50, FEST)).toThrow('Spende'); s = mergePatch(s, g.patch);
    expect(s.inventory.bread).toBe(0); expect(s.player.life.marks).toBe(10); expect(() => festClaim(s, 1, 50, FEST)).toThrow('noch nicht');
    s = mergePatch(s, festClaim(s, 0, 50, FEST)); expect(s.player.life.marks).toBe(10 + FEST_GOALS[0].marks); expect(() => festClaim(s, 0, 50, FEST)).toThrow('schon');
  });
  it('Die Woche wechselt montags', () => {
    const mon = Date.UTC(2027, 0, 4); expect(realWeek(mon)).toBe(realWeek(mon - 1) + 1); expect(weekEnd(mon)).toBe(mon + 7 * 86_400_000); expect(realWeek(mon + 6.9 * 86_400_000)).toBe(realWeek(mon));
  });
});
describe('Erfolge und Bewertung', () => {
  it('gibt es je Stufe einmal, Gold bringt einen Titel', () => {
    let s = fresh(1); s = { ...s, player: { ...s.player, stats: { photo: 40 } } };
    expect(() => run(s, { type: 'trophy', trophy: 'fish' })).toThrow(RuleError); expect(() => run(s, { type: 'title', title: 'Auge für Schönes' })).toThrow(RuleError);
    for (let i = 0; i < 3; i++) s = run(s, { type: 'trophy', trophy: 'photo' });
    expect(() => run(s, { type: 'trophy', trophy: 'photo' })).toThrow(RuleError); expect(titlesOf(s.player.life.trophies)).toEqual(['Auge für Schönes']);
    expect(run(s, { type: 'title', title: 'Auge für Schönes' }).player.life.title).toBe('Auge für Schönes'); expect(new Set(TROPHIES.map((t) => t.id)).size).toBe(TROPHIES.length); expect(trophies(s)).toHaveLength(TROPHIES.length);
  });
  it('Farmbewertung steigt mit Vielfalt', () => {
    const s = fresh(), r = rateFarm(s); expect(r.stars).toBeGreaterThanOrEqual(1); expect(r.parts.reduce((a, p) => a + p[1], 0)).toBe(r.points);
    expect(rateFarm(run({ ...s, inventory: { ...s.inventory, wood: 50, stone: 50 } }, { type: 'place', kind: 'coop', x: 16, y: 24, rot: 0 })).points).toBe(r.points + 25);
  });
  it('Schrittprüfung gilt auch in den neuen Gebieten', () => {
    const free = freeNear(OCCS.lake, 'lake', 6, 10)!, b = { x: free.x + 0.5, y: free.y + 0.5, dir: 0, anim: 'walk' as const, at: 0, budget: 8 };
    expect(step(b, { x: 18.5, y: 15.5, dir: 0, anim: 'walk' }, 1000, OCCS.lake, 'lake')).toBeNull();
  });
});
describe('Obstplantage', () => {
  it('trägt je nach Jahreszeit und gibt Obst für neue Rezepte', () => {
    const one = (k: string) => [...GATHER.values()].find((e) => e.kind === k)!, spring = dayStart(480 + 3), summer = dayStart(480 + 40), autumn = dayStart(480 + 70), winter = dayStart(480 + 100);
    const ready = (k: string, at: number) => nodeState(one(k).id, {}, at).ready;
    expect([spring, summer, autumn, winter].map((t) => [ready('cherry_tree', t), ready('apple_tree', t), ready('plum_tree', t), ready('hive', t)])).toEqual([[true, false, false, true], [true, true, true, true], [false, true, true, true], [false, false, false, false]]);
    expect(() => run(fresh(3, {}, winter), { type: 'gather', node: one('apple_tree').id }, winter)).toThrow('Äpfel gibt es nur im Sommer und Herbst.');
    expect(run(fresh(3, {}, summer), { type: 'gather', node: one('cherry_tree').id }, summer).inventory.cherry).toBeGreaterThan(2);
  });
});
describe('Geheimnis der Angel', () => {
  const s = (() => { const f = fresh(); return { ...f, bonds: { ben: { points: 0, talkDay: -1, giftDay: -1, favor: null, done: [], memories: { 'met:first': { kind: 'met' as const, ref: 'first', value: '', count: 1, at: 0 } } } } }; })();
  it('verlässt den Server weder allein noch verschachtelt', () => {
    const p = applyAction(s, { type: 'cast', area: 'lake', x: 18, y: 14 }, FEST, () => ''), full = mergePatch(s, p);
    expect(p.player!.life.cast!.bite!.fish).toBeTruthy();
    for (const out of [veil(p), veil({ patch: p }), veil({ state: full, token: 'x' }), veil(full)]) { expect(JSON.stringify(out)).not.toMatch(/"bite"|"until"/); expect(JSON.stringify(out)).toContain('"cast":{"x":18,"y":14}'); }
    expect(p.player!.life.cast!.bite).toBeTruthy(); expect(veil(null)).toBeNull(); expect(veil([1])).toEqual([1]);
  });
  it('lässt die Fische nach vielen Fängen scheu werden', () => {
    const calm = castLine('lake', 18, 14, FEST, 5).bite!.at, shy = castLine('lake', 18, 14, FEST, 5, 35).bite!.at, max = castLine('lake', 18, 14, FEST, 5, 999).bite!.at;
    expect(shy - calm).toBe(20_000); expect(max - calm).toBe(60_000);
  });
});
