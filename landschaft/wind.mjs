/** Bäume und hohes Gras im Wind: Je höher über dem Boden, desto weiter wandert eine Bildreihe nach rechts. Der Fuß bleibt stehen. */
import { Blatt } from './leinwand.mjs';
/** Bilder, zu denen es Windbilder gibt */
export const WINDIG = /^(eiche|birke|fichte|kirsche|palme|apfel|obst|jung|freundschaftsbaum|hochgras\d?)(-\d+)?$/;
/** Versatz einer Reihe in Pixeln: h = Höhe über dem Fuß geteilt durch die Bildhöhe, n = Stärke 1 oder 2. Dieselbe Rechnung steht in apps/client/src/game/wind.ts. */
export const versatz = (h, n) => Math.round(Math.max(0, h) ** 1.6 * (n === 1 ? 1.4 : 2.9));
export function geweht(b, fuss, n) { const o = new Blatt(b.w, b.h); for (let y = 0; y < b.h; y++) o.blit(b.teil(0, y, b.w, 1), versatz((fuss - y) / fuss, n), y); return o; }
