import { FOLK_SEEKS, FOLK_SELLS } from './folk';
import { hash } from './config';
import { FEST_GOALS, festAt } from './fests';
import { itemDef, type ItemId } from './goods';
import { NPC_IDS, npcAt, NPCS, type NpcId } from './npcs';
import type { FarmObject } from './objects';
import type { FestState } from './protocol';
import { dayIndexOf, dayStart, seasonOf } from './time';

/**
 * Das Dorf wirtschaftet mit, damit man auch ganz allein spielen kann: Bewohner verkaufen, suchen Waren, kaufen am
 * eigenen Stand und spenden beim Fest. Alles folgt aus der Uhrzeit, es läuft keine Simulation im Hintergrund.
 */
const SELLS: Record<NpcId, [ItemId, number][]> = {
  martha: [['flour', 4], ['bread', 2], ['apple_pie', 1]], ben: [['perch', 3], ['carp', 2], ['trout', 2], ['mackerel', 2]], clara: [['jam', 2], ['strawberry', 6], ['tomato', 5]],
  oskar: [['stone', 6], ['wood', 8], ['ore', 2]], finn: [['mushroom', 4], ['berry', 6], ['shell', 4]], emma: [['egg', 4], ['milk', 3], ['wool', 2], ['feed', 12]],
  ...FOLK_SELLS,
};
/** Was jemand sucht und ab welcher Stufe danach gefragt wird. */
const SEEKS: Record<NpcId, [ItemId, number][]> = {
  martha: [['wheat', 1], ['berry', 1], ['egg', 2], ['strawberry', 3], ['milk', 3], ['corn', 4]], ben: [['carrot', 1], ['potato', 2], ['bread', 3], ['corn', 4], ['goat_cheese', 5]],
  clara: [['carrot', 1], ['strawberry', 3], ['jam', 4], ['tomato', 5], ['sunflower', 6], ['cloth', 6]], oskar: [['wood', 1], ['potato', 2], ['egg', 2], ['bread', 3], ['cheese', 5]],
  finn: [['carrot', 1], ['mushroom', 1], ['strawberry', 3], ['wool', 4], ['jam', 4]], emma: [['wheat', 1], ['carrot', 1], ['milk', 3], ['wool', 4], ['tomato', 5]],
  ...FOLK_SEEKS,
};
const SLEEPS_IN_WINTER: ItemId[] = ['berry', 'mushroom'];
export const STALL_MARKUP = 1.6, WISH_BONUS = 1.4, WISH_POINTS = 4;
export interface Ware { npc: NpcId; item: ItemId; qty: number; price: number }
const mix = (day: number, salt: number): NpcId[] => NPC_IDS.map((n, i) => ({ n, r: hash(day, i, salt) })).sort((a, b) => a.r - b.r).map((e) => e.n);
/** Was die Bewohner an diesem Spieltag verkaufen. Jedes Angebot gibt es je Spielstand einmal. */
export function stallWares(day: number): Ware[] {
  return mix(day, 31).slice(0, 4).map((npc) => { const l = SELLS[npc], [item, qty] = l[Math.floor(hash(day, NPC_IDS.indexOf(npc), 32) * l.length)]; return { npc, item, qty, price: Math.ceil(itemDef(item).sellPrice * qty * STALL_MARKUP) }; });
}
/** Was die Bewohner an diesem Spieltag suchen. Sie fragen nur nach Dingen, die man schon haben kann, und zahlen mehr als der Hofladen. */
export function wishesOf(day: number, reach: number): Ware[] {
  const winter = seasonOf(day) === 'winter';
  return mix(day, 33).slice(0, 3).map((npc) => {
    const l = SEEKS[npc].filter(([i, n]) => reach >= n && !(winter && SLEEPS_IN_WINTER.includes(i))), [item] = l[Math.floor(hash(day, NPC_IDS.indexOf(npc), 34) * l.length)], each = itemDef(item).sellPrice;
    const qty = Math.max(1, Math.min(12, Math.round((36 + reach * 12) / each))); return { npc, item, qty, price: Math.ceil(each * qty * WISH_BONUS) };
  });
}

const MIN = 60_000;
/** Bis zu diesem Vielfachen des Ladenpreises greifen die Leute am Markt zu. */
export const FAIR = 1.5;
/** Wer am eigenen Stand zugreift und wann. Günstiges geht schnell weg, Überteuertes nie. */
export function shopperFor(o: { id: string; item: ItemId; qty: number; price: number; at: number }): { npc: NpcId; at: number } | null {
  const rate = o.price / (itemDef(o.item).sellPrice * o.qty); if (rate > FAIR + 0.02) return null;
  const seed = parseInt(o.id.slice(0, 7), 16) || 0, r = hash(seed, o.qty, 35), wait = (rate <= 1.02 ? 3 + r * 6 : rate <= 1.25 ? 10 + r * 20 : 35 + r * 55) * (1 + o.qty / 25), fans = NPC_IDS.filter((n) => NPCS[n].love.includes(o.item) || NPCS[n].like.includes(o.item)), l = fans.length ? fans : NPC_IDS;
  return { npc: l[Math.floor(hash(seed, 36) * l.length)], at: Math.round(o.at + wait * MIN) };
}

/** So viel trägt das Dorf selbst zum Festziel bei. Den Rest schafft man auch allein. */
export const VILLAGE_SHARE = 160;
export function villageGifts(now: number): { points: number; people: number } {
  const f = festAt(now); if (!f) return { points: 0, people: 0 };
  // Nach vier Fünfteln des Festes haben alle gegeben, was sie konnten
  const p = Math.min(1, (now - f.start) / (f.end - f.start) / 0.8); return { points: Math.floor(VILLAGE_SHARE * p), people: Math.min(NPC_IDS.length, Math.ceil(p * NPC_IDS.length)) };
}
/** Spenden der Spielenden zusammen mit denen des Dorfs. */
export const withVillage = (f: FestState, now: number): FestState => { const v = villageGifts(now); return { key: f.key, points: f.points + v.points, people: f.people + v.people, village: v.points }; };
export const FEST_TOP = FEST_GOALS[FEST_GOALS.length - 1].points;

/** Mitbringsel, wenn jemand auf der Farm vorbeischaut und man ihn anspricht. */
export const BRINGS: Partial<Record<NpcId, [ItemId, number]>> = { martha: ['bread', 1], ben: ['perch', 2], clara: ['jam', 1], oskar: ['wood', 4], emma: ['feed', 4], quirin: ['ore', 1], hedda: ['wood', 6], jonte: ['shell', 2], ayla: ['radish', 2] };
/** Wer ist gerade zu Besuch auf der Farm? Finn bringt nur die Post und zählt nicht. */
export const guestsAt = (now: number, farm: Record<string, FarmObject>, mate: NpcId | null = null): NpcId[] => NPC_IDS.filter((n) => { if (!BRINGS[n] || n === mate) return false; const p = npcAt(n, now, farm); return p.area === 'farm' && !p.moving; });
export const nextWares = (now: number) => dayStart(dayIndexOf(now) + 1);
