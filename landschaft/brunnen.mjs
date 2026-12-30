/** Hofbrunnen, 2 Kacheln breit: runder Steinkranz mit Wasser, zwei Pfosten, Welle mit Kurbel, Eimer am Seil, rotes Schindeldach. (x, y) = Fuß Mitte. Den dunklen Umriss setzt geraet(). */
import { DACH as D, HOLZ as H, STEIN as S } from './farben.mjs';
import { hash } from './leinwand.mjs';
const W = ['#17406e', '#2c70ae', '#4c9ed6', '#a8e0f8'];
export function hofbrunnen(b, x, y) {
  y -= 2;
  // Hinterer Rand des Kranzes, Schacht, Wasser
  const rx = 15, ry = 5, top = y - 14;
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = (i / (rx + 0.4)) ** 2 + (j / (ry + 0.4)) ** 2; if (d > 1) continue; const e = (i / 11.4) ** 2 + (j / 2.9) ** 2; b.set(x + i, top + j, e > 1 ? ((i + 40) % 7 === 0 ? S[2] : S[j < 0 ? 5 : 4]) : j < -1 ? S[0] : j < 0 ? W[0] : (i > -6 && i < -1 && j === 1) || (i > 3 && i < 7 && j === 0) ? W[3] : W[j > 1 ? 2 : 1]); }
  // Mauer: drei Reihen Steine, Licht von links
  for (let i = -rx; i <= rx; i++) { const q = Math.round(Math.sqrt(1 - (i / (rx + 0.4)) ** 2) * ry); b.rect(x + i, top + q - 1, 1, 2, S[i > 8 ? 3 : 4]); for (let j = 1; j <= 10; j++) { const reihe = Math.floor((j - 1) / 4), stein = Math.floor((i + 40 + (reihe % 2) * 3) / 6), fuge = (j - 1) % 4 === 3 || (i + 40 + (reihe % 2) * 3) % 6 === 5, u = i / rx, hell = (u < -0.45 ? 4 : u > 0.5 ? 2 : 3) - (hash(stein, reihe, 77) > 0.7 ? 1 : 0) + ((j - 1) % 4 === 0 && u < 0.5 ? 1 : 0); b.set(x + i, top + q + j, fuge ? S[u > 0.5 ? 0 : 1] : S[Math.max(1, Math.min(5, hell))]); } }
  // Pfosten stehen seitlich im Kranz
  for (const k of [-14, 11]) b.rect(x + k, y - 38, 3, 25, (X, Y, i) => H[i === 0 ? 4 : i === 1 ? 3 : 1]);
  // Welle, Seil, Kurbel
  b.rect(x - 11, y - 29, 22, 3, (X, Y, i, j) => H[j === 0 ? 4 : j === 1 ? 2 : 1]); b.rect(x - 4, y - 30, 6, 5, (X, Y, i, j) => (j % 2 ? '#e8d4a0' : '#b89058')); b.rect(x + 14, y - 28, 3, 1, S[2]).rect(x + 16, y - 28, 1, 4, S[3]).rect(x + 15, y - 24, 3, 1, H[4]);
  b.rect(x - 1, y - 25, 1, 4, '#e8d4a0');
  // Eimer hängt über dem Wasser
  b.rect(x - 4, y - 21, 7, 1, S[3]).rect(x - 4, y - 20, 7, 6, (X, Y, i, j) => (j === 2 || j === 5 ? S[i > 4 ? 1 : 2] : i === 0 ? H[4] : i > 4 ? H[1] : i % 2 ? H[3] : H[2]));
  // Satteldach von vorn: vier Reihen Schindeln, oben Firstbalken
  for (let r = 0; r < 4; r++) { const w = 13 + r * 2, y0 = y - 50 + r * 4; b.rect(x - w, y0, w * 2 + 1, 4, (X, Y, i, j) => { const s = (i + (r % 2) * 3) % 6; return j === 3 ? D[1] : s === 5 ? D[1] : D[Math.min(5, (j === 0 ? 4 : 3) + (i < w * 0.5 && j === 0 ? 1 : 0) - (i > w * 1.5 ? 1 : 0))]; }); }
  b.rect(x - 13, y - 52, 27, 2, (X, Y, i, j) => H[j ? 2 : 4]);
}
