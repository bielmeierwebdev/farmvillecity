import { LIFTS } from './bag';
import { isCrop } from './crops';
import { baseOf, gradeOf, GRADE_VALUE, isWare, itemDef, valueOf } from './goods';
import type { FarmState, Patch, Player } from './state';
import { dayIndexOf, gameTime, nextMorning, WAKE } from './time';

// ---------- Ausdauer ----------
export const ENERGY = 270;
export const maxEnergy = (p: Player) => ENERGY + p.life.vigor;
export const energyOf = (p: Player) => Math.min(maxEnergy(p), p.life.energy ?? maxEnergy(p));
const RAW = new Set<string>(['feed', 'wool', 'cloth', 'flour', 'wood', 'stone', 'ore', 'silver', 'amethyst', 'starstone', 'shell', 'wheat', 'sunflower', 'tulip', 'poppy', 'acorn', 'pinecone', 'birch_seed', 'sapling_apple', 'sapling_cherry', 'sapling_plum', 'compost', 'star_compost', 'goo', 'geode', 'quartz', 'topaz', 'jade', 'opal', 'fossil_fern', 'fossil_fish', 'dragon_tooth', 'meteor']);
/** So viel Kraft gibt es beim Essen. 0 heißt: ungenießbar. */
export function foodOf(i: string): number {
  const b = baseOf(i); if (!isWare(i) || RAW.has(b)) return 0;
  return Math.min(200, Math.round(((isCrop(b) ? 8 : 10) + itemDef(b).sellPrice * 0.9) * GRADE_VALUE[gradeOf(i)]));
}

// ---------- Schlafen ----------
export interface DayReport {
  /** Spieltag, der jetzt beginnt */ day: number;
  /** Vor Müdigkeit umgefallen */ faint: boolean;
  /** Dabei verlorene Münzen */ lost: number;
  sold: { item: string; qty: number; coins: number }[];
  total: number;
}
/** Beendet den Tag: Finn holt die Verkaufskiste ab, man schläft und wacht um sechs auf. */
export function endDay(s: FarmState, now: number, faint: boolean): { patch: Patch; report: DayReport; wake: number } {
  const p = s.player, wake = nextMorning(now), late = gameTime(now).clock < WAKE, max = maxEnergy(p);
  const sold = Object.entries(p.life.bin).flatMap(([i, qty]) => (isWare(i) && qty > 0 ? [{ item: i, qty, coins: valueOf(i) * qty }] : []));
  const total = sold.reduce((n, e) => n + e.coins, 0), lost = faint ? Math.min(500, Math.floor(p.coins * 0.1)) : 0;
  // Wer nach Mitternacht ins Bett geht, ist am Morgen noch müde
  const energy = Math.round(max * (faint ? 0.5 : late ? 0.75 : 1));
  const player: Player = { ...p, coins: p.coins - lost + total, stats: { ...p.stats, earned: (p.stats.earned ?? 0) + total }, life: { ...p.life, bin: {}, energy, held: null } };
  // Was noch in den Händen war, steckt am Morgen im Rucksack
  const own = p.life.held && 'kind' in p.life.held ? LIFTS[p.life.held.kind] : undefined, inventory = own ? { [own]: (s.inventory[own] ?? 0) + 1 } : {};
  return { patch: { player, inventory }, report: { day: dayIndexOf(wake), faint, lost, sold, total }, wake };
}
