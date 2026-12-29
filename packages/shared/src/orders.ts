import { CROP_IDS, CROPS, seedId, type CropId } from './crops';
import { FEED_PRICE, isItem, itemDef, type ItemId } from './goods';
import { boxKey } from './house';
import { hash } from './config';
import { farmGround } from './npcs';
import { isBlocked, occupancy } from './map';
import { objectDef, OBJECT_KINDS, type FarmObject, type ObjectKind } from './objects';
import type { Pt } from './path';
import { DAY_MS, dayIndexOf, dayStart, gameTime } from './time';

/** Talversand: am Telefon bestellen, sofort bezahlen, später das Paket vor der Haustür auspacken. */
export const ORDER_TABS = [['seeds', 'Saatgut'], ['goods', 'Vorrat'], ['garden', 'Garten'], ['home', 'Möbel']] as const;
export type OrderTab = (typeof ORDER_TABS)[number][0];
export type OrderLine = [article: string, qty: number];
export interface Order { id: string; lines: OrderLine[]; /** Bestellt */ from: number; /** Kommt an */ at: number; cost: number }
export const MAX_ORDERS = 5, MAX_LINES = 12, MAX_EACH = 50;
export const SHIPPING = { normal: 15, express: 60 } as const;
export type Shipping = keyof typeof SHIPPING;
/** Finn bringt die Pakete auf seiner Morgenrunde, der Eilbote braucht vier Spielstunden. */
export const MAIL_HOUR = 7.5, EXPRESS_MS = DAY_MS / 6;
export function arrivesAt(now: number, how: Shipping): number {
  if (how === 'express') return now + EXPRESS_MS;
  const g = gameTime(now); return dayStart(dayIndexOf(now) + (g.clock < 5 ? 0 : 1)) + (MAIL_HOUR / 24) * DAY_MS;
}
/** Vorräte, die es immer gibt. Teurer als der Hofladen dafür bezahlt. */
const GOODS_LIST: ItemId[] = ['feed', 'wood', 'stone', 'ore', 'egg', 'milk', 'flour', 'honey', 'apple', 'wool', 'cloth', 'sapling_cherry', 'sapling_plum', 'sapling_apple'];
const markup = (i: ItemId) => (i === 'feed' ? FEED_PRICE + 1 : Math.ceil(itemDef(i).sellPrice * 2.2));
export interface Article { id: string; tab: OrderTab; name: string; price: number; /** So heißt es im Lager */ stock: string; kind?: ObjectKind; crop?: CropId }
export const ARTICLES: Article[] = [
  ...CROP_IDS.map((c): Article => ({ id: `s_${c}`, tab: 'seeds', name: CROPS[c].name, price: CROPS[c].seedPrice, stock: seedId(c), crop: c })),
  ...GOODS_LIST.map((i): Article => ({ id: `g_${i}`, tab: 'goods', name: itemDef(i).name, price: markup(i), stock: i })),
  ...OBJECT_KINDS.filter((k) => { const d = objectDef(k); return !!d.price && !d.gems && !d.marks && !d.made && !d.spirit && !d.max && ['fence', 'plant', 'decor', 'path', 'home'].includes(d.category); }).map((k): Article => ({ id: `o_${k}`, tab: objectDef(k).category === 'home' ? 'home' : 'garden', name: objectDef(k).name, price: objectDef(k).price!, stock: boxKey(k), kind: k })),
];
const byId = new Map(ARTICLES.map((a) => [a.id, a]));
export const article = (id: string) => byId.get(id);
/** Jeden Tag sind vier Artikel im Angebot, ein Fünftel günstiger. */
export function dealsOf(day: number): string[] {
  const out: string[] = []; ORDER_TABS.forEach(([tab], t) => { const l = ARTICLES.filter((a) => a.tab === tab && a.price >= 5); out.push(l[Math.floor(hash(day, t, 41) * l.length)].id); }); return out;
}
export const priceOf = (a: Article, day: number) => (dealsOf(day).includes(a.id) ? Math.max(1, Math.floor(a.price * 0.8)) : a.price);
export const orderSum = (lines: OrderLine[], day: number) => lines.reduce((n, [id, q]) => n + (byId.get(id) ? priceOf(byId.get(id)!, day) * q : 0), 0);
export const arrived = (l: Order[], now: number) => l.filter((o) => o.at <= now);
/** Platz, den eine Lieferung im Lager braucht. Saatgut und Dekoration zählen nicht. */
export const bulk = (l: Order[]) => l.reduce((n, o) => n + o.lines.reduce((m, [id, q]) => m + (isItem(byId.get(id)?.stock ?? '') ? q : 0), 0), 0);
/** Hier stellt Finn die Pakete ab: neben der Haustür, nie im Weg der Bewohner. */
const spots = new WeakMap<object, Pt>();
export function parcelSpot(objects: Record<string, FarmObject>): Pt {
  let r = spots.get(objects);
  if (!r) {
    const occ = occupancy(objects), g = farmGround(objects), { door } = g; r = door; let best = 1e9;
    for (let i = -4; i <= 4; i++) for (let j = -1; j <= 4; j++) { const x = door.x + i, y = door.y + j, d = Math.hypot(i - 1.2, j - 0.4); if (d < best && !isBlocked(occ, x, y) && ![door, g.spot, g.yard, g.garden].some((t) => t.x === x && t.y === y)) { best = d; r = { x, y }; } }
    spots.set(objects, r);
  }
  return r;
}
