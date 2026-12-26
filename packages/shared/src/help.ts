import { levelOf } from './config';
import { countStat, RuleError } from './actions';
import { isWet, progressAt, WET_MS } from './growth';
import { key, type Patch, type Player, type Plot } from './state';
import { realDay } from './time';

/** Gießen auf der Farm von Freunden: so oft am Tag gibt es dafür Erfahrung. */
export const HELP_REWARDS = 10, HELP_XP = 2;
export const helpsLeft = (p: Player, now: number) => Math.max(0, HELP_REWARDS - (p.daily.day === realDay(now) ? p.daily.counts.help ?? 0 : 0));
/** Liefert das gegossene Feld und die Änderungen für die helfende Person. */
export function helpWater(plot: Plot | undefined, helper: Player, now: number): { plot: Plot; patch: Patch } {
  if (!plot?.crop) throw new RuleError('Hier gibt es nichts zu gießen.');
  if (isWet(plot, now)) throw new RuleError('Dieses Feld ist noch nass.');
  const player = { ...helper }, xp = helpsLeft(helper, now) ? HELP_XP : 0, before = levelOf(player.xp);
  countStat(player, 'help', 1, now); player.xp += xp;
  const after = levelOf(player.xp), patch: Patch = { player, gains: xp ? [{ x: plot.x, y: plot.y, xp }] : [] };
  if (after > before) { player.gems += after - before; patch.levelUp = after; }
  return { plot: { ...plot, progress: progressAt(plot, now), at: now, wetUntil: now + WET_MS }, patch };
}
export const plotPatch = (p: Plot): Record<string, Plot> => ({ [key(p.x, p.y)]: p });
