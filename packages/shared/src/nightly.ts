import { hash } from './config';
import { CROPS, type CropId } from './crops';
import type { ItemId } from './goods';
import { graded, itemDef } from './goods';
import { growDays, isDead, isRipe, progressAt } from './growth';
import { FIELD, occupancy, terrainAt } from './map';
import type { FarmObject, ObjectKind } from './objects';
import { key, type FarmState, type Plot } from './state';
import { dayIndexOf, dayStart, gameTime, weatherOf } from './time';
import { isWild, type WildKind } from './wild';

// ---------- Überraschungen über Nacht ----------
export const NEWS = {
  storm: { icon: 'wood', text: 'Heute Nacht hat ein Sturm Äste über die Wiese geweht. Brennholz frei Haus!' },
  meteor: { icon: 'meteor', text: 'In der Nacht gab es einen hellen Knall. Auf deinem Hof liegt etwas, das gestern noch am Himmel war.' },
  dust: { icon: 'gnome', text: 'Auf deinen Feldern glitzert Elfenstaub. Einige Pflanzen sind über Nacht doppelt gewachsen.' },
  giant: { icon: 'pumpkin', text: 'Auf dem Feld ist etwas zusammengewachsen. Und zwar gewaltig!' },
  trader: { icon: 'coin', text: 'Pippo Tand ist mit seinem Wagen im Dorf. Er steht unten bei der Wiese am Südrand.' },
  mate_water: { icon: 'can', text: '{mate} war vor dir wach und hat schon Felder gegossen.' },
  mate_feed: { icon: 'feed', text: '{mate} hat heute früh alle Tiere gefüttert.' },
  mate_food: { icon: 'bread', text: '{mate} hat Frühstück gemacht. Damit hältst du heute viel länger durch!' },
  trough: { icon: 'feed', text: 'Die Futterkrippe war schon voll. Deine Tiere sind satt.' },
  trough_low: { icon: 'feed', text: 'In der Futterkrippe war zu wenig Futter. Einige Tiere sind noch hungrig.' },
  kid: { icon: 'cradle', text: 'Clara hat geschrieben: Es geht um ein Kind, das ein Zuhause sucht. Schau in deine Post!' },
} as const;
export const newsText = (k: NewsKind, mate: string | null) => NEWS[k].text.replaceAll('{mate}', mate ?? 'Jemand');
export type NewsKind = keyof typeof NEWS;
/** Was an diesem Morgen anders ist als sonst. Die ersten drei Nächte bleiben ruhig. */
export function omenOf(born: number, day: number): 'storm' | 'meteor' | 'dust' | null {
  if (day - dayIndexOf(born) < 3) return null; const r = hash(Math.floor(born / 1000) % 1e6, day, 71);
  if (weatherOf(day - 1) === 'rain' && r < 0.4) return 'storm'; return r > 0.965 ? 'meteor' : r > 0.9 ? 'dust' : null;
}
/** Feldfrüchte, die zu dritt mal drei zusammenwachsen können */
export const GIANTS: Partial<Record<CropId, WildKind>> = { pumpkin: 'giant_pumpkin', melon: 'giant_melon', kale: 'giant_kale' };
export const GIANT_CHANCE = 0.12;
export interface Nightly { objects: Record<string, FarmObject | null>; plots: Record<string, Plot | null>; news: NewsKind[] }
/** Rechnet die Überraschungen einer Nacht aus. Kaputt geht dabei nie etwas. */
export function nightly(s: Pick<FarmState, 'objects' | 'plots' | 'player'>, now: number, newId: () => string): Nightly {
  const day = dayIndexOf(now), out: Nightly = { objects: {}, plots: {}, news: [] }, occ = occupancy(s.objects), born = s.player.createdAt, omen = omenOf(born, day);
  const lay = (kind: ObjectKind, x: number, y: number) => { const id = newId(); out.objects[id] = { id, kind, x, y, rot: 0 }; };
  const free = (x: number, y: number, wild: boolean) => { const k = key(x, y), o = occ.get(k); return terrainAt(x, y, 'farm', occ.land) === 'grass' && !(k in s.plots) && (!o || (wild && isWild(o.kind) && !isPrize(o.kind))); };
  const spots = () => { const l: { x: number; y: number; h: number }[] = []; for (let x = FIELD.x; x < FIELD.x + FIELD.w; x++) for (let y = FIELD.y; y < FIELD.y + FIELD.h; y++) l.push({ x, y, h: hash(x, y, day, 72) }); return l.sort((a, b) => a.h - b.h); };
  if (omen === 'storm') { let n = 7 + Math.floor(hash(born % 1e6, day, 73) * 5); for (const { x, y } of spots()) { if (!n) break; if (!free(x, y, false)) continue; lay('twigs', x, y); n--; } out.news.push('storm'); }
  if (omen === 'meteor') {
    // Rundherum bleibt frei, damit man auf jeden Fall herankommt
    const at = spots().find(({ x, y }) => { for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) if (!free(x + i, y + j, true)) return false; return true; });
    if (at) { for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) { const o = occ.get(key(at.x + i, at.y + j)); if (o) out.objects[o.id] = null; } lay('meteorite', at.x, at.y); out.news.push('meteor'); }
  }
  if (omen === 'dust') {
    const l = Object.entries(s.plots).filter(([, p]) => p.crop && !isDead(p, now) && !isRipe(p, now)).map(([k, p]) => ({ k, p, h: hash(p.x, p.y, day, 74) })).sort((a, b) => a.h - b.h).slice(0, 12);
    for (const { k, p } of l) out.plots[k] = { ...p, progress: Math.min(growDays(p), progressAt(p, now) + 1), at: Math.floor(now) }; if (l.length) out.news.push('dust');
  }
  for (const p of Object.values(s.plots)) {
    const kind = p.crop && GIANTS[p.crop]; if (!kind || out.news.includes('giant') || hash(p.x, p.y, day, 75) > GIANT_CHANCE) continue;
    const cells: string[] = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const k = key(p.x + i, p.y + j), q = s.plots[k]; if (q?.crop === p.crop && isRipe(q, now) && !occ.has(k)) cells.push(k); } if (cells.length < 9) continue;
    for (const k of cells) out.plots[k] = null; lay(kind, p.x, p.y); out.news.push('giant');
  }
  if (traderOn(day)) out.news.push('trader');
  return out;
}
/** Besondere Stücke auf dem Hof, die niemand aus Versehen wegräumen soll */
export const isPrize = (k: ObjectKind) => k === 'meteorite' || k.startsWith('giant_');

