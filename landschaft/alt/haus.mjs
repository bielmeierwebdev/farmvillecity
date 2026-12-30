/**
 * Das Bauernhaus der Spielfigur, erste Ausbaustufe: Fachwerk mit Quergiebel, Ziegeldach, grünen Läden und Pferdeköpfen am Giebel.
 * Licht von links oben wie bei den Figuren. Der Schatten auf dem Boden ist ein eigenes Bild.
 */
import { GRAS, STEIN } from './boden.mjs';
import { Blatt, hash, rausch, zellen } from '../leinwand.mjs';

export const DACH = ['#4a1d38', '#7a2c3c', '#a53f3e', '#c65a45', '#de7a53', '#f2a672'];
const MOOS = ['#5a3d38', '#7d5f3e', '#8f8145', '#a49a50'];
export const PUTZ = ['#8d6b70', '#bd9a88', '#dfc4a0', '#f2e0ba', '#f8ebcb'];
export const HOLZ = ['#33192e', '#532c35', '#74433c', '#966242', '#bb8a55'];
export const GRUEN = ['#1b3a48', '#24594f', '#337a63', '#4f9c76', '#82c596'];
const RAHMEN = ['#8a6a78', '#cfb9b0', '#f3e8d2', '#fffbee'], GLAS = ['#27476f', '#3a6f9a', '#6aa9c4', '#b8e2e6', '#f4fcf6'], ROSE = ['#8f2346', '#cf3d5c', '#f27a86', '#ffc0b8'];

export const HAUS = { w: 288, h: 240, ox: 132, oy: 200, /** Fußabdruck in Pixeln ab Fußpunkt */ fuss: { x: -112, y: -64, w: 224, h: 80 }, tuer: { x: -36, y: 24 } };
const X0 = 20, X1 = 244, B = 200, TRAUFE = 116, FIRST = 32, M = 96, WB = 216, G0 = 54, G1 = 138, RAND = 49;

/** Biberschwanzziegel: versetzte Reihen, unten gerundet. `s` zählt die Reihen hinab, `t` läuft quer. */
function ziegel(s, t, hell, seed, moos) {
  const row = Math.floor(s / 7), v = s - row * 7, q = t + (row % 2) * 4 + 800, col = Math.floor(q / 8), u = Math.floor(q - col * 8), id = hash(col, row, seed), ends = u === 0 || u === 7 ? 5 : 6;
  const m = moos ? moos(col * 8 - (row % 2) * 4 - 796, row * 7) + (id - 0.5) * 0.16 : 0, R = m > 0.7 ? [DACH[0], MOOS[0], MOOS[1], MOOS[2], MOOS[3], MOOS[3]] : m > 0.63 ? [DACH[0], DACH[1], MOOS[1], '#a8683f', MOOS[2], MOOS[3]] : DACH, L = (l) => R[Math.max(0, Math.min(5, l + hell))];
  if (v >= ends) return L(1); if (u === 0) return L(2); if (v < 1) return L(2);
  const tone = id > 0.82 ? 1 : id < 0.2 ? -1 : 0; return v >= ends - 1 && u > 1 && u < 6 ? L(4 + Math.max(0, tone)) : L(3 + tone);
}
export function balken(b, x, y, w, h) { b.rect(x, y, w, h, (_x, _y, i, j) => (w > h ? (j === 0 ? HOLZ[3] : j === h - 1 ? HOLZ[1] : hash(Math.floor(_x / 5), _y, 3) > 0.82 ? HOLZ[1] : HOLZ[2]) : (i === 0 ? HOLZ[3] : i === w - 1 ? HOLZ[1] : hash(_x, Math.floor(_y / 5), 3) > 0.82 ? HOLZ[1] : HOLZ[2]))); }
/** Schräge Strebe zwischen zwei Punkten, 4 Pixel stark */
export function strebe(b, x0, y0, x1, y1) { const n = Math.abs(y1 - y0); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + ((x1 - x0) * i) / n), y = y0 + Math.sign(y1 - y0) * i; b.set(x, y, HOLZ[3]).set(x + 1, y, HOLZ[2]).set(x + 2, y, HOLZ[2]).set(x + 3, y, HOLZ[1]); } }
const putz = (x, y) => { const n = rausch(x, y, 16, 210) * 0.6 + rausch(x, y, 8, 211) * 0.4; return n > 0.66 ? PUTZ[4] : n < 0.27 ? PUTZ[2] : PUTZ[3]; };
export const sockel = (x, y) => { const z = zellen(x, y, 10.666666666666666, 5.333333333333333, 220, { jitter: 0.35, stagger: true }); if (z.rand < 0.16) return STEIN[0]; const l = 3 + (z.id > 0.75 ? 1 : z.id < 0.3 ? -1 : 0) + (z.dy < -1 ? 1 : z.dy > 1.2 ? -1 : 0); return STEIN[Math.max(1, Math.min(5, l))]; };

