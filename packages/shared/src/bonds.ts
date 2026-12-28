import { CROP_IDS, CROPS, seedId } from './crops';
import type { ItemId } from './goods';
import { FAVORS, favorDef, type FavorDef } from './favors';
import { NPC_IDS, NPCS, type NpcId } from './npcs';

export type MemoryKind = 'met' | 'gift' | 'favor' | 'choice' | 'birthday' | /** gemeinsam erlebte Szene */ 'scene' | /** Paar, Hochzeit, Trennung */ 'love';
/** Was sich jemand über dich merkt. `ref` benennt die Sache, `value` die Einzelheit. */
export interface Memory { kind: MemoryKind; ref: string; value: string; count: number; at: number }
export interface Bond { points: number; /** Spieltag des letzten Gesprächs / Geschenks */ talkDay: number; giftDay: number; favor: string | null; done: string[]; memories: Record<string, Memory> }
export type Bonds = Partial<Record<NpcId, Bond>>;
export const NO_BOND: Bond = { points: 0, talkDay: -1, giftDay: -1, favor: null, done: [], memories: {} };

/** Punkte, ab denen es 1 bis 10 Herzen gibt. Die letzten zwei gibt es nur als Paar. */
export const HEARTS = [20, 60, 130, 230, 360, 480, 610, 750, 900, 1060];
export const heartsOf = (points: number) => HEARTS.filter((p) => points >= p).length;
export const BOND_NAMES = ['Neu im Dorf', 'Bekannt', 'Vertraut', 'Befreundet', 'Gute Freunde', 'Eng befreundet', 'Unzertrennlich', 'Beste Freunde', 'Wie Familie', 'Verliebt', 'Ein Herz und eine Seele'];
export const TALK_POINTS = 6;
export const TASTE_POINTS = { love: 18, like: 12, neutral: 5, dislike: 1 } as const;
export type Taste = keyof typeof TASTE_POINTS;
export function tasteOf(id: NpcId, item: ItemId): Taste { const n = NPCS[id]; return n.love.includes(item) ? 'love' : n.like.includes(item) ? 'like' : n.dislike.includes(item) || item === 'feed' ? 'dislike' : 'neutral'; }

export interface Reward { coins?: number; gems?: number; items?: Record<string, number> }
/** Dankeschön beim Erreichen eines Herzens. Saatgut richtet sich nach deiner Stufe. */
export function heartReward(hearts: number, level: number): Reward {
  const best = CROP_IDS.filter((c) => CROPS[c].level <= level).at(-1)!;
  return [{}, { items: { [seedId(best)]: 5 } }, { coins: 80 }, { gems: 2 }, { coins: 250, items: { [seedId(best)]: 10 } }, { gems: 6 }, { coins: 400 }, { gems: 4, items: { [seedId(best)]: 10 } }, { coins: 700, gems: 4 }, { gems: 8 }, { coins: 1500, gems: 10 }][hearts] ?? {};
}
export function remember(b: Bond, kind: MemoryKind, ref: string, now: number, value = ''): Bond {
  const k = `${kind}:${ref}`, old = b.memories[k];
  return { ...b, memories: { ...b.memories, [k]: { kind, ref, value, count: (old?.count ?? 0) + 1, at: now } } };
}
export const met = (b?: Bond) => !!b?.memories['met:first'];

export interface FavorView { def: FavorDef; state: 'offer' | 'active' | 'ready' | 'locked' }
/** Der Auftrag, um den es bei jemandem gerade geht. */
export function favorOf(id: NpcId, bond: Bond | undefined, level: number, inventory: Record<string, number>): FavorView | null {
  const b = bond ?? NO_BOND;
  if (b.favor) { const def = favorDef(b.favor)!; return { def, state: def.items && hasItems(def, inventory) ? 'ready' : 'active' }; }
  const def = FAVORS.find((f) => f.npc === id && !b.done.includes(f.id));
  return def ? { def, state: heartsOf(b.points) >= def.hearts && level >= def.level ? 'offer' : 'locked' } : null;
}
export const hasItems = (f: FavorDef, inv: Record<string, number>) => Object.entries(f.items ?? {}).every(([i, n]) => (inv[i] ?? 0) >= n!);
export const activeFavors = (bonds: Bonds): FavorDef[] => NPC_IDS.flatMap((id) => { const f = bonds[id]?.favor; return f ? [favorDef(f)!] : []; });
