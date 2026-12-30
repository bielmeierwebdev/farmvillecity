/** Prüft Kacheln, Zäune, Pflanzen und Gebäude: keine Nähte, freie Ränder, Türen hoch genug, Dateien gleich dem Programm. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { acker, nass } from './acker.mjs';
import { alle } from './ausgeben.mjs';
import { ARTEN, abstand, gras, kachel, LUPE, richtung, T, wasser } from './boden.mjs';
import * as F from './farben.mjs';
import { felswand } from './fels.mjs';
import { HAUS, haus, hausschatten } from './haus.mjs';
import { BAEUME, baum, DINGE, ding } from './pflanzen.mjs';
import { STALL, stall, stallschatten } from './stall.mjs';
import { tor, zaun } from './zaun.mjs';
const { PNG } = createRequire(new URL('../prototyp/package.json', import.meta.url))('pngjs');
const lies = (f) => PNG.sync.read(fs.readFileSync(new URL(f, import.meta.url))); let gut = 0, schlecht = 0; const ok = (w, t) => { w ? gut++ : (schlecht++, console.log('FEHLER', t)); };
// 1. Gemeinsame Kanten: Beide Nachbarn müssen denselben Abstand und dieselbe Richtung sehen.
const passt = (a, b, q) => q.every(([i, j]) => !!(a & i) === !!(b & j));
for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (const [q, pa, pb] of [[[[2, 1], [8, 4]], (t) => [T, t], (t) => [0, t]], [[[4, 1], [8, 2]], (t) => [t, T], (t) => [t, 0]]]) {
  if (!passt(a, b, q)) continue; let max = 0, dreh = 0; for (let t = 1; t < T; t++) { const u = abstand(a, ...pa(t)), v = abstand(b, ...pb(t)); if (Math.max(Math.abs(u), Math.abs(v)) < T / 2 - 1.5) { max = Math.max(max, Math.abs(u - v)); const r = richtung(a, ...pa(t)), s = richtung(b, ...pb(t)); dreh = Math.max(dreh, 1 - r[0] * s[0] - r[1] * s[1]); } }
  ok(max < 0.01, `Naht bei Form ${a} neben ${b}: ${max}`); ok(dreh < 0.05, `Schatten springt bei Form ${a} neben ${b}: ${dreh}`);
}
// 2. Grund und Wasser schließen am Rand an: Der Sprung über den Rand ist nicht häufiger als im Inneren.
const farbe = (b, x, y) => b.px.readUInt32BE((y * b.w + x) * 4), bruchX = (b, a, c) => { let n = 0; for (let y = 0; y < b.h; y++) n += farbe(b, a, y) !== farbe(b, c, y); return n; }, bruchY = (b, a, c) => { let n = 0; for (let x = 0; x < b.w; x++) n += farbe(b, x, a) !== farbe(b, x, c); return n; };
for (const [name, b] of [['Gras', gras()], ...[0, 1, 2, 3].map((f) => [`Wasser ${f}`, wasser(f)])]) for (const [r, n] of [[bruchX, b.w], [bruchY, b.h]]) { let innen = 0; for (let i = 0; i < n - 1; i++) innen = Math.max(innen, r(b, i, i + 1)); ok(r(b, n - 1, 0) <= innen * 1.1, `${name}: sichtbare Naht`); }
// 3. Farben der Bodenkacheln und des Ackers nur aus den Paletten
const farben = (px) => { const s = new Set(); for (let i = 0; i < px.length; i += 4) if (px[i + 3]) s.add('#' + px.toString('hex', i, i + 3)); return s; }, m = F.misch, boden = new Set([...F.GRAS, ...F.SCHATTENGRAS, ...F.LICHTGRAS, ...F.ERDE, ...F.PLATTE, ...F.UFER, ...F.STEIN, ...F.WASSER, ...F.SAND, ...F.BERG, ...F.MOOR, ...F.HAIN, ...F.DICKICHT, ...F.FELS, ...[F.GRAS, F.SCHATTENGRAS, F.LICHTGRAS, F.MOOR, F.HAIN, F.DICKICHT].flatMap((G) => [m(G[2], G[3], 0.25), m(G[2], G[3], 0.6), m(G[1], G[2], 0.45)]), m(F.ERDE[3], F.ERDE[4], 0.6), m(F.ERDE[3], F.ERDE[2], 0.6), ...[F.SAND, F.BERG].flatMap((G) => [m(G[3], G[4], 0.6), m(G[3], G[2], 0.6)])]);
for (const art of Object.keys(ARTEN)) { const f = new Set(); for (let k = 1; k < 16; k++) for (let p = 0; p < 16; p++) farben(kachel(art, k, p % 4, p >> 2).px).forEach((c) => f.add(c)); const fremd = [...f].filter((c) => !boden.has(c)); ok(!fremd.length, `${art}: fremde Farben ${fremd}`); }
// 4. Acker schließt an Nachbarn an, nasse Erde bleibt innerhalb ihres Saums
const kante = (b, s) => [8, 7, 9].every((t) => b.voll(...[[t, 0], [T - 1, t], [t, T - 1], [0, t]][s]));
for (let k = 0; k < 16; k++) { const q = acker(k, 1, 2), n = nass(k, 1, 2); ok([...farben(q.px)].every((c) => F.KRUME.includes(c)), `Acker ${k}: fremde Farben`); ok([...farben(n.px)].every((c) => F.NASS.includes(c)), `Nass ${k}: fremde Farben`); for (let s = 0; s < 4; s++) { ok(kante(q, s), `Acker ${k}: Lücke an Seite ${s}`); ok(kante(n, s) === !!(k & (1 << s)), `Nass ${k}: falscher Rand an Seite ${s}`); } }
// 5. Zaun: Riegel treffen am Feldrand auf gleicher Höhe aufeinander, auch am Tor
const spalte = (b, x, y0, y1) => { let r = ''; for (let y = y0; y < y1; y++) r += b.voll(x, y) ? 1 : 0; return r; };
for (let v = 0; v < 4; v++) for (let w = 0; w < 4; w++) ok(spalte(zaun(2, v), T - 1, 0, 22) === spalte(zaun(8, w), 0, 0, 22) && spalte(zaun(2, v), T - 1, 0, 22).includes('1111'), `Zaun ${v} und ${w} treffen nicht`);
for (const o of [false, true]) ok(tor(o).voll(1, 45) && tor(o).voll(30, 45), 'Tor: Pfosten nicht am Feldrand');
// Felswand: ohne Lücke über die ganze Breite, auch wo sich das Muster wiederholt
for (let p = 0; p < 4; p++) { const q = felswand(p, false, false); for (const x of [0, 15]) ok([...Array(37).keys()].every((y) => q.voll(x, y)), `Felswand ${p}: Lücke am Rand`); ok([...farben(q.px)].every((c) => [...F.FELS, ...F.GRAS].includes(c)), `Felswand ${p}: fremde Farben`); }
// 6. Freie Ränder, Fußpunkte, Raster
const randfrei = (b) => { for (let x = 0; x < b.w; x++) if (b.voll(x, 0) || b.voll(x, b.h - 1)) return false; for (let y = 0; y < b.h; y++) if (b.voll(0, y) || b.voll(b.w - 1, y)) return false; return true; };
for (const [art, q] of Object.entries(BAEUME)) for (const v of [0, 1]) { const g = baum(art, v); ok(randfrei(g.bild) && randfrei(g.schatten), `${art} ${v}: stößt an den Bildrand`); ok(g.bild.voll(q.ox, q.oy - 2), `${art} ${v}: Fußpunkt neben dem Stamm`); }
for (const art of Object.keys(DINGE)) { const g = ding(art); ok(randfrei(g.bild) && randfrei(g.schatten), `${art}: stößt an den Bildrand`); }
for (const [n, b] of [['Haus', haus()], ['Hausschatten', hausschatten()], ['Stall', stall()], ['Stallschatten', stallschatten()]]) ok(randfrei(b), `${n} stößt an den Bildrand`); for (const q of [HAUS, STALL]) ok(q.fuss.w % T === 0 && q.fuss.h % T === 0, 'Gebäude nicht auf dem Raster');
// 7. Alle Bewohner passen durch Haustür und Stalltor (Figuren werden zweifach, Landschaft vierfach vergrößert)
for (const f of fs.readdirSync(new URL('../figuren/assets/', import.meta.url)).filter((f) => f.endsWith('-stehen.png'))) { const p = lies(`../figuren/assets/${f}`); let oben = 72; for (let y = 0; y < 72; y++) for (let x = 0; x < 48; x++) if (p.data[(y * p.width + x) * 4 + 3]) oben = Math.min(oben, y); const hoch = ((70 - oben) * 2) / LUPE; ok(hoch <= HAUS.tuer.h && hoch <= STALL.tor.h, `${f}: ${hoch} hoch, passt nicht durch die Tür`); }
// 8. Ausgegebene Dateien
const D = alle(), da = fs.readdirSync(new URL('assets/', import.meta.url)).filter((f) => f.endsWith('.png')); ok(da.length === Object.keys(D).length, 'Zahl der Dateien stimmt nicht'); for (const [k, b] of Object.entries(D)) ok(da.includes(`${k}.png`) && !Buffer.compare(b.px, lies(`assets/${k}.png`).data), `${k}: Datei veraltet`);
console.log(`${gut} ok, ${schlecht} Fehler`); process.exitCode = schlecht ? 1 : 0;
