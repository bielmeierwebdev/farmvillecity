import type { Player } from './state';

/** Wie eingespielt der Hof ist, 1 bis 12, allein aus den Ernten. Danach richten sich nur Mengen in Gesuchen und Geschenken. Es schaltet nichts frei und wird nirgends angezeigt. */
export const reachOf = (p: Pick<Player, 'stats'>) => Math.min(12, 1 + Math.floor(Math.sqrt((p.stats.harvest ?? 0) / 8)));
