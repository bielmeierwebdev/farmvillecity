/** Bilder, die in jeder Jahreszeit gleich sind: Symbole, Nutzpflanzen, Tiere, Elfen, Möbel, Räume, Spielfigur. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { GRUND, FRISUREN, SCHNITTE, spieler } from '../../figuren/spieler.mjs';
import { png } from '../../figuren/pinsel.mjs';
import { brocken, geraet, MOEBEL } from '../../landschaft/geraete.mjs';
import { misch, STEIN } from '../../landschaft/farben.mjs';
import { Blatt, rgb } from '../../landschaft/leinwand.mjs';
import { PFLANZE, pflanze, SORTEN } from '../../landschaft/nutzpflanzen.mjs';
import { aufzug, BOEDEN, leiter, schacht, WAENDE } from '../../landschaft/raum.mjs';
import { symbol, werkzeug, zeichen, ZEICHEN } from '../../landschaft/symbole.mjs';
import { elfe, tierblatt, TIERE } from '../../landschaft/tiere.mjs';
import { CROPS, ITEMS, TOOL_COLORS, TOOLS, ZONES, item } from '../../packages/content/src/index.ts';
import { packen } from './blaetter.mjs';
const { PNG } = createRequire(import.meta.url)('pngjs'), out = process.argv[2], root = process.argv[3], zahl = (n) => [...Array(n).keys()];
// Symbole im Raster, 24 je Reihe. Die Oberfläche nutzt dieselbe Datei.
const S = {}; for (const i of ITEMS) S[i.id] = symbol(i.icon); for (const t of TOOLS) TOOL_COLORS.forEach((c, n) => (S[`${t}-${n}`] = werkzeug(t, c))); for (const z of Object.keys(ZEICHEN)) S[`z-${z}`] = zeichen(z);
const ids = Object.keys(S), sb = new Blatt(24 * 16, Math.ceil(ids.length / 24) * 16); ids.forEach((id, i) => sb.blit(S[id], (i % 24) * 16, Math.floor(i / 24) * 16)); fs.writeFileSync(path.join(out, 'symbole.png'), png(sb)); fs.writeFileSync(path.join(root, 'apps/client/src/game/symbole.json'), JSON.stringify({ reihe: 24, hoehe: sb.h / 16, ids: Object.fromEntries(ids.map((id, i) => [id, i])) }));
const D = {}, F = {}; const rein = (id, b, ox = b.w >> 1, oy = b.h - 1) => { D[id] = b; F[id] = [ox, oy]; };
for (const c of CROPS) { if (!SORTEN[c.id]) throw new Error(`Pflanzenbild fehlt: ${c.id}`); for (const s of zahl(6)) rein(`p-${c.id}-${s}`, pflanze(c.id, s), PFLANZE.ox, PFLANZE.oy); }
for (const k of Object.keys(TIERE)) { const [w, h] = TIERE[k], b = tierblatt(k); for (const r of zahl(3)) for (const f of zahl(4)) rein(`t-${k}-${r}-${f}`, b.teil(f * w, r * h, w, h)); } for (const i of zahl(24)) for (const f of [0, 1]) rein(`elfe-${i}-${f}`, elfe(i, f));
for (const k of Object.keys(MOEBEL)) rein(`m-${k}`, geraet(k, true, MOEBEL)); for (const [k, f] of Object.entries(BOEDEN)) rein(`b-${k}`, f(), 0, 0); for (const [k, f] of Object.entries(WAENDE)) rein(`w-${k}`, f(), 0, 0);
for (const z of ZONES) { const st = misch(z.floor, '#c8c0b8', 0.45); for (const o of new Set(['stein', ...z.ores.map((x) => x[0]), ...z.gems])) for (const v of [0, 1]) rein(`e-${z.id}-${o}-${v}`, brocken(st, o === 'stein' ? null : item(o).icon[1], v), 9, 16); } rein('leiter', leiter()); rein('schacht', schacht(), 9, 15); rein('aufzug', aufzug());
{ // Steinfigur: Liors eigene Figur in Grau
  const q = PNG.sync.read(fs.readFileSync(path.join(root, 'figuren/assets/lior-stehen.png'))), b = new Blatt(48, 72); for (let y = 0; y < 72; y++) for (let x = 0; x < 48; x++) { const o = (y * q.width + x) * 4; if (!q.data[o + 3]) continue; const l = q.data[o] * 0.3 + q.data[o + 1] * 0.55 + q.data[o + 2] * 0.15; b.set(x, y, STEIN[Math.min(5, Math.floor(Math.sqrt(l / 255) * 6))]); } rein('steinfigur', b, 24, 69); }
const { blatt, plaetze } = packen(D, 1536); fs.writeFileSync(path.join(out, 'fest.png'), png(blatt)); fs.writeFileSync(path.join(out, 'fest.json'), JSON.stringify({ frames: Object.fromEntries(Object.entries(plaetze).map(([k, [x, y, w, h]]) => [k, { frame: { x, y, w, h }, rotated: false, trimmed: false, sourceSize: { w, h }, spriteSourceSize: { x: 0, y: 0, w, h }, pivot: { x: F[k][0] / w, y: F[k][1] / h } }])), meta: { scale: '1', size: { w: blatt.w, h: blatt.h } } }));
// Spielfigur: 8 Laufbilder und 2 Standbilder, Reihen unten, oben, links, rechts
for (const f of FRISUREN) for (const s of SCHNITTE) { const m = spieler(f, s), b = new Blatt(480, 288); ['down', 'up', 'left', 'right'].forEach((d, r) => zahl(10).forEach((i) => { const q = i < 8 ? m(d, i) : m(d, -1, i === 9); for (let y = 0; y < 72; y++) Buffer.from(q.px).copy(b.px, ((r * 72 + y) * 480 + i * 48) * 4, y * 48 * 4, (y + 1) * 48 * 4); })); fs.writeFileSync(path.join(out, `spieler-${f}-${s}.png`), png(b)); }
fs.writeFileSync(path.join(root, 'apps/client/src/game/grundfarben.json'), JSON.stringify(Object.fromEntries(Object.entries(GRUND).map(([k, v]) => [k, v.map(rgb)]))));
console.log(`${ids.length} Symbole, ${Object.keys(D).length} feste Bilder (${blatt.w} x ${blatt.h}), ${FRISUREN.length * SCHNITTE.length} Spielfiguren`);