function fenster(b, x, y, w, h, o = {}) {
  b.rect(x - 1, y - 1, w + 2, h + 2, HOLZ[0]).rect(x, y, w, h, (_x, _y, i, j) => (i === 0 || j === 0 ? RAHMEN[3] : i === w - 1 || j === h - 1 ? RAHMEN[1] : RAHMEN[2]));
  b.rect(x + 2, y + 2, w - 4, h - 4, (_x, _y, i, j) => (j < 2 || i < 1 ? GLAS[0] : (i + j) % 17 < 4 ? GLAS[3] : (i + j) % 17 < 5 || j < 7 ? GLAS[1] : GLAS[2]));
  if (o.gardine) for (const [s, d] of [[x + 2, 1], [x + w - 3, -1]]) for (let j = 0; j < h - 6; j++) { const k = j < 3 ? 5 : j < 8 ? 4 : j < 12 ? 3 : 2; for (let i = 0; i < k; i++) b.set(s + i * d, y + 3 + j, i === k - 1 ? RAHMEN[1] : RAHMEN[3]); }
  const mx = x + Math.floor(w / 2) - 1, my = y + Math.floor(h * 0.42); b.rect(mx, y + 2, 2, h - 4, (_x, _y, i) => RAHMEN[i ? 1 : 3]).rect(x + 2, my, w - 4, 2, (_x, _y, i, j) => RAHMEN[j ? 1 : 3]);
}
const HERZ = ['.#.#.', '#####', '.###.', '..#..'];
function laden(b, x, y, w, h) {
  b.rect(x, y, w, h, (_x, _y, i, j) => (i === 0 ? GRUEN[3] : i === w - 1 || j === h - 1 ? GRUEN[0] : j === 0 ? GRUEN[4] : j > 9 && j < h - 3 ? ((j - 10) % 3 === 2 ? GRUEN[1] : (j - 10) % 3 === 0 ? GRUEN[3] : GRUEN[2]) : GRUEN[2]));
  b.stamp(x + ((w - 5) >> 1), y + 4, HERZ, { '#': GRUEN[0] });
}
function blumenkasten(b, x, y, w, seed) {
  b.rect(x, y + 3, w, 6, (_x, _y, i, j) => (j === 0 ? HOLZ[4] : j === 5 || i === w - 1 ? HOLZ[1] : i % 8 === 7 ? HOLZ[2] : HOLZ[3])).rect(x, y + 9, w, 1, HOLZ[0]);
  for (let i = 0; i < w; i++) { const t = 1 + Math.floor(hash(i >> 1, seed, 1) * 4); for (let j = 0; j < t + 2; j++) b.set(x + i, y + 4 - j, j === t + 1 ? GRAS[4] : hash(i, j, seed) > 0.5 ? GRAS[2] : GRAS[1]); }
  for (let i = 1; i < w - 3; i += 4) { const X = x + i + Math.floor(hash(i, seed, 4) * 2), Y = y - 2 + Math.floor(hash(i, seed, 5) * 5); b.stamp(X, Y, ['.b.', 'bcb', 'aba'], { a: ROSE[0], b: ROSE[1], c: ROSE[3] }); }
}
function tuer(b, x, y, w, h) {
  b.rect(x - 4, y - 4, w + 8, h + 4, (_x, _y, i, j) => (i === 0 || j === 0 ? HOLZ[4] : i === w + 7 || (i === 3 && j > 3) || (j === 3 && i > 3 && i < w + 4) ? HOLZ[1] : HOLZ[3]));
  b.rect(x, y, w, h, (_x, _y, i, j) => (i === 0 || j < 2 ? GRUEN[0] : i === w - 1 ? GRUEN[1] : i % 6 === 5 ? GRUEN[1] : i % 6 === 0 ? GRUEN[3] : GRUEN[2]));
  // Fenster in der oberen Hälfte, Klöntür: oben und unten einzeln zu öffnen
  const f = y + 7; b.rect(x + 7, f, w - 14, 14, (_x, _y, i, j) => (i === 0 || j === 0 || i === w - 15 || j === 13 ? HOLZ[0] : (i + j) % 11 < 3 ? '#fff3b8' : '#f6c866')).rect(x + (w >> 1), f + 1, 1, 12, HOLZ[1]).rect(x + 8, f + 6, w - 16, 1, HOLZ[1]);
  const mid = y + Math.floor(h * 0.52); b.rect(x + 1, mid, w - 2, 1, GRUEN[4]).rect(x + 1, mid + 1, w - 2, 2, GRUEN[3]).rect(x + 1, mid + 3, w - 2, 1, GRUEN[0]);
  for (let i = 0; i < 11; i++) { const X = x + 5 + Math.round((i * (w - 13)) / 10); b.rect(X, mid + 8 + i, 3, 2, GRUEN[3]).set(X + 2, mid + 9 + i, GRUEN[1]); }
  b.rect(x + 1, y + h - 4, w - 2, 3, HOLZ[3]).rect(x + 1, y + h - 1, w - 2, 1, HOLZ[1]).stamp(x + w - 7, mid - 6, ['ab', 'bc'], { a: '#fff3b8', b: '#f2b63c', c: '#a0602c' });
}
function schornstein(b, x, y, w, h) {
  b.rect(x, y, w, h, (_x, _y, i, j) => { const r = Math.floor(j / 5), q = i + (r % 2) * 4, k = Math.floor(q / 8), l = (k < 1 ? 4 : k < 2 ? 3 : 2) - (hash(k, r, 230) > 0.7 ? 1 : 0); return j % 5 === 4 || q % 8 === 7 ? STEIN[1] : STEIN[Math.max(1, l)]; });
  b.rect(x - 2, y - 4, w + 4, 6, (_x, _y, i, j) => (j === 0 ? STEIN[5] : j === 5 ? STEIN[0] : i > w ? STEIN[2] : STEIN[4])).rect(x + 3, y - 7, w - 6, 4, (_x, _y, i, j) => (j === 0 ? DACH[4] : i > w - 10 ? DACH[1] : DACH[3])).rect(x + 5, y - 7, w - 10, 1, DACH[0]);
}
function hauptwand(b) {
  b.rect(X0, TRAUFE - 6, X1 - X0, B - TRAUFE + 6, putz);
  for (const x of [X0, 189, X1 - 5]) balken(b, x, TRAUFE - 4, 5, B - 10 - TRAUFE + 4);
  balken(b, X0, 177, X1 - X0, 4); balken(b, X0, B - 14, X1 - X0, 4);
  for (const [x, d] of [[148, 1], [184, -1], [198, 1], [234, -1], [28, 1]]) strebe(b, x - d * 2, 185, x + d * 2, 181);
  b.rect(X0, B - 10, X1 - X0, 10, sockel);
  for (const x of [156, 206]) { fenster(b, x, 135, 22, 38, { gardine: 1 }); laden(b, x - 11, 134, 10, 40); laden(b, x + 23, 134, 10, 40); blumenkasten(b, x - 2, 170, 26, x); }
  fenster(b, 27, 135, 18, 38, { gardine: 1 }); blumenkasten(b, 26, 170, 20, 5);
  for (let y = TRAUFE - 6; y < TRAUFE + 6; y++) for (let x = X0; x < X1; x++) b.set(x, y, HOLZ[0], y < TRAUFE + 3 ? 150 : 75); // Schatten der Traufe
  for (let y = TRAUFE; y < B; y++) for (let x = G1; x < G1 + 6 + ((y - TRAUFE) >> 4); x++) b.set(x, y, HOLZ[0], 80); // Schatten des Giebels
}
function hauptdach(b) {
  const moos = (x, y) => rausch(x, y, 32, 240) * 0.7 + rausch(x, y, 16, 241) * 0.3 + (y - 42) * 0.0022;
  b.rect(X0 - 7, FIRST, X1 - X0 + 14, TRAUFE - FIRST, (x, y) => ziegel(y - FIRST, x, 0, 241, moos));
  for (let x = X0 - 8; x < X1 + 8; x++) { const u = (x - X0 + 8) % 12; for (let j = -3; j < 4; j++) b.set(x, FIRST + j, u === 11 ? DACH[1] : j === -3 ? DACH[5] : j < 0 ? DACH[4] : j < 2 ? DACH[3] : DACH[1]); } // Firstziegel
  for (const [x, d] of [[X0 - 9, 0], [X1 + 6, 1]]) b.rect(x, FIRST - 3, 4, TRAUFE - FIRST + 5, (_x, _y, i) => (d ? [HOLZ[2], HOLZ[2], HOLZ[1], HOLZ[0]][i] : [HOLZ[1], HOLZ[4], HOLZ[3], HOLZ[2]][i])); // Ortgang
  b.rect(X0 - 7, TRAUFE, X1 - X0 + 14, 3, (_x, _y, i, j) => [HOLZ[3], HOLZ[2], HOLZ[0]][j]);
}
function giebel(b) {
  const hang = (x) => Math.abs(x + 0.5 - M), vorn = (x) => 87 + hang(x) * 0.96, hinten = (x) => 36 + hang(x) * 1.63;
  // Schatten des Quergiebels auf dem Hauptdach, dann seine beiden Dachflächen
  for (let x = M; x < M + 62; x++) for (let y = Math.floor(hinten(x) - 10); y < Math.min(TRAUFE + 1, hinten(x) + 14); y++) if (x > M + 6 && y > FIRST + 4) b.set(x, y, DACH[0], 85);
  for (let x = M - RAND; x < M + RAND; x++) for (let y = Math.ceil(hinten(x)); y <= vorn(x); y++) { const s = hang(x), left = x < M; b.set(x, y, y - hinten(x) < 1.2 ? DACH[1] : ziegel(s, y - vorn(x), left ? 1 : -1, left ? 250 : 251)); }
  for (let y = 34; y < 89; y++) for (let i = -3; i < 3; i++) b.set(M + i, y, (y - 34) % 11 === 10 ? DACH[1] : i === -3 ? DACH[4] : i < 1 ? DACH[5] : i === 1 ? DACH[3] : DACH[1]);
  // Wand
  b.poly([[G0, WB], [G1, WB], [G1, 130], [M, 90], [G0, 130]], putz);
  for (const x of [G0, G1 - 5]) balken(b, x, 132, 5, WB - 10 - 132);
  for (const [x, d] of [[60, 1], [131, -1]]) { strebe(b, x, 204, x + d * 12, 180); balken(b, d > 0 ? 59 : 115, 175, 18, 4); }
  balken(b, G0, WB - 14, 24, 4); balken(b, G1 - 24, WB - 14, 24, 4);
  balken(b, G0, 128, G1 - G0, 5); strebe(b, 68, 127, 80, 107); strebe(b, 121, 127, 109, 107); balken(b, 81, 105, 4, 23); balken(b, 107, 105, 4, 23);
  fenster(b, 88, 106, 16, 18); b.rect(86, 125, 20, 3, (_x, _y, i, j) => HOLZ[4 - j]);
  b.rect(G0, WB - 10, G1 - G0, 10, sockel);
  tuer(b, 79, 136, 34, 70);
  for (let x = G0; x < G1; x++) { const y0 = Math.ceil(vorn(x)); for (let j = 0; j < 8; j++) b.set(x, y0 + j, HOLZ[0], j < 5 ? 150 : 70); }
  // Windbretter und gekreuzte Pferdeköpfe
  for (let x = M - RAND - 2; x < M + RAND + 2; x++) { const y0 = Math.round(vorn(x)), left = x < M; for (let j = 0; j < 6; j++) b.set(x, y0 + j - 2, j === 0 ? (left ? GRUEN[4] : GRUEN[3]) : j === 5 ? GRUEN[0] : j > 3 ? GRUEN[1] : left ? GRUEN[3] : GRUEN[2]); }
  const KOPF = ['.....a..........', '....aba.........', '...abbbaa.......', '..abdbbbma......', '.abbbbbbbma.....', 'abbbbbbbbma.....', 'abbbaabbbbma....', '.aaa..abbbma....', '.......abbbma...', '.......abbbma...', '........abbbma..', '........abbbbma.', '.........abbbba.', '..........abbbba'], kopf = { a: HOLZ[0], d: HOLZ[0] };
  b.stamp(M - 17, 68, KOPF, { ...kopf, b: '#f0d9a4', m: HOLZ[4] }).stamp(M + 1, 68, KOPF.map((r) => [...r].reverse().join('')), { ...kopf, b: '#d9b680', m: HOLZ[3] }).rect(M - 3, 80, 6, 6, (_x, _y, i, j) => (i === 0 || j === 0 ? GRUEN[4] : i === 5 || j === 5 ? GRUEN[0] : GRUEN[3])); // Scheibe, die beide Bretter hält
}
function stufen(b) {
  for (const [x, y, w, h] of [[73, 206, 46, 9], [69, 215, 54, 9]]) b.rect(x, y, w, h, (_x, _y, i, j) => (j < 5 ? (j === 0 || i === 0 ? STEIN[5] : hash(_x >> 2, _y, 8) > 0.88 ? STEIN[3] : STEIN[4]) : j === h - 1 ? STEIN[0] : i % 17 === 16 ? STEIN[1] : STEIN[2]));
}
function rosenstock(b) {
  // Laub als zusammenhängende Masse aus runden Büscheln, unten breit und oben schmal, dazu ein Ausläufer unter der Traufe
  const T = []; for (let i = 0; i < 18; i++) { const t = i / 17; T.push([243 + Math.sin(i * 1.9) * (6 - t * 3), 194 - t * 72, 7.5 - t * 3]); } T.push([234, 121, 4], [228, 119, 3], [250, 190, 6], [236, 192, 6]);
  const tief = (x, y) => Math.max(...T.map(([a, c, r]) => r - Math.hypot(x - a, y - c)));
  for (let y = 110; y < 202; y++) for (let x = 218; x < 262; x++) { const d = tief(x, y) + (rausch(x, y, 4, 60) - 0.5) * 3; if (d < 0) continue; const n = rausch(x, y, 4, 61) * 0.6 + rausch(x, y, 8, 62) * 0.4 + (243 - x) * 0.012; b.set(x, y, d < 1 ? GRAS[0] : n > 0.66 ? GRAS[4] : n > 0.5 ? GRAS[2] : n > 0.33 ? GRAS[1] : GRAS[0]); }
  for (const [x, y] of [[238, 188], [247, 184], [242, 177], [249, 171], [237, 169], [245, 162], [239, 155], [246, 150], [241, 143], [233, 120], [252, 191], [231, 193], [244, 121], [240, 131]]) b.stamp(x - 2, y - 2, ['.bb..', 'bcdb.', 'bdbba', 'abba.', '.aa..'], { a: ROSE[0], b: ROSE[1], c: ROSE[3], d: ROSE[2] });
}
export function laterne(b, x, y) { b.rect(x, y, 4, 1, HOLZ[0]).rect(x + 3, y, 1, 3, HOLZ[0]).stamp(x + 1, y + 3, ['.aaa.', 'aaaaa', 'abcba', 'abcba', 'abbba', 'aaaaa'], { a: HOLZ[0], b: '#f2b63c', c: '#fff3b8' }); }

