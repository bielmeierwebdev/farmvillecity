import type { ItemId } from './goods';
import type { ObjectKind } from './objects';

export const WORK_KINDS = ['mill', 'oven', 'dairy', 'jam_kitchen', 'loom'] as const;
export type WorkKind = (typeof WORK_KINDS)[number];
export const isWork = (k: ObjectKind): k is WorkKind => (WORK_KINDS as readonly string[]).includes(k);
export interface RecipeDef { at: WorkKind; needs: Partial<Record<ItemId, number>>; makes: ItemId; qty: number; minutes: number; xp: number; level: number }
export const RECIPES = {
  flour: { at: 'mill', needs: { wheat: 2 }, makes: 'flour', qty: 1, minutes: 2, xp: 2, level: 2 },
  feed: { at: 'mill', needs: { wheat: 1, carrot: 1 }, makes: 'feed', qty: 6, minutes: 3, xp: 2, level: 2 },
  bread: { at: 'oven', needs: { flour: 2, egg: 1 }, makes: 'bread', qty: 1, minutes: 6, xp: 6, level: 3 },
  cheese: { at: 'dairy', needs: { milk: 2 }, makes: 'cheese', qty: 1, minutes: 20, xp: 12, level: 4 },
  goat_cheese: { at: 'dairy', needs: { goat_milk: 2 }, makes: 'goat_cheese', qty: 1, minutes: 18, xp: 10, level: 4 },
  jam: { at: 'jam_kitchen', needs: { strawberry: 3 }, makes: 'jam', qty: 1, minutes: 10, xp: 8, level: 4 },
  smoked_fish: { at: 'oven', needs: { perch: 2, wood: 1 }, makes: 'smoked_fish', qty: 1, minutes: 8, xp: 7, level: 3 },
  mushroom_pie: { at: 'oven', needs: { mushroom: 3, flour: 1, egg: 1 }, makes: 'mushroom_pie', qty: 1, minutes: 12, xp: 11, level: 4 },
  berry_jam: { at: 'jam_kitchen', needs: { berry: 4 }, makes: 'berry_jam', qty: 1, minutes: 9, xp: 8, level: 4 },
  apple_pie: { at: 'oven', needs: { apple: 4, flour: 1, egg: 1 }, makes: 'apple_pie', qty: 1, minutes: 12, xp: 11, level: 4 },
  cherry_jam: { at: 'jam_kitchen', needs: { cherry: 4 }, makes: 'cherry_jam', qty: 1, minutes: 9, xp: 8, level: 4 },
  plum_cake: { at: 'oven', needs: { plum: 3, flour: 1, honey: 1 }, makes: 'plum_cake', qty: 1, minutes: 15, xp: 13, level: 5 },
  fish_soup: { at: 'oven', needs: { herring: 2, carrot: 1 }, makes: 'fish_soup', qty: 1, minutes: 9, xp: 8, level: 3 },
  cloth: { at: 'loom', needs: { wool: 2 }, makes: 'cloth', qty: 1, minutes: 30, xp: 16, level: 5 },
} satisfies Record<string, RecipeDef>;
export type RecipeId = keyof typeof RECIPES;
export const RECIPE_IDS = Object.keys(RECIPES) as [RecipeId, ...RecipeId[]];
export const recipe = (r: RecipeId): RecipeDef => RECIPES[r];
/** So viele Aufträge dürfen in einem Betrieb gleichzeitig in der Reihe stehen. */
export const QUEUE = 4;
export interface Job { id: string; at: string; recipe: RecipeId; start: number; end: number }
export const jobsAt = (jobs: Record<string, Job>, at: string) => Object.values(jobs).filter((j) => j.at === at).sort((a, b) => a.start - b.start);
