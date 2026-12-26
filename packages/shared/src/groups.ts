import { z } from 'zod';
import type { Avatar } from './avatar';
import { mild, tidy } from './social';
import type { Counters, FarmState, Patch, Player } from './state';
import { RuleError } from './actions';
import { levelOf } from './config';
import { realWeek } from './time';

/** Gruppen: eine je Person, mit eigenem Chat, Rollen und einem gemeinsamen Wochenziel. */
export const GROUP_LEVEL = 3, GROUP_PRICE = 200, GROUP_MAX = 30, GROUP_ASKS = 20;
export const GROUP_ICONS = ['sunflower', 'apple', 'strawberry', 'carrot', 'mushroom', 'egg', 'milk', 'wool', 'honey', 'perch', 'wood', 'heart', 'star', 'moon', 'home', 'basket'] as const;
export type GroupIcon = (typeof GROUP_ICONS)[number];
export const GROUP_COLORS = ['#f7c9c0', '#ffd9a0', '#fbeaa0', '#cdeac0', '#bfe6de', '#c4dcf5', '#d9cdf2', '#f9c6da'];
export const ENTRIES = [['open', 'Offen für alle'], ['ask', 'Auf Anfrage'], ['closed', 'Nur mit Einladung']] as const;
export type Entry = (typeof ENTRIES)[number][0];
export const ROLES = { lead: 'Leitung', helper: 'Stellvertretung', member: 'Mitglied' } as const;
export type Role = keyof typeof ROLES;

const uuid = z.uuid('Das gibt es nicht mehr.');
export const GroupSchema = z.object({
  name: z.string().max(80).transform(tidy).pipe(z.string().min(3, 'Der Name braucht mindestens 3 Zeichen.').max(20, 'Der Name darf höchstens 20 Zeichen haben.').regex(/^[\p{L}\p{N} &'_-]+$/u, 'Erlaubt sind Buchstaben, Zahlen, Leerzeichen, &, \', - und _.')).refine((s) => mild(s) === s, 'Dieser Name geht leider nicht.'),
  text: z.string().max(480).transform(tidy).pipe(z.string().max(120, 'Die Beschreibung darf höchstens 120 Zeichen haben.')).transform(mild),
  icon: z.enum(GROUP_ICONS), color: z.number().int().min(0).max(GROUP_COLORS.length - 1), entry: z.enum(ENTRIES.map((e) => e[0]) as [Entry, ...Entry[]]),
});
export type GroupInput = z.infer<typeof GroupSchema>;
export const GroupFindSchema = z.string().max(80).transform(tidy).pipe(z.string().max(20));
export const GroupActSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('join'), group: uuid }), z.object({ type: z.literal('cancel'), group: uuid }), z.object({ type: z.literal('decline'), group: uuid }),
  z.object({ type: z.literal('leave') }), z.object({ type: z.literal('dissolve') }), z.object({ type: z.literal('edit'), input: GroupSchema }),
  z.object({ type: z.literal('accept'), id: uuid }), z.object({ type: z.literal('reject'), id: uuid }), z.object({ type: z.literal('invite'), id: uuid }), z.object({ type: z.literal('kick'), id: uuid }),
  z.object({ type: z.literal('role'), id: uuid, role: z.enum(['lead', 'helper', 'member']) }),
]);
export type GroupAction = z.infer<typeof GroupActSchema>;

export interface GroupTag { id: string; name: string; icon: GroupIcon; color: number }
export interface GroupCard extends GroupTag { text: string; entry: Entry; members: number; /** gerade im Spiel */ online: number }
export interface GroupMember { id: string; name: string; avatar: Avatar; level: number; role: Role; online: boolean; seenAt: number; /** Beitrag zum Wochenziel */ points: number }
export interface GroupView extends GroupCard { role: Role; people: GroupMember[]; /** offene Anfragen, nur für Leitung und Stellvertretung */ asks: { id: string; name: string; avatar: Avatar; level: number }[]; goal: number; points: number }
/** Alles, was die Gruppenseite braucht. */
export interface GroupHome { mine: GroupView | null; invites: GroupCard[]; /** eigene Anfragen */ asked: GroupCard[] }

const WORTH: Counters = { harvest: 1, gather: 2, collect: 2, craft: 2, fish: 3, help: 3 };
export const GOAL_EACH = 60, GOAL_MIN = 150, GOAL_OWN = 20, GOAL_REWARD = { coins: 200, gems: 2, xp: 40 };
export const groupGoal = (members: number) => Math.max(GOAL_MIN, members * GOAL_EACH);
/** Beitrag einer Person in dieser Woche: Ernten, Sammeln, Herstellen, Angeln und Helfen. */
export function groupPoints(life: Partial<Player['life']>, now: number): number {
  const w = life.week; return w && w.week === realWeek(now) ? Object.entries(WORTH).reduce((n, [k, v]) => n + (w.counts[k as keyof Counters] ?? 0) * v, 0) : 0;
}
export const goalClaimed = (p: Player, now: number) => p.life.week.week === realWeek(now) && p.life.week.claimed.includes('group');
/** Belohnung für das Wochenziel, höchstens einmal je Person und Woche. */
export function groupClaim(s: FarmState, points: number, members: number, now: number): Patch {
  const player = { ...s.player }, own = groupPoints(player.life, now), before = levelOf(player.xp);
  if (points < groupGoal(members)) throw new RuleError('Das Wochenziel ist noch nicht geschafft.');
  if (own < GOAL_OWN) throw new RuleError(`Trag selbst mindestens ${GOAL_OWN} Punkte bei.`);
  if (goalClaimed(player, now)) throw new RuleError('Das hast du diese Woche schon abgeholt.');
  player.coins += GOAL_REWARD.coins; player.gems += GOAL_REWARD.gems; player.xp += GOAL_REWARD.xp;
  player.life = { ...player.life, week: { ...player.life.week, claimed: [...player.life.week.claimed, 'group'] } };
  const after = levelOf(player.xp); if (after > before) player.gems += after - before;
  return { player, gains: [GOAL_REWARD], ...(after > before ? { levelUp: after } : {}) };
}
