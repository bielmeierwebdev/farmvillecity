import { hash } from './config';
import type { ItemId } from './goods';
import type { ObjectKind } from './objects';
import type { FarmState } from './state';
import { dayIndexOf, seasonOf, type Season } from './time';

/** Bäume selbst ziehen: Samen fallen beim Fällen herunter, Obstsetzlinge gibt es im Hofladen. */
export interface Seedling { kind: ObjectKind; grows: ObjectKind; /** Nächte, bis der Baum groß ist */ days: number }
export const SEEDLINGS = {
  acorn: { kind: 'seedling_oak', grows: 'oak', days: 8 }, pinecone: { kind: 'seedling_pine', grows: 'pine', days: 8 }, birch_seed: { kind: 'seedling_birch', grows: 'birch', days: 7 },
  sapling_apple: { kind: 'seedling_apple', grows: 'farm_apple', days: 14 }, sapling_cherry: { kind: 'seedling_cherry', grows: 'farm_cherry', days: 14 }, sapling_plum: { kind: 'seedling_plum', grows: 'farm_plum', days: 14 },
} as const satisfies Partial<Record<ItemId, Seedling>>;
export type TreeSeed = keyof typeof SEEDLINGS;
export const TREE_SEEDS = Object.keys(SEEDLINGS) as [TreeSeed, ...TreeSeed[]];
export const isTreeSeed = (i: string): i is TreeSeed => i in SEEDLINGS;
export const seedlingOf = (k: ObjectKind): (Seedling & { seed: TreeSeed }) | null => { const e = TREE_SEEDS.find((i) => SEEDLINGS[i].kind === k); return e ? { ...SEEDLINGS[e], seed: e } : null; };
/** Eigene Obstbäume tragen in ihrer Jahreszeit jeden Tag. */
export const FRUIT_TREES: Partial<Record<ObjectKind, { item: ItemId; season: Season; look: string }>> = { farm_apple: { item: 'apple', season: 'autumn', look: 'apple_tree' }, farm_cherry: { item: 'cherry', season: 'spring', look: 'cherry_tree' }, farm_plum: { item: 'plum', season: 'summer', look: 'plum_tree' } };
export const FRUITS = 4;
/** Hängt gerade etwas am Baum? */
export const hasFruit = (s: Pick<FarmState, 'player'>, o: { id: string; kind: ObjectKind }, now: number) => { const f = FRUIT_TREES[o.kind], day = dayIndexOf(now); return !!f && f.season === seasonOf(day) && s.player.life.trees[o.id] !== day; };
const DROPS: Partial<Record<ObjectKind, TreeSeed>> = { oak: 'acorn', wild_oak: 'acorn', apple: 'acorn', pine: 'pinecone', wild_pine: 'pinecone', birch: 'birch_seed', wild_birch: 'birch_seed', old_stump: 'acorn', trunk: 'pinecone' };
/** Ungefähr jeder zweite Baum lässt beim Fällen einen Samen fallen. */
export const seedFrom = (k: ObjectKind, x: number, y: number, now: number): TreeSeed | null => (DROPS[k] && hash(x, y, Math.floor(now) % 1e9, 77) < 0.45 ? DROPS[k]! : null);
