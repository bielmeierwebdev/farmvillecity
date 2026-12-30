/**
 * Hofzaun aus dicken Rundpfosten mit zwei Riegeln, dazu ein Tor. Jedes Feld kennt seine Nachbarn (1 = oben, 2 = rechts, 4 = unten, 8 = links).
 * Ein Bild ist 16 x 28 Pixel: unten das Feld, darüber 12 Pixel Überstand. Schatten sind eigene Bilder.
 */
import { T } from './boden.mjs';
import { GRAS, PFAHL, SCHATTEN, STEIN } from './farben.mjs';
import { Blatt } from './leinwand.mjs';
export const ZAUN = { w: 16, h: 28, ueber: 12, fuss: 24 };
export const TOR = { w: 32, h: 56, ueber: 40, fuss: 52 };
const key = { o: PFAHL[0], d: PFAHL[1], c: PFAHL[2], m: PFAHL[3], l: PFAHL[4], h: PFAHL[5], g: GRAS[2], G: GRAS[4] };
const PFOSTEN = [
  ['.ooooo.', 'ohhhhlo', 'olhhllo', 'ommmmco', 'olmmcco', 'olmdcco', 'olmdcco', 'olmmcco', 'ollmcdo', 'olmmcdo', 'olmmcco', 'olmmcco', 'oldmcco', 'oldmcco', 'olmmcco', 'olmmcco', 'olmmcdo', '.ooooo.'],
  ['.ooooo.', 'ohhhhlo', 'olhhllo', 'ommmmco', 'olmmcco', 'olmmcdo', 'olmmcdo', 'oldmcco', 'oldmcco', 'oldmcco', 'olmmcco', 'olmmcco', 'olmdcco', 'olmdcco', 'olmmcco', 'olmmcdo', 'olmmcco', '.ooooo.'],
  ['.ooooo.', 'oGGhhlo', 'ogGhllo', 'ogmmmco', 'ogmmcco', 'olmmcco', 'olmdcco', 'olmdcco', 'olmmcco', 'olmmcdo', 'oldmcdo', 'oldmcco', 'olmmcco', 'olmmcco', 'olmdcco', 'olmmcco', 'olmmcco', '.ooooo.'],
  ['.ooooo.', 'ohhhhlo', 'olhhllo', 'ommmmco', 'olmmcco', 'oldmcco', 'olmmcco', 'olmmcdo', 'olmmcdo', 'olmdcco', 'olmdcco', 'olmmcco', 'oldmcco', 'olmmcco', 'olmmcdo', 'olmmcco', 'olmmcco', '.ooooo.'],
];
const riegel = (b, x0, x1, y, v) => b.rect(x0, y, x1 - x0, 4, (X, Y, i, j) => (j === 0 || j === 3 ? PFAHL[0] : j === 1 ? PFAHL[4] : PFAHL[(X + v * 5) % 9 < 2 ? 2 : 3]));
const halme = (b, x, y) => b.stamp(x, y, ['h...h..', 'mh.mm.h', 'dmdmdmd'], { h: GRAS[4], m: GRAS[3], d: GRAS[1] });
/** `v` von 0 bis 3 wechselt Pfosten und Maserung */
export function zaun(mask, v = 0) { const b = new Blatt(ZAUN.w, ZAUN.h); for (const y of [11, 17]) { if (mask & 8) riegel(b, 0, 5, y, v); if (mask & 2) riegel(b, 10, T, y, v + 1); } b.stamp(4, ZAUN.fuss - 17, PFOSTEN[v], key); if (mask & 4) b.rect(4, 25, 7, 3, (X, Y, i) => PFAHL[[0, 4, 3, 3, 2, 2, 0][i]]); else halme(b, 4 + (v % 2), 23); return b; }
const einfarbig = (b) => { for (let i = 0; i < b.px.length; i += 4) if (b.px[i + 3]) b.px.set([0x0c, 0x2c, 0x40, 105], i); return b; };
export function zaunschatten(mask) { const b = new Blatt(24, ZAUN.h), y = ZAUN.fuss, c = SCHATTEN; b.rect(5, y - 1, 11, 3, c).rect(8, y - 2, 9, 3, c); if (mask & 2) b.rect(8, y - 1, 8, 2, c); if (mask & 8) b.rect(0, y - 1, 8, 2, c); if (mask & 4) b.rect(10, y - 1, 4, ZAUN.h - y + 1, c); if (mask & 1) b.rect(10, 12, 4, y - 12, c); return einfarbig(b); }
/** Tor über zwei Felder, zu oder offen. Das offene Tor ist nach hinten geschwungen. */
export function tor(offen) {
  const b = new Blatt(TOR.w, TOR.h), f = TOR.fuss, eisen = (x, y) => b.stamp(x, y, ['aaaab', 'ooooo'], { a: STEIN[3], b: STEIN[2], o: STEIN[0] });
  if (offen) b.rect(6, f - 40, 5, 32, (X, Y, i, j) => (i === 0 || i === 4 || j === 0 || j === 31 ? PFAHL[0] : j % 8 === 7 ? PFAHL[1] : PFAHL[[5, 4, 3][i - 1]])).rect(6, f - 8, 5, 7, (X, Y, i, j) => (i === 0 || i === 4 || j === 6 ? PFAHL[0] : PFAHL[[3, 2, 2][i - 1]]));
  else { for (let i = 0; i < 14; i++) b.rect(9 + i, f - 4 - Math.round(i * 0.55), 1, 3, (X, Y, _i, j) => PFAHL[[4, 3, 0][j]]); for (const y of [f - 15, f - 5]) riegel(b, 6, 27, y, y); for (const x of [7, 21]) b.rect(x, f - 17, 4, 17, (X, Y, i, j) => (i === 0 || i === 3 || j === 0 || j === 16 ? PFAHL[0] : j === 1 ? PFAHL[5] : PFAHL[i === 1 ? 4 : 2])); }
  b.stamp(0, f - 18, PFOSTEN[1], key).stamp(25, f - 18, PFOSTEN[2], key); eisen(5, f - 14); eisen(5, f - 5); halme(b, 0, f - 2); halme(b, 25, f - 2); return b;
}
export function torschatten(offen) { const b = new Blatt(40, TOR.h), y = TOR.fuss, c = SCHATTEN; for (const x of [0, 25]) b.rect(x + 1, y - 1, 12, 3, c); if (offen) b.rect(11, y - 30, 5, 30, c); else b.rect(4, y - 1, 24, 2, c); return einfarbig(b); }