// ---------- Fahrender Händler ----------
/** An diesen Tagen jeder Jahreszeit steht Pippo Tand im Dorf. */
export const TRADER_DAYS = [5, 12, 19, 26];
export const traderOn = (day: number) => TRADER_DAYS.includes(gameTime(dayStart(day)).day);
export const nextTrader = (day: number) => { while (!traderOn(day)) day++; return day; };
export const CART: FarmObject = { id: 'trader', kind: 'trader_cart', x: 25, y: 26, rot: 0 };
export interface TraderWare { item: string; price: number; left: number }
const RARE: [ItemId, number][] = [['geode', 3], ['star_compost', 5], ['starstone', 1], ['opal', 1], ['truffle', 2], ['silver', 4], ['amethyst', 3], ['fossil_fern', 1], ['jade', 2], ['cloth', 1], ['goldfish', 1], ['sapling_apple', 1], ['sapling_cherry', 1], ['sapling_plum', 1]];
/** Fünf Fundstücke und eine Feldfrucht aus einer anderen Jahreszeit. */
export function traderWares(day: number): TraderWare[] {
  const season = gameTime(dayStart(day)).season, l = RARE.map(([item, left], i) => ({ item: item as string, left, h: hash(day, i, 76) })).sort((a, b) => a.h - b.h).slice(0, 5).map(({ item, left }) => ({ item, left, price: Math.round(itemDef(item as ItemId).sellPrice * (1.8 + hash(day, item.length, 77) * 0.8)) }));
  const away = (Object.keys(CROPS) as CropId[]).filter((c) => !CROPS[c].seasons.includes(season)), c = away[Math.floor(hash(day, 78) * away.length)];
  if (c) l.push({ item: graded(c, 2), left: 3, price: Math.round(itemDef(c).sellPrice * 3) }); return l;
}
