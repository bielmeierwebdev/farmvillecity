import { CROP_IDS, seedId } from './crops';
import { baseOf } from './goods';
import { NPCS, type NpcId } from './npcs';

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
export function tasteOf(id: NpcId, ware: string): Taste { const n = NPCS[id], item = baseOf(ware); return n.love.includes(item) ? 'love' : n.like.includes(item) ? 'like' : n.dislike.includes(item) || item === 'feed' ? 'dislike' : 'neutral'; }

export interface Reward { coins?: number; gems?: number; items?: Record<string, number> }
/** Dankeschön beim Erreichen eines Herzens. Saatgut richtet sich nach deiner Stufe. */
export function heartReward(hearts: number, reach: number): Reward {
  const best = CROP_IDS[Math.min(reach, CROP_IDS.length) - 1];
  return [{}, { items: { [seedId(best)]: 5 } }, { coins: 80 }, { gems: 2 }, { coins: 250, items: { [seedId(best)]: 10 } }, { gems: 6 }, { coins: 400 }, { gems: 4, items: { [seedId(best)]: 10 } }, { coins: 700, gems: 4 }, { gems: 8 }, { coins: 1500, gems: 10 }][hearts] ?? {};
}
export function remember(b: Bond, kind: MemoryKind, ref: string, now: number, value = ''): Bond {
  const k = `${kind}:${ref}`, old = b.memories[k];
  return { ...b, memories: { ...b.memories, [k]: { kind, ref, value, count: (old?.count ?? 0) + 1, at: now } } };
}
export const met = (b?: Bond) => !!b?.memories['met:first'];

