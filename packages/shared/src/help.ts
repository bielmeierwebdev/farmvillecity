import { countStat, RuleError } from './actions';
import { isWet, progressAt, wetTill } from './growth';
import { key, type Patch, type Player, type Plot } from './state';
import { realDay, realNow } from './time';

/** Gießen auf der Farm von Freunden: so oft am Tag gibt es ein kleines Dankeschön. */
export const HELP_REWARDS = 10, HELP_COINS = 2;
export const helpsLeft = (p: Player) => Math.max(0, HELP_REWARDS - (p.daily.day === realDay(realNow()) ? p.daily.counts.help ?? 0 : 0));
/** Liefert das gegossene Feld und die Änderungen für die helfende Person. */
export function helpWater(plot: Plot | undefined, helper: Player, now: number): { plot: Plot; patch: Patch } {
  if (!plot?.crop) throw new RuleError('Hier gibt es nichts zu gießen.');
  if (isWet(plot, now)) throw new RuleError('Dieses Feld ist noch nass.');
  const player = { ...helper }, coins = helpsLeft(helper) ? HELP_COINS : 0; player.coins += coins;
  countStat(player, 'help', 1, now);
  const patch: Patch = { player, gains: coins ? [{ x: plot.x, y: plot.y, coins }] : [] };
  return { plot: { ...plot, progress: progressAt(plot, now), at: now, wetUntil: wetTill(now) }, patch };
}
export const plotPatch = (p: Plot): Record<string, Plot> => ({ [key(p.x, p.y)]: p });
