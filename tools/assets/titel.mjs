/** Dorfbild hinter der Anmeldung: Boden, vier Wasserbilder, ein Sammelblatt mit allem, wovor und wohinter man laufen kann, und der Aufstellungsplan. */
import fs from 'node:fs';
import path from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { png } from '../../figuren/pinsel.mjs';
import { acker, mulde, nass } from '../../landschaft/acker.mjs';
import { HAEUSER } from '../../landschaft/gebaeude.mjs';
import { geraet } from '../../landschaft/geraete.mjs';
import { Blatt, hash, rausch } from '../../landschaft/leinwand.mjs';
import { pflanze, PFLANZE } from '../../landschaft/nutzpflanzen.mjs';
import { PFERD, pferdblatt } from '../../landschaft/pferd.mjs';
import { BAEUME, baum, DINGE, ding } from '../../landschaft/pflanzen.mjs';
import { karte } from '../../landschaft/szene.mjs';
import { tierblatt, TIERE } from '../../landschaft/tiere.mjs';
import { packen } from './blaetter.mjs';
/** Bilder mit höchstens 256 Farben als Palettenbild, sonst wie gewohnt */
function klein(b) {
  const F = new Map(), ix = Buffer.alloc((b.w + 1) * b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = b.px.readUInt32BE((y * b.w + x) * 4); if (!F.has(c)) F.set(c, F.size); if (F.size > 256) return png(b); ix[y * (b.w + 1) + 1 + x] = F.get(c); }
  const teil = (t, d) => { const r = Buffer.concat([Buffer.from(t), d]), k = Buffer.alloc(4), e = Buffer.alloc(4); k.writeUInt32BE(d.length); e.writeUInt32BE(crc32(r) >>> 0); return Buffer.concat([k, r, e]); }, kopf = Buffer.alloc(13); kopf.writeUInt32BE(b.w, 0); kopf.writeUInt32BE(b.h, 4); kopf[8] = 8; kopf[9] = 3; const L = [...F.keys()];
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), teil('IHDR', kopf), teil('PLTE', Buffer.from(L.flatMap((c) => [c >>> 24, (c >>> 16) & 255, (c >>> 8) & 255]))), teil('tRNS', Buffer.from(L.map((c) => c & 255))), teil('IDAT', deflateSync(ix, { level: 9 })), teil('IEND', Buffer.alloc(0))]);
}
const out = path.join(process.argv[2], '../titel'), root = process.argv[3], T = 16, W = 52, H = 34; fs.mkdirSync(out, { recursive: true });
const feld = (a, b, c, d) => (x, y) => x >= a && x <= c && y >= b && y <= d, oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1, eins = (...f) => (x, y) => f.some((g) => g(x, y));
// Straße, zwei Rundwege, Acker und Teich
const STRASSE = feld(-1, 12, 53, 16), WEG = eins(STRASSE, feld(9, 12, 11, 27), feld(17, 12, 19, 27), feld(9, 25, 48, 27), feld(34, 12, 36, 27), feld(46, 12, 48, 27), oval(26, 13, 7, 4.4)), TEICH = eins(oval(40.6, 21, 4.7, 2.7), oval(39.2, 22, 3.6, 2)), TIEF = oval(40.6, 21.4, 2.8, 1.3), BEET = feld(12, 18, 15, 22);
const SCHATTIG = eins((x, y) => y <= 3, (x, y) => y >= 32, oval(1, 24, 2.6, 3), oval(51, 22, 2, 4)), LICHT = eins(oval(5, 28.6, 5, 2.4), oval(41, 29.6, 5, 1.8), oval(27, 29, 4, 1.6));
const boden = [0, 1, 2, 3].map((f) => karte(W, H, [['schattengras', SCHATTIG], ['lichtgras', LICHT], ['erde', WEG], ['platten', feld(23, 11, 29, 15)], ['ufer', TEICH], ['tief', TIEF]], f));
const bilder = {}, plan = [], schatten = new Blatt(W * T, H * T), stelle = (id, q, x, y, tiefe = 0) => { x = Math.round(x); y = Math.round(y); if (q.schatten) schatten.blit(q.schatten, x - q.ox, y - q.oy); bilder[id] ??= q.bild; plan.push([id, x - q.ox, y - q.oy, y + tiefe]); };
for (const [id, x, y] of [['wirtshaus', 2.4, 11.4], ['baeckerei', 12.4, 11.5], ['rathaus', 26, 11.2], ['kramladen', 38.2, 11.5], ['bibliothek', 48, 11.4]]) stelle(id, HAEUSER[id](), x * T, y * T);
for (const [art, x, y, v] of [['eiche', 8, 9.6, 0], ['kirsche', 18.4, 10.4, 0], ['birke', 33.6, 10, 0], ['fichte', 42.8, 9.4, 0], ['eiche', 32.8, 5.4, 1], ['fichte', 18.6, 5, 1], ['kirsche', 7.4, 5, 1], ['eiche', 43.6, 5, 1], ['apfel', 7, 20.4, 0], ['kirsche', 2.4, 19.4, 1], ['eiche', 0.6, 25, 0], ['birke', 23, 21.4, 0], ['kirsche', 31.4, 21, 0], ['eiche', 26.4, 23.8, 1], ['kirsche', 50.6, 19.4, 0], ['eiche', 51, 25, 1], ['fichte', 1.6, 33, 0], ['eiche', 9, 34, 1], ['kirsche', 16, 33.4, 0], ['fichte', 21, 34.4, 1], ['eiche', 29, 34, 0], ['birke', 35, 34.2, 1], ['kirsche', 44.4, 33.6, 1], ['eiche', 49.4, 33.4, 0]]) stelle(`${art}${v}`, { ...baum(art, v), ...BAEUME[art] }, x * T, y * T);
for (const [art, x, y] of [['beerenbusch', 32.6, 17.4], ['hasel', 44.8, 18.4], ['busch', 45, 24.2], ['beerenbusch', 20.8, 24.4], ['busch', 6.4, 24.4], ['findling', 37.2, 18.7], ['stumpf', 4.6, 23.4], ['hasel', 49.8, 28.6], ['seerose', 38.4, 21.9], ['seebluete', 43, 20.4], ['findling', 24, 28.8]]) stelle(art, { ...ding(art), ...DINGE[art] }, x * T, y * T);
for (const [art, x, y] of [['strassenlaterne', 20.6, 11.9], ['strassenlaterne', 31.6, 11.9], ['strassenlaterne', 45, 17.6], ['strassenlaterne', 8.2, 17.6], ['bank', 40.8, 17.7], ['bank', 14, 24.6], ['briefkasten', 33.4, 11.9], ['wegweiser', 20.4, 16.9], ['versandkiste', 41.8, 12.7]]) { const b = geraet(art, art === 'versandkiste'); stelle(art, { bild: b, ox: b.w >> 1, oy: b.h - 1 }, x * T, y * T); }
// Acker mit reifem Gemüse
const nachbarn = (F, x, y) => (F(x, y - 1) ? 1 : 0) | (F(x + 1, y) ? 2 : 0) | (F(x, y + 1) ? 4 : 0) | (F(x - 1, y) ? 8 : 0), REIHEN = ['sonnenblume', 'mais', 'tomate', 'kuerbis', 'erdbeere'], grund = [];
for (let y = 18; y <= 22; y++) for (let x = 12; x <= 15; x++) { const m = nachbarn(BEET, x, y), wo = [x * T, y * T]; grund.push([acker(m, x % 4, y % 4), ...wo], [nass(m, x % 4, y % 4), ...wo], [mulde(true), ...wo]); const id = REIHEN[y - 18]; stelle(`p-${id}`, { bild: pflanze(id, 4), ox: PFLANZE.ox, oy: PFLANZE.oy }, x * T + 8, y * T + 13); }
// Wiesenblumen, wo nichts im Weg ist
const frei = (x, y) => !eins(WEG, TEICH, BEET)(x, y) && !eins(WEG, TEICH, BEET)(x + 1, y + 1) && !eins(WEG, TEICH, BEET)(x + 1, y) && !eins(WEG, TEICH, BEET)(x, y + 1) && y > 11;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (frei(x, y) && hash(x, y, 95) < 0.1 + rausch(x, y, 8, 97, 64) * 0.24) { const art = ['margerite', 'butterblume', 'nelke', 'kraut', 'hochgras', 'klee'][Math.floor(hash(x, y, 96) * 6)]; stelle(art, { ...ding(art), ...DINGE[art] }, x * T + 8, y * T + 12); }
for (const b of boden) { for (const [q, x, y] of grund) b.blit(q, x, y); b.blit(schatten, 0, 0); }
// Tiere: Reihen vorn, hinten, rechts. Enten schwimmen, deshalb ohne Beine. Pferd nur gesattelt.
const tiere = {}; for (const id of ['huhn', 'ente', 'kuh', 'schaf', 'hund', 'katze']) { const [w, h] = TIERE[id], q = tierblatt(id); for (let r = 0; r < 3; r++) for (let f = 0; f < 4; f++) bilder[`t-${id}-${r}-${f}`] = q.teil(f * w, r * h, w, id === 'ente' ? h - 4 : h); tiere[id] = [w, id === 'ente' ? h - 4 : h]; }
{ const [w, h] = PFERD, q = pferdblatt(); for (let r = 0; r < 3; r++) for (let f = 0; f < 4; f++) bilder[`t-pferd-${r}-${f}`] = q.teil(f * w, (r + 3) * h, w, h); tiere.pferd = [w, h]; }
const { blatt, plaetze } = packen(bilder, 1024); fs.writeFileSync(path.join(out, 'dinge.png'), klein(blatt)); fs.writeFileSync(path.join(out, 'boden.png'), klein(boden[0]));
const teich = [34.5 * T, 17 * T, 12 * T, 8 * T], streifen = new Blatt(teich[2] * 4, teich[3]); boden.forEach((b, i) => streifen.blit(b.teil(...teich), i * teich[2], 0)); fs.writeFileSync(path.join(out, 'teich.png'), klein(streifen));
const ORDNUNG = Object.keys(plaetze); plan.sort((a, b) => a[3] - b[3]);
fs.writeFileSync(path.join(root, 'apps/client/src/ui/titelplan.json'), JSON.stringify({ w: W * T, h: H * T, teich, bilder: Object.fromEntries(ORDNUNG.map((k) => [k, plaetze[k]])), dinge: plan }));
console.log(`Titelbild: ${plan.length} Dinge, Blatt ${blatt.w} x ${blatt.h}`);
// Figur im Sattel, untereinander: vorn, hinten, links, rechts
const { spieler: figurVon, START: aussehen } = await import('../../figuren/grob/spieler.mjs'), sitzend = (blick) => figurVon('bob', 'latzhose', aussehen)(blick, -1, false, 'ritt'), reiter = new Blatt(24, 4 * 36); ['vorn', 'hinten', 'links', 'rechts'].forEach((a, i) => reiter.blit(sitzend(a), 0, i * 36)); fs.writeFileSync(path.join(out, 'reiter.png'), klein(reiter));
// Standbild für die Unterlagen: derselbe Augenblick, den auch Leute mit „weniger Bewegung“ sehen
{
  const { lage, WESEN } = await import('../../apps/client/src/ui/titelweg.ts'), { BEWOHNER } = await import('../../figuren/grob/bogen.mjs'), b = boden[0].teil(0, 0, W * T, H * T), teile = plan.map(([k, x, y, t]) => [t, () => b.blit(bilder[k], x, y)]), um = (q) => { const o = new Blatt(q.w, q.h); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const i = (y * q.w + x) * 4; q.px.copy(o.px, (y * q.w + q.w - 1 - x) * 4, i, i + 4); } return o; };
  for (const w of WESEN) { const l = lage(w, 0), x = Math.round(l.x), y = Math.round(l.y), mensch = (z, X, Y, f) => b.blit(z(l.blick, f), X - 12, Y - 34); if (w.art === 'mensch') { teile.push([y, () => mensch(BEWOHNER[w.id], x, y, l.geht ? 0 : -1)]); continue; } const r = l.blick === 'vorn' ? 0 : l.blick === 'hinten' ? 1 : 2, q = bilder[`t-${w.id}-${r}-0`], t = l.blick === 'links' ? um(q) : q; teile.push([y, () => { b.blit(t, x - (q.w >> 1), y - q.h + 2); if (w.art === 'reiter') b.blit(sitzend(l.blick), x + (l.blick === 'links' ? 2 : -2) - 12, y - 11 - 34); }]); }
  teile.sort((p, q) => p[0] - q[0]).forEach((q) => q[1]()); const { gross } = await import('../../figuren/pinsel.mjs'); fs.writeFileSync(path.join(root, 'docs/bilder/titelbild.png'), klein(gross(b, 2)));
}
