import type { ItemId } from './goods';
import type { ObjectKind } from './objects';
import type { FarmState } from './state';

/** Rucksack mit Fächern. Jede Sorte belegt ein Fach, egal wie viele Stück davon. */
export const BAG_ROOM = [12, 24, 36] as const;
export const BAG_NAMES = ['Kleiner Rucksack', 'Großer Rucksack', 'Wanderrucksack'] as const;
export const BAG_PRICES = [800, 3000] as const;
/** Fächer je Truhe. Die Scheune ist eine besonders große. */
export const CHESTS_ROOM = { store_chest: 36, barn: 72 } as const;
export type ChestKind = keyof typeof CHESTS_ROOM;
export const isChest = (k: ObjectKind): k is ChestKind => k in CHESTS_ROOM;
export const chestOf = (s: Pick<FarmState, 'player'>, id: string): Record<string, number> => s.player.life.chests[id] ?? {};
export const chestEmpty = (s: Pick<FarmState, 'player'>, id: string) => !Object.values(chestOf(s, id)).some((n) => n > 0);

/** Was man unterwegs selbst baut. Das Fertige liegt danach bei der Dekoration. */
export const HANDMADE: Partial<Record<ObjectKind, { items: Partial<Record<ItemId, number>>; qty?: number }>> = {
  store_chest: { items: { wood: 20 } }, fence: { items: { wood: 1 }, qty: 2 }, gate: { items: { wood: 4 } }, path_dirt: { items: { stone: 1 }, qty: 4 }, path_stone: { items: { stone: 1 }, qty: 2 }, wall_stone: { items: { stone: 2 }, qty: 2 },
  scarecrow: { items: { wood: 12, wheat: 5 } }, lantern: { items: { wood: 4, ore: 1 } }, log_pile: { items: { wood: 8 } }, bench: { items: { wood: 10 } }, bird_bath: { items: { stone: 14 } }, windwheel: { items: { wood: 6, cloth: 1 } },
};
export const HANDMADE_IDS = Object.keys(HANDMADE) as ObjectKind[];

/** Was man vom Boden aufheben und in der Hand halten kann */
export const LIFTS: Partial<Record<ObjectKind, ItemId>> = { twigs: 'wood', rubble: 'stone' };
export const HELD_NAMES: Partial<Record<ObjectKind, string>> = { twigs: 'Ast', rubble: 'Stein' };
/** In den Händen: etwas vom Boden oder ein kleines Tier */
export type Held = { kind: ObjectKind } | { animal: string };
