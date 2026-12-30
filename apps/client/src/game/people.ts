import { COUNTERS, doorOf, FAVOURITE, houseById, isHome, NPCS, roomById, SPOTS, type Room } from '@fc/content';
import { blocked, dateOf, feastNow, gateOpen, homeId, homeKey, homeSeats, homeSpots, serving, stopsOf, whereIs, type SaveState } from '@fc/rules';
import { feastBlocked } from './feast';
import { findPath, type Cell } from './path';
import { furnAt, placeOf, roomIdOf } from './places';

/** Wo ein Bewohner steht und wohin er schaut. Folgt allein aus Tagesablauf und Uhrzeit, ist also überall gleich. */
export interface Stand { id: string; place: string; x: number; y: number; dir: Dir; moving: boolean; /** sitzt auf dem Möbel dieser Kachel */ sits?: boolean }
export type Dir = 'down' | 'up' | 'left' | 'right';
/** Kacheln je Spielminute */
const PACE = 2.3;
const RING: Cell[] = [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1], [2, 0], [-2, 0], [0, -1], [2, 1], [-2, 1], [1, -1], [-1, -1], [0, 2], [1, 2], [-1, 2], [3, 0], [-3, 0], [2, 2], [-2, 2], [3, 1]];
const free = (s: SaveState, x: number, y: number) => !blocked(s, x, y) && !feastBlocked(s, x, y);
const order = new Map(NPCS.map((n, i) => [n.id, i]));
let places = new Map<string, Cell>(), paths = new Map<string, Cell[]>(), sign = '';
/** Außenkachel zu einem Namen aus dem Tagesablauf. Jeder Bewohner bekommt an einem Treffpunkt einen eigenen Platz. */
function outdoor(s: SaveState, id: string, spot: string): Cell {
  const k = `${id}|${spot}`, old = places.get(k); if (old) return old; let base: Cell, n = order.get(id)!;
  if (spot.startsWith('in:')) { const h = houseById.get(spot.slice(3)); base = h ? (doorOf(h) as Cell) : [108, 122]; n = 0; }
  else if (spot === 'farm') base = [126, 67]; else base = (SPOTS[spot.replace('fest:', '')] ?? SPOTS.dorfplatz!) as Cell;
  // An gewöhnlichen Tagen stehen wenige beisammen, dort genügt ein kleiner Versatz. Beim Fest kommen alle.
  const list: Cell[] = []; for (const [a, b] of RING) for (const f of spot.startsWith('fest:') ? [1, 3] : [1]) if (free(s, base[0] + a * f, base[1] + b * f)) list.push([base[0] + a * f, base[1] + b * f]);
  const c = spot.startsWith('in:') ? base : list[n % Math.max(1, list.length)] ?? base; places.set(k, c); return c;
}
const between = (a: Cell, b: Cell, f: number) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return { x: a[0] + dx * f, y: a[1] + dy * f, dir: (dx > 0 ? 'right' : dx < 0 ? 'left' : dy < 0 ? 'up' : 'down') as Dir, moving: true }; };
/** Höchstens ein langer Weg je Bild, damit das Spiel nicht stockt */
let budget = 1;
export const newFrame = () => { budget = 1; };
type Post = readonly [x: number, y: number, dir: Dir];
let posts = new Map<string, Post>(), shifts = new Map<string, readonly (readonly [from: number, to: number])[]>();
/** Zeiten, in denen jemand in diesem Haus bedient. Je Tag einmal berechnet, alle Zeiten liegen auf Zehnern. */
function shiftsOf(s: SaveState, house: string, id: string) {
  const k = `${id}|${house}`, old = shifts.get(k); if (old) return old; const out: [number, number][] = []; if (COUNTERS[house]?.who.includes(id)) for (let m = 0; m < 1200; m += 10) if (serving(s, house, m) === id) { const last = out.at(-1); if (last && last[1] === m) last[1] = m + 10; else out.push([m, m + 10]); }
  shifts.set(k, out); return out;
}
/** Platz im Raum. Wer bedient, steht hinter der Theke. Alle anderen haben für den ganzen Tag einen festen Sitz oder Stehplatz, damit niemand springt, wenn jemand dazukommt. */
function indoor(s: SaveState, room: Room, house: string, id: string, minute: number): Post {
  if (shiftsOf(s, house, id).some(([a, b]) => minute >= a && minute < b)) return [...room.spots[0]!, 'down']; const k = `${id}|${house}`, old = posts.get(k); if (old) return old;
  const fav = FAVOURITE[house] ?? {}, who = COUNTERS[house]?.who ?? [], rank = (n: { id: string; home: string }) => (who.includes(n.id) ? who.indexOf(n.id) : n.home === house ? 5 : 9);
  const all = NPCS.filter((n) => !fav[n.id] && stopsOf(s, n.id).some(([, spot]) => spot === `in:${house}`)).sort((a, b) => rank(a) - rank(b)), own = isHome(room.id), list: Post[] = [...(own ? homeSeats(s, room.id) : room.seats), ...(own ? homeSpots(s, room.id, room.spots) : room.spots.slice(COUNTERS[house] ? 1 : 0)).map(([x, y]) => [x, y, 'down'] as Post)];
  const p: Post = fav[id] ?? list[Math.max(0, all.findIndex((n) => n.id === id)) % Math.max(1, list.length)] ?? [...room.spots[0]!, 'down']; posts.set(k, p); return p;
}
/** Weg innerhalb eines Raums, die Türschwelle liegt in Reihe h */
function steps(s: SaveState, room: Room, a: Cell, b: Cell): Cell[] {
  const k = `${room.id}:${a}>${b}`; let q = paths.get(k); if (!q) { const place = placeOf(s, room.id); q = findPath((x, y) => y > room.h || place.blocked(s, x, y), a, b, 4000) ?? []; paths.set(k, q); } return q;
}
export function standOf(s: SaveState, id: string, minute: number): Stand | null {
  const now = `${s.clock.dayIndex}|${['bruecke', 'hecke', 'moorpfad', 'felssturz'].map((g) => (gateOpen(s, g) ? 1 : 0)).join('')}|${s.world.done.length}|${Object.keys(s.farm.things).length}|${Object.values(s.farm.things).filter((t) => t.k === 'gartentor' && t.n).length}|${homeKey(s, homeId(s))}`; if (now !== sign) { sign = now; places = new Map(); paths = new Map(); posts = new Map(); shifts = new Map(); }
  const w = whereIs(s, id, Math.floor(minute)); if (!w) return null;
  const from = outdoor(s, id, w.from), to = outdoor(s, id, w.spot), inside = w.spot.startsWith('in:');
  // Wer ein Haus verlässt, geht erst vom Platz zur Tür. Der Weg draußen beginnt danach.
  let out = 0; const left = w.since > 0 && w.from !== w.spot && w.from.startsWith('in:') ? roomById.get(roomIdOf(s, w.from.slice(3))) : undefined;
  if (left?.spots.length) { const old = indoor(s, left, w.from.slice(3), id, w.since - 1), p = steps(s, left, [old[0], old[1]], [left.door, left.h]), i = (minute - w.since) * PACE; out = p.length / PACE; if (i < p.length) return { id, place: left.id, ...between(i < 1 ? [old[0], old[1]] : p[Math.floor(i) - 1]!, p[Math.floor(i)]!, i - Math.floor(i)) }; }
  if (from[0] !== to[0] || from[1] !== to[1]) {
    const k = `${from}>${to}`; let p = paths.get(k);
    if (!p) { if (budget <= 0) return null; budget--; p = findPath((x, y) => blocked(s, x, y), from, to) ?? []; paths.set(k, p); }
    const i = (minute - w.since - out) * PACE; if (i < p.length) { return { id, place: 'welt', ...between(i < 1 ? from : p[Math.floor(i) - 1]!, p[Math.floor(i)]!, i - Math.floor(i)) }; }
  }
  if (!inside) return { id, place: 'welt', x: to[0], y: to[1], dir: 'down', moving: false };
  const house = w.spot.slice(3), room = roomById.get(roomIdOf(s, house)); if (!room?.spots.length) return null; const goal = indoor(s, room, house, id, minute);
  // Drinnen wird auch gegangen: von der Tür zum Platz, und vom Sitz zur Theke, wenn der Laden öffnet oder schließt.
  const come = w.since + out + (from[0] !== to[0] || from[1] !== to[1] ? (paths.get(`${from}>${to}`)?.length ?? 0) / PACE : 0); let start = come, a: readonly [number, number] | null = w.since > 0 ? [room.door, room.h] : null;
  for (const q of shiftsOf(s, house, id).flat()) if (q > come && q <= minute && minute - q < 25) { const old = indoor(s, room, house, id, q - 1); start = q; a = [old[0], old[1]]; }
  if (a && minute - start < 25 && (a[0] !== goal[0] || a[1] !== goal[1])) {
    const q = steps(s, room, [a[0], a[1]], [goal[0], goal[1]]), i = (minute - start) * PACE; if (i >= 0 && i < q.length) return { id, place: room.id, ...between(i < 1 ? [a[0], a[1]] : q[Math.floor(i) - 1]!, q[Math.floor(i)]!, i - Math.floor(i)) };
  }
  const seat = furnAt(s, room, goal[0], goal[1]); return { id, place: room.id, x: goal[0], y: goal[1], dir: goal[2], moving: false, ...(seat ? { sits: true } : {}) };
}
export const feastSpot = (s: SaveState): Cell | null => { const f = feastNow(s); return f ? ((SPOTS[f.spot] ?? null) as Cell | null) : null; };
export const seasonNow = (s: SaveState) => dateOf(s.clock.dayIndex).season;
