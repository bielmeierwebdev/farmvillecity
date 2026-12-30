import { doorOf, houseById, NPCS, roomById, SPOTS } from '@fc/content';
import { blocked, dateOf, feastNow, gateOpen, whereIs, type SaveState } from '@fc/rules';
import { feastBlocked } from './feast';
import { findPath, type Cell } from './path';
import { roomIdOf } from './places';

/** Wo ein Bewohner steht und wohin er schaut. Folgt allein aus Tagesablauf und Uhrzeit, ist also überall gleich. */
export interface Stand { id: string; place: string; x: number; y: number; dir: Dir; moving: boolean }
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
/** Höchstens ein langer Weg je Bild, damit das Spiel nicht stockt */
let budget = 1;
export const newFrame = () => { budget = 1; };
export function standOf(s: SaveState, id: string, minute: number): Stand | null {
  const now = `${s.clock.dayIndex}|${['bruecke', 'hecke', 'moorpfad', 'felssturz'].map((g) => (gateOpen(s, g) ? 1 : 0)).join('')}|${s.world.done.length}|${Object.keys(s.farm.things).length}`; if (now !== sign) { sign = now; places = new Map(); paths = new Map(); }
  const w = whereIs(s, id, Math.floor(minute)); if (!w) return null;
  const from = outdoor(s, id, w.from), to = outdoor(s, id, w.spot), inside = w.spot.startsWith('in:');
  if (from[0] !== to[0] || from[1] !== to[1]) {
    const k = `${from}>${to}`; let p = paths.get(k);
    if (!p) { if (budget <= 0) return null; budget--; p = findPath((x, y) => blocked(s, x, y), from, to) ?? []; paths.set(k, p); }
    const i = (minute - w.since) * PACE; if (i < p.length) { const a = i < 1 ? from : p[Math.floor(i) - 1]!, b = p[Math.floor(i)]!, f = i - Math.floor(i), dx = b[0] - a[0], dy = b[1] - a[1]; return { id, place: 'welt', x: a[0] + dx * f, y: a[1] + dy * f, dir: dx > 0 ? 'right' : dx < 0 ? 'left' : dy < 0 ? 'up' : 'down', moving: true }; }
  }
  if (!inside) return { id, place: 'welt', x: to[0], y: to[1], dir: 'down', moving: false };
  const room = roomById.get(roomIdOf(s, w.spot.slice(3))); if (!room?.spots.length) return null; const /* Wer hier wohnt, steht am ersten Platz, also hinter der Theke */ same = NPCS.filter((n) => whereIs(s, n.id, Math.floor(minute))?.spot === w.spot).sort((a, b) => Number(b.home === w.spot.slice(3)) - Number(a.home === w.spot.slice(3))), [x, y] = room.spots[Math.max(0, same.findIndex((n) => n.id === id)) % room.spots.length]!;
  return { id, place: room.id, x, y, dir: 'down', moving: false };
}
export const feastSpot = (s: SaveState): Cell | null => { const f = feastNow(s); return f ? ((SPOTS[f.spot] ?? null) as Cell | null) : null; };
export const seasonNow = (s: SaveState) => dateOf(s.clock.dayIndex).season;
