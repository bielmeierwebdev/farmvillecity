/**
 * Schreibt die Kachelsätze für Tiled (karten/*.tsj und .png) aus den Zeichnungen des Spiels.
 * Mit --karte wird auch karten/welt.tmj aus den jetzigen Spieldaten neu geschrieben. Das verwirft, was nur in der Tiled-Datei steht.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { png } from '../../figuren/pinsel.mjs';
import { gras, kachel, steg, wasser } from '../../landschaft/boden.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { BAEUME, baum, DINGE, ding } from '../../landschaft/pflanzen.mjs';
import { ELVES } from '../../packages/content/src/elves.ts';
import { FARM, FORAGE_AREAS, GATES, HOF_DINGE, HOUSES, PROPS, SPOTS, START } from '../../packages/content/src/world/places.ts';
import { DECOR, TERRAIN } from '../../packages/content/src/world/terrain.ts';
import { BEWUCHS, BODEN, BREIT, EBENEN, HOCH, T } from './legende.mjs';
const aus = path.join(fileURLToPath(new URL('../../', import.meta.url)), 'karten'), text = (name, value) => ({ name, type: 'string', value }); fs.mkdirSync(aus, { recursive: true });
const satz = (name, liste, spalten, w, h, o = {}) => ({ type: 'tileset', version: '1.10', tiledversion: '1.11.0', name, image: `${name}.png`, imagewidth: spalten * w, imageheight: Math.ceil(liste.length / spalten) * h, columns: spalten, tilecount: liste.length, tilewidth: w, tileheight: h, margin: 0, spacing: 0, ...o, tiles: liste.map((a, id) => ({ id, type: a[1], properties: [text('zeichen', a[0])] })) });
// Boden: volle Kacheln aus dem Spiel. Gleich aussehende Wiesen tragen eine farbige Ecke.
const boden = new Blatt(8 * T, 3 * T); BODEN.forEach(([, , bild, ecke], i) => { const x = (i % 8) * T, y = (i >> 3) * T; boden.blit(bild === 'sonst' ? gras().teil(0, 0, T, T) : bild === 'steg' ? steg(false, 15, 0) : /^(meer|fluss)/.test(bild) ? wasser(0, bild.startsWith('meer')).teil(0, 0, T, T) : kachel(bild, 15, 0, 0, 0), x, y); if (ecke) boden.rect(x, y, 4, 4, ecke); });
// Bewuchs: Fußpunkt an derselben Stelle wie im Spiel, darum ragt jedes Bild über seine Kachel hinaus
const W = 112, H = 128, UNTEN = 16, bewuchs = new Blatt(8 * W, 3 * H); BEWUCHS.forEach(([, , bild], i) => { const q = BAEUME[bild] ?? DINGE[bild], e = BAEUME[bild] ? baum(bild, 0) : ding(bild), x = (i % 8) * W + W / 2 - q.ox, y = (i >> 3) * H + H - UNTEN - 3 - q.oy; if (q.ox > W / 2 || q.oy > H - UNTEN - 3) throw new Error(`${bild} passt nicht in die Vorlage`); bewuchs.blit(e.bild, x, y); });
for (const [name, b] of [['boden', boden], ['bewuchs', bewuchs]]) fs.writeFileSync(path.join(aus, `${name}.png`), png(b));
const schreib = (f, o) => fs.writeFileSync(path.join(aus, f), JSON.stringify(o, null, 1) + '\n'); schreib('boden.tsj', satz('boden', BODEN, 8, T, T)); schreib('bewuchs.tsj', satz('bewuchs', BEWUCHS, 8, W, H, { tileoffset: { x: -(W - T) / 2, y: UNTEN } }));
if (process.argv.includes('--karte')) {
  let ebene = 1, objekt = 1; const gid = (liste, start) => new Map(liste.map((a, i) => [a[0], start + i])), B = gid(BODEN, 1), P = gid(BEWUCHS, 1 + BODEN.length);
  const kacheln = (name, zeilen, m) => ({ id: ebene++, name, type: 'tilelayer', x: 0, y: 0, width: BREIT, height: HOCH, opacity: 1, visible: true, data: zeilen.flatMap((z) => [...z].map((c) => { if (c === ' ') return 0; const n = m.get(c); if (!n) throw new Error(`Zeichen „${c}“ fehlt in der Legende`); return n; })) });
  const objekte = (name, color, liste, o = {}) => ({ id: ebene++, name, type: 'objectgroup', draworder: 'topdown', color, x: 0, y: 0, opacity: 1, visible: true, ...o, objects: liste.map(([n, x, y, w, h, props = {}]) => ({ id: objekt++, name: n, type: '', x: x * T, y: y * T, width: w * T, height: h * T, rotation: 0, visible: true, ...(w === 0 && { point: true }), ...(Object.keys(props).length && { properties: Object.entries(props).map(([k, v]) => ({ name: k, type: typeof v === 'boolean' ? 'bool' : 'string', value: v })) }) })) });
  const flaeche = ([a, b, c, d]) => [a, b, c - a + 1, d - b + 1], ding1 = (p) => { const n = p.solid ?? 1; return [p.id, p.x - Math.floor(n / 2), p.y, n, n ? 1 : 0, { bild: p.art, ...(p.solid === undefined && { fest: false }), ...(p.after && { nach: p.after }), ...(p.before && { vor: p.before }), ...(p.use && { aktion: p.use }) }]; };
  const layers = [kacheln(EBENEN.boden, TERRAIN, B), kacheln(EBENEN.bewuchs, DECOR, P), objekte(EBENEN.funde, '#48a878', Object.entries(FORAGE_AREAS).map(([id, r]) => [id, ...flaeche(r)]), { visible: false }), objekte(EBENEN.sperren, '#d8483c', GATES.map((g) => [g.id, ...flaeche(g.rect)])), objekte(EBENEN.haeuser, '#e8b030', HOUSES.filter((h) => !h.hof).map((h) => [h.id, h.x, h.y, h.w, h.h])), objekte(EBENEN.dinge, '#4c88c8', PROPS.filter((p) => !HOF_DINGE.includes(p)).map(ding1)), objekte(EBENEN.punkte, '#a868c0', Object.entries(SPOTS).map(([id, [x, y]]) => [id, x, y, 1, 1])),
    objekte(EBENEN.fest, '#888888', [['Hof der Spieler', FARM.x, FARM.y, FARM.w, FARM.h], ['Start', START.x, START.y, 1, 1], ...HOUSES.filter((h) => h.hof).map((h) => [h.id, h.x, h.y, h.w, h.h]), ...HOF_DINGE.map((p) => [p.id, p.x - Math.floor((p.solid ?? 1) / 2), p.y, p.solid ?? 1, 1]), ...ELVES.filter((e) => !e.level).map((e) => [`Elfe ${e.name}`, e.x, e.y, 1, 1])], { locked: true })];
  const karte = { type: 'map', version: '1.10', tiledversion: '1.11.0', orientation: 'orthogonal', renderorder: 'right-down', infinite: false, compressionlevel: -1, width: BREIT, height: HOCH, tilewidth: T, tileheight: T, nextlayerid: ebene, nextobjectid: objekt, tilesets: [{ firstgid: 1, source: 'boden.tsj' }, { firstgid: 1 + BODEN.length, source: 'bewuchs.tsj' }], layers };
  fs.writeFileSync(path.join(aus, 'welt.tmj'), JSON.stringify(karte, null, 1).replace(/"data": \[([\d,\s]+)\]/g, (_, z) => { const n = z.replace(/\s/g, '').split(','); return `"data": [\n${Array.from({ length: HOCH }, (_, y) => n.slice(y * BREIT, (y + 1) * BREIT).join(',')).join(',\n')}]`; }) + '\n'); console.log('karten/welt.tmj neu geschrieben.');
}
console.log(`Kachelsätze für Tiled: ${BODEN.length} Böden, ${BEWUCHS.length} Gewächse.`);
