import { heartsOf } from './bonds';
import { hash } from './config';
import type { ItemId } from './goods';
import type { NpcId } from './npcs';
import type { FarmState, Player } from './state';
import { dayIndexOf, DAY_MS } from './time';

/** Was ein gutes Essen für den Rest des Tages bewirkt. */
export const BUFFS = {
  fish: { name: 'Anglerglück', text: 'Fische beißen schneller und lassen sich leichter halten.' },
  farm: { name: 'Grüner Daumen', text: 'Deine Ernte wird öfter silbern oder golden.' },
  mine: { name: 'Bergmannsblick', text: 'Im Stollen findest du mehr in den Steinen.' },
  strong: { name: 'Bärenkräfte', text: 'Arbeit kostet dich nur halb so viel Kraft.' },
  swift: { name: 'Flinke Füße', text: 'Du läufst ein Viertel schneller.' },
} as const;
export type BuffKind = keyof typeof BUFFS;
export interface Buff { kind: BuffKind; until: number }
export const buffOf = (p: Pick<Player, 'life'>, now: number): BuffKind | null => (p.life.buff && p.life.buff.until > now ? p.life.buff.kind : null);

/** Woher man ein Rezept hat. Ohne Angabe kennt man es von Anfang an. */
export interface DishDef { needs: Partial<Record<ItemId, number>>; buff?: BuffKind; /** Spielstunden */ hours?: number; from?: { npc: NpcId; hearts: number } | { tv: true } | { fish: number } | { deep: number } }
export const DISHES = {
  omelette: { needs: { egg: 2, mushroom: 1 } },
  salad: { needs: { radish: 2, carrot: 1 }, buff: 'swift', hours: 5 },
  veggie_soup: { needs: { carrot: 1, potato: 1, onion: 1 }, buff: 'strong', hours: 6, from: { npc: 'thilda', hearts: 1 } },
  pancakes: { needs: { flour: 1, egg: 1, milk: 1 }, buff: 'farm', hours: 6, from: { npc: 'martha', hearts: 2 } },
  fried_fish: { needs: { trout: 1, flour: 1 }, buff: 'fish', hours: 6, from: { npc: 'ben', hearts: 2 } },
  popcorn: { needs: { corn: 2 }, buff: 'swift', hours: 6, from: { npc: 'finn', hearts: 2 } },
  chili_pot: { needs: { chili: 2, beans: 2, tomato: 1 }, buff: 'mine', hours: 8, from: { npc: 'oskar', hearts: 3 } },
  berry_tart: { needs: { berry: 4, flour: 1, egg: 1 }, buff: 'farm', hours: 8, from: { npc: 'clara', hearts: 3 } },
  ratatouille: { needs: { eggplant: 1, tomato: 2, onion: 1 }, buff: 'strong', hours: 8, from: { npc: 'ayla', hearts: 3 } },
  sea_platter: { needs: { flounder: 1, mackerel: 1, shell: 2 }, buff: 'fish', hours: 10, from: { npc: 'jonte', hearts: 3 } },
  tomato_pasta: { needs: { flour: 1, tomato: 2, cheese: 1 }, buff: 'swift', hours: 8, from: { tv: true } },
  pumpkin_soup: { needs: { pumpkin: 1, milk: 1 }, buff: 'mine', hours: 10, from: { tv: true } },
  melon_sorbet: { needs: { melon: 1, honey: 1 }, buff: 'swift', hours: 12, from: { tv: true } },
  kale_stew: { needs: { kale: 2, potato: 1 }, buff: 'strong', hours: 10, from: { tv: true } },
  strawberry_cake: { needs: { strawberry: 4, flour: 1, egg: 1, milk: 1 }, buff: 'farm', hours: 12, from: { tv: true } },
  star_dumplings: { needs: { glowcap: 2, flour: 1, truffle: 1 }, buff: 'mine', hours: 14, from: { deep: 10 } },
} as const satisfies Partial<Record<ItemId, DishDef>>;
export type DishId = keyof typeof DISHES;
export const DISH_IDS = Object.keys(DISHES) as [DishId, ...DishId[]];
export const dish = (d: DishId): DishDef => DISHES[d];
export const isDish = (i: string): i is DishId => i in DISHES;
export function knowsDish(s: Pick<FarmState, 'player' | 'bonds'>, d: DishId): boolean {
  const f = dish(d).from; if (!f) return true;
  if ('npc' in f) return heartsOf(s.bonds[f.npc]?.points ?? 0) >= f.hearts;
  if ('tv' in f) return s.player.life.tv.dishes.includes(d);
  return 'fish' in f ? (s.player.stats.fish ?? 0) >= f.fish : s.player.life.mine.deepest >= f.deep;
}

