import { FEAST_SHOP, feastPlanById, findItem, item, NPCS, type FeastPlan } from '@fc/content';
import { dateOf, feastOn } from './calendar';
import { count, emit, hash, maxEnergy, need, note, reward, see, slot, textHash, useSlot, type Ctx } from './core';
import { around, befriend, taste } from './social';
import type { SaveState } from './save';

export const feastNow = (s: SaveState): FeastPlan | null => { const d = dateOf(s.clock.dayIndex), f = feastOn(d.season, d.day); return f ? feastPlanById.get(f.id)! : null; };
export const feastRunning = (s: SaveState, minute = s.clock.minute) => { const f = feastNow(s); return !!f && minute >= f.from && minute < f.to; };
const FLOWERS = ['tulpe', 'veilchen', 'gaensebluemchen', 'loewenzahn', 'rose', 'orchidee', 'mohn', 'sonnenblume', 'lavendel', 'aster', 'christrose', 'schneegloeckchen', 'blumenstrauss', 'kamille'];
/** Zählt dieser Gegenstand bei der Jury? */
export const juryTakes = (kind: string, id: string) => { const i = item(id); return kind === 'blume' ? FLOWERS.includes(id) : kind === 'kuerbis' ? id === 'kuerbis' || id.startsWith('kuerbis') : kind === 'gericht' ? i.cat === 'gericht' : kind === 'ernte' ? ['ernte', 'obst', 'tier', 'ware'].includes(i.cat) : false; };
export function juryPoints(s: SaveState, kind: string, i: number, animal: number): number {
  if (kind === 'tier') { const a = s.animals.list.find((x) => x.id === animal); need(a, 'Wähle ein Tier aus.'); return Math.min(100, 25 + Math.round(a.love * 0.075)); }
  if (kind === 'ernte') { const l = s.bag.slots.flatMap((x) => (x && juryTakes(kind, x.id) ? [Math.min(1, item(x.id).price / 320) * 14 + x.q * 2.4] : [])).sort((a, b) => b - a).slice(0, 5); need(l.length, 'Du hast keine Ernte dabei.'); return Math.min(100, Math.round(12 + l.reduce((a, b) => a + b, 0))); }
  const x = s.bag.slots[i]; need(x && juryTakes(kind, x.id), 'Das passt nicht zu diesem Wettbewerb.'); return Math.min(100, Math.round(28 + x.q * 14 + Math.min(1, item(x.id).price / (kind === 'gericht' ? 900 : kind === 'blume' ? 150 : 600)) * 34));
}
/** Punkte der drei besten Dorfbewohner, je Jahr anders */
export const rivals = (s: SaveState): { npc: string; points: number }[] => NPCS.filter((n) => around(s, n.id) && n.id !== 'lior').map((n) => ({ npc: n.id, points: 38 + Math.floor(hash(s.clock.dayIndex, textHash(n.id)) * 48) })).sort((a, b) => b.points - a.points).slice(0, 3);
export function partnerOf(s: SaveState) { const l = NPCS.filter((n) => around(s, n.id)); return l[Math.floor(hash(s.clock.dayIndex, 77) * l.length)]!.id; }
export function playFeast(c: Ctx, score: number, i: number, animal: number) {
  const f = feastNow(c.s); need(f && feastRunning(c.s), 'Das Fest ist gerade nicht im Gang.'); need(c.s.feast?.day !== c.s.clock.dayIndex || !c.s.feast.played, 'Du hast heute schon mitgemacht.'); let p = Math.round(score), partner: string | null = null, rank = 0;
  if (f.kind === 'jury') { p = juryPoints(c.s, f.need!, i, animal); if (f.need !== 'tier' && f.need !== 'ernte') useSlot(c, i); }
  if (f.kind === 'wichteln') { partner = partnerOf(c.s); const x = slot(c, i); need(findItem(x.id)?.cat !== 'saat' && item(x.id).price > 0, 'Das ist kein schönes Geschenk.'); useSlot(c, i); const t = taste(partner, x.id); p = { liebt: 100, mag: 75, neutral: 50, nicht: 15 }[t]; befriend(c, partner, { liebt: 200, mag: 120, neutral: 60, nicht: 5 }[t]); reward(c, ['honigkuchen', 'rote-wolle', 'schmuckstein', 'gluecksbringer', 'holzspielzeug'][Math.floor(c.random() * 5)]!); }
  if (f.kind === 'wuensche') { p = 100; const w = Math.max(0, Math.min(3, i)); if (w === 0) c.s.player.luck = 2; if (w === 1) c.s.wallet.coins += 2000; if (w === 2) for (const n of NPCS) if (around(c.s, n.id)) befriend(c, n.id, 40); if (w === 3) reward(c, 'saat-sternfrucht', 5); note(c, 'Dein Boot treibt hinaus. Zwischen den anderen Lichtern ist es bald nicht mehr zu erkennen, aber du weißt, welches es ist.'); }
  rank = f.kind === 'wichteln' || f.kind === 'wuensche' ? 0 : 1 + rivals(c.s).filter((r) => r.points > p).length; const coins = rank ? [0, 10, 6, 4, 2][rank]! : 5; c.s.wallet.tokens += coins; note(c, `Du bekommst ${coins} Festmünzen.`); if (rank === 1) { count(c, 'siege'); reward(c, 'elfenstaub'); }
  see(c, 'feste', f.id); c.s.feast = { day: c.s.clock.dayIndex, played: true, points: p, rank, partner };
}
export function buyFeast(c: Ctx, id: string) { need(feastRunning(c.s), 'Der Feststand ist geschlossen.'); const o = FEAST_SHOP.find((x) => x[0] === id); need(o, 'Das gibt es hier nicht.'); need(c.s.wallet.tokens >= o[1], `Dafür brauchst du ${o[1]} Festmünzen.`); c.s.wallet.tokens -= o[1]; reward(c, id); }
/** Was jemand zur Festtafel mitbringt: eines der fünf wertvollsten Dinge, die auf dem eigenen Hof schon gewachsen, gekocht oder gefangen sind. Wechselt je Tag. */
export function feastGood(seen: Record<string, string[]>, day: number, who: string): string {
  const l = [...new Set([...(seen.sorten ?? []), ...(seen.gerichte ?? []), ...(seen.fischarten ?? [])])].filter((id) => findItem(id)?.price).sort((a, b) => item(b).price - item(a).price || a.localeCompare(b)).slice(0, 5); return l[Math.floor(hash(day, textHash(who)) * l.length)] ?? 'pastinake';
}
/** Vom Mitbringsel eines Freundes probieren, einmal je Fest */
export function tasteFeast(c: Ctx, friend: string, id: string, minute: number) {
  c.s.clock.minute = Math.max(c.s.clock.minute, minute); need(feastRunning(c.s), 'Die Festtafel ist abgeräumt.'); const k = `kost:${friend}`; need(!c.s.stats.counts[k], 'Davon hast du heute schon probiert.'); c.s.stats.counts[k] = 1; const e = Math.max(15, Math.min(60, Math.round((item(id).energy ?? 30) / 2))); c.s.player.energy = Math.min(maxEnergy(c.s), c.s.player.energy + e); emit(c, { type: 'ate', id });
}
