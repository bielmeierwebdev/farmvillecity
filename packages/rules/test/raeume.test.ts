import { floorOf, GREENHOUSE, HOUSES, ROOMS, type Room } from '@fc/content';
import { describe, expect, it } from 'vitest';
const taken = (r: Room) => { const q = new Map<string, string[]>(); for (const f of r.furn) if (!f.flat) for (let i = 0; i < f.w; i++) for (let j = 0; j < f.h; j++) { const k = `${f.x + i},${f.y - j}`; q.set(k, [...(q.get(k) ?? []), f.art]); } return q; };
/** Alle Kacheln, die man von der Haustür aus erreicht */
const reach = (r: Room, extra: string[] = []) => { const full = taken(r), seen = new Set<string>(), todo: [number, number][] = [[r.door, r.h - 1]]; while (todo.length) { const [x, y] = todo.pop()!, k = `${x},${y}`; if (seen.has(k) || !floorOf(r, x, y) || full.has(k) || extra.includes(k)) continue; seen.add(k); todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } return seen; };
describe('Innenräume', () => {
  it.each(ROOMS.map((r) => [r.id, r] as const))('%s ist begehbar', (_id, r) => {
    const full = taken(r), way = reach(r, (r.cribs ?? []).flatMap(([x, y]) => [0, 1].flatMap((i) => [`${x + i},${y}`, `${x + i},${y - 1}`]))); expect(r.plan.every((z) => z.length === r.w)).toBe(true); expect(way.has(`${r.door},${r.h - 1}`), 'Haustür').toBe(true);
    for (const [k, a] of full) { const [x, y] = k.split(',').map(Number) as [number, number]; expect(a, `doppelt belegt: ${k}`).toHaveLength(1); expect(floorOf(r, x, y), `${a[0]} steht in der Mauer`).toBe(true); }
    for (const [x, y] of [...r.spots, ...(r.kids ?? [])]) expect(way.has(`${x},${y}`), `Platz ${x},${y}`).toBe(true);
    for (const f of [...r.furn.filter((q) => q.use), ...(r.cribs ?? []).map(([x, y]) => ({ art: 'Kinderbett', x, y, w: 2, h: 2 }))]) { let ok = false; for (let i = -1; i <= f.w; i++) for (let j = -1; j <= f.h; j++) if (way.has(`${f.x + i},${f.y - j}`)) ok = true; expect(ok, `${f.art} erreichbar`).toBe(true); }
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (floorOf(r, x, y)) { if (!full.has(`${x},${y}`) && !r.cribs) expect(way.has(`${x},${y}`), `abgeschnitten: ${x},${y}`).toBe(true); if (!floorOf(r, x, y - 1)) for (let k = 2; k <= 4; k++) expect(floorOf(r, x, y - k), `Platz für die Wand über ${x},${y}`).toBe(false); }
  });
  it('hat Betten, Theken und Futterstellen an Ort und Stelle', () => {
    const has = (id: string, use: string) => expect(ROOMS.find((r) => r.id === id)!.furn.some((f) => f.use === use), `${id}: ${use}`).toBe(true);
    for (const h of ['haus', 'haus2', 'haus3']) { has(h, 'bett'); has(h, 'kleider'); } has('haus2', 'kueche'); has('haus3', 'kueche'); for (const r of ROOMS) if (r.shop && !['tierarzt', 'zimmerei', 'schmiede'].includes(r.id)) has(r.id, 'laden');
    for (const [id, use] of [['rathaus', 'projekte'], ['post', 'freunde'], ['schmiede', 'schmiede'], ['bibliothek', 'museum'], ['tierarzt', 'tiere'], ['zimmerei', 'bauen'], ['theater', 'kostueme'], ['leuchtturm', 'tagebuch'], ['huehnerhaus', 'futter'], ['stall', 'futter']] as const) has(id, use);
    for (const h of HOUSES) if (h.id !== 'silo') expect(ROOMS.some((r) => r.id === h.id), h.id).toBe(true);
  });
  it('lässt die Beete im Gewächshaus frei', () => { const r = ROOMS.find((q) => q.id === 'gewaechshaus')!, full = taken(r); for (let y = 0; y < GREENHOUSE.h; y++) for (let x = 0; x < GREENHOUSE.w; x++) expect(full.has(`${GREENHOUSE.x + x},${GREENHOUSE.y + y}`)).toBe(false); });
});
