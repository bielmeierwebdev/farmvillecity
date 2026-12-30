/**
 * Wege, Mauern und Zäune zum Selbstverlegen. Nachbarn: 1 = oben, 2 = rechts, 4 = unten, 8 = links,
 * bei Wegen dazu die Ecken 16 = rechts oben, 32 = rechts unten, 64 = links unten, 128 = links oben.
 */
import { GRAS, PFAHL, STEIN } from './farben.mjs';
import { Blatt, hash, zellen } from './leinwand.mjs';
import { zaun } from './zaun.mjs';
const T = 16, KIES = ['#6e5a54', '#94806c', '#b8a894', '#d0c4b0', '#e6dcc8', '#f8f0e0'], BRAND = ['#5a1c24', '#8c3a30', '#ac5440', '#c0694c', '#d88c68'], EISEN = ['#141828', '#2c3448', '#4c5870', '#7c8ca4', '#b4c4d4'];
/** Farbe je Pixel. Das Muster wiederholt sich je Kachel und passt an allen Seiten aneinander. */
const MUSTER = {
  kiesweg: [KIES, (x, y) => { const q = zellen(x, y, 4, 4, 11, { P: T, jitter: 0.9 }); return q.rand < 0.13 ? KIES[1] : KIES[q.id < 0.18 ? 2 : q.id > 0.8 ? 5 : q.dx + q.dy < -0.6 ? 4 : 3]; }],
  holzweg: [PFAHL, (x, y) => { const r = y >> 2, j = y & 3, f = (r * 5 + 3) % T; if (j === 3) return PFAHL[1]; if (x === f) return PFAHL[1]; if (j === 1 && (x === (f + 2) % T || x === (f + 14) % T)) return PFAHL[2]; return PFAHL[j === 0 ? 5 : hash(x >> 2, y, 5) > 0.66 ? 3 : 4]; }],
  pflaster: [STEIN, (x, y) => { const q = zellen(x, y, 16 / 3, 4, 23, { P: T, stagger: true, jitter: 0.35 }); return q.rand < 0.2 ? '#6c6676' : q.dy < -0.8 ? STEIN[4] : q.dy > 1 ? '#969098' : q.id > 0.6 ? '#bcb8bc' : STEIN[3]; }],
  ziegelweg: [BRAND, (x, y) => { const r = y >> 2, j = y & 3, i = (x + (r & 1) * 4) & 7; if (j === 3 || i === 7) return '#b48c7c'; const k = hash(((x + (r & 1) * 4) & 15) >> 3, r, 7); return BRAND[j === 0 ? 4 : k > 0.7 ? 2 : 3]; }],
};
export const WEGE = Object.keys(MUSTER);
/** Alle 47 Formen: Eine Ecke zählt nur, wenn beide Seiten daneben belegt sind */
const ECKEN = [[16, 1, 2], [32, 4, 2], [64, 4, 8], [128, 1, 8]];
export const FORMEN = [...Array(256).keys()].filter((m) => ECKEN.every(([e, a, b]) => !(m & e) || ((m & a) && (m & b))));
export function weg(art, m) {
  const [F, farbe] = MUSTER[art], b = new Blatt(T, T), rauh = art === 'kiesweg';
  const rand = (k, s) => (rauh && hash(k, s, 31) > 0.62 ? 2 : 1);
  const drin = (x, y) => {
    const l = x < (m & 8 ? -9 : rand(y, 1)), r = x > (m & 2 ? 99 : 15 - rand(y, 2)), o = y < (m & 1 ? -9 : rand(x, 3)), u = y > (m & 4 ? 99 : 15 - rand(x, 4)); if (l || r || o || u) return false;
    for (const [e, a, c] of ECKEN) { const dx = c === 2 ? 15 - x : x, dy = a === 4 ? 15 - y : y, A = m & a, C = m & c; if (!A && !C && dx + dy < 4) return false; if (A && C && !(m & e) && dx < 1 && dy < 1) return false; } return true;
  };
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { if (!drin(x, y)) continue; const saum = !drin(x - 1, y) || !drin(x + 1, y) || !drin(x, y - 1) || !drin(x, y + 1); b.set(x, y, saum ? (drin(x, y + 1) && !drin(x, y - 1) ? F[2] : F[art === 'holzweg' ? 1 : 0]) : farbe(x, y)); }
  return b;
}
const HOCH = 12, bild = () => new Blatt(T, T + HOCH);
/** Fußpunkt: Mitte der Kachel, 13 Pixel unter ihrer Oberkante */
export const ZAUNFUSS = [8, HOCH + 13];
const halme = (b, x) => b.stamp(x, 25, ['h..h', 'mhmh'], { h: GRAS[4], m: GRAS[2] });
/** Grundriss, um `h` Pixel angehoben. oben und vorn geben die Farbe je Pixel. */
function mauer(m) {
  const b = bild(), h = 9, plan = (x, y) => (y >= 5 && y <= 13 && x >= (m & 8 ? 0 : 3) && x <= (m & 2 ? 15 : 12)) || (x >= 3 && x <= 12 && y >= (m & 1 ? 0 : 5) && y <= (m & 4 ? 15 : 13));
  const da = (x, y) => (x < 0 ? !!(m & 8) && y >= 5 && y <= 13 : x > 15 ? !!(m & 2) && y >= 5 && y <= 13 : y < 0 ? !!(m & 1) && x >= 3 && x <= 12 : y > 15 ? !!(m & 4) && x >= 3 && x <= 12 : plan(x, y));
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { if (!plan(x, y)) continue; const Y = HOCH + y - h, saum = !da(x - 1, y) || !da(x + 1, y) || !da(x, y - 1), q = zellen(x, y, 16 / 3, 16 / 3, 41, { P: T, jitter: 0.5 });
    b.set(x, Y, saum ? STEIN[0] : q.rand < 0.16 ? STEIN[2] : STEIN[q.dx + q.dy < -1 ? 5 : 4]);
    if (!da(x, y + 1)) for (let j = 1; j <= h; j++) { const r = (j - 1) >> 2, k = (x + (r & 1) * 3) % 6, seite = !da(x - 1, y) || !da(x + 1, y); b.set(x, Y + j, seite || j === h ? STEIN[0] : (j - 1) % 4 === 3 || k === 5 ? STEIN[1] : STEIN[(j - 1) % 4 === 0 ? 3 : hash(Math.floor((x + (r & 1) * 3) / 6), r, 9) > 0.5 ? 2 : 3]); } }
  if (!(m & 4)) halme(b, 2 + (m & 2 ? 0 : 7)); return b;
}
function eisen(m) {
  const b = bild(), stab = (x, y, h) => b.rect(x, y, 1, h, (X, Y, i, j) => EISEN[j === 0 ? 4 : 2]).set(x, y - 1, EISEN[1]);
  const seite = (x0, x1) => { for (const y of [12, 21]) b.rect(x0, y, x1 - x0, 2, (X, Y, i, j) => EISEN[j ? 1 : 3]); for (let x = x0; x < x1; x++) if (x % 4 === 1) stab(x, 9, 15); };
  if (m & 8) seite(0, 6); if (m & 2) seite(10, 16); if (m & 1) b.rect(7, 0, 2, 9, (X, Y, i) => EISEN[i ? 1 : 3]); b.rect(6, 7, 4, 19, (X, Y, i, j) => EISEN[i === 3 || j === 18 ? 0 : i === 0 ? 1 : i === 1 ? 4 : 2]).rect(6, 5, 4, 2, (X, Y, i, j) => EISEN[j ? 2 : 4]).rect(7, 4, 2, 1, EISEN[3]);
  if (m & 4) b.rect(7, 26, 2, 2, (X, Y, i) => EISEN[i ? 1 : 3]); return b;
}
const pfosten = (b, x, y, h) => b.rect(x, y, 4, h, (X, Y, i, j) => PFAHL[i === 0 || i === 3 || j === 0 || j === h - 1 ? 0 : j === 1 ? 5 : i === 1 ? 4 : 2]);
/** Tor über ein Feld. quer = Zaun läuft von links nach rechts, sonst von oben nach unten */
function tor(quer, offen) {
  const b = bild(), blatt = (x, y, w, h) => { b.rect(x, y, w, h, (X, Y, i, j) => (i === 0 || i === w - 1 || j === 0 || j === h - 1 ? PFAHL[0] : i % 3 === 0 ? PFAHL[2] : PFAHL[j === 1 ? 5 : 4])); for (const j of [3, h - 5]) b.rect(x + 1, y + j, w - 2, 2, (X, Y, i, k) => PFAHL[k ? 1 : 3]); };
  const kante = (x, y, h) => b.rect(x, y, 3, h, (X, Y, i, j) => PFAHL[i !== 1 || j === 0 || j === h - 1 ? 0 : j < h - 9 ? 5 : 3]);
  if (quer) { if (offen) kante(2, 1, 22); else blatt(2, 11, 12, 13); pfosten(b, 0, 7, 19); pfosten(b, 12, 7, 19); if (!offen) b.rect(9, 17, 2, 2, '#fcd04c'); }
  else { pfosten(b, 6, 0, 14); if (offen) blatt(8, 3, 8, 12); else kante(6, 7, 17); pfosten(b, 6, 11, 17); } return b;
}
/** Alle Zaunbilder: Name ohne Lage, bei Mauer und Zaun mit Nachbarn 0 bis 15 */
export function zaunbilder() {
  const out = {}; for (let m = 0; m < 16; m++) { for (let v = 0; v < 4; v++) out[`holzzaun-${m}-${v}`] = zaun(m, v); out[`steinmauer-${m}`] = mauer(m); out[`eisenzaun-${m}`] = eisen(m); }
  for (const q of ['q', 'l']) for (const o of [0, 1]) out[`gartentor-${q}-${o}`] = tor(q === 'q', !!o); return out;
}
