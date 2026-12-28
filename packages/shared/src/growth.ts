import { CROPS, STAGES } from './crops';
import type { Plot } from './state';
import { DAY_MS, dayIndexOf, dayStart, weatherOf } from './time';

export const WET_MS = 10 * 60_000;
export const growMs = (p: Plot) => (p.crop ? CROPS[p.crop].minutes * 60_000 : 0);
/** Sprenger halten die Felder von 6 bis 16 Uhr nass. */
export const SPRAY_FROM = DAY_MS * 6 / 24, SPRAY_TO = DAY_MS * 16 / 24;
export const sprayOn = (now: number) => { const t = now - dayStart(dayIndexOf(now)); return t >= SPRAY_FROM && t < SPRAY_TO; };
export const isWet = (p: Plot, now: number) => p.wetUntil > now || (!!p.spray && sprayOn(now)) || weatherOf(dayIndexOf(now)) === 'rain';

/** Läuft die Zeit abschnittsweise ab: trocken zählt einfach, nass doppelt. */
function walk(p: Plot, visit: (from: number, to: number, rate: number) => boolean) {
  let t = p.at;
  for (let i = 0; i < 2000; i++) {
    const day = dayIndexOf(t), dayEnd = dayStart(day) + DAY_MS;
    const rain = weatherOf(day) === 'rain';
    const wet = rain || p.wetUntil > t || (!!p.spray && sprayOn(t));
    // Bis zur nächsten Stelle, an der sich nass und trocken ändern kann
    const end = rain ? dayEnd : Math.min(...[dayEnd, p.wetUntil, ...(p.spray ? [dayStart(day) + SPRAY_FROM, dayStart(day) + SPRAY_TO] : [])].filter((e) => e > t));
    if (!visit(t, end, wet ? 2 : 1)) return;
    t = end;
  }
}
export function progressAt(p: Plot, now: number): number {
  const goal = growMs(p);
  if (!p.crop || now <= p.at) return Math.min(goal, p.progress);
  let sum = p.progress;
  walk(p, (from, to, rate) => {
    sum += (Math.min(to, now) - from) * rate;
    return to < now && sum < goal;
  });
  return Math.min(goal, sum);
}
/** Zeitpunkt der Reife, wenn niemand mehr gießt. */
export function ripeAt(p: Plot): number {
  let left = growMs(p) - p.progress, res = p.at;
  if (left <= 0) return p.at;
  walk(p, (from, to, rate) => {
    if (left <= (to - from) * rate) { res = from + left / rate; return false; }
    left -= (to - from) * rate;
    return true;
  });
  return res;
}
export const isRipe = (p: Plot, now: number) => !!p.crop && progressAt(p, now) >= growMs(p) - 0.5;
export function stageOf(p: Plot, now: number): number {
  if (isRipe(p, now)) return STAGES - 1;
  return Math.min(STAGES - 2, Math.floor((progressAt(p, now) / growMs(p)) * (STAGES - 1)));
}
