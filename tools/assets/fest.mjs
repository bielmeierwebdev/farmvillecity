/** Bilder, die in jeder Jahreszeit gleich sind: Symbole, Nutzpflanzen, Tiere, Elfen, Möbel, Räume, Spielfigur. */
import fs from 'node:fs';
import path from 'node:path';
import { BEWOHNER, bogen } from '../../figuren/grob/bogen.mjs';
import { FOLGE, haende, SCHICHTEN, START, stufen, teilbogen } from '../../figuren/grob/spieler.mjs';
import { SPALTEN } from '../../figuren/grob/haltungen.mjs';
import { KINDERFRISUREN, kinderbogen, krabbelbogen, saeugling } from '../../figuren/grob/kinder.mjs';
import { png } from '../../figuren/pinsel.mjs';
import { brocken } from '../../landschaft/geraete.mjs';
import { misch, STEIN } from '../../landschaft/farben.mjs';
import { bluete } from '../../landschaft/pflanzen.mjs';
import { Blatt, rgb } from '../../landschaft/leinwand.mjs';
import { PFLANZE, pflanze, SORTEN } from '../../landschaft/nutzpflanzen.mjs';
import { aufzug, BOEDEN, leiter, schacht, WAENDE } from '../../landschaft/raum.mjs';
import { symbol, werkzeug, zeichen, ZEICHEN } from '../../landschaft/symbole.mjs';
import { fuss, raumbild, stueck, wandstueck } from '../../landschaft/raumbild.mjs';
import { PFERD, pferdblatt } from '../../landschaft/pferd.mjs';
import { elfe, glitzer, tierblatt, TIERE } from '../../landschaft/tiere.mjs';
import { WILDTIERE } from '../../landschaft/wildtiere.mjs';
import { CROPS, furnKind, homeArts, isFixed, isHome, ITEMS, LOOKS, NPCS, ROOMS, TOOL_COLORS, TOOLS, ZONES, item } from '../../packages/content/src/index.ts';
import { packen } from './blaetter.mjs';
const out = process.argv[2], root = process.argv[3], zahl = (n) => [...Array(n).keys()];
// Symbole im Raster, 24 je Reihe. Die Oberfläche nutzt dieselbe Datei.
const S = {}; for (const i of ITEMS) S[i.id] = symbol(i.icon); for (const t of TOOLS) TOOL_COLORS.forEach((c, n) => (S[`${t}-${n}`] = werkzeug(t, c))); for (const z of Object.keys(ZEICHEN)) S[`z-${z}`] = zeichen(z);
const ids = Object.keys(S), sb = new Blatt(24 * 16, Math.ceil(ids.length / 24) * 16); ids.forEach((id, i) => sb.blit(S[id], (i % 24) * 16, Math.floor(i / 24) * 16)); fs.writeFileSync(path.join(out, 'symbole.png'), png(sb)); fs.writeFileSync(path.join(root, 'apps/client/src/game/symbole.json'), JSON.stringify({ reihe: 24, hoehe: sb.h / 16, ids: Object.fromEntries(ids.map((id, i) => [id, i])) }));
let D = {}, F = {}; const rein = (id, b, ox = b.w >> 1, oy = b.h - 1) => { D[id] = b; F[id] = [ox, oy]; };
const sichern = (name, breite) => { const { blatt, plaetze } = packen(D, breite); fs.writeFileSync(path.join(out, `${name}.png`), png(blatt)); fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify({ frames: Object.fromEntries(Object.entries(plaetze).map(([k, [x, y, w, h]]) => [k, { frame: { x, y, w, h }, rotated: false, trimmed: false, sourceSize: { w, h }, spriteSourceSize: { x: 0, y: 0, w, h }, pivot: { x: F[k][0] / w, y: F[k][1] / h } }])), meta: { scale: '1', size: { w: blatt.w, h: blatt.h } } })); console.log(`${name}: ${Object.keys(D).length} Bilder (${blatt.w} x ${blatt.h})`); D = {}; F = {}; };
// Innenräume: fertige Raumbilder und dazu jedes Möbel, das darin vorkommt
for (const r of ROOMS) { rein(`r-${r.id}`, raumbild(isHome(r.id) ? { ...r, furn: r.furn.filter(isFixed) } : r), 0, 0); for (const f of r.furn) if (!f.flat) rein(`m-${f.art}`, stueck(f.art)); } for (const k of ['wiege', 'kinderbett']) { rein(`m-${k}`, stueck(k)); rein(`u-${k}`, ...fuss(k)); }
// Im eigenen Haus setzt das Spiel alles einzeln zusammen: Teppiche, Wandstücke mit Schatten, Möbel in jeder Richtung und ihr Fußschatten
for (const a of homeArts()) { const k = furnKind(a); if (k === 'teppich') rein(`m-${a}`, stueck(a), 0, 0); else if (k === 'wand') rein(`m-${a}`, ...wandstueck(a)); else { rein(`m-${a}`, stueck(a)); rein(`u-${a}`, ...fuss(a)); } } sichern('raeume', 2048);
for (const c of CROPS) { if (!SORTEN[c.id]) throw new Error(`Pflanzenbild fehlt: ${c.id}`); for (const s of zahl(6)) rein(`p-${c.id}-${s}`, pflanze(c.id, s), PFLANZE.ox, PFLANZE.oy); }
for (const k of Object.keys(TIERE)) { const [w, h] = TIERE[k], b = tierblatt(k); for (const r of zahl(3)) for (const f of zahl(4)) rein(`t-${k}-${r}-${f}`, b.teil(f * w, r * h, w, h)); }
{ const [w, h] = PFERD, b = pferdblatt(); for (const r of zahl(6)) for (const f of zahl(4)) rein(`t-pferd-${r}-${f}`, b.teil(f * w, r * h, w, h)); }
for (const [k, b] of Object.entries(WILDTIERE)) rein(`wild-${k}`, b);
for (const f of zahl(6)) rein(`glitzer-${f}`, glitzer(f));
for (const i of zahl(24)) for (const f of [0, 1]) rein(`elfe-${i}-${f}`, elfe(i, f));
for (const [k, f] of Object.entries(BOEDEN)) rein(`b-${k}`, f(), 0, 0); for (const [k, f] of Object.entries(WAENDE)) rein(`w-${k}`, f(), 0, 0);
for (const z of ZONES) { const st = misch(z.floor, '#c8c0b8', 0.45); for (const o of new Set(['stein', ...z.ores.map((x) => x[0]), ...z.gems])) for (const v of [0, 1]) rein(`e-${z.id}-${o}-${v}`, brocken(st, o === 'stein' ? null : item(o).icon[1], v), 9, 16); } rein('leiter', leiter()); rein('schacht', schacht(), 9, 15); rein('aufzug', aufzug());
LOOKS.top.forEach((c, i) => rein(`bluete-${i}`, bluete(c), 4, 4));
{ // Steinfigur: Liors eigene Figur in Grau
  const q = BEWOHNER.lior('vorn'), b = new Blatt(24, 36); for (let y = 0; y < 36; y++) for (let x = 0; x < 24; x++) { const o = (y * 24 + x) * 4; if (!q.px[o + 3]) continue; const l = q.px[o] * 0.3 + q.px[o + 1] * 0.55 + q.px[o + 2] * 0.15; b.set(x, y, STEIN[Math.min(5, Math.floor(Math.sqrt(l / 255) * 6))]); } rein('steinfigur', b, 12, 34); }
