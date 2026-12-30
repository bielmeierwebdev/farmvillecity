/**
 * Acker: Er wird Feld für Feld gehackt und gegossen. Deshalb zählt hier, welche der vier Nachbarn auch Acker sind
 * (1 = oben, 2 = rechts, 4 = unten, 8 = links). Nass und gedüngt liegen als eigene Lagen darauf.
 */
import { T } from './boden.mjs';
import { KRUME, NASS, STEIN } from './farben.mjs';
import { Blatt, hash } from './leinwand.mjs';
function feldrand(mask, x, y, r) { const o = [mask & 1 ? 99 : y, mask & 2 ? 99 : T - x, mask & 4 ? 99 : T - y, mask & 8 ? 99 : x]; let d = Math.min(...o); for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) if (o[a] < r && o[b] < r) d = Math.min(d, r - Math.hypot(r - o[a], r - o[b])); return { d, oben: o[0] <= d + 0.5 }; }
function flaeche(mask, px, py, F, ab, r) {
  const b = new Blatt(T, T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const { d, oben } = feldrand(mask, x + 0.5, y + 0.5, r), e = d - ab; if (e < 0) continue; b.set(x, y, e < 1 ? F[oben ? 0 : 1] : e < 2 ? F[oben ? 1 : 2] : F[3]); }
  // Hackspuren: kurze dunkle Kerben mit heller Kante, jede Kachel etwas anders. Alles bleibt innerhalb des Feldes.
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const h = (s) => hash(px * 2 + i, py * 3 + j, s), x = 2 + i * 7 + Math.floor(h(724) * 3), y = 3 + j * 4 + Math.floor(h(725) * 2), k = h(726); if (feldrand(mask, x + 1, y + 1, r).d < 2.5) continue; b.stamp(x, y, k > 0.66 ? ['dddd', '.lll'] : k > 0.33 ? ['ddd', 'll.'] : ['.h.', 'ddm'], { d: F[2], l: F[4], h: F[5], m: F[2] }); }
  return b;
}
export const acker = (mask, px, py) => flaeche(mask, px, py, KRUME, 0, 3);
/** Nasse Erde: `mask` zählt nur nasse Nachbarn, rundherum bleibt ein trockener Saum */
export const nass = (mask, px, py) => flaeche(mask, px, py, NASS, 1, 4);
/** Mulde unter einer Pflanze */
export function mulde(feucht) { const F = feucht ? NASS : KRUME; return new Blatt(T, T).stamp(2, 9, ['..aaaaaaaa..', '.abbbbbbbba.', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '..bbbbbbbb..'], { a: F[1], b: F[2] }); }
/** Dünger: Körner und Strohhalme, vier Streuungen */
export const duenger = () => [0, 1, 2, 3].map((s) => { const b = new Blatt(T, T); for (let i = 0; i < 7; i++) { const k = hash(i, s, 312); b.stamp(2 + Math.floor(hash(i, s, 310) * 11), 2 + Math.floor(hash(i, s, 311) * 11), k > 0.6 ? ['.a', 'b.'] : ['c', 'd'], { a: '#ffe07a', b: '#c98a2c', c: STEIN[5], d: KRUME[1] }); } return b; });
