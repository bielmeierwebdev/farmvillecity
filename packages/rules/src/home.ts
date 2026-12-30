import { defaultHome, floorOf, furnKind, furnOfPlaced, furnSize, isFixed, roomById, turned, wallSize, type Furn, type Placed, type Room, type Seat } from '@fc/content';
import { need, type Ctx } from './core';
import type { SaveState } from './save';

/** Einrichten im eigenen Haus: verschieben, drehen, einlagern, aufstellen. */
export const homeId = (s: SaveState) => { const t = s.farm.buildings.haus ?? 1; return t > 1 ? `haus${Math.min(3, t)}` : 'haus'; };
/** Was in diesem Raum steht. Ohne eigene Einrichtung gilt die Grundausstattung. */
export const homeItems = (s: SaveState, room: string): readonly Placed[] => s.farm.home.rooms[room] ?? defaultHome(room);

type Tile = readonly [x: number, y: number];
const NEXT: Tile[] = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x: number, y: number) => `${x},${y}`;
/** Kacheln eines Möbels: Fußreihe y, nach hinten h Reihen. Teppiche beginnen links oben. */
export function tilesOf(p: Placed): Tile[] { const [w, h] = furnSize(p.a), rug = furnKind(p.a) === 'teppich', out: Tile[] = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) out.push([p.x + i, rug ? p.y + j : p.y - j]); return out; }
/** Platz für die Kinderbetten bleibt immer frei */
const cribTiles = (r: Room): Tile[] => (r.cribs ?? []).flatMap(([x, y]) => [0, 1].flatMap((i): Tile[] => [[x + i, y], [x + i, y - 1]]));
interface Plan { key: string; furn: Furn[]; /** von der Haustür aus begehbar */ way: Set<string>; seats: Seat[] }
/** Alle Kacheln, die man von der Haustür aus erreicht */
function reach(r: Room, list: readonly Placed[]) {
  const full = new Set(cribTiles(r).map(([x, y]) => key(x, y))); for (const p of list) if (furnKind(p.a) === 'boden') for (const [x, y] of tilesOf(p)) full.add(key(x, y));
  const seen = new Set<string>(), todo: Tile[] = [[r.door, r.h - 1]]; while (todo.length) { const [x, y] = todo.pop()!, k = key(x, y); if (seen.has(k) || full.has(k) || !floorOf(r, x, y)) continue; seen.add(k); for (const [a, b] of NEXT) todo.push([x + a, y + b]); } return seen;
}
const beside = (way: Set<string>, tiles: Tile[]) => tiles.some(([x, y]) => NEXT.some(([a, b]) => way.has(key(x + a, y + b))));
const LOOK = { v: 'down', h: 'up', r: 'right', l: 'left' } as const;
const plans = new WeakMap<readonly Placed[], Plan>();
function planOf(s: SaveState, room: string): Plan {
  const list = homeItems(s, room), old = plans.get(list); if (old) return old; const r = roomById.get(room)!, way = reach(r, list);
  const seats = list.flatMap((p): Seat[] => { const q = /^(?:stuhl|sessel)-([vhrl])/.exec(p.a); return q && beside(way, [[p.x, p.y]]) ? [[p.x, p.y, LOOK[q[1] as keyof typeof LOOK]]] : []; }), rank = (q: Seat) => { const i = r.seats.findIndex((o) => o[0] === q[0] && o[1] === q[1]); return i < 0 ? 99 : i; };
  const p: Plan = { key: JSON.stringify(list), furn: [...r.furn.filter(isFixed), ...list.map(furnOfPlaced)], way, seats: seats.sort((a, b) => rank(a) - rank(b)) }; plans.set(list, p); return p;
}
/** Fenster und Matte zuerst, danach die Möbel in der Reihenfolge von homeItems */
export const homeFurn = (s: SaveState, room: string) => planOf(s, room).furn;
/** Gleicher Text, gleiche Einrichtung */
export const homeKey = (s: SaveState, room: string) => planOf(s, room).key;
export const homeSeats = (s: SaveState, room: string) => planOf(s, room).seats;
export const homeReach = (s: SaveState, room: string, x: number, y: number) => planOf(s, room).way.has(key(x, y));
/** Begehbare Kachel, die dem Wunschplatz am nächsten liegt. Die Kachel an der Tür nur zur Not. */
export function homeNear(s: SaveState, room: string, x: number, y: number, taken: readonly Tile[] = []): [number, number] {
  const r = roomById.get(room)!, door = key(r.door, r.h - 1); let best: [number, number] = [r.door, r.h - 1], d = Infinity;
  for (const k of planOf(s, room).way) { if (k === door || taken.some((t) => key(t[0], t[1]) === k)) continue; const [a, b] = k.split(',').map(Number) as [number, number], q = Math.hypot(a - x, b - y); if (q < d) { d = q; best = [a, b]; } } return best;
}
/** Steh- und Startplätze, verschoben, falls dort jetzt etwas steht */
export function homeSpots(s: SaveState, room: string, want: readonly (readonly [number, number])[]): [number, number][] { const out: [number, number][] = []; for (const [x, y] of want) out.push(homeNear(s, room, x, y, out)); return out; }
/** Wo man neben dem Bett aufwacht: am liebsten rechts am Fußende */
export function wakeSpot(s: SaveState, room: string): [number, number] {
  const p = planOf(s, room); for (const b of p.furn) { if (b.use !== 'bett') continue; const list: Tile[] = [[b.x + b.w, b.y], ...Array.from({ length: b.h - 1 }, (_, i): Tile => [b.x + b.w, b.y - 1 - i]), ...Array.from({ length: b.h }, (_, i): Tile => [b.x - 1, b.y - i]), ...Array.from({ length: b.w }, (_, i): Tile => [b.x + i, b.y + 1]), ...Array.from({ length: b.w }, (_, i): Tile => [b.x + i, b.y - b.h])], q = list.find(([x, y]) => p.way.has(key(x, y))); if (q) return [q[0], q[1]]; }
  const r = roomById.get(room)!; return [r.door, r.h - 1];
}

