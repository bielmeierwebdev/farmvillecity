import type { Cost } from './recipes';

export const TOOLS = ['hacke', 'giesskanne', 'axt', 'spitzhacke', 'sense', 'angel', 'schwert'] as const;
export type Tool = (typeof TOOLS)[number];
export const TOOL_NAMES: Record<Tool, string> = { hacke: 'Hacke', giesskanne: 'Gießkanne', axt: 'Axt', spitzhacke: 'Spitzhacke', sense: 'Sense', angel: 'Angel', schwert: 'Schwert' };
export const TOOL_TIERS = ['Alt', 'Kupfer', 'Eisen', 'Gold', 'Mond'] as const;
export const TOOL_COLORS = ['#a89888', '#d8783c', '#b8bccc', '#fccc38', '#b48cf4'] as const;
/** Kosten bis zur jeweiligen Stufe bei Ines */
export const TOOL_UPGRADES: readonly { coins: number; needs: Cost }[] = [{ coins: 0, needs: {} }, { coins: 1500, needs: { kupferbarren: 5 } }, { coins: 5000, needs: { eisenbarren: 5 } }, { coins: 15000, needs: { goldbarren: 5 } }, { coins: 40000, needs: { mondbarren: 5 } }];
/** Schwerter gibt es bei Egon */
export const SWORDS: readonly { name: string; damage: [number, number]; coins: number; level: number }[] = [{ name: 'Holzschwert', damage: [4, 7], coins: 0, level: 0 }, { name: 'Kupferklinge', damage: [9, 14], coins: 1200, level: 10 }, { name: 'Eisenklinge', damage: [17, 25], coins: 4500, level: 20 }, { name: 'Goldklinge', damage: [28, 40], coins: 12000, level: 35 }, { name: 'Mondklinge', damage: [44, 62], coins: 30000, level: 50 }];
export const BACKPACKS = [{ slots: 12, coins: 0 }, { slots: 24, coins: 2000 }, { slots: 36, coins: 10000 }] as const;
/** Felder, die ein Werkzeug je Stufe bearbeitet (Länge, Breite) */
export const TOOL_AREA: readonly [number, number][] = [[1, 1], [2, 1], [3, 1], [3, 3], [5, 3]];
export const CAN_SIZE = [20, 30, 40, 55, 80] as const;
/** Spielminuten je Wurf und Zuwachs des grünen Felds beim Einholen, je Stufe der Angel */
export const ROD_MINUTES = [15, 14, 13, 12, 10] as const, ROD_ZONE = [0, 2, 4, 6, 8] as const;
/** Was ein Werkzeug auf der angegebenen Stufe kann. Steht bei Ines neben dem Preis. */
export function toolGain(tool: Tool, tier: number): string {
  const [l, b] = TOOL_AREA[tier] ?? [1, 1], area = `${l * b} ${l * b === 1 ? 'Feld' : 'Felder'} auf einmal`;
  return { hacke: `Hackt ${area}.`, giesskanne: `Gießt ${area} und fasst ${CAN_SIZE[tier]} Schluck.`, sense: `Mäht ${area}.`, axt: `Fällt einen Baum mit ${6 - tier} Schlägen.${tier === 1 ? ' Schafft auch Baumstümpfe.' : tier === 2 ? ' Schafft auch dicke Stämme.' : ''}`, spitzhacke: ['Reicht in der Mine bis Ebene 30.', 'Reicht in der Mine bis Ebene 45 und kostet weniger Kraft.', 'Reicht in der Mine bis ganz unten und kostet weniger Kraft.', 'In der Mine genügt ein Schlag je Stein.', 'In der Mine genügt ein Schlag je Stein, fast ohne Mühe.'][tier]!, angel: `Ein Wurf dauert ${ROD_MINUTES[tier]} Minuten, das grüne Feld ist größer.`, schwert: '' }[tool];
}
