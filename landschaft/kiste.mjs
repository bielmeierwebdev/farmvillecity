/** Verkaufskiste, 2 Kacheln breit. Zu: Bohlendeckel mit Eisenbändern. Offen: voll mit Ernte, sobald etwas zum Verkauf darin liegt. (x, y) = Fuß Mitte. */
import { HOLZ as H, STEIN as E } from './farben.mjs';
const MUENZE = ['...KKKKK...', '.KKggggoKK.', '.KgyyyyyoK.', 'KgyyhhoyyoK', 'KgyhyyyoyoK', 'KgyhyyyoyoK', 'KgyhyyyoyoK', 'KgyyoooyyoK', '.KoyyyyyoK.', '.KKooooKKK.', '...KKKKK...'];
const GOLD = { K: '#6a3410', g: '#fff0a0', y: '#f8c83c', h: '#fff8d0', o: '#c87c1c' };
const TOMATE = ['...gG...', '.rrgGrr.', 'rhRRRRRd', 'rhRRRRRd', 'rRRRRRRd', '.dRRRRd.'], RUEBE = ['.g.gG.g.', '..gGGg..', '.vwwwwv.', 'vwwwwwwv', 'vwwwwwpv', '.ppwwpp.'], KOHL = ['..llgg..', '.lLLlgG.', 'lLLlgggG', 'lLlgGggG', 'glgGgggG', '.gGgggG.'], MOEHRE = ['gG..', '.gGg', 'oOOm', 'oOOm', '.oOm', '.oOm'], MAIS = ['..yY..', '.yYyY.', '.YyYy.', 'gyYyYG', 'gGYyGG', '.gGGG.'];
const FRUCHT = { g: '#58b048', G: '#2c7838', r: '#f0604c', R: '#dc3830', h: '#ffb0a0', d: '#94202c', w: '#fff4f0', v: '#d86cb0', p: '#a84488', l: '#a8dc60', L: '#d8f498', o: '#f0a040', O: '#f07c20', m: '#b84c18', y: '#ffe468', Y: '#f0b028' };
export function verkaufskiste(b, x, y, voll) {
  const l = x - 16, r = x + 15, bohle = (X, Y, i, j) => { const n = j % 5; return n === 4 ? H[1] : n === 0 ? H[4] : (i * 7 + ((j / 5) | 0) * 13) % 17 < 2 ? H[2] : H[3]; };
  if (voll) { // Deckel steht hinten offen, davor liegt die Ernte im Stroh
    b.rect(l + 1, y - 33, 30, 13, (X, Y, i, j) => (j === 0 ? H[4] : j % 4 === 3 ? H[0] : j % 4 === 0 ? H[2] : H[1])); for (const i of [l + 5, r - 7]) b.rect(i, y - 33, 3, 13, (X, Y, a) => E[a === 0 ? 2 : 1]).set(i + 1, y - 31, E[4]).set(i + 1, y - 25, E[4]);
    b.rect(l + 1, y - 21, 30, 6, '#3a1418'); for (let i = 0; i < 28; i++) b.rect(l + 2 + i, y - 18 - ((i * 5) % 3), 1, 5, ['#f8d470', '#d8a038', '#b07828'][(i * 7) % 3]);
    b.stamp(l + 11, y - 25, MAIS, FRUCHT).stamp(l + 20, y - 25, KOHL, FRUCHT).stamp(l + 3, y - 23, RUEBE, FRUCHT).stamp(l + 15, y - 22, TOMATE, FRUCHT).stamp(l + 11, y - 21, MOEHRE, FRUCHT).stamp(l + 23, y - 21, TOMATE, FRUCHT);
  } else { // leicht gewölbter Deckel, von oben gesehen
    b.rect(l + 1, y - 27, 30, 1, H[5]).rect(l, y - 26, 32, 10, (X, Y, i, j) => (j === 9 ? H[1] : j === 3 || j === 6 ? H[2] : j === 0 ? H[5] : (i * 5 + ((j / 3) | 0) * 11) % 19 < 2 ? H[3] : H[4])); b.rect(l, y - 25, 1, 8, H[5]).rect(r, y - 25, 1, 9, H[2]);
    for (const i of [l + 5, r - 7]) b.rect(i, y - 27, 3, 11, (X, Y, a, j) => E[j === 0 ? 4 : a === 0 ? 3 : a === 1 ? 2 : 1]).set(i + 1, y - 24, E[5]).set(i + 1, y - 19, E[5]);
  }
  // Vorderseite: Bohlen, Eckpfosten, Eisenbänder, dunkler Schatten unter dem Rand
  b.rect(l + 1, y - 15, 30, 15, bohle).rect(l, y - 16, 32, 2, (X, Y, i, j) => (j ? H[2] : H[5])).rect(l + 1, y - 14, 30, 1, H[1]);
  for (const [i, s] of [[l, 0], [r - 3, 1]]) b.rect(i, y - 14, 4, 14, (X, Y, a, j) => (a === 0 ? H[s ? 2 : 5] : a === 3 ? H[1] : H[s ? 3 : 4]));
  for (const i of [l + 5, r - 7]) b.rect(i, y - 14, 3, 14, (X, Y, a) => E[a === 0 ? 3 : a === 1 ? 2 : 1]).set(i + 1, y - 11, E[5]).set(i + 1, y - 3, E[5]);
  for (const [i, s] of [[l, 1], [r, -1]]) b.rect(s > 0 ? i : i - 4, y - 2, 5, 2, (X, Y, a, j) => E[j ? 1 : 3]).rect(s > 0 ? i : i - 1, y - 5, 2, 3, E[2]);
  // Münzschild in der Mitte
  b.rect(x - 5, y - 12, 11, 10, H[1]).stamp(x - 6, y - 13, MUENZE, GOLD);
}
