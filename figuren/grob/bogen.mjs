/** Bilderbögen der groben Figuren für das Spiel: 24 × 36 Pixel je Bild, Spalten 0 bis 3 laufen, 4 steht, 5 blinzelt, 6 sitzt, 7 sitzt und blinzelt, Reihen vorn, hinten, links, rechts. */
import { Blatt } from '../../landschaft/leinwand.mjs';
import { SITZEND } from './haltungen.mjs';
import { levke } from './levke.mjs';
import * as g1 from './gruppe-1.mjs';
import * as g2 from './gruppe-2.mjs';
import * as g3 from './gruppe-3.mjs';
import * as g4 from './gruppe-4.mjs';
export const BEWOHNER = { levke, ...g1.GRUPPE, ...g2.GRUPPE, ...g3.GRUPPE, ...g4.GRUPPE };
const BILDER = [[0], [1], [2], [3], [-1], [-1, true], [-1, false, { haltung: SITZEND }], [-1, true, { haltung: SITZEND }]];
export function bogen(z) { const b = new Blatt(BILDER.length * 24, 4 * 36); ['vorn', 'hinten', 'links', 'rechts'].forEach((a, r) => BILDER.forEach((f, i) => b.blit(z(a, ...f), i * 24, r * 36))); return b; }
