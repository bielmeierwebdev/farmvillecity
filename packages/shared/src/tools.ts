import type { ItemId } from './goods';
import type { Player } from './state';

/** Werkzeuge mit vier Stufen. Oskar verbessert sie in der Schmiede. */
export const TOOL_IDS = ['hoe', 'can', 'sickle', 'axe', 'pick'] as const;
export type ToolId = (typeof TOOL_IDS)[number];
export type Tools = Record<ToolId, number>;
export const NEW_TOOLS: Tools = { hoe: 1, can: 1, sickle: 1, axe: 1, pick: 1 };
export const TIER_LABEL = ['Eisen', 'Kupfer', 'Stahl', 'Gold'] as const;
export const TOOL_MAX = TIER_LABEL.length;
export interface ToolDef { name: string; /** Seitenlänge der bearbeiteten Fläche je Stufe, bei Axt und Spitzhacke immer 1 */ size: [number, number, number, number]; /** Was jede Stufe kann */ does: [string, string, string, string] }
export const TOOLS: Record<ToolId, ToolDef> = {
  hoe: { name: 'Hacke', size: [1, 2, 3, 3], does: ['Legt ein Feld an.', 'Legt 4 Felder auf einmal an.', 'Legt 9 Felder auf einmal an.', 'Legt 9 Felder an, und die sind gleich gegossen.'] },
  can: { name: 'Gießkanne', size: [1, 2, 3, 5], does: ['Gießt ein Feld.', 'Gießt 4 Felder auf einmal.', 'Gießt 9 Felder auf einmal.', 'Gießt 25 Felder, und sie bleiben doppelt so lange nass.'] },
  sickle: { name: 'Sichel', size: [1, 3, 5, 5], does: ['Erntet ein Feld und mäht Unkraut.', 'Erntet und mäht 9 Kacheln auf einmal.', 'Erntet und mäht 25 Kacheln auf einmal.', 'Wie Stahl, und jede dritte Pflanze bringt ein Stück mehr.'] },
  axe: { name: 'Axt', size: [1, 1, 1, 1], does: ['Hackt Äste und Baumstümpfe.', 'Schafft umgestürzte Bäume. Überall 1 Holz mehr.', 'Überall 2 Holz mehr.', 'Überall 3 Holz mehr, mit einem Schlag.'] },
  pick: { name: 'Spitzhacke', size: [1, 1, 1, 1], does: ['Räumt Geröll weg.', 'Schafft große Felsen. Überall 1 Stein mehr.', 'Überall 2 Stein mehr, dazu 1 Erz mehr.', 'Überall 3 Stein mehr und 2 Erz mehr, mit einem Schlag.'] },
};
/** Kosten für Kupfer, Stahl und Gold */
export const TOOL_PLAN: { coins: number; level: number; items: Partial<Record<ItemId, number>> }[] = [
  { coins: 200, level: 2, items: { wood: 8, stone: 8 } },
  { coins: 1200, level: 6, items: { wood: 25, stone: 25, ore: 6 } },
  { coins: 4500, level: 10, items: { wood: 60, stone: 60, ore: 20 } },
];
export const tierOf = (p: Player, t: ToolId) => p.life.tools[t] ?? 1;
export const sizeOf = (p: Player, t: ToolId) => TOOLS[t].size[tierOf(p, t) - 1];
/** Kacheln einer Fläche mit Seitenlänge `n` rund um den Zeiger, die Mitte zuerst. */
export function reachCells(x: number, y: number, n: number): { x: number; y: number }[] {
  const out = [{ x, y }], lo = -Math.floor((n - 1) / 2), hi = Math.floor(n / 2);
  for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) if (i || j) out.push({ x: x + i, y: y + j });
  return out;
}
/** Was Axt und Spitzhacke ab Kupfer zusätzlich bringen */
export const extraOf = (p: Player, item: string) => (item === 'wood' ? tierOf(p, 'axe') - 1 : item === 'stone' ? tierOf(p, 'pick') - 1 : item === 'ore' ? Math.max(0, tierOf(p, 'pick') - 2) : 0);
