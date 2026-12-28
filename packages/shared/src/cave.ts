import { hash } from './config';
import type { FarmObject, ObjectKind } from './objects';
import type { Pt } from './path';

/** Der Alte Stollen: jeden Tag neue Höhlen, für alle dieselben. Alles folgt aus Tag und Ebene, gespeichert wird nur, was schon zerschlagen ist. */
export const MINE_DEPTH = 20;
/** Alle so viele Ebenen hält der Förderkorb, dort steht auch eine Schatztruhe. */
export const LIFT_EVERY = 5;
export const isStop = (floor: number) => floor % LIFT_EVERY === 0;
/** Tag und Ebene in einer Zahl, so reist die Höhle in `Occupancy.land` mit. */
export const caveCode = (day: number, floor: number) => day * 32 + floor;
export interface Cave { floor: Set<string>; /** Ankunft vor der Leiter */ start: Pt; objects: FarmObject[]; /** Unter diesen Steinen liegt ein Weg nach unten */ hatch: string[] }

const at = (x: number, y: number) => `${x},${y}`, SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function flood(from: Pt, ok: (k: string) => boolean): Set<string> {
  const seen = new Set([at(from.x, from.y)]), todo = [from];
  for (const p of todo) for (const [a, b] of SIDES) { const k = at(p.x + a, p.y + b); if (!seen.has(k) && ok(k)) { seen.add(k); todo.push({ x: p.x + a, y: p.y + b }); } }
  return seen;
}
function dig(code: number): Cave {
  const lvl = code % 32, day = (code - lvl) / 32, stop = isStop(lvl), r = (...n: number[]) => hash(day, lvl, ...n), pick = (n: number, ...k: number[]) => Math.floor(r(...k) * n);
  // Grundriss: ein paar überlappende Kammern, davor der Eingang mit gerader Rückwand
  const ex = 11 + pick(6, 1), ey = 8, rooms: [number, number, number, number][] = stop ? [[ex + 2.5, 14, 6, 5]] : [[ex + 2.5, 13.5, 5, 3.6]];
  if (!stop) for (let i = 0; i < 4; i++) { const [px, py, pw, ph] = rooms[i], a = r(2, i) * Math.PI * 1.5 - Math.PI * 0.25; rooms.push([Math.max(8, Math.min(24, px + Math.cos(a) * pw * 0.95)), Math.max(13, Math.min(23, py + Math.sin(a) * ph)), 2.8 + r(3, i) * 2.6, 2.6 + r(4, i) * 2]); }
  const raw = new Set<string>();
  for (let x = 4; x < 28; x++) for (let y = ey; y < 28; y++) {
    const door = x >= ex && x < ex + 5 && y < ey + 3, neck = x > ex && x < ex + 4 && y < 14;
    if (door || neck || (y > ey + 1 && rooms.some(([a, b, w, h]) => ((x + 0.5 - a) / w) ** 2 + ((y + 0.5 - b) / h) ** 2 < 1 + (r(5, x, y) - 0.5) * 0.35))) raw.add(at(x, y));
  }
  const start = { x: ex + 1, y: ey + 1 }, floor = flood(start, (k) => raw.has(k)), objects: FarmObject[] = [], used = new Map<string, boolean>();
  const put = (kind: ObjectKind, x: number, y: number, hard = true) => { const k = at(x, y); objects.push({ id: `m${lvl}:${k}`, kind, x, y, rot: 0 }); used.set(k, hard); };
  put('mine_up', ex + 1, ey); if (stop) put('mine_lift', ex + 3, ey); put('mine_lamp', ex + (stop ? 2 : 3), ey);
  // Rund um die Ankunft bleibt Platz
  const near = (x: number, y: number) => x >= ex && x < ex + 5 && y < ey + 3, open = [...floor].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y, h: r(6, x, y) }; }).filter((p) => !near(p.x, p.y)).sort((a, b) => a.h - b.h);
  /** Was sich nicht mit jeder Spitzhacke wegräumen lässt, darf nirgends den Weg versperren. */
  const clear = (x: number, y: number) => { const hard = new Set([...used].filter(([, h]) => h).map(([k]) => k)); hard.add(at(x, y)); const seen = flood(start, (k) => floor.has(k) && !hard.has(k)); return [...floor].every((k) => { if (!hard.has(k)) return seen.has(k); const [a, b] = k.split(',').map(Number); return SIDES.some(([i, j]) => seen.has(at(a + i, b + j))); }); };
  const lay = (kind: ObjectKind, n: number, o: { soft?: boolean; wall?: boolean; mid?: boolean } = {}) => {
    for (const p of open) {
      if (n < 1) return; if (used.has(at(p.x, p.y))) continue;
      const back = !floor.has(at(p.x, p.y - 1)) || !floor.has(at(p.x - 1, p.y)); if ((o.wall && !back) || (o.mid && SIDES.some(([a, b]) => !floor.has(at(p.x + a, p.y + b))))) continue;
      if (!o.soft && !clear(p.x, p.y)) continue; put(kind, p.x, p.y, !o.soft); n--;
    }
  };
  if (stop) { put('mine_chest', Math.floor(ex + 2), 14); if (lvl < MINE_DEPTH) put('mine_down', ex + 4, 15); }
  lay('mine_lamp', stop ? 3 : 2, { wall: true }); lay(pick(2, 7) ? 'cart' : 'barrel', 1, { wall: true }); lay('mine_spike', 2 + pick(3, 8), { wall: true });
  if (lvl > 5) lay('mine_crystal', 1 + pick(3, 9)); if (lvl > 9) lay('mine_silver', 1 + pick(3, 10)); if (lvl > 14) lay('mine_star', pick(5, 11) > 1 ? 1 : 0); if (lvl > 7) lay('glowcap', 2 + pick(3, 12), { soft: true });
  if (lvl === MINE_DEPTH) lay('mine_star', 2);
  lay('mine_ore', stop ? 2 : 2 + pick(3, 13), { soft: true }); lay('mine_rock', stop ? 5 : 15 + pick(6, 14), { soft: true });
  // Zwei der Steine verdecken den Weg nach unten
  const hatch = stop || lvl >= MINE_DEPTH ? [] : objects.filter((o) => o.kind === 'mine_rock').map((o) => ({ k: at(o.x, o.y), h: r(15, o.x, o.y) })).sort((a, b) => a.h - b.h).slice(0, 2).map((e) => e.k);
  return { floor, start, objects, hatch };
}
const caves = new Map<number, Cave>();
export function caveOf(code: number): Cave { let c = caves.get(code); if (!c) { if (caves.size > 80) caves.clear(); c = dig(code); caves.set(code, c); } return c; }
export const caveTile = (x: number, y: number, code: number) => (caveOf(code).floor.has(at(x, y)) ? 'floor' : 'forest');
