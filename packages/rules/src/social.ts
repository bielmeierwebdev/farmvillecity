import { COUNTERS, FEAST_PLANS, feastPlanById, npcById, NPCS, PLANS, RESIDENTS, SCENES, type Npc, type Scene } from '@fc/content';
import { dateOf, feastOn } from './calendar';
import { atLeast, count, done, emit, flag, isRain, mail, matches, need, note, setFlag, slot, take, useSlot, weekdayOf, weekOf, type Ctx } from './core';
import { item as _ } from '@fc/content';
import type { Relation, SaveState } from './save';

export const HEART = 250;
const blank = (): Relation => ({ p: 0, talked: -1, week: -1, gifts: 0, giftDay: -1, scenes: [], dating: false });
export const relation = (s: SaveState, id: string): Relation => s.social.people[id] ?? blank();
export const hearts = (s: SaveState, id: string) => Math.min(10, Math.floor(relation(s, id).p / HEART));
const rel = (c: Ctx, id: string) => (c.s.social.people[id] ??= blank());
/** Ist diese Person gerade im Tal und kennt man sie? */
export function around(s: SaveState, id: string): boolean {
  const d = dateOf(s.clock.dayIndex); if (s.social.married === id) return true;
  switch (id) { case 'amara': case 'kofi': case 'nela': return done(s, 'bruecke'); case 'valentin': return done(s, 'hafen'); case 'lior': return flag(s, 'lior'); case 'juna': return flag(s, 'moorpfad'); case 'eska': return d.season === 'winter' && d.day >= 3; case 'fenn': return flag(s, 'hecke'); default: return true; }
}
/** Lior ist nur nachts wach, bis der Leuchtturm wieder brennt. */
export const liorAwake = (s: SaveState, minute: number) => done(s, 'leuchtturm') || minute >= 840;

export interface Where { spot: string; since: number; from: string }
/** Heiratet jemand mit Laden, geht die Arbeit weiter: Zu den Öffnungszeiten steht die Person hinter der Theke, danach kommt sie heim. */
function marriedDay(s: SaveState, id: string, plan: (readonly [number, string])[]): (readonly [number, string])[] {
  const w = weekdayOf(s), jobs: [number, number, string][] = [];
  for (const [house, k] of Object.entries(COUNTERS)) if (k.shop && k.who.includes(id) && !k.closed.includes(w)) plan.forEach(([a, spot], i) => { const b = plan[i + 1]?.[0] ?? 1200, from = (k.from - 6) * 60, to = Math.min(b, (k.to - 6) * 60); if (spot === `in:${house}` && b > from && a < to) jobs.push([Math.max(0, a <= from ? from - 90 : a), to, house]); });
  if (!jobs.length) return isRain(s.clock.weather) ? [[0, 'in:haus']] : [[0, 'in:haus'], [180, 'farm'], [360, w % 2 ? 'dorfplatz' : 'in:haus'], [600, 'in:haus']];
  jobs.sort((a, b) => a[0] - b[0]); return [[0, 'in:haus'], ...jobs.map(([a, , h]) => [a, `in:${h}`] as const), [jobs.at(-1)![1], 'in:haus']];
}
/** Alle Halte eines Tages: ab Minute an einem Ort */
export function stopsOf(s: SaveState, id: string): (readonly [number, string])[] {
  const d = dateOf(s.clock.dayIndex), w = weekdayOf(s), rain = isRain(s.clock.weather), home = npcById.get(id)!.home, feast = feastOn(d.season, d.day), plan = feast && feastPlanById.get(feast.id), day = () => PLANS[id]!({ w, rain, bridge: done(s, 'bruecke'), hearts: hearts(s, id), season: d.season }), mate = s.social.married === id;
  // Zum Fest kommen alle, Elfenkind und Moorbewohnerin nur, wenn sie dich gut kennen.
  if (plan && !(id === 'fenn' && hearts(s, id) < 8) && !(id === 'juna' && hearts(s, id) < 6) && id !== 'lior') { const h = mate ? 'in:haus' : `in:${home}`, a = Math.max(20, plan.from - 60); return [[0, h], [a, `fest:${plan.spot}`], [Math.min(1190, plan.to), h]]; }
  if (mate) return marriedDay(s, id, day()); if (id === 'lior' && done(s, 'leuchtturm')) return [[0, 'steg2'], [240, 'markt'], [480, 'hafen'], [840, 'sockel'], [960, 'rathausplatz']]; return day();
}
/** Aufenthaltsort laut Tagesablauf. Der Client läuft den Weg von `from` nach `spot` ab Minute `since`. */
export function whereIs(s: SaveState, id: string, minute: number): Where | null {
  if (!around(s, id) || (id === 'lior' && !liorAwake(s, minute))) return null; const stops = stopsOf(s, id);
  let i = 0; while (i + 1 < stops.length && stops[i + 1]![0] <= minute) i++; return { spot: stops[i]![1], since: stops[i]![0], from: i ? stops[i - 1]![1] : stops[i]![1] };
}