/** Warum etwas hier nicht stehen kann, sonst null. i ist das Möbel, das gerade bewegt wird, -1 bei einem neuen. */
export function misfit(room: string, list: readonly Placed[], i: number, p: Placed): string | null {
  const r = roomById.get(room)!, kind = furnKind(p.a), rest = list.filter((_, n) => n !== i);
  if (kind === 'wand') {
    const half = wallSize(p.a)[0] / 32; if (p.x * 2 !== Math.round(p.x * 2)) return 'Das hängt schief.'; for (let c = Math.floor(p.x - half + 0.2); c <= Math.floor(p.x + half - 0.2); c++) if (!floorOf(r, c, p.y + 1) || floorOf(r, c, p.y)) return 'Das gehört an eine Wand.';
    if (p.a !== 'wimpel') for (const q of [...r.furn.filter(isFixed).map((f) => ({ a: f.art, x: f.x, y: f.y })), ...rest]) if (q.a !== 'matte' && q.a !== 'wimpel' && (q.a.startsWith('fenster') || furnKind(q.a) === 'wand') && q.y === p.y && Math.abs(q.x - p.x) * 16 < (wallSize(p.a)[0] + wallSize(q.a)[0]) / 2 - 8) return 'Hier hängt schon etwas.'; return null;
  }
  const tiles = tilesOf(p), door = key(r.door, r.h - 1); if (p.x !== Math.round(p.x) || tiles.some(([x, y]) => !floorOf(r, x, y))) return 'Hier ist kein Platz.'; if (tiles.some(([x, y]) => key(x, y) === door)) return 'Die Haustür muss frei bleiben.';
  const full = new Set(rest.filter((q) => furnKind(q.a) === kind).flatMap((q) => tilesOf(q).map(([x, y]) => key(x, y)))); if (tiles.some(([x, y]) => full.has(key(x, y)))) return kind === 'teppich' ? 'Hier liegt schon ein Teppich.' : 'Hier steht schon etwas.'; if (kind === 'teppich') return null;
  const cribs = cribTiles(r); if (tiles.some(([x, y]) => cribs.some(([a, b]) => a === x && b === y))) return 'Dieser Platz bleibt für ein Kinderbett frei.';
  const next = [...rest, p], way = reach(r, next); if (!next.some((q) => furnOfPlaced(q).use === 'bett' && beside(way, tilesOf(q)))) return 'So kommst du nicht mehr zu deinem Bett.'; if ((r.cribs ?? []).some(([x, y]) => !beside(way, [[x, y], [x + 1, y], [x, y - 1], [x + 1, y - 1]]))) return 'So kommt niemand mehr zum Kinderbett.'; return null;
}
/** Eigene, veränderbare Liste des Hauses, in dem man gerade wohnt */
function mine(c: Ctx): { room: string; list: Placed[]; store: string[] } { const room = homeId(c.s), h = c.s.farm.home; h.rooms[room] ??= defaultHome(room).map((p) => ({ ...p })); return { room, list: h.rooms[room]!, store: h.store }; }
export function furnMove(c: Ctx, i: number, x: number, y: number, turn: number) { const { room, list } = mine(c), old = list[i]; need(old, 'Dieses Möbel gibt es hier nicht mehr.'); const p = { a: turned(old.a, turn), x, y }, bad = misfit(room, list, i, p); need(!bad, bad ?? ''); list[i] = p; }
export function furnStore(c: Ctx, i: number) { const { list, store } = mine(c), old = list[i]; need(old, 'Dieses Möbel gibt es hier nicht mehr.'); const bed = (p: Placed) => furnOfPlaced(p).use === 'bett', r = roomById.get(homeId(c.s))!, rest = list.filter((_, n) => n !== i), way = reach(r, rest); need(!bed(old) || rest.some((p) => bed(p) && beside(way, tilesOf(p))), 'Ein Bett muss stehen bleiben. Irgendwo musst du ja schlafen.'); list.splice(i, 1); store.push(old.a); }
export function furnPlace(c: Ctx, k: number, x: number, y: number, turn: number) { const { room, list, store } = mine(c), a = store[k]; need(a, 'Das liegt nicht mehr im Lager.'); const p = { a: turned(a, turn), x, y }, bad = misfit(room, list, -1, p); need(!bad, bad ?? ''); store.splice(k, 1); list.push(p); }
/** Beim Umbau ins größere Haus kommt alles Alte ins Lager */
export function packUp(s: SaveState) { const room = homeId(s), h = s.farm.home; h.store.push(...homeItems(s, room).map((p) => p.a)); delete h.rooms[room]; }
