/** Vergleichsblatt der Porträtvarianten. Alles ganzzahlig vergrößert, Spielfigur unverändert aus assets/. */
import fs from 'node:fs';
import { png } from './pinsel.mjs';
import { bild } from './levke.mjs';
import { VARIANTEN } from './levke-portraets.mjs';
const T = { A: ['Natürlich', 'Halbprofil, ruhiges Lächeln,', 'mandelförmige Augen'], B: ['Herzlich', 'Blick nach vorn, offenes Lachen,', 'runde Wangen'], C: ['Markant', 'offene Stirn, schwere Lider,', 'harte Schatten, halbes Grinsen'], D: ['Klassisch', 'kleinerer Kopf, mehr Oberkörper,', 'schlichte Schatten, einfache Augen'] };
const uri = (i) => `data:image/png;base64,${png(i).toString('base64')}`, img = (i, x, y, k) => `<image x="${x}" y="${y}" width="${i.w * k}" height="${i.h * k}" href="${uri(i)}"/>`, box = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${f}" stroke="#6b3f28" stroke-width="4"/>`, t = (x, y, s, z = 17, g = 400) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${g}">${s}</text>`;
const A = [t(30, 50, 'Levke: vier Porträtvarianten', 30, 700)], S = bild('down'); fs.mkdirSync(new URL('./varianten/', import.meta.url), { recursive: true });
Object.entries(VARIANTEN).forEach(([k, f], i) => { const x = 30 + i * 420, P = f().fertig(); fs.writeFileSync(new URL(`./varianten/levke-${k}.png`, import.meta.url), png(P)); const n = new Set(); for (let q = 0; q < P.px.length; q += 4) if (P.px[q + 3]) n.add(P.px.readUInt32LE(q)); console.log(k, P.w, P.h, n.size, 'Farben');
  A.push(box(x, 74, 400, 400, '#dba468'), img(P, x + 8, 82, 4), t(x, 510, `${k}  ${T[k][0]}`, 24, 700), t(x, 538, T[k][1]), t(x, 560, T[k][2]), box(x, 582, 400, 212, '#8fbf68'), img(P, x + 24, 594, 2), img(S, x + 266, 640, 2)); });
A.push(t(30, 826, 'Unten: Porträt und unveränderte Spielfigur in derselben Pixelgröße'));
fs.writeFileSync(new URL('../docs/bilder/levke-varianten.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1720 850" width="1720" height="850" font-family="Segoe UI, sans-serif" fill="#3a2418"><style>image{image-rendering:pixelated}</style><rect width="100%" height="100%" fill="#fdf6e6"/>${A.join('')}</svg>`);
