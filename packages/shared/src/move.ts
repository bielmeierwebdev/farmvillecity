import { gallops, HORSE_PACE } from './family';
import { ABOARD, EXITS, PIER, PITHEAD, exitTo, gate, isBlocked, SPAWN, type Area, type Occupancy } from './map';
import { objectDef } from './objects';
import { HOUSE_IN } from './rooms';
import { mineStart } from './mine';
import { SEATS } from './house';
import { isInner, outside, placeIn } from './inner';
import { PLACES } from './village';
import type { Pt } from './path';
import type { Move } from './social';
import { type Life, key } from './state';

/** Laufgeschwindigkeit in Kacheln je Sekunde. */
export const WALK_SPEED = 3.3;
export function freeNear(occ: Occupancy, area: Area, x: number, y: number): Pt | null {
  let best: Pt | null = null, bd = 1e9;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const a = Math.floor(x) + i, b = Math.floor(y) + j, d = i * i + j * j; if (d < bd && !isBlocked(occ, a, b, area)) { bd = d; best = { x: a, y: b }; } }
  return best;
}
const mid = (p: Pt | null, or: Pt): Pt => (p ? { x: p.x + 0.5, y: p.y + 0.5 } : or);
/** Ankunftspunkt: an der Straße, über die man kommt, zu Hause auf Wunsch vor der Tür. */
export function arrival(occ: Occupancy, area: Area, door: Pt | null = null, from?: Area): Pt {
  if (door) return isBlocked(occ, Math.floor(door.x), Math.floor(door.y), area) ? mid(freeNear(occ, area, door.x, door.y), SPAWN) : door;
  if (area === 'house' || isInner(area)) return isBlocked(occ, Math.floor(HOUSE_IN.x), Math.floor(HOUSE_IN.y), area) ? mid(freeNear(occ, area, HOUSE_IN.x, HOUSE_IN.y), HOUSE_IN) : { ...HOUSE_IN };
  if (area === 'sea') return { ...ABOARD };
  if (area === 'mine') return mineStart(occ.land);
  if (area === 'quarry' && from === 'mine') return { ...PITHEAD };
  if (area === 'beach' && from === 'sea') return { ...PIER };
  if (from && isInner(from) && outside(from) === area) { const { door } = PLACES[placeIn(from)]; return { x: door.x + 0.5, y: door.y + 0.5 }; }
  const { inner, arrive } = gate((from && exitTo(area, from)) ?? EXITS[area][0]);
  return isBlocked(occ, inner.x, inner.y, area) ? mid(freeNear(occ, area, inner.x, inner.y), { x: inner.x + 0.5, y: inner.y + 0.5 }) : arrive;
}
/** Stand einer Figur, wie ihn der Server führt. `budget` ist die Strecke, die sie noch gehen darf. */
export interface Body extends Move { at: number; budget: number }
/** So weit darf ein Sitzplatz von der Kachel davor entfernt sein */ export const SEAT_REACH = 2.2;
const MAX_BUDGET = 8;
/** Wie viel schneller jemand gerade unterwegs ist. */
export const gaitOf = (life: Gait, now: number, area: Area) => (life.buff?.kind === 'swift' && life.buff.until > now ? 1.25 : 1) * (life.horse?.on && gallops(area) ? HORSE_PACE : 1);
export type Gait = Pick<Life, 'buff' | 'horse'>;
/** Prüft einen gemeldeten Schritt auf Tempo und Hindernisse. Liefert den neuen Stand oder null. */
export function step(b: Body, m: Move, now: number, occ: Occupancy, area: Area, /** schneller als zu Fuß */ gait = 1): Body | null {
  const budget = Math.min(MAX_BUDGET, b.budget + (Math.max(0, now - b.at) / 1000) * WALK_SPEED * gait * 1.25), d = Math.hypot(m.x - b.x, m.y - b.y);
  const hit = (x: number, y: number) => isBlocked(occ, Math.floor(x), Math.floor(y), area), next = (left: number): Body => ({ ...m, at: now, budget: left });
  if (m.anim === 'sit') { const o = occ.get(key(Math.floor(m.x), Math.floor(m.y))); return o && SEATS.has(objectDef(o.kind).use ?? '') && d <= SEAT_REACH ? next(budget) : null; }
  if (hit(m.x, m.y)) return b.anim !== 'sit' && d < 0.01 ? next(budget) : null;
  if (b.anim === 'sit') return d <= SEAT_REACH ? next(budget) : null;
  // Etwas wurde auf die Figur gestellt: sie darf zur nächsten freien Stelle ausweichen
  if (hit(b.x, b.y)) return d < 9 ? next(0) : null;
  if (d > budget + 0.05) return null;
  const R = 0.2, n = Math.ceil(d / 0.1);
  for (let i = 1; i < n; i++) { const x = b.x + ((m.x - b.x) * i) / n, y = b.y + ((m.y - b.y) * i) / n; if (hit(x - R, y - R) && hit(x + R, y - R) && hit(x - R, y + R) && hit(x + R, y + R)) return null; }
  return next(Math.max(0, budget - d));
}
