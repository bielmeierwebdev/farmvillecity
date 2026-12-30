/** Bodenkacheln, Pflanzen und Gebäude einer Jahreszeit. Aufruf mit JAHR=<jahreszeit> über build.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { png } from '../../figuren/pinsel.mjs';
import { acker, duenger, mulde, nass } from '../../landschaft/acker.mjs';
import { ARTEN, gras, kachel, krumen, steg, T, wasser } from '../../landschaft/boden.mjs';
import { GLAS, JAHR, SCHATTEN } from '../../landschaft/farben.mjs';
import { felssaum, felswand, FELSWAND } from '../../landschaft/fels.mjs';
import { BESONDERE, HAEUSER, verschneit } from '../../landschaft/gebaeude.mjs';
import { GERAETE, geraet } from '../../landschaft/geraete.mjs';
import { HAUS, haus, hausschatten } from '../../landschaft/haus.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { BAEUME, baum, DINGE, ding } from '../../landschaft/pflanzen.mjs';
import { STALL, stall, stallschatten } from '../../landschaft/stall.mjs';
import { FORMEN, weg, WEGE, zaunbilder, ZAUNFUSS } from '../../landschaft/wege.mjs';
import { packen } from './blaetter.mjs';
import { geweht, WINDIG } from '../../landschaft/wind.mjs';
const out = process.argv[2], zahl = (n) => [...Array(n).keys()], B = 256;
// Boden: Blöcke zu 16 x 16 Kacheln, vier nebeneinander. Reihe m = Eckenform, Spalte p = Stelle im Muster
const block = {}, bloecke = []; const neu = (name, f) => { block[name] = bloecke.length; bloecke.push(f()); };
const form = (art, bild = 0) => () => { const b = new Blatt(B, B); for (let m = 1; m < 16; m++) for (const p of zahl(16)) b.blit(kachel(art, m, p % 4, p >> 2, bild), p * T, m * T); return b; };
for (const a of ['lichtgras', 'schattengras', 'moor', 'hain', 'sand', 'berg', 'dickicht', 'erde', 'platten', 'gipfel', 'tief']) neu(a, form(a));
const nassform = (f, meer) => () => { const w = wasser(f, meer), b = new Blatt(B, B); for (let m = 1; m < 16; m++) for (const p of zahl(16)) { const px = p % 4, py = p >> 2, X = p * T, Y = m * T; for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) if (m === 15 || ARTEN.ufer.innen(m, i, j, px * T + i, py * T + j)) { const o = ((py * T + j) * w.w + px * T + i) * 4; w.px.copy(b.px, ((Y + j) * B + X + i) * 4, o, o + 4); } if (m < 15) b.blit(kachel('ufer', m, px, py, f), X, Y); } return b; };
for (const f of zahl(4)) neu(`fluss${f}`, nassform(f, false)); for (const f of zahl(4)) neu(`meer${f}`, nassform(f, true));
const feld = (f) => () => { const b = new Blatt(B, B); for (const m of zahl(16)) for (const p of zahl(16)) b.blit(f(m, p % 4, p >> 2), p * T, m * T); return b; }; neu('acker', feld(acker)); neu('nass', feld(nass));
neu('steg', () => { const b = new Blatt(B, B); for (const m of zahl(16)) for (const p of zahl(16)) b.blit(steg(p >= 8, m, p % 8), p * T, m * T); return b; });
// Sonstiges: Reihe 0 Gras, 1 Krumen, 2 Dünger und Mulden, 4-6 Felswand, 8-10 Felssaum
neu('sonst', () => { const b = new Blatt(B, B), g = gras(); for (const p of zahl(16)) b.blit(g.teil((p % 4) * T, (p >> 2) * T, T, T), p * T, 0); krumen().forEach((k, i) => b.blit(k, i * T, T)); duenger().forEach((k, i) => b.blit(k, i * T, 2 * T)); b.blit(mulde(false), 4 * T, 2 * T).blit(mulde(true), 5 * T, 2 * T); for (const e of zahl(4)) for (const p of zahl(4)) b.blit(felswand(p, !!(e & 1), !!(e & 2)), (e * 4 + p) * T, 4 * T); ['l', 'r', 'u'].forEach((s, j) => zahl(4).forEach((p) => b.blit(felssaum(s, p), p * T, (8 + j) * T))); b.rect(0, 11 * T, T, T, SCHATTEN, 105); return b; });
const boden = new Blatt(B * 4, Math.ceil(bloecke.length / 4) * B); bloecke.forEach((b, i) => boden.blit(b, (i % 4) * B, Math.floor(i / 4) * B)); fs.writeFileSync(path.join(out, `boden-${JAHR}.png`), png(boden));
const D = {}, F = {}; const rein = (id, bild, schatten, ox, oy) => { D[id] = bild; F[id] = [ox, oy]; if (schatten) { D[`${id}~s`] = schatten; F[`${id}~s`] = [ox, oy]; } };
for (const [k, q] of Object.entries(BAEUME)) for (const v of zahl(q.n ?? 2)) { const e = baum(k, v); rein(`${k}-${v}`, e.bild, e.schatten, q.ox, q.oy); } for (const [k, q] of Object.entries(DINGE)) { const e = ding(k); rein(k, e.bild, e.schatten, q.ox, q.oy); }
rein('haus', verschneit(haus()), hausschatten(), HAUS.ox, HAUS.oy); rein('stall', verschneit(stall()), stallschatten(), STALL.ox, STALL.oy);
for (const [k, f] of Object.entries(HAEUSER)) for (const s of k === 'huehnerhaus' ? [0, 1, 2] : [0]) { const e = f(s); rein(k + (k === 'huehnerhaus' ? `-${s}` : ''), e.bild, e.schatten, e.ox, e.oy); }
for (const [k, f] of Object.entries(BESONDERE)) { if (k === 'stand') { for (const [n, c] of [['rot', '#d8443c'], ['blau', '#3c88c4'], ['gelb', '#e8b030'], ['gruen', '#48a058']]) { const e = f(c); rein(`stand-${n}`, e.bild, e.schatten, e.ox, e.oy); } continue; } const e = f(false); rein(k, e.bild, e.schatten, e.ox, e.oy); if (k === 'leuchtturm') { const a = f(true); rein('leuchtturm-an', a.bild, null, a.ox, a.oy); } }
for (const k of Object.keys(GERAETE)) for (const an of [false, true]) { const b = geraet(k, an); rein(k + (an ? '-an' : ''), b, null, b.w >> 1, b.h - 1); }
// Selbst verlegte Wege in allen Nachbarformen, Zäune, Mauern und Tore
for (const k of WEGE) for (const m of FORMEN) rein(`${k}-${m}`, weg(k, m), null, 8, 13); for (const [k, b] of Object.entries(zaunbilder())) rein(k, b, null, ...ZAUNFUSS);
// Windbilder: leicht und stark gebogen. Der Schatten bleibt, wo er ist.
for (const id of Object.keys(D)) if (WINDIG.test(id)) for (const n of [1, 2]) { D[`${id}~w${n}`] = geweht(D[id], F[id][1], n); F[`${id}~w${n}`] = F[id]; }
// Erleuchtete Fenster: Jede Scheibe wird zum warmen Leuchtbild. licht = Mitte und halbe Breite je Fenster, vom Fußpunkt aus.
const licht = {}, SCHEIBE = new Set(GLAS), WARM = ['#d8842c', '#fff2bc', '#ffe08a', '#ffc85c'];
for (const id of ['haus', 'stall', 'leuchtturm-an', 'theater', ...Object.keys(HAEUSER).flatMap((k) => (k === 'leeres' ? [] : k === 'huehnerhaus' ? [0, 1, 2].map((s) => `${k}-${s}`) : [k]))]) {
  const b = D[id], glas = (x, y) => b.voll(x, y) && SCHEIBE.has(`#${b.px.subarray((y * b.w + x) * 4, (y * b.w + x) * 4 + 3).toString('hex')}`), G = [];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (glas(x, y)) { const nah = G.filter((g) => x >= g[0] - 4 && x <= g[2] + 4 && y >= g[1] - 4 && y <= g[3] + 4), g = [x, y, x, y, 1]; for (const n of nah) { g[0] = Math.min(g[0], n[0]); g[1] = Math.min(g[1], n[1]); g[2] = Math.max(g[2], n[2]); g[3] = Math.max(g[3], n[3]); g[4] += n[4]; G.splice(G.indexOf(n), 1); } G.push(g); }
  const F1 = G.filter((g) => g[4] > 8); if (!F1.length) continue; const x0 = Math.min(...F1.map((g) => g[0])), y0 = Math.min(...F1.map((g) => g[1])), x1 = Math.max(...F1.map((g) => g[2])), y1 = Math.max(...F1.map((g) => g[3])), f = new Blatt(x1 - x0 + 1, y1 - y0 + 1);
  for (const [a, o, c, u] of F1) for (let y = o; y <= u; y++) for (let x = a; x <= c; x++) if (glas(x, y)) { const t = (y - o) / Math.max(1, u - o); f.set(x - x0, y - y0, WARM[y === o ? 0 : t < 0.35 ? 1 : t < 0.7 ? 2 : 3]); }
  D[`${id}~f`] = f; F[`${id}~f`] = [F[id][0] - x0, F[id][1] - y0]; licht[id] = F1.map(([a, o, c, u]) => [Math.round((a + c) / 2 - F[id][0]), Math.round((o + u) / 2 - F[id][1]), Math.round((c - a) / 2)]);
}
const { blatt, plaetze } = packen(D, 2048); fs.writeFileSync(path.join(out, `dinge-${JAHR}.png`), png(blatt));
fs.writeFileSync(path.join(out, `dinge-${JAHR}.json`), JSON.stringify({ frames: Object.fromEntries(Object.entries(plaetze).map(([k, [x, y, w, h]]) => [k, { frame: { x, y, w, h }, rotated: false, trimmed: false, sourceSize: { w, h }, spriteSourceSize: { x: 0, y: 0, w, h }, pivot: { x: F[k][0] / w, y: F[k][1] / h } }])), meta: { scale: '1', size: { w: blatt.w, h: blatt.h }, block, wand: FELSWAND.hoch, licht } }));
console.log(`${JAHR}: ${bloecke.length} Bodenblöcke, ${Object.keys(D).length} Bilder, Blatt ${blatt.w} x ${blatt.h}`);
