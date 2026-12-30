import { hash, MAP_SIZE } from './config';
import type { GoodId } from './goods';
import { isBlocked, type Occupancy } from './map';
import { footprint, type FarmObject, type ObjectKind } from './objects';
import { findPath, type Pt } from './path';
import { key } from './state';
import { DAY_MS, PACE } from './time';

export const ANIMAL_IDS = ['chicken', 'goat', 'sheep', 'cow', 'pig'] as const;
export type AnimalKind = (typeof ANIMAL_IDS)[number];
export interface AnimalDef { name: string; home: 'coop' | 'shed'; price: number; minutes: number; product: GoodId; qty: number; /** Futter je Mahlzeit */ feed: number; text: string }
export const ANIMALS: Record<AnimalKind, AnimalDef> = {
  chicken: { name: 'Huhn', home: 'coop', price: 80, minutes: 40, product: 'egg', qty: 1, feed: 2, text: 'Scharrt, gackert und legt Eier.' },
  goat: { name: 'Ziege', home: 'shed', price: 220, minutes: 44, product: 'goat_milk', qty: 1, feed: 3, text: 'Neugierig und immer hungrig.' },
  sheep: { name: 'Schaf', home: 'shed', price: 300, minutes: 132, product: 'wool', qty: 1, feed: 4, text: 'Trägt die Wolken spazieren.' },
  cow: { name: 'Kuh', home: 'shed', price: 380, minutes: 44, product: 'milk', qty: 1, feed: 5, text: 'Die Ruhe in Person.' },
  pig: { name: 'Schwein', home: 'shed', price: 480, minutes: 88, product: 'truffle', qty: 1, feed: 5, text: 'Schnüffelt nach Trüffeln.' },
};
/** Ställe: Plätze je Ausbaustufe und was der Ausbau dorthin kostet. Die Stufe steht in `rot`, weil sich Ställe nicht drehen lassen. */
export interface StallCost { coins: number; wood: number; stone: number }
export const HOMES: Record<'coop' | 'shed', { room: number[]; costs: StallCost[] }> = {
  coop: { room: [4, 8, 12], costs: [{ coins: 600, wood: 40, stone: 20 }, { coins: 2000, wood: 80, stone: 40 }] },
  shed: { room: [5, 8, 12], costs: [{ coins: 1200, wood: 60, stone: 30 }, { coins: 4000, wood: 120, stone: 60 }] },
};
export const STALL_MAX = 2;
export type HomeKind = keyof typeof HOMES;
export const isHome = (k: ObjectKind): k is HomeKind => k in HOMES;
export const stallLevel = (o: Pick<FarmObject, 'kind' | 'rot'>) => (isHome(o.kind) ? Math.max(0, Math.min(STALL_MAX, o.rot)) : 0);
export const stallRoom = (o: Pick<FarmObject, 'kind' | 'rot'>) => (isHome(o.kind) ? HOMES[o.kind].room[stallLevel(o)] : 0);
/** Name des Bildes, je Stufe mit einem anderen Dach. */
export const stallFrame = (o: Pick<FarmObject, 'kind' | 'rot'>) => (stallLevel(o) ? `${o.kind}.${stallLevel(o)}` : o.kind);
/** Der nächste Ausbau, oder null, wenn alles fertig ist. */
export const stallNext = (o: Pick<FarmObject, 'kind' | 'rot'>): StallCost | null => (isHome(o.kind) ? HOMES[o.kind].costs[stallLevel(o)] ?? null : null);
/** So viele Münzen stecken im Ausbau. */
export const stallSpent = (o: Pick<FarmObject, 'kind' | 'rot'>) => (isHome(o.kind) ? HOMES[o.kind].costs.slice(0, stallLevel(o)).reduce((n, c) => n + c.coins, 0) : 0);

