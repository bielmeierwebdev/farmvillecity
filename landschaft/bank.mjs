/** Parkbank, 2 Kacheln breit: Lehne aus zwei Bohlen mit Luft dazwischen, Sitzfläche von oben gesehen, Armlehnen und Beine. (x, y) = Fuß Mitte. Den dunklen Umriss setzt geraet(). */
import { HOLZ as H } from './farben.mjs';
/** Bohle: eine Farbe je Zeile, dazu wenige lange Maserstriche [x, Zeile, Länge] */
const bohle = (b, x, y, w, F, strich) => { F.forEach((c, j) => b.rect(x, y + j, w, 1, c)); for (const [i, j, n] of strich) b.rect(x + i, y + j, n, 1, H[H.indexOf(F[j]) - 1]); };
export function bank(b, x, y) {
  const l = x - 16, r = x + 15;
  for (const i of [l + 5, r - 6]) b.rect(i, y - 9, 2, 6, H[1]).rect(i, y - 26, 2, 9, (X, Y, a) => H[a ? 1 : 2]); // hintere Beine, Pfosten der Lehne
  bohle(b, l + 2, y - 29, 28, [H[5], H[4], H[3], H[1]], [[4, 1, 5], [18, 1, 4], [11, 2, 4]]); b.rect(l + 7, y - 30, 18, 1, H[5]).rect(l + 7, y - 29, 18, 1, H[4]);
  bohle(b, l + 2, y - 22, 28, [H[4], H[3], H[3], H[1]], [[8, 1, 6], [20, 2, 4]]);
  bohle(b, l + 2, y - 17, 28, [H[4], H[4], H[2]], [[6, 1, 4], [19, 1, 5]]); bohle(b, l + 2, y - 14, 28, [H[5], H[4], H[4], H[3], H[1]], [[11, 1, 6], [4, 2, 3], [21, 2, 4]]);
  // Armlehne von oben, vorn die Stirnseite, darunter das Bein
  for (const i of [l - 1, r - 1]) b.rect(i, y - 21, 3, 7, (X, Y, a) => H[5 - a]).rect(i, y - 14, 3, 2, (X, Y, a) => H[a > 1 ? 1 : 2]).rect(i, y - 12, 3, 1, H[0]).rect(i, y - 11, 3, 11, (X, Y, a) => H[3 - a]);
  for (const i of [l + 2, r - 2]) b.rect(i, y - 21, 1, 12, H[0]); // Fuge zwischen Seitenteil und Bohlen
}
