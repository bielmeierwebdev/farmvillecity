import { COUNTERS, feastPlanById, BACKPACKS, BUILDINGS, buildingById, CRAFTS, dishById, DISHES, findItem, item, LAND, offers, QUALITY_FACTOR, shopById, SWORDS, TOOL_UPGRADES, workshopById, WORKSHOP_TIERS, type Dish, type Shop, type Tool } from '@fc/content';
import { absMinute, count, earn, emit, farmLevel, gainXp, give, has, hasAll, key, maxEnergy, maxHealth, need, pay, seasonOf, see, skill, slot, slotsFor, stash, takeAll, useSlot, wantName, weekdayOf, weekOf, type Ctx } from './core';
import { packUp } from './home';
import { dateOf, feastOn } from './calendar';
import { farmable } from './land';
import type { SaveState, Stack } from './save';
import { hearts, whereIs } from './social';

export const valueOf = (x: { id: string; q: number }) => Math.floor(item(x.id).price * QUALITY_FACTOR[x.q as 0 | 1 | 2 | 3]);
/** Verkaufswert mit Stufenbonus: je Stufe 1 Prozent auf passende Waren */
export function sellPrice(s: SaveState, x: { id: string; q: number }) { const c = item(x.id).cat, k = c === 'ernte' || c === 'obst' ? 'landwirtschaft' : c === 'tier' ? 'tiere' : c === 'fisch' ? 'angeln' : c === 'fund' ? 'sammeln' : c === 'edelstein' ? 'bergbau' : null; return Math.floor(valueOf(x) * (1 + (k ? skill(s, k) * 0.01 : 0))); }
export function ship(c: Ctx, i: number, n: number) { const x = slot(c, i); need(item(x.id).price > 0, 'Davon möchte sich niemand trennen.'); const u = useSlot(c, i, Math.min(n, x.n)), b = c.s.bag.bin.find((y) => y.id === u.id && y.q === u.q); if (b) b.n += u.n; else c.s.bag.bin.push(u); }
export function unship(c: Ctx, i: number) { const x = c.s.bag.bin[i]; need(x, 'Das liegt nicht mehr in der Kiste.'); give(c, x.id, x.n, x.q); c.s.bag.bin.splice(i, 1); }
export function sortBag(c: Ctx, from: number, to: number) { const b = c.s.bag.slots; need(from < b.length && to < b.length, 'Dieses Fach gibt es nicht.'); const a = b[from] ?? null, d = b[to] ?? null; if (a && d && a.id === d.id && a.q === d.q && from !== to) { d.n += a.n; b[from] = null; } else { b[from] = d; b[to] = a; } }
export function discard(c: Ctx, i: number) { const x = slot(c, i); need(item(x.id).price > 0 || item(x.id).cat !== 'besonderes', 'Das solltest du behalten.'); c.s.bag.slots[i] = null; }
export function eat(c: Ctx, i: number) {
  const x = slot(c, i), it = item(x.id); need(it.energy || it.health, 'Das kann man nicht essen.'); useSlot(c, i); emit(c, { type: 'ate', id: it.id }); const f = 1 + x.q * 0.2; c.s.player.energy = Math.min(maxEnergy(c.s), c.s.player.energy + Math.round((it.energy ?? 0) * f)); c.s.player.health = Math.min(maxHealth(c.s), c.s.player.health + Math.round((it.health ?? (it.energy ?? 0) * 0.4) * f));
  const d = dishById.get(x.id); if (d?.buff) c.s.player.buff = { kind: d.buff[0], power: d.buff[1], until: absMinute(c.s) + 360 };
}
// ---- Truhen ----
export function chest(c: Ctx, x: number, y: number, dir: 'in' | 'out', i: number, n: number) {
  const t = c.s.farm.things[key(x, y)]; need(t?.items, 'Hier steht keine Truhe.'); const a = dir === 'in' ? c.s.bag.slots : t.items, b = dir === 'in' ? t.items : c.s.bag.slots, st = a[i]; need(st, 'Dieses Fach ist leer.'); const m = Math.min(n, st.n), left = stash(b, st.id, st.q, m); need(left < m, dir === 'in' ? 'Die Truhe ist voll.' : 'Dein Rucksack ist voll.'); st.n -= m - left; if (!st.n) a[i] = null;
}
// ---- Werkstätten ----
export function buildWorkshop(c: Ctx, id: string, x: number, y: number) { const w = workshopById.get(id); need(w, 'Diese Werkstatt gibt es nicht.'); need(farmLevel(c.s) >= w.level, `Dafür brauchst du Farmstufe ${w.level}.`); need(farmable(c.s, x, y) && !c.s.farm.things[key(x, y)] && !c.s.farm.tiles[key(x, y)], 'Hier ist kein Platz dafür.'); need(hasAll(c.s, w.build), 'Dir fehlt Material.'); pay(c, w.coins); takeAll(c, w.build); c.s.farm.things[key(x, y)] = { k: id, t: 1 }; }
const shop = (c: Ctx, x: number, y: number) => { const t = c.s.farm.things[key(x, y)], w = t && workshopById.get(t.k); need(t && w && t.t, 'Hier steht keine Werkstatt.'); return { t, w, tier: WORKSHOP_TIERS[t.t - 1]! }; };
export const workMinutes = (minutes: number, tier: number) => Math.max(10, Math.round((minutes * WORKSHOP_TIERS[tier - 1]!.time) / 10) * 10);
export function workStart(c: Ctx, x: number, y: number, recipe: string, n: number) { const { t, w } = shop(c, x, y), r = w.recipes.find((q) => q.id === recipe); need(r, 'Das geht in dieser Werkstatt nicht.'); need(!t.job, 'Hier wird schon gearbeitet.'); need(n >= 1 && n <= 5, 'Höchstens fünf auf einmal.'); takeAll(c, r.needs, n); t.job = { r: recipe, n, ready: absMinute(c.s) + workMinutes(r.minutes, t.t!) * (n === 1 ? 1 : 1 + (n - 1) * 0.6) | 0 }; }
export function workTake(c: Ctx, x: number, y: number) { const { t, w, tier } = shop(c, x, y); need(t.job, 'Hier ist nichts in Arbeit.'); need(t.job.ready <= absMinute(c.s), 'Das braucht noch etwas.'); const r = w.recipes.find((q) => q.id === t.job!.r)!; let n = r.n * t.job.n; for (let i = 0; i < t.job.n; i++) if (c.random() < tier.bonus) n += r.n; give(c, r.out, n); count(c, 'hergestellt', n); gainXp(c, 'landwirtschaft', 6 * t.job.n); delete t.job; }
export function workUpgrade(c: Ctx, x: number, y: number) { const { t } = shop(c, x, y), next = WORKSHOP_TIERS[t.t!]; need(next, 'Mehr geht nicht.'); need(!t.job, 'Hier wird gerade gearbeitet.'); need(hasAll(c.s, next.needs), 'Dir fehlt Material.'); pay(c, next.coins); takeAll(c, next.needs); t.t = t.t! + 1; }
export function craft(c: Ctx, id: string, n: number) { const r = CRAFTS.find((q) => q.id === id); need(r, 'Diese Anleitung gibt es nicht.'); need(skill(c.s, r.skill) >= r.level, 'Dafür fehlt dir noch Erfahrung.'); takeAll(c, r.needs, n); give(c, r.out, r.n * n); count(c, 'gebaut', n); }
// ---- Kochen ----
export function knows(s: SaveState, d: Dish) { if (d.from === 'start' || s.bag.recipes.includes(d.id)) return true; const [a, b, n] = d.from.split(':'); return a === 'koch' ? (s.stats.counts.gekocht ?? 0) >= Number(b) : a === 'herz' ? hearts(s, b!) >= Number(n) : false; }
export function cook(c: Ctx, id: string, n: number) { const d = dishById.get(id); need(d, 'Dieses Gericht gibt es nicht.'); need((c.s.farm.buildings.haus ?? 1) >= 2, 'Zum Kochen brauchst du eine Küche. Jaro baut sie dir.'); need(knows(c.s, d), 'Dieses Rezept kennst du noch nicht.'); for (const [k, m] of Object.entries(d.needs)) need(has(c.s, k) >= m * n, `Dir fehlt: ${m * n} ${wantName(k)}.`); /* Jeder Teller für sich: Eine goldene Zutat macht nur ihr eigenes Gericht golden */ const made = [0, 0, 0]; for (let k = 0; k < n; k++) made[Math.min(2, takeAll(c, d.needs))]!++; made.forEach((m, q) => { if (m) give(c, d.id, m, q); }); count(c, 'gekocht', n); see(c, 'gerichte', id); gainXp(c, 'sammeln', 5 * n); }
export function learn(c: Ctx, id: string) { const d = dishById.get(id); need(d && d.from.startsWith('wirt:') && !c.s.bag.recipes.includes(id), 'Das bringt Traudl dir nicht bei.'); pay(c, Number(d.from.slice(5))); c.s.bag.recipes.push(id); }
// ---- Läden ----
export function shopOpen(s: SaveState, x: Shop, minute = s.clock.minute): boolean { const h = 6 + minute / 60, d = dateOf(s.clock.dayIndex); if (x.id === 'marktstand' && !s.world.done.includes('markt')) return false; const feast = feastOn(d.season, d.day), plan = feast && feastPlanById.get(feast.id); if (feast && x.id !== 'wirtshaus') return false; /* Traudl geht mit zum Fest und macht danach wieder auf */ if (plan && minute >= Math.max(20, plan.from - 60) && minute < plan.to + 80) return false; return h >= x.from && h < x.to && !x.closed.includes(weekdayOf(s)); }
/** Wer in diesem Haus gerade bedient: die erste zuständige Person, die da ist. Zehn Minuten vor der Öffnung steht sie bereit. */
export function serving(s: SaveState, house: string, minute = s.clock.minute): string | null {
  const k = COUNTERS[house]; if (!k) return null; const x = k.shop ? shopById.get(k.shop) : undefined, on = (m: number) => (x ? shopOpen(s, x, m) : m / 60 + 6 >= k.from && m / 60 + 6 < k.to && !k.closed.includes(weekdayOf(s)));
  if (!on(minute) && !on(minute + 10)) return null;
  // Übergabe: Wer gerade erst losgelaufen ist, löst noch nicht ab. Der längste Weg im Dorf dauert keine 50 Minuten.
  const here = k.who.map((id) => ({ id, at: whereIs(s, id, minute) })).filter((q) => q.at?.spot === `in:${house}`); return (here.find((q) => !q.at!.since || minute - q.at!.since >= 50) ?? here[0])?.id ?? null;
}
export const stock = (s: SaveState, id: string) => offers(id, seasonOf(s), skill(s, 'landwirtschaft'), weekOf(s));
const open = (c: Ctx, id: string) => { const x = shopById.get(id); need(x && shopOpen(c.s, x), 'Hier ist gerade geschlossen.'); };
export function buy(c: Ctx, id: string, what: string, n: number) { open(c, id); const o = stock(c.s, id).find((q) => q.item === what); need(o, 'Das gibt es hier heute nicht.'); const k = `kauf:${c.s.clock.dayIndex}:${id}:${what}`; if (o.limit) { const m = c.s.stats.counts[k] ?? 0; need(m + n <= o.limit, 'Mehr ist heute nicht da.'); c.s.stats.counts[k] = m + n; } pay(c, o.coins * n); give(c, what, n); }
export function upgradeTool(c: Ctx, tool: Tool) { need(tool !== 'schwert', 'Klingen gibt es bei Egon.'); open(c, 'schmiede'); const u = TOOL_UPGRADES[c.s.player.tools[tool] + 1]; need(u, 'Besser geht es nicht.'); need(hasAll(c.s, u.needs), 'Dir fehlen Barren.'); pay(c, u.coins); takeAll(c, u.needs); c.s.player.tools[tool]++; }
export function buySword(c: Ctx) { open(c, 'huette'); const w = SWORDS[c.s.player.tools.schwert + 1]; need(w, 'Besser geht es nicht.'); need(c.s.mine.deepest >= w.level, `Egon verkauft dir die ${w.name} erst, wenn du Ebene ${w.level} erreicht hast.`); pay(c, w.coins); c.s.player.tools.schwert++; }
export function buyBackpack(c: Ctx) { open(c, 'kramladen'); const b = BACKPACKS[slotsFor(c.s) + 1]; need(b, 'Größer gibt es ihn nicht.'); pay(c, b.coins); while (c.s.bag.slots.length < b.slots) c.s.bag.slots.push(null); }
export function build(c: Ctx, id: string) { open(c, 'zimmerei'); const b = buildingById.get(id), t = b?.tiers[c.s.farm.buildings[id] ?? 0]; need(b && t, 'Hier ist nichts mehr auszubauen.'); need(!c.s.farm.site, 'Jaro baut schon etwas bei dir.'); need(hasAll(c.s, t.needs), 'Dir fehlt Material.'); pay(c, t.coins); takeAll(c, t.needs); c.s.farm.site = { id, days: t.days }; }
export function buyLand(c: Ctx, id: string) { const l = LAND.find((q) => q.id === id); need(l && !c.s.farm.land.includes(id), 'Dieses Land gehört dir schon.'); pay(c, l.coins); c.s.farm.land.push(id); }
/** Nachts leert Rosalie die Versandkiste */
export function sellNight(c: Ctx): { earned: number; sold: Stack[] } { const sold = c.s.bag.bin, earned = sold.reduce((a, x) => a + sellPrice(c.s, x) * x.n, 0); c.s.bag.bin = []; if (earned) { earn(c, earned); count(c, 'verdient', earned); } return { earned, sold }; }
export function buildNight(c: Ctx, notes: string[]) { const { s } = c, b = s.farm.site; if (b && --b.days <= 0) { s.farm.site = null; if (b.id === 'haus') { packUp(s); notes.push('Deine alten Möbel stehen im Lager. Über „Einrichten“ stellst du sie wieder auf.'); } s.farm.buildings[b.id] = (s.farm.buildings[b.id] ?? 0) + 1; const t = BUILDINGS.find((q) => q.id === b.id)!.tiers[s.farm.buildings[b.id]! - 1]!; notes.push(`Jaro ist fertig: ${t.name}.`); if (b.id === 'pferdestall') s.animals.horse ??= 'Hafer'; } }
export { DISHES, findItem };
/** Liegt in dieser Werkstatt etwas Fertiges? */
export const workshopReady = (s: SaveState, t: SaveState['farm']['things'][string]) => !!t.job && t.job.ready <= absMinute(s);
