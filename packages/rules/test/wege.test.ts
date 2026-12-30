import { ELVES, GATES, HOUSES, PROPS, SPOTS, START, WORLD_H, WORLD_W } from '@fc/content';
import { describe, expect, it } from 'vitest';
import { blocked, forageOf, newSave, type SaveState } from '../src';

/** Alles, was man von der Haustür aus zu Fuß erreicht */
function reach(s: SaveState) { const seen = new Uint8Array(WORLD_W * WORLD_H), q = [START.y * WORLD_W + START.x]; seen[q[0]!] = 1; for (let i = 0; i < q.length; i++) { const x = q[i]! % WORLD_W, y = Math.floor(q[i]! / WORLD_W); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const X = x + a, Y = y + b, k = Y * WORLD_W + X; if (X >= 0 && Y >= 0 && X < WORLD_W && Y < WORLD_H && !seen[k] && !blocked(s, X, Y)) { seen[k] = 1; q.push(k); } } } return (x: number, y: number) => seen[y * WORLD_W + x] === 1; }
const near = (r: ReturnType<typeof reach>, x: number, y: number, d = 1) => { for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (r(x + a, y + b)) return true; return false; };
const start = () => newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.1);
const open = () => { const s = start(); s.world.flags = GATES.map((g) => g.id); s.world.done = ['bruecke', 'markt', 'hafen', 'gewaechshaus', 'theater', 'laternen', 'leuchtturm', 'stadtrecht']; return s; };

describe('Wege', () => {
  const zu = reach(start()), auf = reach(open()), insel = ['leuchtturm', 'fahrplan2', 'insel'];
  it('führen am ersten Tag ins Dorf und zum Hafen, aber hinter keine Sperre', () => { for (const h of ['kramladen', 'rathaus', 'baeckerei', 'wirtshaus', 'schmiede', 'bibliothek', 'tierarzt', 'zimmerei', 'fischhalle', 'hafenmeisterei', 'werft', 'post']) { const x = HOUSES.find((q) => q.id === h)!; expect(zu(x.x + x.door, x.y + x.h), h).toBe(true); } for (const k of ['mine', 'hain', 'moor', 'ostufer', 'see', 'insel'] as const) expect(zu(...SPOTS[k]!), k).toBe(false); });
  it('führen später überallhin', () => {
    expect(HOUSES.filter((h) => !insel.includes(h.id) && !auf(h.x + h.door, h.y + h.h)).map((h) => h.id)).toEqual([]); expect(Object.entries(SPOTS).filter(([k, [x, y]]) => !insel.includes(k) && !auf(x, y)).map(([k]) => k)).toEqual([]);
    expect(ELVES.filter((e) => !e.level && e.area !== 'Insel' && e.x < 209 && !near(auf, e.x, e.y)).map((e) => `${e.name} ${e.x},${e.y}`)).toEqual([]); expect(PROPS.filter((p) => p.use && !insel.includes(p.id) && !near(auf, p.x, p.y)).map((p) => p.id)).toEqual([]);
  });
  it('erreichen fast alle Funde des Tages', () => { const s = open(); for (const d of [0, 30, 60, 90]) { s.clock.dayIndex = d; const r = reach(s), l = forageOf(s).filter((f) => f.area !== 'insel'); expect(l.filter((f) => !near(r, f.x, f.y)).length / l.length, `Tag ${d}`).toBeLessThan(0.12); } });
});
