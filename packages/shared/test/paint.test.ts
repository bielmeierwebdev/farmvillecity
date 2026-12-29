import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DAY_MS, ActionSchema, applyAction, coatsOf, dayStart, DEFAULT_AVATAR, fenceRun, key, lookSig, mergePatch, NEW_LIFE, NO_DESIGN, OBJECT_KINDS, PAINTS, starterFarm, swapsOf, undoDesign, type Action, type Design, type FarmState, type ObjectKind } from '../src/index';
import { ramp } from '../src/pixel';

const now = dayStart(3); let n = 0;
const farm = (): FarmState => {
  const f = starterFarm(now), objects = Object.fromEntries(f.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 9000, gems: 0, stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 2, life: NEW_LIFE }, objects, plots: Object.fromEntries(f.plots.map((p) => [key(p.x, p.y), p])), inventory: { wood: 90, stone: 90 }, bonds: {}, animals: {}, jobs: {}, furniture: {} };
};
const run = (s: FarmState, a: Action) => mergePatch(s, applyAction(s, a, now, () => `n${n++}`));
const build = (s: FarmState, d: Partial<Design>) => run(s, { type: 'design', ...NO_DESIGN, ...d });
const of = (s: FarmState, k: ObjectKind) => Object.values(s.objects).find((o) => o.kind === k)!;

describe('Streichen', () => {
  it('Haus streichen kostet nichts, bleibt beim Verschieben und beim Ausbau und geht zurück', () => {
    const s = farm(), h = of(s, 'house'), d = { ...NO_DESIGN, paint: [{ id: h.id, look: { roof: 'blue', wall: 'mint' } }] }, a = build(s, d); expect(of(a, 'house').look).toEqual({ roof: 'blue', wall: 'mint' }); expect(a.player.coins).toBe(s.player.coins);
    const m = build(a, { move: [{ id: h.id, x: h.x, y: h.y - 1, rot: 0 }] }); expect(of(m, 'house').look).toEqual({ roof: 'blue', wall: 'mint' }); const w = run(m, { type: 'expand', what: 'house' }), later = now + 3 * DAY_MS; expect(w.objects[h.id].kind).toBe('house'); expect(mergePatch(w, applyAction(w, { type: 'dawn' }, later, () => `n${n++}`)).objects[h.id]).toMatchObject({ kind: 'house2', look: { roof: 'blue' } });
    expect(of(build(a, undoDesign(s, d, [])), 'house').look ?? null).toBeNull();
  });
  it('unbekannte Farben, falsche Flächen und fremde Dinge werden abgelehnt', () => {
    const s = farm(), h = of(s, 'house').id, w = of(s, 'well').id;
    for (const [id, look] of [[h, { roof: 'neon' }], [h, { awning: 'red' }], [h, { roof: 'toString' }], [w, { wood: 'red' }]] as [string, Record<string, string>][]) expect(() => build(s, { paint: [{ id, look }] })).toThrow('passt hier nicht');
    expect(() => build(s, { paint: [{ id: 'weg', look: null }] })).toThrow(); expect(() => build(s, { stow: [w], paint: [{ id: w, look: null }] })).toThrow();
    expect(ActionSchema.safeParse({ type: 'design', add: [], move: [], stow: [], plots: [] }).success).toBe(true);
  });
  it('ein ganzer Zaun samt Tor hängt zusammen, neue Stücke kommen gleich gestrichen und überleben Einlagern mit Rückgängig', () => {
    const s = farm(), l = fenceRun(s.objects, of(s, 'fence')); expect(l.length).toBeGreaterThan(30); expect(l.some((o) => o.kind === 'gate')).toBe(true);
    const a = build(s, { paint: l.map((o) => ({ id: o.id, look: { wood: 'white' } })) }); expect(Object.values(a.objects).filter((o) => o.look?.wood === 'white').length).toBe(l.length);
    const d = { ...NO_DESIGN, stow: [l[0].id] }, b = build(a, d), c = build(b, undoDesign(a, d, [])); expect(Object.values(c.objects).filter((o) => o.look?.wood === 'white').length).toBe(l.length);
    expect(() => build(s, { add: [{ kind: 'fence', x: 8, y: 21, rot: 0, look: { wood: 'pink' } }] })).toThrow('passt hier nicht');
  });
  it('jede Fläche hat eigene Farben im Bild und gültige Töpfe', () => {
    for (const k of OBJECT_KINDS) { const coats = coatsOf(k), from = coats.flatMap((c) => c.from); expect(new Set(from).size).toBe(from.length); for (const c of coats) for (const id of Object.keys(PAINTS[c.set])) { expect(id.length).toBeLessThan(13); expect(swapsOf(k, { [c.id]: id }).length).toBe(c.from.length); expect(lookSig(k, { [c.id]: id })).toBe(`${c.id}-${id}`); } }
  });
  it('die Bilder enthalten die Farben, die getauscht werden', async () => {
    const { PNG } = await import('pngjs') as unknown as { PNG: { sync: { read(b: Buffer): { width: number; data: Buffer } } } }, dir = new URL('../../../apps/client/public/assets/', import.meta.url), read = (n: string) => ({ png: PNG.sync.read(readFileSync(new URL(`${n}.png`, dir))), frames: (JSON.parse(readFileSync(new URL(`${n}.json`, dir), 'utf8')) as { frames: Record<string, number[]> }).frames }), sheets = [read('world'), read('land')];
    for (const k of OBJECT_KINDS) for (const c of coatsOf(k)) {
      const sh = sheets.find((e) => Object.keys(e.frames).some((f) => f === k || (f.startsWith(`${k}.`) && !f.endsWith('#s'))))!, name = Object.keys(sh.frames).find((f) => f === k || (f.startsWith(`${k}.`) && !f.endsWith('#s')))!, [x, y, w, h] = sh.frames[name], want = new Set(ramp(c.from[0]).map((r) => r.join())); let hits = 0;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = ((y + j) * sh.png.width + x + i) * 4; if (want.has([...sh.png.data.subarray(p, p + 3)].join())) hits++; }
      expect(hits, `${k} ${c.name}`).toBeGreaterThan(15);
    }
  });
});