export function haus() {
  const b = new Blatt(HAUS.w, HAUS.h);
  hauptwand(b); hauptdach(b); schornstein(b, 200, 16, 18, 34);
  for (let i = 0; i < 26; i++) for (let j = 0; j < 14; j++) if (i > j * 0.7 && i < 14 + j * 0.9) b.set(206 + i, 50 + j, DACH[0], 95);
  giebel(b); laterne(b, 120, 147); rosenstock(b); stufen(b);
  const out = new Blatt(HAUS.w, HAUS.h).blit(b, 0, 0); // Außenkontur
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!b.voll(x, y) && (b.voll(x - 1, y) || b.voll(x + 1, y) || b.voll(x, y - 1) || b.voll(x, y + 1))) out.set(x, y, y > 205 ? STEIN[0] : HOLZ[0]);
  return out;
}
export function hausschatten() {
  const b = new Blatt(HAUS.w, HAUS.h), c = '#173a46', a = 95;
  b.poly([[X1 - 4, 120], [X1 + 30, 154], [X1 + 30, B + 4], [X1 - 4, B + 4]], c, a).rect(X0 - 2, B, X1 - X0 + 2, 4, c, a).poly([[G1 - 2, 196], [G1 + 14, 208], [G1 + 14, WB + 4], [G1 - 2, WB + 4]], c, a).rect(G0, WB, G1 - G0, 4, c, a).rect(71, 224, 60, 3, c, a);
  for (let i = 0; i < b.px.length; i += 4) if (b.px[i + 3]) { b.px.set([0x17, 0x3a, 0x46, a], i); } return b;
}
