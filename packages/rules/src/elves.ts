import { animalById, cropById, ELF_CREW, ELF_JOBS, ELF_TERMS, elfPower, ELVES, item, type Elf, type ElfJob } from '@fc/content';
import { dateOf } from './calendar';
import { atLeast, has, need, note, reward, take, useSlot, slot, type Ctx } from './core';
import { isRipe, reap } from './farm';
import { grown } from './animals';
import type { ElfState, SaveState } from './save';

export const elfFound = (s: SaveState, id: number) => String(id) in s.world.elves;
export const crewOf = (s: SaveState, id: number): ElfState => s.world.crew[id] ?? { love: 0, job: null, days: 0, rest: 0, gift: -1 };
export const elfHearts = (s: SaveState, id: number) => Math.floor(crewOf(s, id).love / 100);
export const elvesOnFarm = (s: SaveState): Elf[] => ELVES.filter((e) => crewOf(s, e.id).job);
/** Ist die Elfe gerade in ihrem Versteck? Wer gefunden ist, versteckt sich nicht mehr und wartet auf kein Wetter. */
export function elfHere(s: SaveState, e: Elf, minute = s.clock.minute): boolean {
  if (elfFound(s, e.id)) return !crewOf(s, e.id).job;
  return (!e.time || (minute >= e.time[0] && minute <= e.time[1])) && (!e.weather || e.weather.includes(s.clock.weather)) && (!e.season || e.season.includes(dateOf(s.clock.dayIndex).season)) && (!e.friends || Object.keys(s.world.elves).length >= e.friends);
}
const like = (c: Ctx, id: number, n: number) => { const w = (c.s.world.crew[id] ??= { love: 0, job: null, days: 0, rest: 0, gift: -1 }); w.love = Math.min(500, w.love + n); return w; };
const known = (c: Ctx, id: number) => { const e = ELVES[id]; need(e && elfFound(c.s, id), 'Diese Elfe kennst du noch nicht.'); return e; };

/** Elfe finden oder einmal am Tag grüßen */
export function elf(c: Ctx, id: number) {
  const e = ELVES[id], k = String(id); need(e, 'Hier ist niemand. Wirklich nicht.'); const first = !elfFound(c.s, id);
  if (!first) { need(c.s.world.elves[k] !== c.s.clock.dayIndex, 'Für heute ist genug gekichert.'); c.s.world.elves[k] = c.s.clock.dayIndex; like(c, id, 10); if (c.random() < 0.45) reward(c, ['gluehbeere', 'eichel', 'glatter-stein', 'glasmurmel', 'harz', 'wachstumsduenger'][Math.floor(c.random() * 6)]!); else c.s.player.luck = Math.min(2, c.s.player.luck + 1); return; }
  need(elfHere(c.s, e), 'Hier rührt sich gerade nichts.'); if (e.wants) { need(has(c.s, e.wants), `Jemand schnuppert enttäuscht. Hier fehlt: ${item(e.wants).name}.`); take(c, e.wants, 1); }
  c.s.world.elves[k] = c.s.clock.dayIndex; like(c, id, 100); const n = Object.keys(c.s.world.elves).length; atLeast(c, 'elfen', n); reward(c, 'elfenstaub'); c.s.player.luck = Math.min(2, c.s.player.luck + 1); if (n === 5) note(c, 'Fünf Elfen sind jetzt deine Freunde. Vor dem Zauberhain bewegt sich die Hecke.');
}
/** Ein Geschenk am Tag. Das Lieblingsgeschenk zählt am meisten. */
export function elfGift(c: Ctx, id: number, i: number) {
  const e = known(c, id), x = slot(c, i), w = crewOf(c.s, id); need(w.gift !== c.s.clock.dayIndex, `${e.name} hat heute schon etwas bekommen.`); const { cat, price } = item(x.id); need(price > 0 && cat !== 'geraet', 'Damit kann eine Elfe nichts anfangen.');
  useSlot(c, i); like(c, id, x.id === e.love ? 60 : ['fund', 'obst', 'gericht', 'ernte'].includes(cat) ? 25 : 10).gift = c.s.clock.dayIndex;
}
/** Um Hilfe bitten. Los geht es am nächsten Morgen. */
export function elfHelp(c: Ctx, id: number, job: ElfJob, days: number) {
  const e = known(c, id), w = crewOf(c.s, id), term = ELF_TERMS.find((t) => t.days === days); need(term, 'So lange hilft keine Elfe.'); need(!w.job, `${e.name} hilft dir schon.`); need(w.days === 0, `${e.name} ruht sich noch aus.`);
  need(elfHearts(c.s, id) >= term.hearts, `Dafür müsst ihr euch besser kennen: ${term.hearts} Herzen.`); need(elvesOnFarm(c.s).length < ELF_CREW, `Mehr als ${ELF_CREW} Elfen auf einmal geben nur Gekicher.`); const q = like(c, id, 0); q.job = job; q.days = days; q.rest = term.rest;
}
export function elfHome(c: Ctx, id: number) { const e = known(c, id), w = c.s.world.crew[id]; need(w?.job, `${e.name} ist gar nicht auf dem Hof.`); w.job = null; w.days = 0; }

