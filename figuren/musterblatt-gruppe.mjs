/** Rohdateien und Musterblätter der Gruppe, Aufbau wie bei Levke. Bilder nur ganzzahlig vergrößert, SVG im Browser animiert.
 * Aufruf: node figuren/musterblatt-gruppe.mjs <gruppe> */
import fs from 'node:fs';
import { png } from './pinsel.mjs';
import { neben, unter, bild as levke } from './levke.mjs';
import { GRUPPEN } from './namen.mjs';
const nr = Number(process.argv[2] ?? 1), NAMEN = GRUPPEN[nr], N = NAMEN.length, B = 40 + N * 420;
const D = [['down', 'Vorne', 'unten'], ['up', 'Hinten', 'oben'], ['left', 'Links', 'links'], ['right', 'Rechts', 'rechts']], F = [...Array(8).keys()], out = new URL('./assets/', import.meta.url), G = '#8fbf68', O = '#dba468', w = (n, i) => fs.writeFileSync(new URL(n, out), png(i));
const url = (i) => `data:image/png;base64,${png(i).toString('base64')}`, img = (i, x, y, k) => `<image x="${x}" y="${y}" width="${i.w * k}" height="${i.h * k}" href="${url(i)}"/>`, box = (x, y, b, h, f) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="6" fill="${f}" stroke="#6b3f28" stroke-width="4"/>`, t = (x, y, s, z = 17, g = 400) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${g}">${s}</text>`;
const svg = (n, b, h, A) => fs.writeFileSync(new URL(`../docs/bilder/${n}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}" font-family="Segoe UI, sans-serif" fill="#3a2418"><style>image{image-rendering:pixelated}.w{animation:w .72s steps(8) infinite}@keyframes w{to{transform:translateX(-384px)}}</style><rect width="100%" height="100%" fill="#fdf6e6"/>${A.join('')}</svg>`);
const geht = (l, x, y, k) => `<svg x="${x}" y="${y}" width="${48 * k}" height="${72 * k}" viewBox="0 0 48 72"><g class="w">${img(l, 0, 0, 1)}</g></svg>`, alle = [];
for (const n of NAMEN) {
  const { FIGUR: C, bild } = await import(`./${n}.mjs`), P = C.portrait().fertig(), lauf = Object.fromEntries(D.map(([d]) => [d, neben(F.map((f) => bild(d, f)))])), A = []; alle.push({ C, P, bild, lauf });
  w(`${n}-portraet.png`, P); w(`${n}-laufen.png`, unter(D.map(([d]) => lauf[d]))); w(`${n}-stehen.png`, unter(D.map(([d]) => neben([bild(d, -1), bild(d, -1, true)]))));
  fs.writeFileSync(new URL(`${n}.json`, out), JSON.stringify({ name: C.name, rahmen: [48, 72], fuss: [24, 69], reihen: D.map(([d]) => d), laufen: { datei: `${n}-laufen.png`, bilder: 8, ms: 90 }, stehen: { datei: `${n}-stehen.png`, bilder: ['offen', 'blinzeln'] }, portraet: { datei: `${n}-portraet.png`, groesse: [96, 96] }, palette: C.pal }, null, 2));
  A.push(t(30, 52, `${C.name}, ${C.beruf}`, 30, 700), box(30, 78, 496, 496, O), img(P, 38, 86, 5), t(30, 602, 'Porträt, 96 × 96 Pixel'), box(546, 78, 320, 496, G), img(bild('down', -1), 562, 108, 6), t(546, 602, 'Ganzkörperfigur, 48 × 72 Pixel'));
  A.push(box(886, 78, 684, 240, G), ...D.map(([d], i) => geht(lauf[d], 912 + i * 160, 90, 3)), t(886, 346, 'Laufen (im Browser animiert)'), box(886, 366, 684, 208, '#f6dfae'), box(898, 372, 196, 196, O), img(P, 900, 374, 2), t(1116, 410, C.kurz, 22, 700), ...C.satz.map((z, i) => t(1116, 448 + i * 30, (i ? '' : '„') + z + (i === C.satz.length - 1 ? '“' : ''), 20)), t(886, 602, 'So sähe das Dialogfenster aus'));
  D.forEach(([d, l], i) => { const x = 30 + i * 390; A.push(box(x, 640, 370, 312, G), img(bild(d, -1), x + 89, 652, 4), t(x, 980, l)); }); D.forEach(([d, , r], i) => { const x = 30 + (i % 2) * 780, y = 1016 + Math.floor(i / 2) * 206; A.push(box(x, y, 760, 156, G), img(lauf[d], x - 4, y + 6, 2), t(x, y + 182, `Laufen nach ${r}, 8 Bilder`)); });
  svg(`muster-${n}`, 1600, 1436, A);
}
// Gruppenblatt: alle zusammen, Levke als Vorlage zum Vergleich
const A = [t(30, 52, `${['Erste', 'Zweite', 'Dritte', 'Vierte'][nr - 1]} Gruppe: ${alle.slice(0, -1).map((a) => a.C.kurz).join(', ')} und ${alle.at(-1).C.kurz}`, 30, 700)]; alle.forEach(({ C, P, bild, lauf }, i) => { const x = 30 + i * 420; A.push(box(x, 78, 400, 400, O), img(P, x + 8, 86, 4), t(x, 510, C.name, 22, 700), t(x, 536, C.beruf), box(x, 556, 400, 236, G), img(bild('down', -1), x + 24, 566, 3), geht(lauf.down, x + 128, 566, 3), geht(lauf.left, x + 240, 566, 3)); });
const S = Math.floor((B - 95) / (N + 1)); A.push(t(30, 838, 'Mit Levke im selben Maßstab wie im Spiel', 20, 700), box(30, 856, B - 60, 168, G)); [levke, ...alle.map((a) => a.bild)].forEach((b, i) => A.push(img(b('down', -1), 60 + i * S, 868, 2), img(b('left', 0), 160 + i * S, 868, 2), img(b('up', -1), 260 + i * S, 868, 2))); svg(`muster-gruppe-${nr}`, B, 1050, A);