const limitOf = (s: SaveState, n: Npc) => { const r = relation(s, n.id); return n.marry && !r.dating && s.social.married !== n.id ? 8 * HEART + HEART - 1 : 10 * HEART; };
export function befriend(c: Ctx, id: string, points: number, mood: Extract<Ctx['events'][number], { type: 'friend' }>['mood'] = 'freude') {
  const n = npcById.get(id)!, r = rel(c, id), before = Math.floor(r.p / HEART), m = id === 'eska' && points > 0 ? points * 2 : points; r.p = Math.max(0, Math.min(limitOf(c.s, n), r.p + m)); emit(c, { type: 'friend', npc: id, n: m, mood });
  if (Math.floor(r.p / HEART) > before) atLeast(c, 'freunde4', NPCS.filter((x) => hearts(c.s, x.id) >= 4).length);
}
export const isBirthday = (s: SaveState, id: string) => { const d = dateOf(s.clock.dayIndex), b = RESIDENTS.find((r) => r.id === id)!.birthday; return b.season === d.season && b.day === d.day; };
export function talk(c: Ctx, id: string) { need(npcById.has(id) && around(c.s, id), 'Gerade ist niemand da.'); const r = rel(c, id); if (r.talked === c.s.clock.dayIndex) return; r.talked = c.s.clock.dayIndex; const d = dateOf(c.s.clock.dayIndex); befriend(c, id, feastOn(d.season, d.day) ? 40 : 20); }

export type Taste = 'liebt' | 'mag' | 'neutral' | 'nicht';
export function taste(id: string, itemId: string): Taste {
  const n = npcById.get(id)!, cat = _(itemId).cat; if (n.love.some((w) => matches(w, itemId)) || matches(n.dish, itemId)) return 'liebt';
  if (n.hate.some((w) => matches(w, itemId) || (w === 'suppe' && _(itemId).icon[0] === 'suppe')) || ['schleim', 'faser', 'stiefel', 'hundekuchen', 'diaetbier', 'saat', 'duenger'].includes(itemId) || cat === 'saat' || cat === 'duenger') return 'nicht';
  return n.like.includes(cat) || cat === 'gericht' ? 'mag' : 'neutral';
}
export function giftLeft(s: SaveState, id: string): boolean { const r = relation(s, id), day = s.clock.dayIndex; return r.giftDay !== day && (r.week !== weekOf(s) || r.gifts < 2 || isBirthday(s, id) || s.social.married === id); }
export function gift(c: Ctx, id: string, i: number): Taste | 'strauss' | 'antrag' {
  const n = npcById.get(id), x = slot(c, i); need(n && around(c.s, id), 'Gerade ist niemand da.'); const r = rel(c, id);
  if (x.id === 'blumenstrauss' && n.marry && !r.dating) { need(hearts(c.s, id) >= 8, 'Dafür kennt ihr euch noch nicht gut genug (acht Herzen).'); need(!c.s.social.married && !c.s.social.wedding, 'Du bist schon vergeben.'); useSlot(c, i); r.dating = true; befriend(c, id, 50, 'verlegen'); return 'strauss'; }
  if (x.id === 'mondanhaenger') { need(n.marry && r.dating, 'Dafür müsst ihr erst ein Paar sein.'); need(hearts(c.s, id) >= 10 && r.scenes.includes(`${id}-10`), 'Ihr seid fast so weit. Erlebt erst alle Herzszenen miteinander.'); need(!c.s.social.married && !c.s.social.wedding, 'Du bist schon vergeben.'); need((c.s.farm.buildings.haus ?? 1) >= 2, 'Baut erst das Haus aus, zu zweit braucht ihr eine Küche.'); useSlot(c, i); c.s.social.wedding = { who: id, day: c.s.clock.dayIndex + 3 }; befriend(c, id, 200, 'verlegen'); return 'antrag'; }
  need(giftLeft(c.s, id), r.giftDay === c.s.clock.dayIndex ? 'Heute hast du schon etwas geschenkt.' : 'Zwei Geschenke je Woche sind genug.'); need(_(x.id).price > 0, 'Das solltest du behalten.');
  const u = useSlot(c, i), t = taste(id, u.id); if (r.week !== weekOf(c.s)) { r.week = weekOf(c.s); r.gifts = 0; } r.gifts++; r.giftDay = c.s.clock.dayIndex;
  const p = { liebt: 80, mag: 45, neutral: 20, nicht: -20 }[t] * (t === 'nicht' ? 1 : 1 + u.q * 0.15) * (isBirthday(c.s, id) ? 8 : 1); befriend(c, id, Math.round(p), t === 'liebt' ? 'ueberrascht' : t === 'nicht' ? 'veraergert' : t === 'mag' ? 'freude' : 'ruhig'); count(c, 'beschenkt'); return t;
}
/** Lior wird mit Lampenöl am leeren Sockel geweckt */
export function wakeLior(c: Ctx) { need(!flag(c.s, 'lior'), 'Ihr kennt euch schon.'); need(c.s.clock.minute >= 840, 'Hier steht eine Steinfigur mit Laternenstab. Auf dem Sockel klebt Wachs.'); need(c.s.bag.slots.some((x) => x?.id === 'lampenoel'), 'Der Sockel ist leer. Daneben steht eine Laterne ohne Öl.'); take(c, 'lampenoel', 1); setFlag(c.s, 'lior'); befriend(c, 'lior', 100, 'ueberrascht'); note(c, 'Hinter dir räuspert sich jemand. „Guten Abend. Das ist seit zwanzig Jahren das Erste, was mir jemand schenkt.“'); }