// ---------- Fernsehen ----------
/** Alle so viele Tage läuft die Kochsendung. */
export const SHOW_EVERY = 4;
const SHOWS = DISH_IDS.filter((d) => { const f = dish(d).from; return !!f && 'tv' in f; });
export const showOn = (day: number) => ((day % SHOW_EVERY) + SHOW_EVERY) % SHOW_EVERY === 2;
/** Das nächste Rezept, das man noch nicht kennt. */
export const showDish = (p: Pick<Player, 'life'>): DishId | undefined => SHOWS.find((d) => !p.life.tv.dishes.includes(d));

// ---------- Glück des Tages ----------
/** -1 bis 1. Wirkt auf Fische, Steine im Stollen und die Qualität der Ernte. */
export const luckOf = (day: number) => Math.round((hash(day, 88) * 2 - 1) * 100) / 100;
export const luckText = (day: number) => { const l = luckOf(day); return l > 0.6 ? 'Die Sterne stehen heute wunderbar. Trau dich was!' : l > 0.15 ? 'Die Sterne meinen es gut mit dir.' : l > -0.3 ? 'Ein ganz normaler Tag. Auch schön.' : l > -0.7 ? 'Die Sterne sind heute etwas verschlafen.' : 'Heute klemmt alles ein bisschen. Vielleicht ein guter Tag zum Kochen?'; };
export const hoursMs = (h: number) => (h / 24) * DAY_MS;

// ---------- Qualität ----------
/** So geübt ist man auf dem Feld, 0 bis 1. */
export const farmSkill = (p: Pick<Player, 'stats'>) => Math.min(1, (p.stats.harvest ?? 0) / 500);
/** Würfelt eine Stufe: 0 normal, 1 Silber, 2 Gold. `care` von 0 bis 1 macht beides wahrscheinlicher. */
export function rollGrade(r: number, care: number, day: number): 0 | 1 | 2 {
  const c = Math.max(0, Math.min(1, care + luckOf(day) * 0.06)), gold = c * c * 0.45, silver = 0.04 + c * 0.45;
  return r < gold ? 2 : r < gold + silver ? 1 : 0;
}
export const cropGrade = (p: Player, x: number, y: number, boost: number, now: number) => rollGrade(hash(Math.floor(now / 1000) % 1e8, x * 71 + y, 91), farmSkill(p) * 0.4 + boost * 0.28 + (buffOf(p, now) === 'farm' ? 0.2 : 0), dayIndexOf(now));

// ---------- Vertrauen der Tiere ----------
/** Jeder Tag mit Streicheln bringt einen Punkt, höchstens so viele. */
export const TRUST_MAX = 30;
export const trustHearts = (n: number) => Math.min(5, Math.floor((n / TRUST_MAX) * 5));

/** Was man aus Vorräten selbst mischt. */
export const MIXES = {
  compost: { needs: { feed: 3, wood: 1 }, qty: 2, text: 'Aus Futterresten und Holzspänen.' },
  star_compost: { needs: { compost: 2, glowcap: 1 }, qty: 2, text: 'Mit einem Leuchtpilz aus dem Stollen.' },
} as const satisfies Partial<Record<ItemId, { needs: Partial<Record<ItemId, number>>; qty: number; text: string }>>;
export type MixId = keyof typeof MIXES;
export const MIX_IDS = Object.keys(MIXES) as [MixId, ...MixId[]];
export const COMPOST_PRICE = 18;
