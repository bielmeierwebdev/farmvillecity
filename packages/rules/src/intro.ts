import { INTRO, type IntroId } from '@fc/content';
import { flag, setFlag, type Ctx } from './core';
import type { SaveState } from './save';

/** Einmal geschafft, bleibt geschafft: Die Prüfungen stützen sich auf Zähler, die nie sinken, oder auf spätere Schritte. */
const DONE: Record<IntroId, (s: SaveState) => boolean> = {
  hacken: (s) => Object.keys(s.farm.tiles).length > 0 || DONE.saeen(s), saeen: (s) => (s.stats.counts.gesaet ?? 0) > 0, giessen: (s) => (s.stats.counts.gegossen ?? 0) > 0 || DONE.ernten(s),
  reden: (s) => Object.values(s.social.people).some((r) => r.talked >= 0), schlafen: (s) => s.clock.dayIndex > 0, ernten: (s) => (s.stats.counts.geerntet ?? 0) > 0, verkaufen: (s) => s.bag.bin.length > 0 || (s.stats.counts.verdient ?? 0) > 0,
};
export const introDone = (s: SaveState, id: IntroId) => DONE[id](s);
/** Nächster offener Schritt oder null, wenn alles geschafft ist */
export const introStep = (s: SaveState): IntroId | null => INTRO.find((q) => !DONE[q.id](s))?.id ?? null;
/** Braucht diese Farm noch die Begrüßung? */
export const unwelcomed = (s: SaveState) => s.clock.dayIndex === 0 && !flag(s, 'begruesst');
export const introHidden = (s: SaveState) => flag(s, 'ohne-zettel');
/** Merkt sich die Begrüßung und ob der Zettel mit den ersten Schritten zu sehen ist */
export function intro(c: Ctx, on: boolean) { setFlag(c.s, 'begruesst'); if (on) c.s.world.flags = c.s.world.flags.filter((f) => f !== 'ohne-zettel'); else setFlag(c.s, 'ohne-zettel'); }
