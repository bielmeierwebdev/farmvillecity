/** Kleine Dinge für den Marktplatz: Blumenkübel, Fass mit Kisten, Handkarren. (x, y) = Fuß Mitte. Den dunklen Umriss setzt geraet(). */
import { HOLZ as H, JAHR, LAUB, misch, rampe, STEIN as S } from './farben.mjs';
import { hash } from './leinwand.mjs';
const L = LAUB.busch;
/** Blüte aus fünf Pixeln mit heller Mitte */
const bluete = (b, x, y, c) => { const F = rampe(c); b.stamp(x - 2, y - 2, ['.hh.', 'hygm', 'mggm', '.dd.'], JAHR === 'winter' ? { g: '#e83848', y: '#ff98a0', m: '#e83848' } : { h: misch(c, '#ffffff', 0.18), m: c, g: '#ffd840', y: '#fff4a0', d: misch(c, '#401040', 0.35) }); };
/** Laubpolster mit Licht von links oben */
const polster = (b, x, y, rx, ry, s) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const r = (i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2; if (r > 1 - hash(i + 40, j + 40, s) * 0.18) continue; const l = -i / rx * 0.5 - j / ry + (hash((x + i) >> 1, (y + j) >> 1, s) - 0.5) * 1.1; b.set(x + i, y + j, L[l > 0.75 ? 4 : l > 0 ? 3 : l > -0.7 ? 2 : 1]); } };
export const kuebel = (farben) => (b, x, y) => {
  // Holzkübel aus Dauben, zwei Eisenreifen, oben offen
  for (let j = 0; j < 11; j++) { const w = 9 - Math.floor(j / 5); for (let i = -w; i <= w; i++) { const reif = j === 3 || j === 8, daube = (i + 20) % 4 === 3; b.set(x + i, y - 11 + j, reif ? S[i < -3 ? 4 : i > 4 ? 1 : 2] : daube ? H[1] : H[i < -4 ? 4 : i > 4 ? 2 : 3]); } }
  b.rect(x - 10, y - 13, 21, 2, (X, Y, i, j) => H[j ? 3 : 5]);
  polster(b, x, y - 17, 10, 6, 5); polster(b, x - 1, y - 22, 6, 4, 9);
  [[-6, -19], [-1, -16], [5, -18], [-3, -24], [2, -21], [-8, -14], [9, -14], [3, -13], [-4, -12]].forEach(([i, j], k) => bluete(b, x + i, y + j, farben[k % farben.length]));
};
const kiste = (b, x, y, w, h) => { b.rect(x, y, w, h, (X, Y, i, j) => (j % 5 === 4 ? H[0] : i < 2 || i >= w - 2 ? H[i < 2 ? 4 : 1] : H[j % 5 === 0 ? 4 : 3])); for (const i of [3, w - 5]) for (let j = 1; j < h; j += 5) b.set(x + i, y + j, S[4]); };
export function vorrat(b, x, y) {
  // Fass links hinten, daneben eine Kiste Äpfel, davor eine kleine Kiste Rüben
  const fx = x - 9; for (let j = 0; j < 22; j++) { const w = 7 + Math.round(Math.sin((j / 21) * Math.PI) * 1.4); for (let i = -w; i <= w; i++) { const reif = j === 4 || j === 5 || j === 16 || j === 17; b.set(fx + i, y - 23 + j, reif ? S[i < -3 ? 4 : i > 4 ? 1 : 2] : (i + 24) % 4 === 3 ? H[1] : H[i < -4 ? 4 : i > 3 ? 2 : 3]); } }
  for (let j = -2; j <= 1; j++) for (let i = -7; i <= 7; i++) if ((i / 7.4) ** 2 + (j / 2.3) ** 2 < 1) b.set(fx + i, y - 23 + j, (i / 5.6) ** 2 + (j / 1.4) ** 2 < 1 ? H[(i + 21) % 3 ? 3 : 2] : H[5]);
  kiste(b, x + 1, y - 14, 17, 14); b.rect(x + 2, y - 16, 15, 3, H[0]);
  const apfel = (X, Y, c) => { const F = rampe(c); b.stamp(X, Y, ['.mm.', 'hmmd', 'mmmd', '.dd.'], { h: F[4], m: F[2], d: F[1] }).set(X + 2, Y - 1, H[1]); };
  [[2, -19, '#d83c34'], [6, -19, '#e8a030'], [10, -19, '#d83c34'], [13, -18, '#d83c34'], [4, -22, '#d83c34'], [8, -22, '#d83c34'], [11, -21, '#e8a030']].forEach(([i, j, c]) => apfel(x + i, y + j, c));
}
export function handkarren(b, x, y) {
  const rad = (X, Y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; if (d > r - 1.8) b.set(X + i, Y + j, i + j < 0 ? H[3] : H[1]); else if (d < 1.6) b.set(X + i, Y + j, S[3]); else if (!i || !j || Math.abs(Math.abs(i) - Math.abs(j)) < 0.5) b.set(X + i, Y + j, H[2]); else b.set(X + i, Y + j, '#5c3424'); } };
  // Deichsel und Stütze
  b.line(x + 11, y - 12, x + 23, y - 17, H[3], 2, 2).rect(x + 21, y - 19, 3, 3, H[5]); b.rect(x + 11, y - 9, 3, 9, (X, Y, i) => H[i ? 1 : 3]);
  // Heu und Kürbisse über dem Rand
  for (let j = 0; j < 9; j++) { const w = 7 + Math.round(Math.sqrt(j) * 3.2); for (let i = -w; i <= w; i++) { const k = hash(i + 30, (j + i) >> 1, 12); b.set(x - 4 + i, y - 28 + j, k > 0.72 ? '#fff0a0' : k > 0.34 ? '#f4cc54' : i > w * 0.4 || k < 0.1 ? '#a8742c' : '#d8a03c'); } }
  const kuerbis = (X, Y) => { const F = rampe('#f08828'); for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) if ((i / 6.3) ** 2 + (j / 4.4) ** 2 < 1) b.set(X + i, Y + j, (Math.abs(i) === 2 && j > -3) || Math.abs(i) === 5 ? F[1] : j < -1 && i > -5 && i < -1 ? '#fcc070' : j < 0 && i < 2 ? '#fc9c3c' : i > 3 || j > 2 ? '#d86c1c' : '#f08828'); b.rect(X - 1, Y - 6, 2, 3, '#4c8c34').set(X + 1, Y - 7, '#4c8c34'); };
  kuerbis(x - 11, y - 24); kuerbis(x + 3, y - 23);
  // Bordwand aus drei Brettern, Eckpfosten
  b.rect(x - 20, y - 18, 33, 11, (X, Y, i, j) => (j % 4 === 3 ? H[0] : i % 11 === 10 ? H[1] : H[j % 4 === 0 ? 4 : 3])); for (const i of [-21, 11]) b.rect(x + i, y - 20, 3, 14, (X, Y, a, j) => H[j === 0 ? 5 : a === 0 ? 4 : a === 1 ? 3 : 1]);
  rad(x - 9, y - 7, 7);
}