/** Nächste Herzszene, die gerade möglich ist */
export function sceneFor(s: SaveState, id: string): Scene | null {
  const r = relation(s, id), d = dateOf(s.clock.dayIndex); const x = SCENES.find((q) => q.npc === id && !r.scenes.includes(q.id)); if (!x || !around(s, id) || hearts(s, id) < x.hearts) return null;
  if (x.id === 'lior-10' && !done(s, 'leuchtturm')) return null; if (x.id === 'eska-8' && !(d.season === 'winter' && d.day >= 20)) return null; if (x.id === 'levke-2' && isRain(s.clock.weather)) return null; if (x.id === 'fenn-8' && (hearts(s, 'gustav') < 2 || hearts(s, 'rosalie') < 2)) return null; return x;
}
export function scene(c: Ctx, id: string, choice: number) {
  const x = sceneFor(c.s, id); need(x, 'Dafür ist es noch zu früh.'); const r = rel(c, id); r.scenes.push(x.id); count(c, 'szenen'); const o = x.choice?.options[choice]; if (x.choice) need(o, 'Diese Antwort gibt es nicht.'); befriend(c, id, 30 + (o?.[1] ?? 0));
  if (x.fragment) { setFlag(c.s, `flut${x.fragment}`); atLeast(c, 'bruchstuecke', c.s.world.flags.filter((f) => f.startsWith('flut')).length); note(c, `Ein Bruchstück der Flutnacht (${c.s.world.flags.filter((f) => f.startsWith('flut')).length} von 9)`); }
  if (x.flag) setFlag(c.s, x.flag);
}
/** Hochzeit, Alltag zu zweit und Briefe */
export function socialNight(c: Ctx, notes: string[]) {
  const { s } = c, w = s.social.wedding; if (w && s.clock.dayIndex >= w.day) { s.social.wedding = null; s.social.married = w.who; s.social.since = s.clock.dayIndex; count(c, 'heirat'); notes.push(`Hochzeitstag! ${npcById.has(w.who) ? RESIDENTS.find((r) => r.id === w.who)!.name : ''} zieht heute bei dir ein.`); }
  const m = s.social.married; if (m) { const r = rel(c, m), k = c.random(); if (r.talked < s.clock.dayIndex - 2) r.p = Math.max(1500, r.p - 10); if (k < 0.35) { for (const t of Object.values(s.farm.tiles).filter((t) => t.crop).slice(0, 12 + Math.floor(c.random() * 20))) t.w = true; notes.push('Jemand hat vor dir ein paar Beete gegossen.'); } else if (k < 0.6 && s.animals.list.length) { for (const a of s.animals.list) a.fed = true; notes.push('Jemand hat vor dir die Tiere gefüttert.'); } }
  const d = dateOf(s.clock.dayIndex); for (const r of RESIDENTS) if (r.birthday.season === d.season && r.birthday.day === d.day && around(s, r.id)) notes.push(`${r.name} hat heute Geburtstag.`);
  if (hearts(s, 'gundula') >= 1 && c.random() < 0.05) mail(s, { id: `mut-${s.clock.dayIndex}`, from: 'ohne Absender', title: 'Nur so', text: ['Du machst das gut. Auch an den Tagen, an denen es nicht so aussieht.', 'Jemand hat heute gelächelt, weil du Guten Tag gesagt hast. Ich habe es gesehen.', 'Unkraut wächst schneller als Radieschen. Trotzdem gewinnen die Radieschen.'][Math.floor(c.random() * 3)]!, items: [], coins: 0 });
  if (d.season === 'fruehling' && d.day === 1 && relation(s, 'eska').scenes.includes('eska-8') && s.social.married !== 'eska') mail(s, { id: `eska-${d.year}`, from: 'E.', title: 'Er schmilzt nicht', text: 'Damit du weißt, dass es mich gab. Bis zum ersten Schnee.', items: [{ id: 'eiskristall', q: 2, n: 1 }], coins: 0 });
}
export { FEAST_PLANS };
