/** Schreibt die Rohgrafiken fürs Spiel nach landschaft/assets, dazu eine Beschreibung. Alte Dateien werden vorher entfernt. */
import fs from 'node:fs';
import { acker, duenger, mulde, nass } from './acker.mjs';
import { ARTEN, gras, kachel, krumen, LUPE, P, T, wasser } from './boden.mjs';
import { HAUS, haus, hausschatten } from './haus.mjs';
import { Blatt } from './leinwand.mjs';
import { BAEUME, baum, DINGE, ding } from './pflanzen.mjs';
import { STALL, stall, stallschatten } from './stall.mjs';
import { TOR, tor, torschatten, ZAUN, zaun, zaunschatten } from './zaun.mjs';
const zahl = (n) => [...Array(n).keys()], reihe = (B) => { const b = new Blatt(B.reduce((n, q) => n + q.w, 0), B[0].h); let x = 0; for (const q of B) { b.blit(q, x, 0); x += q.w; } return b; };
/** Bodenkacheln: Spalten = 16 Stellen im Muster (x + 4 * y), Reihen = Formen 1 bis 15, je Bewegungsbild ein Block */
export const bodenblatt = (art) => { const n = ARTEN[art].bilder, b = new Blatt(16 * T, 15 * T * n); for (const f of zahl(n)) for (let m = 1; m < 16; m++) for (const p of zahl(16)) b.blit(kachel(art, m, p % 4, p >> 2, f), p * T, (f * 15 + m - 1) * T); return b; };
/** Acker und nasse Erde: Spalten = Stelle im Muster, Reihen = Nachbarn 0 bis 15 */
const feldblatt = (f) => { const b = new Blatt(16 * T, 16 * T); for (const m of zahl(16)) for (const p of zahl(16)) b.blit(f(m, p % 4, p >> 2), p * T, m * T); return b; };
export function alle() {
  const S = 'fruehling', z = new Blatt(16 * ZAUN.w, 4 * ZAUN.h); for (const v of zahl(4)) for (const m of zahl(16)) z.blit(zaun(m, v), m * ZAUN.w, v * ZAUN.h);
  const D = { [`${S}-gras`]: gras(), [`${S}-wasser`]: reihe(zahl(4).map(wasser)), [`${S}-krumen`]: reihe(krumen()), acker: feldblatt(acker), 'acker-nass': feldblatt(nass), mulde: reihe([mulde(false), mulde(true)]), duenger: reihe(duenger()), zaun: z, 'zaun-schatten': reihe(zahl(16).map(zaunschatten)), tor: reihe([tor(false), tor(true)]), 'tor-schatten': reihe([torschatten(false), torschatten(true)]), 'bauernhaus-1': haus(), 'bauernhaus-1-schatten': hausschatten(), 'stall-1': stall(), 'stall-1-schatten': stallschatten() };
  for (const art of Object.keys(ARTEN)) D[`${S}-${art}`] = bodenblatt(art);
  for (const art of Object.keys(BAEUME)) { const q = [0, 1].map((v) => baum(art, v)); D[`${S}-${art}`] = reihe(q.map((e) => e.bild)); D[`${S}-${art}-schatten`] = reihe(q.map((e) => e.schatten)); }
  for (const art of Object.keys(DINGE)) { const q = ding(art); D[`${S}-${art}`] = reihe([q.bild, q.schatten]); } return D;
}
if (process.argv[1]?.endsWith('ausgeben.mjs')) {
  const ordner = new URL('assets/', import.meta.url); fs.mkdirSync(ordner, { recursive: true }); for (const f of fs.readdirSync(ordner)) if (/\.(png|json)$/.test(f)) fs.unlinkSync(new URL(f, ordner));
  const D = alle(); for (const [k, b] of Object.entries(D)) b.save(`assets/${k}.png`); const bau = (q, k) => ({ datei: `${k}.png`, schatten: `${k}-schatten.png`, groesse: [q.w, q.h], fusspunkt: [q.ox, q.oy], fuss: q.fuss, tuer: q.tuer ?? q.tor });
  fs.writeFileSync(new URL('landschaft.json', ordner), JSON.stringify({ kachel: T, muster: P / T, vergroesserung: LUPE, ecken: { 1: 'links oben', 2: 'rechts oben', 4: 'links unten', 8: 'rechts unten' }, nachbarn: { 1: 'oben', 2: 'rechts', 4: 'unten', 8: 'links' }, lagen: ['gras', 'lichtgras', 'schattengras', 'erde', 'platten', 'wasser', 'ufer', 'krumen', 'acker', 'nass', 'duenger', 'mulde', 'schatten', 'dinge'], wasser: { bilder: 4, ms: 260 }, zaun: { ...ZAUN, schattenbreite: 24, arten: 4 }, tor: { ...TOR, schattenbreite: 40, bilder: ['zu', 'offen'] }, bauernhaus: bau(HAUS, 'bauernhaus-1'), stall: bau(STALL, 'stall-1'), baeume: Object.fromEntries(Object.entries(BAEUME).map(([k, q]) => [k, { groesse: [q.w, q.h], fusspunkt: [q.ox, q.oy], wuchsformen: 2 }])), dinge: Object.fromEntries(Object.entries(DINGE).map(([k, q]) => [k, { groesse: [q.w, q.h], fusspunkt: [q.ox, q.oy], bilder: ['bild', 'schatten'] }])) }, null, 2) + '\n');
  console.log(`${Object.keys(D).length} Bilder geschrieben`);
}
