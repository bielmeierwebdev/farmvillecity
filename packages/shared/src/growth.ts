import { CROPS, STAGES } from './crops';
import type { Life, Plot } from './state';
import { DAY_MS, dayIndexOf, dayStart, morningOf, nextMorning, seasonOf, WAKE, weatherOf } from './time';

/** Pflanzen wachsen über Nacht: Wer am Tag gegossen hat, findet sie am Morgen einen Tag weiter. `progress` zählt diese Nächte. */
export const growDays = (p: Plot) => (p.crop ? CROPS[p.crop].days : 0);
/** Einmal gießen reicht bis zum nächsten Morgen. */
export const wetTill = (now: number, days = 1) => nextMorning(now) + (days - 1) * DAY_MS;
/** So lange sieht man den Sprenger laufen. */
export const sprayOn = (now: number) => { const t = now - dayStart(dayIndexOf(now)); return t >= (DAY_MS * 6) / 24 && t < (DAY_MS * 9) / 24; };
/** Farmtag: vor sechs Uhr zählt noch der Vortag. */
export const farmDay = (now: number) => dayIndexOf(now - (WAKE / 24) * DAY_MS);
const wetOn = (p: Plot, day: number) => !!p.spray || weatherOf(day) === 'rain';
export const isWet = (p: Plot, now: number) => p.wetUntil > now || wetOn(p, farmDay(now));
/** Falsche Jahreszeit: über Nacht verwelkt. */
export function isDead(p: Plot, now: number): boolean {
  if (!p.crop) return false;
  const { seasons } = CROPS[p.crop];
  for (let d = farmDay(p.at), end = farmDay(now); d <= end; d++) if (!seasons.includes(seasonOf(d))) return true;
  return false;
}
/** Am selben Farmtag gesät: Dann lässt sich die Saat noch zurückholen. */
export const sownToday = (life: Pick<Life, 'sown'>, x: number, y: number, now: number) => life.sown.day === farmDay(now) && life.sown.at.includes(`${x},${y}`);
export function progressAt(p: Plot, now: number): number {
  if (!p.crop) return 0;
  const goal = growDays(p); let n = p.progress;
  for (let d = farmDay(p.at), end = farmDay(now); d < end && n < goal; d++) if (wetOn(p, d) || p.wetUntil >= morningOf(d + 1)) n++;
  return Math.min(goal, n);
}
/** So viele Nächte fehlen noch, wenn jeden Tag gegossen wird. */
export const nightsLeft = (p: Plot, now: number) => Math.max(0, Math.ceil(growDays(p) - progressAt(p, now)));
/** Der Morgen, an dem geerntet werden kann, wenn jeden Tag gegossen wird. */
export const ripeAt = (p: Plot, now: number) => { const n = nightsLeft(p, now); return n ? nextMorning(now) + (n - 1) * DAY_MS : now; };
export const isRipe = (p: Plot, now: number) => !!p.crop && !isDead(p, now) && progressAt(p, now) >= growDays(p);
export function stageOf(p: Plot, now: number): number {
  const n = progressAt(p, now), goal = growDays(p);
  return n >= goal ? STAGES - 1 : Math.min(STAGES - 2, Math.floor((n / goal) * (STAGES - 1)));
}
