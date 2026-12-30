/** Musterblatt und Rohdateien. Alle Bilder nur ganzzahlig vergrößert. Das SVG ist im Browser animiert, das PNG ist ein Standbild. */
import fs from 'node:fs';
import { png } from './pinsel.mjs';
import { PAL, bild, neben, unter } from './levke.mjs';
import { portrait } from './levke-portraets.mjs';
const D = [['down', 'Vorne'], ['up', 'Hinten'], ['left', 'Links'], ['right', 'Rechts']], F = [...Array(8).keys()], P = portrait().fertig(), lauf = Object.fromEntries(D.map(([d]) => [d, neben(F.map((f) => bild(d, f)))]));
const out = new URL('./assets/', import.meta.url); fs.mkdirSync(out, { recursive: true }); const w = (n, i) => fs.writeFileSync(new URL(n, out), png(i));
w('levke-portraet.png', P); w('levke-laufen.png', unter(D.map(([d]) => lauf[d]))); w('levke-stehen.png', unter(D.map(([d]) => neben([bild(d, -1), bild(d, -1, true)]))));
fs.writeFileSync(new URL('levke.json', out), JSON.stringify({ name: 'Levke Harmsen', rahmen: [48, 72], fuss: [24, 69], reihen: D.map(([d]) => d), laufen: { datei: 'levke-laufen.png', bilder: 8, ms: 90 }, stehen: { datei: 'levke-stehen.png', bilder: ['offen', 'blinzeln'] }, portraet: { datei: 'levke-portraet.png', groesse: [96, 96] }, palette: PAL }, null, 2));
const url = (i) => `data:image/png;base64,${png(i).toString('base64')}`, img = (i, x, y, k) => `<image x="${x}" y="${y}" width="${i.w * k}" height="${i.h * k}" href="${url(i)}"/>`, box = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${f}" stroke="#6b3f28" stroke-width="4"/>`, t = (x, y, s, z = 17, g = 400) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${g}">${s}</text>`, G = '#8fbf68', O = '#dba468';
const A = [];
A.push(t(30, 52, 'Levke Harmsen, Bootsbauerin', 30, 700), t(470, 52, 'Mustercharakter, Porträt B', 19));
A.push(box(30, 78, 496, 496, O), img(P, 38, 86, 5), t(30, 602, 'Porträt, 96 × 96 Pixel'), box(546, 78, 320, 496, G), img(bild('down'), 562, 108, 6), t(546, 602, 'Ganzkörperfigur, 48 × 72 Pixel'));
A.push(box(886, 78, 684, 240, G), ...D.map(([d], i) => `<svg x="${912 + i * 160}" y="90" width="144" height="216" viewBox="0 0 48 72"><g class="w">${img(lauf[d], 0, 0, 1)}</g></svg>`), t(886, 346, 'Laufen (im Browser animiert)'));
A.push(box(886, 366, 684, 208, '#f6dfae'), box(898, 372, 196, 196, O), img(P, 900, 374, 2), t(1116, 410, 'Levke', 22, 700), t(1116, 448, '„Moin! Fass mal mit an. Der Kahn', 20), t(1116, 478, 'muss heute noch ins Wasser, sonst', 20), t(1116, 508, 'schimpft Opa Henk bis zum Abendbrot.“', 20), t(886, 602, 'So sähe das Dialogfenster aus'));
D.forEach(([d, n], i) => { const x = 30 + i * 390; A.push(box(x, 640, 370, 312, G), img(bild(d), x + 89, 652, 4), t(x, 980, n)); });
D.forEach(([d, n], i) => { const x = 30 + (i % 2) * 780, y = 1016 + Math.floor(i / 2) * 206; A.push(box(x, y, 760, 156, G), img(neben(F.map((f) => bild(d, f))), x - 4, y + 6, 2), t(x, y + 182, `Laufen ${n === 'Vorne' ? 'nach unten' : n === 'Hinten' ? 'nach oben' : n === 'Links' ? 'nach links' : 'nach rechts'}, 8 Bilder`)); });
Object.entries({ Haut: 'haut', Haar: 'haar', 'Tuch und Stiefel': 'tuch', Pullover: 'pulli', Latzhose: 'latz', Lappen: 'stoff', Augen: 'auge' }).forEach(([n, k], i) => { const x = 30 + i * 222; A.push(t(x, 1452, n), ...PAL[k].map((c, j) => `<rect x="${x + j * 33}" y="1462" width="33" height="34" fill="${c}"/>`)); });
fs.writeFileSync(new URL('../docs/bilder/muster-levke.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1520" width="1600" height="1520" font-family="Segoe UI, sans-serif" fill="#3a2418"><style>image{image-rendering:pixelated}.w{animation:w .72s steps(8) infinite}@keyframes w{to{transform:translateX(-384px)}}</style><rect width="100%" height="100%" fill="#fdf6e6"/>${A.join('')}</svg>`);