sichern('fest', 1536);
// Bewohner und Spielfigur, Aufbau siehe figuren/grob/bogen.mjs
const figuren = path.join(out, '../figuren'); fs.mkdirSync(figuren, { recursive: true });
for (const n of NPCS) { if (!BEWOHNER[n.id]) throw new Error(`Figur fehlt: ${n.id}`); fs.writeFileSync(path.join(figuren, `${n.id}.png`), png(bogen(BEWOHNER[n.id]))); }
// Die Spielfigur entsteht im Browser aus Schichten: Kleidung, Frisur, Hut, Zubehör. teilbogen meldet fehlende Teile selbst.
const TEILE = Object.keys(SCHICHTEN).flatMap((art) => LOOKS[art].filter(([id]) => id !== 'ohne').map(([id]) => [art, id])); for (const [art, id] of TEILE) fs.writeFileSync(path.join(figuren, `${art}-${id}.png`), png(teilbogen(art, id)));
// Kinder in den Grundfarben der Spielfigur
for (const k of KINDERFRISUREN) fs.writeFileSync(path.join(figuren, `kind-${k}.png`), png(kinderbogen(k))); fs.writeFileSync(path.join(figuren, 'kind-krabbel.png'), png(krabbelbogen())); fs.writeFileSync(path.join(figuren, 'kind-saeugling.png'), png(saeugling()));
fs.writeFileSync(path.join(root, 'apps/client/src/game/haltungen.json'), JSON.stringify({ spalten: SPALTEN, folge: FOLGE.map(([art, s]) => [art, SCHICHTEN[art].indexOf(s)]), haende: haende() }));
{ // Farbstufen zu jeder wählbaren Farbe, damit das Spiel die Grundfarben nur noch tauschen muss
  const TEIL = { skin: 'haut', hairColor: 'haar', top: 'hemd', pants: 'hose' }, stufe = (k, c) => stufen({ ...START, [k]: c })[TEIL[k]].map(rgb); for (const [k, c] of Object.entries(START)) if (!LOOKS[k].includes(c)) throw new Error(`Grundfarbe ${k} ${c} ist nicht wählbar`);
  fs.writeFileSync(path.join(root, 'apps/client/src/game/farbstufen.json'), JSON.stringify({ grund: Object.fromEntries(Object.entries(START).map(([k, c]) => [k, stufe(k, c)])), ...Object.fromEntries(Object.keys(START).map((k) => [k, Object.fromEntries(LOOKS[k].map((c) => [c, stufe(k, c)]))])) })); }
console.log(`${ids.length} Symbole, ${NPCS.length} Bewohner, ${TEILE.length} Teile der Spielfigur`);
