import type { ItemId } from './goods';
import { progressAt } from './growth';
import type { FarmObject, ObjectKind } from './objects';
import { key, type FarmState, type Patch } from './state';
import { reachCells } from './tools';

/** Sprenger gießen jeden Morgen von selbst. Oskar baut sie in der Schmiede. */
export const SPRINKLER_KINDS = ['sprinkler', 'sprinkler_steel', 'sprinkler_gold'] as const;
export type SprinklerKind = (typeof SPRINKLER_KINDS)[number];
export interface SprinklerDef { does: string; coins: number; level: number; items: Partial<Record<ItemId, number>>; /** Seitenlänge der Fläche. 0 heißt: nur die vier Seiten */ size: number }
export const SPRINKLERS: Record<SprinklerKind, SprinklerDef> = {
  sprinkler: { does: 'Gießt jeden Morgen die 4 Felder daneben.', coins: 150, level: 3, items: { wood: 4, stone: 8 }, size: 0 },
  sprinkler_steel: { does: 'Gießt jeden Morgen die 8 Felder ringsum.', coins: 500, level: 6, items: { stone: 15, ore: 3 }, size: 3 },
  sprinkler_gold: { does: 'Gießt jeden Morgen die 24 Felder ringsum.', coins: 1500, level: 9, items: { stone: 30, ore: 8 }, size: 5 },
};
export const isSprinkler = (k: ObjectKind): k is SprinklerKind => k in SPRINKLERS;
/** Kacheln, die ein Sprenger erreicht, ohne seine eigene */
export function sprayCells(o: Pick<FarmObject, 'kind' | 'x' | 'y'>): { x: number; y: number }[] {
  if (!isSprinkler(o.kind)) return []; const { x, y } = o, { size } = SPRINKLERS[o.kind];
  return size ? reachCells(x, y, size).slice(1) : [{ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 }];
}
/** Hält an den Feldern fest, ob ein Sprenger sie erreicht. Was bis jetzt gewachsen ist, wird dabei abgerechnet. */
export function respray(s: FarmState, patch: Patch, now: number): Patch {
  const moved = Object.entries(patch.objects ?? {}).some(([id, o]) => (s.objects[id] && isSprinkler(s.objects[id].kind)) || (o && isSprinkler(o.kind))), fresh = Object.keys(patch.plots ?? {});
  if (!moved && !fresh.length) return patch;
  const wet = new Set<string>(), plots = { ...patch.plots };
  for (const o of Object.values({ ...s.objects, ...patch.objects })) if (o) for (const c of sprayCells(o)) wet.add(key(c.x, c.y));
  for (const k of moved ? new Set([...Object.keys(s.plots), ...fresh]) : fresh) {
    const p = k in plots ? plots[k] : s.plots[k], on = wet.has(k); if (!p || !!p.spray === on) continue;
    plots[k] = { ...p, progress: progressAt(p, now), at: Math.max(p.at, now), spray: on };
  }
  return { ...patch, plots };
}
