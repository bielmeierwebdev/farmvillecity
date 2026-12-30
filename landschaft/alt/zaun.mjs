/**
 * Koppelzaun aus gespaltenem Eichenholz mit Tor. Jedes Feld kennt seine Nachbarn (1 = oben, 2 = rechts, 4 = unten, 8 = links).
 * Ein Bild ist 32 x 56 Pixel: unten das Feld, darüber 24 Pixel Überstand. Schatten sind eigene Bilder.
 */
import { GRAS, T } from './boden.mjs';
import { Blatt, hash } from '../leinwand.mjs';

export const LATTE = ['#3b2136', '#5f3b41', '#8a6152', '#b08a69', '#cfae84', '#ead2a4'];
const MOOS = ['#5c6b3e', '#83924a'];
export const ZAUN = { w: 32, h: 56, ueber: 24, fuss: 45 };
const OBEN = 22, UNTEN = 33; // Oberkanten der beiden Riegel
function riegel(b, x0, x1, y, s) { for (let x = x0; x < x1; x++) { const t = hash(Math.floor(x / 4), y, s), k = hash(x, y, s + 1); b.set(x, y, LATTE[5]).set(x, y + 1, LATTE[t > 0.7 ? 3 : 4]).set(x, y + 2, LATTE[3]).set(x, y + 3, LATTE[k > 0.85 ? 1 : 2]).set(x, y + 4, LATTE[0]); if (y === OBEN) b.set(x, y - 1, LATTE[0]); } }
/** Riegel in Blickrichtung: Man sieht nur die Oberkante */
function laengs(b, y0, y1) { for (let y = y0; y < y1; y++) { b.set(13, y, LATTE[0]).set(18, y, LATTE[0]); [5, 4, 3, 2].forEach((l, i) => b.set(14 + i, y, LATTE[hash(i, Math.floor(y / 3), 9) > 0.8 ? l - 1 : l])); } }
export function pfosten(b, x, unten, h, v, breit = 7) {
  const top = unten - h + (v % 2);
  for (let y = top; y < unten; y++) for (let i = 0; i < breit; i++) { const o = y - top; if (o < 2 && (i < 1 - o + 0 || i > breit - 2 + o)) continue; b.set(x + i, y, i === 0 ? LATTE[4] : i === breit - 1 ? LATTE[1] : i === breit - 2 ? LATTE[2] : hash(i, Math.floor(y / 5), v) > 0.78 ? LATTE[2] : LATTE[3]); }
  b.rect(x + 1, top, breit - 2, 2, LATTE[5]).rect(x + 2, top + 2, breit - 4, 1, LATTE[4]).set(x + breit - 2, top + 1, LATTE[4]);
  if (v === 1) b.rect(x + 1, top, 3, 1, MOOS[1]).rect(x + 1, top + 1, 2, 2, MOOS[0]).set(x, top + 2, MOOS[1]);
  if (v === 2) b.rect(x + 2, top + 9, 2, 3, LATTE[1]).set(x + 2, top + 9, LATTE[0]);
}
const grasfuss = (b, x, y, v) => b.stamp(x - 3, y - 4, v % 2 ? ['l.......l...', '.d.....d..l.', '.dd.d.dd.d..', '..dddddddd..'] : ['..........l.', 'l.......d.d.', '.d.l..d.ddd.', '.ddd.ddddd..'], { l: GRAS[4], d: GRAS[1] });
function kontur(b, c) { const o = new Blatt(b.w, b.h).blit(b, 0, 0); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!b.voll(x, y) && (b.voll(x - 1, y) || b.voll(x + 1, y) || b.voll(x, y - 1) || b.voll(x, y + 1))) o.set(x, y, c); return o; }
/** `v` von 0 bis 3 wechselt Pfosten und Maserung */
export function zaun(mask, v = 0) {
  const b = new Blatt(ZAUN.w, ZAUN.h), p = new Blatt(ZAUN.w, ZAUN.h);
  if (mask & 1) laengs(b, 0, 24);
  pfosten(p, 13, ZAUN.fuss, 29, v); b.blit(kontur(p, LATTE[0]), 0, 0);
  if (mask & 4) laengs(b, OBEN + 2, ZAUN.h);
  for (const y of [OBEN, UNTEN]) { if (mask & 8) riegel(b, 0, mask & 2 ? 16 : 21, y, v); if (mask & 2) riegel(b, mask & 8 ? 16 : 12, T, y, v + 4); }
  if (mask & 10) for (const y of [OBEN + 1, UNTEN + 1]) b.stamp(15, y, ['ab', 'bc'], { a: '#c9c4cc', b: '#6d6478', c: LATTE[0] }); // Nägel
  if (!(mask & 4)) grasfuss(b, 13, ZAUN.fuss + 1, v);
  return b;
}
export function zaunschatten(mask) {
  const b = new Blatt(48, ZAUN.h), c = '#173a46', a = 95, y = ZAUN.fuss;
  b.poly([[13, y], [20, y - 3], [34, y - 1], [32, y + 3], [14, y + 2]], c, a); if (mask & 2) b.rect(16, y - 1, 16, 4, c, a); if (mask & 8) b.rect(0, y - 1, 16, 4, c, a); if (mask & 4) b.rect(18, y, 7, ZAUN.h - y, c, a); if (mask & 1) b.rect(18, 24, 7, y - 24, c, a);
  for (let i = 0; i < b.px.length; i += 4) if (b.px[i + 3]) b.px.set([0x17, 0x3a, 0x46, a], i); return b;
}
/** Tor über zwei Felder, zu oder offen. Das offene Tor ist nach hinten geschwungen und braucht 48 Pixel mehr Höhe. */
export const TOR = { w: 64, h: 104, ueber: 72, fuss: 93 };
export function tor(offen) {
  const b = new Blatt(TOR.w, TOR.h), o = TOR.fuss - ZAUN.fuss;
  if (offen) { // Blatt von der Schmalseite
    for (let y = 26; y < 78; y++) { b.set(8, y, LATTE[0]).set(13, y, LATTE[0]); [5, 4, 3, 2].forEach((l, i) => b.set(9 + i, y, LATTE[(y - 26) % 13 === 12 ? 1 : l])); } b.rect(8, 25, 6, 1, LATTE[0]).rect(8, 78, 6, 1, LATTE[0]).rect(9, 79, 4, 10, (_x, _y, i) => LATTE[[3, 3, 2, 1][i]]).rect(8, 79, 1, 10, LATTE[0]).rect(13, 79, 1, 10, LATTE[0]).rect(8, 89, 6, 1, LATTE[0]);
  } else {
    for (let i = 0; i < 38; i++) { const y = OBEN + o + 18 - Math.round(i * 0.42); b.rect(13 + i, y - 2, 1, 6, LATTE[0]).set(13 + i, y - 1, LATTE[4]).set(13 + i, y, LATTE[3]).set(13 + i, y + 1, LATTE[3]).set(13 + i, y + 2, LATTE[2]); }
    for (const y of [OBEN - 2, OBEN + 8, OBEN + 17]) { b.rect(8, y + o - 1, 48, 1, LATTE[0]); for (let x = 8; x < 56; x++) b.set(x, y + o, LATTE[5]).set(x, y + o + 1, LATTE[4]).set(x, y + o + 2, LATTE[hash(x >> 2, y, 5) > 0.8 ? 2 : 3]).set(x, y + o + 3, LATTE[0]); }
    for (const x of [10, 49]) b.rect(x - 1, OBEN + o - 5, 6, 28, LATTE[0]).rect(x, OBEN + o - 4, 4, 26, (_x, _y, i, j) => (j === 0 ? LATTE[5] : LATTE[[4, 3, 3, 2][i]]));
    b.rect(5, OBEN + o - 1, 12, 2, '#51455f').rect(5, OBEN + o + 18, 12, 2, '#51455f').rect(5, OBEN + o - 1, 12, 1, '#9a93a0').rect(5, OBEN + o + 18, 12, 1, '#9a93a0').stamp(53, OBEN + o + 5, ['aab', 'a.b', 'bbc'], { a: '#d2cdc8', b: '#776d82', c: '#51455f' });
  }
  const p = new Blatt(TOR.w, TOR.h); pfosten(p, 0, TOR.fuss, 33, 0, 7); pfosten(p, 57, TOR.fuss, 33, 1, 7); b.blit(kontur(p, LATTE[0]), 0, 0); if (!offen) b.rect(6, OBEN + o - 1, 5, 2, '#51455f').rect(6, OBEN + o + 18, 5, 2, '#51455f');
  grasfuss(b, 2, TOR.fuss + 1, 0); grasfuss(b, 55, TOR.fuss + 1, 1); return b;
}
export function torschatten(offen) { const b = new Blatt(80, TOR.h), c = '#173a46', y = TOR.fuss; for (const x of [0, 57]) b.poly([[x, y], [x + 7, y - 3], [x + 21, y - 1], [x + 19, y + 3], [x + 1, y + 2]], c, 95); if (offen) b.rect(13, y - 50, 9, 50, c, 95); else b.rect(6, y - 1, 52, 4, c, 95); for (let i = 0; i < b.px.length; i += 4) if (b.px[i + 3]) b.px.set([0x17, 0x3a, 0x46, 95], i); return b; }
