import type { Area } from './map';

/** Etwas, das man fallen gelassen hat. Es bleibt liegen, bis man es wieder aufhebt, und nur man selbst sieht es. */
export interface Drop { spot: string; x: number; y: number; item: string; qty: number }
/** So viele Häufchen dürfen insgesamt herumliegen */
export const MAX_DROPS = 80;
/** Kennung des Ortes. In der Mine zählt die Ebene mit, auf dem Meer kann nichts liegen bleiben. */
export const dropSpot = (area: Area, floor = 0): string | null => (area === 'sea' ? null : area === 'mine' ? `mine:${floor}` : area);
