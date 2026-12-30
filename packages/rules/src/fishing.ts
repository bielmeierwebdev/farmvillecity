import { FISH, fishById, ROD_MINUTES, type Fish, type Water } from '@fc/content';
import { count, effort, emit, gainXp, give, has, isRain, need, power, reward, seasonOf, see, skill, take, tire, type Ctx } from './core';
import { blocked, ground, isWater, waterKind } from './land';
import type { SaveState } from './save';

export function fishHere(s: SaveState, water: Water, minute = s.clock.minute): Fish[] { const h = 6 + minute / 60, season = seasonOf(s), l = skill(s, 'angeln'); return FISH.filter((f) => f.waters.includes(water) && f.seasons.includes(season) && h >= f.from && h < f.to && (!f.weather || f.weather.includes(s.clock.weather) || (f.weather.includes('regen') && isRain(s.clock.weather))) && l >= (f.level ?? 0) && !(f.legend && s.stats.seen.legenden?.includes(f.id))); }
/** Auswerfen kostet Zeit, denn im Fenster beim Einholen steht die Uhr. Der Server legt fest, was beißt. Der Fang zählt erst nach `reel`. */
export function cast(c: Ctx, water: Water) {
  need(!c.s.player.hook, 'Du hast schon einen Biss.'); if (water === 'mine') need(c.s.mine.level > 0, 'Hier ist kein Wasser.'); if (water === 'insel') need(c.s.world.done.includes('hafen'), 'So weit reicht keine Schnur.'); if (water === 'moor') need(c.s.world.flags.includes('moorpfad'), 'So weit reicht keine Schnur.'); if (water === 'see') need(c.s.world.done.includes('bruecke') || seasonOf(c.s) === 'winter', 'So weit reicht keine Schnur.');
  tire(c, effort(c.s, 'angeln', 5)); const bait = has(c.s, 'angelkoeder') > 0; if (bait) take(c, 'angelkoeder', 1);
  const l = power(c.s, 'angeln'), list = fishHere(c.s, water), w = list.map((f) => (f.legend ? 0.25 : Math.max(0.6, 9 - f.hard + l * 0.35 * (f.hard / 5) + (bait ? f.hard * 0.4 : 0)))), junk = Math.max(0.4, 5 - l * 0.4 - c.s.player.luck - (bait ? 2 : 0)); let r = c.random() * (w.reduce((a, b) => a + b, 0) + junk), id = '';
  for (let i = 0; i < list.length; i++) { r -= w[i]!; if (r < 0) { id = list[i]!.id; break; } } if (!id) id = ['stiefel', 'treibholz', 'dosenfisch', 'faser', water === 'hafen' || water === 'strand' ? 'flaschenpost' : 'glatter-stein'][Math.floor(c.random() * 5)]!;
  const f = fishById.get(id), g = c.random(), q = f ? (g < 0.03 + l * 0.02 ? 2 : g < 0.15 + l * 0.04 ? 1 : 0) : 0; c.s.player.hook = { id, q, xp: f ? 5 + f.hard * 4 : 2 }; c.s.clock.minute = Math.min(1200, c.s.clock.minute + (ROD_MINUTES[c.s.player.tools.angel] ?? 15)); emit(c, { type: 'bite', hard: f?.hard ?? 0 });
}
/** Einholen. Ob das Tauziehen gelang, misst der Client; was dran hängt, weiß nur der Server. */
export function reel(c: Ctx, won: boolean, perfect: boolean) {
  const h = c.s.player.hook; need(h, 'Es hängt nichts am Haken.'); c.s.player.hook = null; if (!won) return; const f = fishById.get(h.id); reward(c, h.id, 1, f && perfect ? Math.min(3, h.q + 1) : h.q); gainXp(c, 'angeln', Math.round(h.xp * (perfect ? 1.6 : 1)));
  if (f) { count(c, 'gefangen'); see(c, 'fischarten', f.id); if (f.legend) see(c, 'legenden', f.id); if (has(c.s, 'tinte') < 5 && f.id === 'tintenfisch') reward(c, 'tinte'); }
}
export { blocked, give, ground, isWater, waterKind };
