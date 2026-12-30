/** Prüft Kacheln und Haus: keine Nähte, nur Palettenfarben, Größen passend zu den Figuren, Dateien gleich dem Programm. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import * as B from './boden.mjs';
import * as H from './haus.mjs';
import { ARTEN, abstand, bueschel, gras, kachel, richtung, T, wasser } from './boden.mjs';
import { haus, HAUS } from './haus.mjs';
import { acker, duenger, KRUME, NASS, nass } from './acker.mjs';
import { BAEUME, baum, BLUETE, LAUB, RINDE } from './baeume.mjs';
import { STALL, stall } from './stall.mjs';
import { TOR, tor, ZAUN, zaun } from './zaun.mjs';
const { PNG } = createRequire(new URL('../../prototyp/package.json', import.meta.url))('pngjs');
const lies = (f) => PNG.sync.read(fs.readFileSync(new URL(f, import.meta.url))); let gut = 0, schlecht = 0; const ok = (w, t) => { w ? gut++ : (schlecht++, console.log('FEHLER', t)); };
// 1. Gemeinsame Kanten: Beide Nachbarn müssen denselben Abstand und dieselbe Richtung sehen.
const passt = (a, b, q) => q.every(([i, j]) => !!(a & i) === !!(b & j)); let paare = 0;
for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (const [q, pa, pb] of [[[[2, 1], [8, 4]], (t) => [T, t], (t) => [0, t]], [[[4, 1], [8, 2]], (t) => [t, T], (t) => [t, 0]]]) {
  if (!passt(a, b, q)) continue; paare++; let max = 0, dreh = 0;
  for (let t = 1; t < T; t++) { const u = abstand(a, ...pa(t)), v = abstand(b, ...pb(t)); if (Math.max(Math.abs(u), Math.abs(v)) < 13) { max = Math.max(max, Math.abs(u - v)); const r = richtung(a, ...pa(t)), s = richtung(b, ...pb(t)); dreh = Math.max(dreh, 1 - r[0] * s[0] - r[1] * s[1]); } }
  ok(max < 0.01, `Naht bei Form ${a} neben ${b}: ${max}`); ok(dreh < 0.05, `Schatten springt bei Form ${a} neben ${b}: ${dreh}`);
}
// 2. Grund und Wasser schließen am Rand an: Der Sprung über den Rand ist nicht häufiger als im Inneren.
const bruch = (b, x0, x1) => { let n = 0; for (let y = 0; y < b.h; y++) if (b.px.readUInt32BE((y * b.w + x0) * 4) !== b.px.readUInt32BE((y * b.w + x1) * 4)) n++; return n; };
for (const [name, b] of [['Gras', gras()], ['Büschel', bueschel()], ...[0, 1, 2, 3].map((f) => [`Wasser ${f}`, wasser(f)])]) { let innen = 0; for (let x = 0; x < b.w - 1; x++) innen = Math.max(innen, bruch(b, x, x + 1)); ok(bruch(b, b.w - 1, 0) <= innen, `${name}: sichtbare Naht`); }
// 3. Farben
const farben = (px) => { const s = new Set(); for (let i = 0; i < px.length; i += 4) if (px[i + 3] === 255) s.add('#' + px.toString('hex', i, i + 3)); else if (px[i + 3]) s.add('durchsichtig'); return s; };
const boden = new Set([...B.GRAS, B.WIESE, ...B.ERDE, ...B.STEIN, ...B.UFER, ...B.WASSER, '#dcb173']);
for (const art of Object.keys(ARTEN)) { const f = new Set(); for (let m = 1; m < 16; m++) for (let p = 0; p < 16; p++) farben(kachel(art, m, p % 4, p >> 2).px).forEach((c) => f.add(c)); const fremd = [...f].filter((c) => !boden.has(c)); ok(!fremd.length, `${art}: fremde Farben ${fremd}`); }
// 4. Haus: Rand frei, Tür und Stufen passen zu den Figuren
const h = haus(); let rand = 0; for (let x = 0; x < h.w; x++) for (const y of [0, h.h - 1]) if (h.voll(x, y)) rand++; for (let y = 0; y < h.h; y++) for (const x of [0, h.w - 1]) if (h.voll(x, y)) rand++; ok(!rand, `Haus stößt an den Bildrand (${rand})`);
const TUER = 70; for (const f of fs.readdirSync(new URL('../../figuren/assets/', import.meta.url)).filter((f) => f.endsWith('-stehen.png'))) { const p = lies(`../../figuren/assets/${f}`); let oben = 72; for (let y = 0; y < 72; y++) for (let x = 0; x < 48; x++) if (p.data[(y * p.width + x) * 4 + 3]) oben = Math.min(oben, y); ok(70 - oben <= TUER, `${f}: ${70 - oben} Pixel hoch, Tür nur ${TUER}`); }
ok(HAUS.fuss.w % T === 0, 'Haus liegt nicht auf dem Kachelraster');
// 5. Ausgegebene Dateien
for (const art of Object.keys(ARTEN)) { const p = lies(`assets/fruehling-${art}.png`); let anders = 0; for (let f = 0; f < ARTEN[art].bilder; f++) for (let m = 1; m < 16; m++) for (let n = 0; n < 16; n += 5) { const k = kachel(art, m, n % 4, n >> 2, f); for (let y = 0; y < T; y++) if (k.px.compare(p.data, (((f * 15 + m - 1) * T + y) * p.width + n * T) * 4, (((f * 15 + m - 1) * T + y) * p.width + (n + 1) * T) * 4, y * T * 4, (y + 1) * T * 4)) anders++; } ok(!anders, `${art}: Datei veraltet`); }
ok(!Buffer.compare(h.px, lies('assets/bauernhaus-1.png').data), 'Haus: Datei veraltet');
// 6. Acker: Nachbarfelder schließen ohne Rand aneinander, offene Seiten zeigen Gras. Farben nur aus den Paletten.
const erde = new Set([...KRUME, ...B.GRAS]);
for (let m = 0; m < 16; m++) { const q = acker(m, 1, 2), n = nass(m, 1, 2), mitte = (b, s) => [[16, 0], [31, 16], [16, 31], [0, 16]].map(([x, y]) => b.voll(x, y))[s]; ok([...farben(q.px)].every((c) => erde.has(c)), `Acker ${m}: fremde Farben`); ok([...farben(n.px)].every((c) => NASS.includes(c)), `Nass ${m}: fremde Farben`); for (let s = 0; s < 4; s++) if (m & (1 << s)) { let loch = 0; for (let t = 8; t < 24; t++) if (!q.voll(...[[t, 0], [31, t], [t, 31], [0, t]][s])) loch++; ok(!loch && mitte(n, s), `Acker ${m}: Lücke zum Nachbarn ${s}`); } else ok(!mitte(n, s), `Nass ${m}: läuft über den Rand ${s}`); }
// 7. Zaun: Die Riegel treffen an der Feldgrenze auf gleicher Höhe und in gleicher Dicke aufeinander.
const spalte = (b, x) => { let r = ''; for (let y = 0; y < 44; y++) r += b.voll(x, y) ? 1 : 0; return r; }, quer = (b, y) => { let r = ''; for (let x = 0; x < b.w; x++) r += b.voll(x, y) ? 1 : 0; return r; };
for (let v = 0; v < 4; v++) for (let w = 0; w < 4; w++) { ok(spalte(zaun(2, v), 31) === spalte(zaun(8, w), 0) && spalte(zaun(2, v), 31).includes('1'), `Zaun quer ${v}/${w} trifft nicht`); ok(quer(zaun(4, v), 40).slice(13, 19) === '111111' && quer(zaun(1, w), 8).slice(13, 19) === '111111', `Zaun längs ${v}/${w} trifft nicht`); }
// 8. Bäume und Stall: Rand frei, Fußpunkt im Stamm, Tor hoch genug, Raster
const randfrei = (b) => { let n = 0; for (let x = 0; x < b.w; x++) n += b.voll(x, 0) + b.voll(x, b.h - 1); for (let y = 0; y < b.h; y++) n += b.voll(0, y) + b.voll(b.w - 1, y); return n; };
for (const [art, q] of Object.entries(BAEUME)) for (const v of [0, 1]) { const { bild, schatten } = baum(art, v), erlaubt = new Set([...LAUB[art], ...RINDE[art], ...B.GRAS, ...(art === 'apfel' ? [...BLUETE, '#f3c65a'] : [])]); ok(!randfrei(bild) && !randfrei(schatten), `${art} ${v}: stößt an den Bildrand`); ok(bild.voll(q.ox, q.oy - 4), `${art} ${v}: Fußpunkt liegt neben dem Stamm`); const fremd = [...farben(bild.px)].filter((c) => !erlaubt.has(c)); ok(!fremd.length, `${art} ${v}: fremde Farben ${fremd}`); const p = lies(`assets/fruehling-${art}.png`); let anders = 0; for (let y = 0; y < q.h; y++) if (bild.px.compare(p.data, (y * p.width + v * q.w) * 4, (y * p.width + (v + 1) * q.w) * 4, y * q.w * 4, (y + 1) * q.w * 4)) anders++; ok(!anders, `${art} ${v}: Datei veraltet`); }
const st = stall(); ok(!randfrei(st), 'Stall stößt an den Bildrand'); ok(STALL.fuss.w % T === 0 && STALL.fuss.h % T === 0, 'Stall liegt nicht auf dem Kachelraster'); ok(STALL.tor.h >= TUER, 'Stalltor niedriger als die Haustür'); ok(!Buffer.compare(st.px, lies('assets/stall-1.png').data), 'Stall: Datei veraltet');
for (const o of [false, true]) ok(!Buffer.compare(tor(o).teil(0, 0, TOR.w, TOR.h).px, (() => { const p = lies('assets/tor.png'), r = Buffer.alloc(TOR.w * TOR.h * 4); for (let y = 0; y < TOR.h; y++) p.data.copy(r, y * TOR.w * 4, (y * p.width + (o ? TOR.w : 0)) * 4, (y * p.width + (o ? 2 : 1) * TOR.w) * 4); return r; })()), 'Tor: Datei veraltet');
console.log(`${gut} ok, ${schlecht} Fehler (${paare} Nachbarschaften geprüft)`); process.exitCode = schlecht ? 1 : 0;