/** Morgens früh, bevor jemand wach ist: erst ernten, dann gießen, dann die Tiere */
export function elvesMorning(c: Ctx, notes: string[]) {
  const { s } = c;
  // days zählt die Morgen, die noch kommen. Am letzten Arbeitstag steht es auf 0, danach zählt es die Ruhetage.
  for (const [k, w] of Object.entries(s.world.crew)) if (w.job && !w.days) { notes.push(`${ELVES[Number(k)]!.name} ist fertig (${ELF_JOBS[w.job]}) und ruht sich ${w.rest === 1 ? 'einen Tag' : `${w.rest} Tage`} aus.`); w.job = null; w.days = w.rest; } else if (!w.job && w.days) w.days--;
  const all = elvesOnFarm(s), power = (job: ElfJob) => all.filter((e) => crewOf(s, e.id).job === job).reduce((n, e) => n + elfPower(elfHearts(s, e.id), job), 0);
  const store = (id: string, n: number, q: number) => { const b = s.bag.bin.find((x) => x.id === id && x.q === q); if (b) b.n += n; else s.bag.bin.push({ id, q: q as 0 | 1 | 2 | 3, n }); };
  let n = power('ernten'), done = 0; if (n) { for (const t of Object.values(s.farm.tiles)) if (done < n && isRipe(t)) { reap(c, t, 0, store); done++; } if (done) notes.push(`Die Elfen haben ${done === 1 ? 'eine Pflanze' : `${done} Pflanzen`} geerntet. Alles liegt in der Verkaufskiste.`); }
  n = power('giessen'); done = 0; if (n) { for (const t of Object.values(s.farm.tiles)) if (done < n && t.crop && !t.w && !(isRipe(t) && !cropById.get(t.crop.id)?.regrow)) { t.w = true; done++; } if (done) notes.push(`Die Elfen haben ${done === 1 ? 'ein Feld' : `${done} Felder`} gegossen.`); }
  n = power('tiere'); done = 0; if (n) { let dry = false; for (const a of s.animals.list.slice(0, n)) { done++; if (!a.petted) { a.petted = true; a.love = Math.min(1000, a.love + 15); } if (!a.fed) { if (s.farm.hay > 0) { s.farm.hay--; a.fed = true; } else dry = true; } if (a.ready > 0 && grown(a)) { store(animalById.get(a.kind)!.product, 1, c.random() < (a.love / 1000) * 0.5 ? 1 : 0); a.ready = 0; } } if (done) notes.push(`Die Elfen haben ${done === 1 ? 'ein Tier' : `${done} Tiere`} versorgt.${dry ? ' Im Silo fehlt aber Heu.' : ''}`); }
  for (const e of all) { const w = s.world.crew[e.id]!; w.days--; w.love = Math.min(500, w.love + 5); }
}
