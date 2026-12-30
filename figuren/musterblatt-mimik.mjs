/** Mimik: Rohdatei assets/<name>-mimik.png (6 × 96 Pixel in einer Reihe), Beschreibung <name>-mimik.json, Musterblatt
 * docs/bilder/muster-<name>-mimik.svg, dazu die Prüfung. Bei einer ganzen Gruppe entsteht zusätzlich muster-mimik-gruppe-<n>.svg.
 * Aufruf: node figuren/musterblatt-mimik.mjs levke | <name> ... | <gruppe> */
import fs from 'node:fs';
import { png } from './pinsel.mjs';
import { PAL as LEVKE, neben } from './levke.mjs';
import { portrait as levke } from './levke-portraets.mjs';
import { GRUPPEN } from './namen.mjs';
import { REIHE as NAMEN, TITEL, zeichne } from './mimik.mjs';
const A = new URL('./assets/', import.meta.url), url = (i) => `data:image/png;base64,${png(i).toString('base64')}`;
const img = (i, x, y, k) => `<image x="${x}" y="${y}" width="${96 * k}" height="${96 * k}" href="${url(i)}"/>`, box = (x, y, b, h, f) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="6" fill="${f}" stroke="#6b3f28" stroke-width="4"/>`, t = (x, y, s, z = 17, g = 400) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${g}">${s}</text>`, O = '#dba468';
const svg = (n, b, h, S) => fs.writeFileSync(new URL(`../docs/bilder/${n}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}" font-family="Segoe UI, sans-serif" fill="#3a2418"><style>image{image-rendering:pixelated}</style><rect width="100%" height="100%" fill="#fdf6e6"/>${S.join('')}</svg>`);
const W = process.argv.slice(2), gruppe = GRUPPEN[W[0]], alle = []; let summe = 0;
for (const name of gruppe ?? W) {
const M = await import(`./${name}-mimik.mjs`), AUSDRUCK = M.AUSDRUCK, PAL = M.PAL ?? LEVKE, portrait = M.portrait ?? levke, voll = JSON.parse(fs.readFileSync(new URL(`${name}.json`, A), 'utf8')).name, R = NAMEN.map((n) => (M.mimik ? M.mimik(n) : zeichne(M.portrait, M.STELLEN, AUSDRUCK[n]))), stoff = R.map((p) => p.mat.slice()), L = R.map((p) => p.fertig()), basis = Math.max(0, NAMEN.findIndex((n) => AUSDRUCK[n]?.basis));
let fehler = 0; const T = (n, ok, d = '') => { if (!ok) fehler++; summe++; console.log(ok ? 'ok    ' : 'FEHLER', `${name}:`, n, d); }, roh = portrait(), GESICHT = new Set(['haut', 'weiss', 'auge', 'lippe', 'wange', 'haar', 'bart', 'mehl']), B = portrait().fertig(), farben = new Set(Object.values(PAL).flat());
const datei = fs.readFileSync(new URL(`${name}-portraet.png`, A)); T(`${TITEL[NAMEN[basis]]} ist das fertige Porträt`, L[basis].px.equals(B.px) && datei.equals(png(L[basis]))); T('Porträt nach dem Zeichnen unverändert', portrait().fertig().px.equals(B.px));
L.forEach((b, i) => {
  if (i === basis) return; let n = 0, l = 99, r = 0, o = 99, u = 0; const fremd = new Set(stoff[i].some((m, q) => !m !== !roh.mat[q]) ? ['Umriss'] : []), c = new Set(); for (let k = 0; k < b.px.length; k += 4) { if (b.px[k + 3]) c.add('#' + b.px.subarray(k, k + 3).toString('hex')); if (b.px.readUInt32LE(k) !== B.px.readUInt32LE(k)) { const q = k / 4, x = q % 96, y = Math.floor(q / 96); n++; if (roh.mat[q] && !GESICHT.has(roh.mat[q])) fremd.add(roh.mat[q]); l = Math.min(l, x); r = Math.max(r, x); o = Math.min(o, y); u = Math.max(u, y); } }
  T(`${TITEL[NAMEN[i]]}: nur im Gesicht geändert`, n > 60 && l >= 26 && r <= 64 && o >= 28 && u <= 76 && !fremd.size, `${n} Pixel, x ${l} bis ${r}, y ${o} bis ${u}${fremd.size ? ', fremd: ' + [...fremd].join(' ') : ''}`); T(`${TITEL[NAMEN[i]]}: nur Palettenfarben`, [...c].every((x) => farben.has(x)));
});
const paar = []; L.forEach((a, i) => L.slice(i + 1).forEach((b) => { let n = 0; for (let k = 0; k < a.px.length; k += 4) if (a.px.readUInt32LE(k) !== b.px.readUInt32LE(k)) n++; paar.push(n); })); T('alle Ausdrücke deutlich verschieden', Math.min(...paar) >= 60, `mindestens ${Math.min(...paar)} Pixel`);
if (fehler) process.exit(1);
fs.writeFileSync(new URL(`${name}-mimik.png`, A), png(neben(L))); fs.writeFileSync(new URL(`${name}-mimik.json`, A), JSON.stringify({ name: voll, datei: `${name}-mimik.png`, groesse: [96, 96], ausdruecke: NAMEN }, null, 2));
const info = NAMEN.map((n) => AUSDRUCK[n] ?? { titel: 'Freude (dein gewähltes Porträt)', wann: 'gute Laune, sie lacht zu laut' }), S = [t(30, 52, `${voll}, sechs Ausdrücke`, 30, 700)];
L.forEach((b, i) => { const x = 30 + (i % 3) * 520, y = 78 + Math.floor(i / 3) * 580; S.push(box(x, y, 496, 496, O), img(b, x + 8, y + 8, 5), t(x, y + 524, info[i].titel ?? TITEL[NAMEN[i]] + (i === basis ? ' (freigegebenes Porträt)' : ''), 21, 700), t(x, y + 548, info[i].wann)); });
S.push(t(30, 1272, 'So groß wie im Dialogfenster', 20, 700)); L.forEach((b, i) => S.push(box(30 + i * 260, 1290, 196, 196, O), img(b, 32 + i * 260, 1292, 2)));
svg(`muster-${name}-mimik`, 1596, 1510, S); alle.push({ voll, L });
}
if (gruppe) { const S = [t(30, 52, 'Mimik der Gruppe', 30, 700)]; NAMEN.forEach((n, i) => S.push(t(30 + i * 212, 92, TITEL[n], 18, 700))); alle.forEach(({ voll, L }, j) => { const y = 106 + j * 246; L.forEach((b, i) => S.push(box(30 + i * 212, y, 196, 196, O), img(b, 32 + i * 212, y + 2, 2))); S.push(t(30, y + 222, voll, 18, 700)); }); svg(`muster-mimik-gruppe-${W[0]}`, 1306, 110 + alle.length * 246, S); }
console.log(`${summe} Prüfungen ohne Fehler`);
