import type { ItemId } from './goods';
import type { Player } from './state';

/** Die Sammlung im Talmuseum: je Vitrine drei Stücke, in der Reihenfolge, in der sie im Raum stehen. */
export const EXHIBITS: { name: string; items: [ItemId, ItemId, ItemId] }[] = [
  { name: 'Aus dem Teich', items: ['perch', 'carp', 'trout'] }, { name: 'Bei Mondlicht', items: ['pike', 'moonfish', 'goldfish'] }, { name: 'Kinder der Brandung', items: ['herring', 'flounder', 'mackerel'] }, { name: 'Weit draußen', items: ['seabass', 'tuna', 'swordfish'] },
  { name: 'Aus der Tiefe', items: ['lanternfish', 'old_wels', 'mist_queen'] }, { name: 'Seemannsgarn', items: ['storm_ray', 'ghost_squid', 'shell'] }, { name: 'Aus dem Stollen', items: ['ore', 'silver', 'amethyst'] }, { name: 'Funkelstücke', items: ['starstone', 'quartz', 'topaz'] },
  { name: 'Verborgene Farben', items: ['jade', 'opal', 'geode'] }, { name: 'Als das Tal ein Meer war', items: ['fossil_fern', 'fossil_fish', 'dragon_tooth'] }, { name: 'Rätselhaftes', items: ['meteor', 'glowcap', 'goo'] }, { name: 'Vom Waldboden', items: ['mushroom', 'truffle', 'berry'] },
  { name: 'Was einmal ein Wald wird', items: ['acorn', 'pinecone', 'birch_seed'] }, { name: 'Handwerk im Tal', items: ['wool', 'cloth', 'honey'] },
];
export const EXHIBIT_ITEMS: ItemId[] = EXHIBITS.flatMap((e) => e.items);
export interface MuseumGoal { n: number; text: string; coins?: number; gems?: number; items?: Partial<Record<ItemId, number>>; vigor?: number }
/** Dank des Dorfs für so viele gestiftete Stücke */
export const MUSEUM_GOALS: MuseumGoal[] = [
  { n: 5, text: '300 Münzen', coins: 300 }, { n: 10, text: '6 Sternenkompost', items: { star_compost: 6 } }, { n: 18, text: '10 mehr Ausdauer, für immer', vigor: 10 }, { n: 26, text: '1500 Münzen und 5 Sonnentaler', coins: 1500, gems: 5 }, { n: 34, text: '15 mehr Ausdauer, für immer', vigor: 15 }, { n: EXHIBIT_ITEMS.length, text: '6000 Münzen und 20 Sonnentaler', coins: 6000, gems: 20 },
];
export const nextGoal = (p: Player) => MUSEUM_GOALS.find((g) => g.n > p.life.museum.length) ?? null;
