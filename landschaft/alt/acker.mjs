/**
 * Acker: Anders als Wege wird er Feld für Feld gehackt und gegossen. Deshalb zählt hier, welche der vier Nachbarn
 * auch Acker sind (1 = oben, 2 = rechts, 4 = unten, 8 = links). Nass und gedüngt liegen als eigene Lagen darauf.
 */
import { GRAS, halme, P, saum, STEIN, T } from './boden.mjs';
import { Blatt, hash, rausch, zellen } from '../leinwand.mjs';

export const KRUME = ['#4a2836', '#66393d', '#805046', '#9a6850', '#b27e59', '#cc9d70'];
export const NASS = ['#2f1d37', '#40283e', '#533546', '#67454e', '#7c5a5b', '#9088a4'];
const mod = (a, b) => ((a % b) + b) % b;
/** Abstand zum nächsten offenen Rand und seine Richtung nach innen; offene Ecken sind rund */
export function feldrand(mask, x, y, r = 7) {
  const o = [mask & 1 ? 99 : y, mask & 2 ? 99 : T - x, mask & 4 ? 99 : T - y, mask & 8 ? 99 : x], N = [[0, 1], [-1, 0], [0, -1], [1, 0]], i = o.indexOf(Math.min(...o)); let d = o[i], n = N[i];
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) if (o[a] < r && o[b] < r) { const l = Math.hypot(r - o[a], r - o[b]); d = r - l; n = [(N[a][0] * (r - o[a]) + N[b][0] * (r - o[b])) / (l || 1), (N[a][1] * (r - o[a]) + N[b][1] * (r - o[b])) / (l || 1)]; }
  return { d, nx: n[0], ny: n[1] };
}
/** Aufgeworfene Dämme quer zum Blick, drei je Feld: weich gerundet, mit Krümeln und einzelnen Schollen statt Maserung */
const REIHE = P / 12;
function furche(wx, wy, F) {
  const w = (rausch(wx, wy, 16, 300) - 0.5) * 4 + (rausch(wx, wy, 8, 308) - 0.5) * 2.4, v = mod(wy + 0.5 + w, REIHE) / REIHE; // 0 = Furche, 0.35 = Kamm
  const k = zellen(wx, wy, 8, 8, 301, { jitter: 1 }), q = Math.hypot(k.dx * 0.85, k.dy * 1.15), r = 1.2 + k.id * 1.7;
  if (k.id > 0.66 && v > 0.12 && v < 0.85) { if (q < r) return k.dy + k.dx * 0.7 < -0.5 ? F[5] : k.dy + k.dx * 0.5 > 0.9 ? F[2] : F[4]; if (q < r + 1.1 && k.dy > 0) return F[1]; }
  const korn = (rausch(wx, wy, 4, 302) - 0.5) * 1.5 + (hash(mod(wx, P), mod(wy, P), 307) - 0.5) * 0.5, h = v < 0.35 ? v / 0.35 : 1 - (v - 0.35) / 0.65, l = 0.9 + h * 2.7 - (v > 0.6 ? 0.35 : 0) + korn;
  return F[Math.max(l < 0.9 && v > 0.12 && v < 0.9 ? 1 : 0, Math.min(4, Math.floor(l)))];
}
export function acker(mask, px, py) {
  const b = new Blatt(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const wx = px * T + x, wy = py * T + y, { d, nx, ny } = feldrand(mask, x + 0.5, y + 0.5), e = d - 2.6 + (rausch(wx, wy, 8, 303) - 0.5) * 2 - (halme(mod(wx, P), 304) * Math.abs(ny) + halme(mod(wy, P), 305) * Math.abs(nx)) * 0.45;
    if (e < 0) { b.set(x, y, saum(e, ny, wx, wy)); continue; }
    const tief = 1.2 + Math.max(0, ny) * 1.8 + Math.max(0, nx); b.set(x, y, e < tief ? KRUME[ny > 0.3 || nx > 0.3 ? 0 : 1] : e < tief + 1.2 ? KRUME[2] : furche(wx, wy, KRUME));
  }
  return b;
}
/** Nasse Erde. `mask` zählt nur die nassen Nachbarn, `feld` die Ackernachbarn: Am Feldrand bleibt die trockene Kante stehen. */
export function nass(mask, px, py) {
  const b = new Blatt(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const wx = px * T + x, wy = py * T + y, { d } = feldrand(mask, x + 0.5, y + 0.5, 9), e = d - 4.4 + (rausch(wx, wy, 8, 306) - 0.5) * 3; if (e < 0) continue; const c = furche(wx, wy, NASS); b.set(x, y, e < 1.2 ? NASS[3] : c); }
  return b;
}
/** Dünger: Körner und Strohhalme, vier Streuungen */
export function duenger() {
  return [0, 1, 2, 3].map((s) => { const b = new Blatt(T, T); for (let i = 0; i < 13; i++) { const x = 5 + Math.floor(hash(i, s, 310) * 21), y = 5 + Math.floor(hash(i, s, 311) * 21), k = hash(i, s, 312); if (k > 0.6) b.stamp(x, y, k > 0.8 ? ['..a', '.a.', 'b..'] : ['aa.', '..b'], { a: '#ecd07e', b: '#c39a4e' }); else b.stamp(x, y, ['ab', 'cc'], { a: '#f3ecd0', b: STEIN[4], c: KRUME[0] }); } return b; });
}
