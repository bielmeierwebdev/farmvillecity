import { countStat, RuleError } from './actions';
import type { Life, Patch, Player } from './state';

/** Fahrt mit dem Kutter: `price` zahlt, wer ihn mietet, `share` geben Mitfahrende dazu. */
export const BOAT = { price: 60, share: 15, minutes: 10, seats: 3 } as const;
export const TRIP_MS = BOAT.minutes * 60_000;
/** Kurz vor Schluss lohnt das Zusteigen nicht mehr. */
export const LAST_CALL = 30_000;
/** Bezahlte Fahrt. Steht im Spielstand, damit sie auch einen Neustart des Servers übersteht. `crew` führt nur, wer den Kutter gemietet hat. */
export interface Trip { host: string; until: number; crew: string[] }
/** Boot eines Freundes, das gerade draußen ist. */
export interface BoatView { id: string; name: string; free: number; until: number; /** Fahrt schon bezahlt */ mine: boolean }
export const tripAt = (l: Life, now: number): Trip | null => (l.trip && l.trip.until > now ? l.trip : null);

/** Jemand steigt bei `captain` zu. Beide Spielstände ändern sich zusammen oder gar nicht. */
/** Jede Person hat ihre eigene Uhr, deshalb zählt die Restzeit der Fahrt. */
export function boardBoat(rider: Player, captain: Player, mine: number, now: number): { mine: Patch; theirs: Patch } {
  const t = tripAt(captain.life, now);
  if (rider.id === captain.id || !t || t.host !== captain.id || t.until - now < LAST_CALL) throw new RuleError('Dieses Boot ist schon auf dem Rückweg.');
  if (t.crew.includes(rider.id)) throw new RuleError('Du gehörst schon zur Mannschaft. Steig einfach wieder ein.');
  if (tripAt(rider.life, mine)?.host === rider.id) throw new RuleError('Dein eigenes Boot wartet noch auf dich.');
  if (t.crew.length >= BOAT.seats) throw new RuleError('Das Boot ist voll.');
  if (rider.coins < BOAT.share) throw new RuleError(`Für die Mitfahrt brauchst du ${BOAT.share} Münzen.`);
  const me: Player = { ...rider, coins: rider.coins - BOAT.share, life: { ...rider.life, trip: { host: captain.id, until: mine + t.until - now, crew: [] } } };
  countStat(me, 'sail', 1, mine);
  return { mine: { player: me, gains: [{ coins: -BOAT.share }] }, theirs: { player: { ...captain, coins: captain.coins + BOAT.share, life: { ...captain.life, trip: { ...t, crew: [...t.crew, rider.id] } } }, gains: [{ coins: BOAT.share }] } };
}
