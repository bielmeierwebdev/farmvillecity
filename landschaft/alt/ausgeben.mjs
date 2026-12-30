/** Schreibt die Rohgrafiken fürs Spiel nach landschaft/assets, dazu eine Beschreibung. */
import fs from 'node:fs';
import { acker, duenger, nass } from './acker.mjs';
import { BAEUME, baum } from './baeume.mjs';
import { ARTEN, bueschel, gras, kachel, kiesel, streu, T, wasser } from './boden.mjs';
import { HAUS, haus, hausschatten } from './haus.mjs';
import { Blatt } from '../leinwand.mjs';
import { STALL, stall, stallschatten } from './stall.mjs';
import { TOR, tor, torschatten, ZAUN, zaun, zaunschatten } from './zaun.mjs';
const S = 'fruehling'; fs.mkdirSync(new URL('assets/', import.meta.url), { recursive: true });
gras().save(`assets/${S}-gras.png`); bueschel().save(`assets/${S}-bueschel.png`);
const s = streu(), a = new Blatt(T * s.length, T); s.forEach((b, i) => a.blit(b, i * T, 0)); a.save(`assets/${S}-streu.png`);
const w = new Blatt(512, 128); for (let f = 0; f < 4; f++) w.blit(wasser(f), f * 128, 0); w.save(`assets/${S}-wasser.png`);
/** Spalten: 16 Stellen im Muster (x + 4 * y). Reihen: Formen 1 bis 15, je Bewegungsbild ein Block. */
export function blatt(art) { const n = ARTEN[art].bilder, b = new Blatt(16 * T, 15 * T * n); for (let f = 0; f < n; f++) for (let m = 1; m < 16; m++) for (let p = 0; p < 16; p++) b.blit(kachel(art, m, p % 4, p >> 2, f), p * T, (f * 15 + m - 1) * T); return b; }
for (const art of Object.keys(ARTEN)) blatt(art).save(`assets/${S}-${art}.png`);
const reihe = (B) => { const b = new Blatt(B.reduce((n, q) => n + q.w, 0), B[0].h); let x = 0; for (const q of B) { b.blit(q, x, 0); x += q.w; } return b; }, zahl = (n) => [...Array(n).keys()];
reihe(kiesel()).save(`assets/${S}-kiesel.png`); reihe(duenger()).save('assets/duenger.png');
/** Acker und nasse Erde: Spalten = Stelle im Muster, Reihen = Nachbarn 0 bis 15 */
export const feldblatt = (f) => { const b = new Blatt(16 * T, 16 * T); for (const m of zahl(16)) for (const p of zahl(16)) b.blit(f(m, p % 4, p >> 2), p * T, m * T); return b; };
feldblatt(acker).save(`assets/${S}-acker.png`); feldblatt(nass).save('assets/acker-nass.png');
/** Zaun: Spalten = Nachbarn 0 bis 15, Reihen = vier Pfostenarten */
const z = new Blatt(16 * ZAUN.w, 4 * ZAUN.h); for (const v of zahl(4)) for (const m of zahl(16)) z.blit(zaun(m, v), m * ZAUN.w, v * ZAUN.h); z.save('assets/zaun.png'); reihe(zahl(16).map(zaunschatten)).save('assets/zaun-schatten.png');
reihe([tor(false), tor(true)]).save('assets/tor.png'); reihe([torschatten(false), torschatten(true)]).save('assets/tor-schatten.png');
for (const art of Object.keys(BAEUME)) { const q = [0, 1].map((v) => baum(art, v)); reihe(q.map((e) => e.bild)).save(`assets/${S}-${art}.png`); reihe(q.map((e) => e.schatten)).save(`assets/${S}-${art}-schatten.png`); }
stall().save('assets/stall-1.png'); stallschatten().save('assets/stall-1-schatten.png');
haus().save('assets/bauernhaus-1.png'); hausschatten().save('assets/bauernhaus-1-schatten.png');
fs.writeFileSync(new URL('assets/landschaft.json', import.meta.url), JSON.stringify({ kachel: T, muster: 4, ecken: { 1: 'links oben', 2: 'rechts oben', 4: 'links unten', 8: 'rechts unten' }, lagen: ['gras', 'wiese', 'bueschel', 'erdweg', 'pflaster', 'wasser', 'ufer', 'kiesel', 'streu', 'acker', 'nass', 'duenger', 'schatten', 'dinge'], arten: Object.fromEntries(Object.entries(ARTEN).map(([k, v]) => [k, { bilder: v.bilder }])), wasser: { bilder: 4, ms: 260 }, bauernhaus: { datei: 'bauernhaus-1.png', schatten: 'bauernhaus-1-schatten.png', groesse: [HAUS.w, HAUS.h], fusspunkt: [HAUS.ox, HAUS.oy], fuss: HAUS.fuss, tuer: HAUS.tuer },
  acker: { nachbarn: { 1: 'oben', 2: 'rechts', 4: 'unten', 8: 'links' } }, zaun: { ...ZAUN, schattenbreite: 48, arten: 4 }, tor: { ...TOR, schattenbreite: 80, bilder: ['zu', 'offen'] },
  stall: { datei: 'stall-1.png', schatten: 'stall-1-schatten.png', groesse: [STALL.w, STALL.h], fusspunkt: [STALL.ox, STALL.oy], fuss: STALL.fuss, tor: STALL.tor },
  baeume: Object.fromEntries(Object.entries(BAEUME).map(([k, q]) => [k, { groesse: [q.w, q.h], fusspunkt: [q.ox, q.oy], wuchsformen: 2 }])) }, null, 2) + '\n');
