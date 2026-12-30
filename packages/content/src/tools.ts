import type { Cost } from './recipes';

export const TOOLS = ['hacke', 'giesskanne', 'axt', 'spitzhacke', 'sense', 'angel', 'schwert'] as const;
export type Tool = (typeof TOOLS)[number];
export const TOOL_NAMES: Record<Tool, string> = { hacke: 'Hacke', giesskanne: 'Gießkanne', axt: 'Axt', spitzhacke: 'Spitzhacke', sense: 'Sense', angel: 'Angel', schwert: 'Schwert' };
export const TOOL_TIERS = ['Alt', 'Kupfer', 'Eisen', 'Gold', 'Mond'] as const;
export const TOOL_COLORS = ['#a89888', '#d8783c', '#b8bccc', '#fccc38', '#b48cf4'] as const;
/** Kosten bis zur jeweiligen Stufe bei Ines */
export const TOOL_UPGRADES: readonly { coins: number; needs: Cost }[] = [{ coins: 0, needs: {} }, { coins: 1500, needs: { kupferbarren: 5 } }, { coins: 4000, needs: { eisenbarren: 5 } }, { coins: 10000, needs: { goldbarren: 5 } }, { coins: 25000, needs: { mondbarren: 5 } }];
/** Schwerter gibt es bei Egon */
export const SWORDS: readonly { name: string; damage: [number, number]; coins: number; level: number }[] = [{ name: 'Holzschwert', damage: [4, 7], coins: 0, level: 0 }, { name: 'Kupferklinge', damage: [9, 14], coins: 1200, level: 10 }, { name: 'Eisenklinge', damage: [17, 25], coins: 4500, level: 20 }, { name: 'Goldklinge', damage: [28, 40], coins: 12000, level: 35 }, { name: 'Mondklinge', damage: [44, 62], coins: 30000, level: 50 }];
export const BACKPACKS = [{ slots: 12, coins: 0 }, { slots: 24, coins: 2000 }, { slots: 36, coins: 10000 }] as const;
/** Felder, die ein Werkzeug je Stufe bearbeitet (Länge, Breite) */
export const TOOL_AREA: readonly [number, number][] = [[1, 1], [2, 1], [3, 1], [3, 3], [5, 3]];
export const CAN_SIZE = [20, 30, 40, 55, 80] as const;
