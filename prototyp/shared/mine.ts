import { caveCode, caveOf, isStop, MINE_DEPTH } from './cave';
import type { ItemId } from './goods';
import { occupancy, type Occupancy } from './map';
import type { FarmObject, ObjectKind } from './objects';
import type { Player } from './state';

/** Stand im Alten Stollen: Tag und Ebene der Höhle, tiefste erreichte Ebene, Zerschlagenes je Ebene und geöffnete Truhen. */
export interface MineLife { day: number; floor: number; deepest: number; got: Record<string, string[]>; chests: number[] }
export const NEW_MINE: MineLife = { day: -1, floor: 0, deepest: 0, got: {}, chests: [] };

export interface DigDef { verb: string; tool: 'pick' | null; tier: number; hits: number; items: [ItemId, number, number][] }
export const DIGS: Partial<Record<ObjectKind, DigDef>> = {
  mine_rock: { verb: 'Zerschlagen', tool: 'pick', tier: 1, hits: 3, items: [['stone', 1, 2]] },
  mine_ore: { verb: 'Erz abbauen', tool: 'pick', tier: 1, hits: 4, items: [['ore', 1, 2], ['stone', 0, 1]] },
  mine_crystal: { verb: 'Amethyst abbauen', tool: 'pick', tier: 1, hits: 5, items: [['amethyst', 1, 2]] },
  mine_silver: { verb: 'Silber abbauen', tool: 'pick', tier: 2, hits: 5, items: [['silver', 1, 3]] },
  mine_star: { verb: 'Sternenstein bergen', tool: 'pick', tier: 3, hits: 6, items: [['starstone', 1, 1]] },
  glowcap: { verb: 'Pflücken', tool: null, tier: 1, hits: 1, items: [['glowcap', 1, 2]] },
};
export const digDef = (k: ObjectKind): DigDef | undefined => DIGS[k];
/** Einmaliger Schatz je Truhe */
export const CHESTS: Record<number, { coins: number; gems: number; items: Partial<Record<ItemId, number>> }> = {
  5: { coins: 250, gems: 2, items: { ore: 4 } }, 10: { coins: 600, gems: 3, items: { amethyst: 4 } }, 15: { coins: 1200, gems: 5, items: { silver: 6 } }, 20: { coins: 3000, gems: 10, items: { starstone: 2 } },
};
const spot = (o: Pick<FarmObject, 'x' | 'y'>) => `${o.x},${o.y}`;
/** Alles, was auf der aktuellen Ebene steht. Unter manchem Stein kommt eine Leiter zum Vorschein. */
export function mineObjects(m: Pick<MineLife, 'day' | 'floor' | 'got' | 'chests'>): Record<string, FarmObject> {
  const c = caveOf(caveCode(m.day, m.floor)), got = new Set(m.got[m.floor] ?? []), out: Record<string, FarmObject> = {};
  for (const o of c.objects) {
    if (!got.has(spot(o))) { out[o.id] = o.kind === 'mine_chest' && m.chests.includes(m.floor) ? { ...o, on: true } : o; continue; }
    if (c.hatch.includes(spot(o))) { const id = `${o.id}:down`; out[id] = { id, kind: 'mine_down', x: o.x, y: o.y, rot: 0 }; }
  }
  return out;
}
export function mineOcc(m: Pick<MineLife, 'day' | 'floor' | 'got' | 'chests'>, objects = mineObjects(m)): Occupancy { const occ = occupancy(objects); occ.land = caveCode(m.day, m.floor); return occ; }
export const mineStart = (land: number) => { const { x, y } = caveOf(land).start; return { x: x + 0.5, y: y + 0.5 }; };
/** Ebenen, zu denen der Förderkorb fährt. Ebene 1 geht immer. */
export const liftStops = (m: Pick<MineLife, 'deepest'>) => [1, ...Array.from({ length: MINE_DEPTH }, (_, i) => i + 1).filter((f) => isStop(f) && f <= m.deepest)];
/** Ist diese Leiter schon gefunden? */
export const wayDown = (m: MineLife) => m.floor > 0 && Object.values(mineObjects(m)).some((o) => o.kind === 'mine_down');
export const mineName = (p: Pick<Player, 'life'>) => `Alter Stollen, Ebene ${p.life.mine.floor}`;
