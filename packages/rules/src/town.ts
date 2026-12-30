import { ELVES, item, MUSEUM_CATS, MUSEUM_EXTRA, PROJECTS, projectById } from '@fc/content';
import { atLeast, count, done, earn, give, has, need, note, pay, reward, setFlag, slot, take, useSlot, type Ctx } from './core';
import type { SaveState } from './save';

/** Projekte, für die man gerade Material bringen kann */
export const openProjects = (s: SaveState) => PROJECTS.filter((p) => !done(s, p.id) && s.world.site?.id !== p.id && p.after.every((a) => done(s, a)));
export const stillNeeded = (s: SaveState, id: string) => Object.entries(projectById.get(id)!.needs).map(([k, n]) => [k, Math.max(0, n - (s.world.given[`${id}:${k}`] ?? 0))] as const);
export function donate(c: Ctx, id: string) { need(openProjects(c.s).some((p) => p.id === id), 'Dafür ist es noch zu früh.'); let n = 0; for (const [k, m] of stillNeeded(c.s, id)) { const x = Math.min(m, has(c.s, k)); if (!x) continue; take(c, k, x); c.s.world.given[`${id}:${k}`] = (c.s.world.given[`${id}:${k}`] ?? 0) + x; n += x; } need(n, 'Du hast nichts dabei, was noch fehlt.'); }
export function startProject(c: Ctx, id: string) { const p = projectById.get(id); need(p && openProjects(c.s).includes(p), 'Dafür ist es noch zu früh.'); need(!c.s.world.site, 'Jaro kann nur ein Stadtprojekt zugleich bauen.'); need(stillNeeded(c.s, id).every(([, n]) => n === 0), 'Es fehlt noch Material.'); pay(c, p.coins); c.s.world.site = { id, days: p.days }; }
export function townNight(c: Ctx, notes: string[]) { const b = c.s.world.site; if (!b || --b.days > 0) return; c.s.world.site = null; c.s.world.done.push(b.id); atLeast(c, 'projekte', c.s.world.done.length); notes.push(projectById.get(b.id)!.done); }

export const museumTakes = (id: string) => (MUSEUM_CATS as readonly string[]).includes(item(id).cat) || (MUSEUM_EXTRA as readonly string[]).includes(id);
const PRIZES: Record<number, [string, number]> = { 5: ['altes-buch', 1], 10: ['saat-sternfrucht', 3], 20: ['guter-sprenger', 2], 30: ['opal', 1], 40: ['mondsprenger', 1], 50: ['saat-kristallbeere', 3], 60: ['diamant', 2] };
export function exhibit(c: Ctx, i: number) { const x = slot(c, i); need(museumTakes(x.id), 'Noor schüttelt den Kopf. Fische, Edelsteine und alte Dinge, bitte.'); need(!c.s.world.museum.includes(x.id), 'Das steht schon in der Vitrine.'); useSlot(c, i); c.s.world.museum.push(x.id); const n = c.s.world.museum.length; atLeast(c, 'museum', n); earn(c, 100 + Math.floor(item(x.id).price / 4)); const p = PRIZES[n]; if (p) reward(c, p[0], p[1]); }

export const elfNear = (id: number) => ELVES[id];
/** Elfe finden oder einmal am Tag grüßen */
export function elf(c: Ctx, id: number) {
  const e = ELVES[id], k = String(id); need(e, 'Hier ist niemand. Wirklich nicht.'); const first = !(k in c.s.world.elves); need(first || c.s.world.elves[k] !== c.s.clock.dayIndex, 'Für heute ist genug gekichert.'); c.s.world.elves[k] = c.s.clock.dayIndex;
  if (first) { atLeast(c, 'elfen', Object.keys(c.s.world.elves).length); reward(c, 'elfenstaub'); c.s.player.luck = Math.min(2, c.s.player.luck + 1); if (Object.keys(c.s.world.elves).length === 5) note(c, 'Fünf Elfen sind jetzt deine Freunde. Vor dem Zauberhain bewegt sich die Hecke.'); return; }
  const r = c.random(); if (r < 0.45) reward(c, ['gluehbeere', 'eichel', 'glatter-stein', 'glasmurmel', 'harz', 'wachstumsduenger'][Math.floor(c.random() * 6)]!); else c.s.player.luck = Math.min(2, c.s.player.luck + 1);
}
export function readLetter(c: Ctx, id: string) { const l = c.s.mail.find((m) => m.id === id); need(l, 'Diesen Brief gibt es nicht mehr.'); l.read = true; for (const x of l.items) give(c, x.id, x.n, x.q); if (l.coins) earn(c, l.coins); l.items = []; l.coins = 0; }
export function diary(c: Ctx) { need(!c.s.world.flags.includes('tagebuch'), 'Das Buch hast du schon.'); setFlag(c.s, 'tagebuch'); reward(c, 'tagebuch'); note(c, '„21 Uhr. Rosalies Junge fehlt. Ich sehe Lichter am Waldrand. Das Feuer hier hält ohne mich höchstens eine Stunde. Ich gehe.“'); }
/** Geschenk eines Freundes. Der Server ruft es auf, wenn das Paket ihm gehört und noch ungeöffnet ist. */
export function receiveGift(c: Ctx, id: string, n: number) { reward(c, id, n); count(c, 'pakete'); }
