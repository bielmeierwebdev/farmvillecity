import { createHash } from 'node:crypto';
import type { Random, SaveState } from '@fc/rules';

/**
 * Zufall, der fest zu Farm, Tag und Reihenfolge gehört. Wer zu einer Sicherung zurückkehrt und dasselbe tut, bekommt dasselbe.
 * Ohne das Geheimnis der Farm lässt sich nichts vorausberechnen.
 */
export function dice(seed: string, state: SaveState): Random {
  const { dayIndex, rolls } = state.clock; let i = 0;
  return () => createHash('sha256').update(`${seed}:${dayIndex}:${rolls}:${i++}`).digest().readUIntBE(0, 6) / 2 ** 48;
}