/** So lange reichen eine Mahlzeit und einmal Striegeln. */
export const FOOD_MS = DAY_MS * 1.25, CARE_MS = DAY_MS * 1.5;
/** `food`, `care` und `progress` gelten zum Zeitpunkt `at`, alles Weitere wird daraus berechnet. */
export interface Animal { id: string; home: string; kind: AnimalKind; name: string; food: number; care: number; progress: number; at: number; /** von Emma untersucht, bis dahin bleibt es gepflegt */ well: number }
export const makeMs = (a: Pick<Animal, 'kind'>) => ANIMALS[a.kind].minutes * 60_000;
/** Rechnet den Zustand bis `now` weiter. Ein hungriges Tier gibt nichts, leidet aber auch nicht. */
export function settle(a: Animal, now: number): Animal {
  const dt = Math.max(0, now - a.at), fed = Math.min(dt, a.food);
  return { ...a, food: a.food - fed, care: Math.max(0, a.care - Math.max(0, now - Math.max(a.at, a.well))), progress: Math.min(makeMs(a), a.progress + fed), at: Math.max(now, a.at) };
}
export interface AnimalMood { food: number; care: number; /** Zufriedenheit */ joy: number; ready: boolean; hungry: boolean; dirty: boolean; /** null, wenn vorher das Futter ausgeht */ readyAt: number | null }
/** Hunger, Pflege und Zufriedenheit, jeweils 0 bis 1. */
export function moodOf(a: Animal, now: number): AnimalMood {
  const s = settle(a, now), food = s.food / FOOD_MS, care = s.care / CARE_MS, left = makeMs(a) - s.progress;
  return { food, care, joy: food * 0.5 + care * 0.5, ready: left <= 0.5, hungry: food < 0.6, dirty: care < 0.7, readyAt: left > s.food ? null : now + left };
}
/** Emmas Untersuchung: so lange wirkt sie, und das kostet sie je Tier. Gute Freunde zahlen die Hälfte. */
export const WELL_MS = 7 * DAY_MS, CHECK_PRICE = 12, CHECK_HEARTS = 3;
export const checkPrice = (animals: number, hearts: number) => animals * (hearts >= CHECK_HEARTS ? CHECK_PRICE / 2 : CHECK_PRICE);
/** Ab dieser Zufriedenheit gibt es beim Einsammeln ein Stück mehr. */
export const HAPPY = 0.7;
export const PET_NAMES = ['Berta', 'Flocke', 'Paulchen', 'Hanni', 'Krümel', 'Mathilda', 'Bruno', 'Pünktchen', 'Rosine', 'Schnucki', 'Tilda', 'Wolke', 'Emil', 'Frieda', 'Gustav', 'Lotte', 'Muffin', 'Nudel', 'Pepper', 'Toffee'];

/** Freie Kacheln vor einem Stall. Zäune und Tore begrenzen den Auslauf, Felder werden verschont. */
export function yardOf(occ: Occupancy, home: Pick<FarmObject, 'kind' | 'x' | 'y' | 'rot'>, plots: Record<string, unknown>, max = 26): Pt[] {
  const [w, h] = footprint(home.kind, home.rot), bad = (x: number, y: number) => x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE || !!plots[key(x, y)] || isBlocked(occ, x, y) || occ.get(key(x, y))?.kind === 'gate';
  const out: Pt[] = [], seen = new Set<string>(), add = (x: number, y: number) => { const k = key(x, y); if (seen.has(k) || bad(x, y)) return; seen.add(k); out.push({ x, y }); };
  for (let i = 0; i < w && !out.length; i++) add(home.x + ((Math.floor(w / 2) + i) % w), home.y + h);
  // Steht vorn ein Zaun, geht es zur Seite oder nach hinten hinaus
  for (let j = h - 1; j >= 0 && !out.length; j--) { add(home.x + w, home.y + j); if (!out.length) add(home.x - 1, home.y + j); }
  for (let i = 0; i < w && !out.length; i++) add(home.x + i, home.y - 1);
  for (let i = 0; i < out.length && out.length < max; i++) for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (out.length < max) add(out[i].x + a, out[i].y + b);
  return out;
}
export interface AnimalPose { x: number; y: number; dir: number; anim: 'stand' | 'walk' | 'eat' | 'sleep' }
const STAY = 45_000;
/** Wo ein Tier gerade steht. Aus der Serverzeit berechnet, deshalb sehen es alle an derselben Stelle. */
export function animalAt(a: Pick<Animal, 'id' | 'kind'>, now: number, yard: Pt[], night: boolean): AnimalPose | null {
  if (!yard.length) return null;
  let seed = 7; for (const c of a.id) seed = (seed * 31 + c.charCodeAt(0)) | 0;
  const t = now + Math.floor(hash(seed) * STAY), slot = Math.floor(t / STAY);
  const pick = (s: number): Pt => { const n = night ? 1 : s, c = yard[Math.floor(hash(seed, n, 3) * yard.length)]; return { x: c.x + 0.25 + hash(seed, n, 4) * 0.5, y: c.y + 0.25 + hash(seed, n, 5) * 0.5 }; };
  const from = pick(slot - 1), to = pick(slot), speed = a.kind === 'chicken' ? 1.1 : 0.8, tile = (p: Pt) => ({ x: Math.floor(p.x), y: Math.floor(p.y) }), inside = new Set(yard.map((p) => key(p.x, p.y)));
  const way = findPath(MAP_SIZE, (x, y) => !inside.has(key(x, y)), () => 1, tile(from), [tile(to)]), pts = [from, ...(way ?? []).slice(0, -1).map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 })), to];
  let left = ((t - slot * STAY) / 1000 / PACE) * speed;
  if (way) for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
    if (left < l) return { x: p.x + (dx * left) / l, y: p.y + (dy * left) / l, dir: (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8, anim: 'walk' };
    left -= l;
  }
  return { ...to, dir: night ? 1 : Math.floor(hash(seed, slot, 6) * 8), anim: night ? 'sleep' : hash(seed, slot, 7) < 0.6 && Math.floor(t / 7300) % 3 ? 'eat' : 'stand' };
}
