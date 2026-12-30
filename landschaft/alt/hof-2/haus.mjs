/** Das Bauernhaus, erste Ausbaustufe: klein und gedrungen, Fachwerk mit Quergiebel, dickes Ziegeldach, Pferdeköpfe, Kletterrose. */
import { blumenkasten, einSchatten, fenster, laden, quer, schraeg, senkrecht, sockel, umriss, ziegel } from './bauteile.mjs';
import { DACH, GRAS, HOLZ, LAUB, PUTZ, SCHATTEN, STEIN, TUER } from './farben.mjs';
import { Blatt, hash } from './leinwand.mjs';
export const HAUS = { w: 136, h: 120, ox: 60, oy: 100, fuss: { x: -48, y: -48, w: 96, h: 48 }, tuer: { x: -15, y: 10, h: 35 } };
const X0 = 12, X1 = 108, B = 100, TRAUFE = 64, FIRST = 28, M = 45, WB = 106, G0 = 23, G1 = 67, RAND = 27;
const hang = (x) => Math.abs(x + 0.5 - M), vorn = (x) => 45 + hang(x) * 0.85, hinten = (x) => 31 + hang(x) * 1.37;
const putz = (x, y) => { const k = hash(x >> 2, y >> 1, 40); return k > 0.93 ? PUTZ[4] : k < 0.05 ? PUTZ[2] : PUTZ[3]; };
function hauptteil(b) {
  b.rect(X0, TRAUFE - 4, X1 - X0, B - TRAUFE + 4, putz); for (const x of [X0, X1 - 4]) senkrecht(b, x, TRAUFE, B - 6 - TRAUFE); quer(b, X0, 85, X1 - X0); quer(b, X0, B - 9, X1 - X0); sockel(b, X0, B - 5, X1 - X0, 5);
  fenster(b, 80, 70, 13, 14, true); laden(b, 74, 69, 16); laden(b, 94, 69, 16); blumenkasten(b, 79, 82, 15); schraeg(b, 71, 90, 75, 88);
  for (let x = X0; x < X1; x++) for (let j = 0; j < 4; j++) b.set(x, TRAUFE + j, PUTZ[0], j < 2 ? 190 : 100);
  b.rect(X0 - 6, FIRST, X1 - X0 + 12, TRAUFE - FIRST, (x, y) => ziegel(y - FIRST + 2, x, 0, 241)); b.rect(X0 - 6, TRAUFE, X1 - X0 + 12, 2, (x, y, i, j) => HOLZ[j ? 0 : 3]);
  for (let x = X0 - 7; x < X1 + 7; x++) { const u = (x + 100) % 9; b.set(x, FIRST - 3, DACH[u === 8 ? 1 : 5]).set(x, FIRST - 2, DACH[u === 8 ? 1 : 4]).set(x, FIRST - 1, DACH[u === 8 ? 0 : 3]).set(x, FIRST, DACH[0]); }
  for (const [x, F] of [[X0 - 8, [4, 3]], [X1 + 6, [2, 1]]]) b.rect(x, FIRST - 3, 2, TRAUFE - FIRST + 5, (X, Y, i) => HOLZ[F[i]]);
}
function schornstein(b, x, y) { b.rect(x - 1, y - 1, 13, 23, STEIN[0]).rect(x, y + 4, 11, 17, (X, Y, i, j) => { const r = Math.floor(j / 4), q = i + (r % 2) * 3; return j % 4 === 3 || q % 6 === 5 ? STEIN[0] : STEIN[i < 3 ? 3 : i < 8 ? 2 : 1]; }).rect(x - 2, y - 1, 15, 5, (X, Y, i, j) => (j === 0 || j === 4 || i === 0 || i === 14 ? STEIN[0] : j === 1 ? STEIN[4] : STEIN[i < 9 ? 3 : 2])).rect(x + 2, y - 3, 7, 2, (X, Y, i, j) => (j ? DACH[2] : DACH[0])); }
function giebel(b) {
  for (let x = M; x < M + 32; x++) for (let y = Math.max(FIRST + 2, Math.floor(hinten(x) - 5)); y < Math.min(TRAUFE, hinten(x) + 5); y++) b.set(x, y, DACH[0], 110);
  for (let x = M - RAND; x < M + RAND; x++) for (let y = Math.ceil(hinten(x)); y <= vorn(x); y++) b.set(x, y, y - hinten(x) < 1 ? DACH[0] : ziegel(hang(x) + 1, y - vorn(x), x < M ? 0 : -1, x < M ? 250 : 252)); b.rect(M - 2, 30, 4, 17, (X, Y, i, j) => (j % 8 === 7 ? DACH[1] : DACH[[5, 4, 3, 1][i]]));
  b.poly([[G0, WB], [G1, WB], [G1, 65], [M, 46], [G0, 65]], putz); for (const x of [G0, G1 - 4]) senkrecht(b, x, 66, WB - 6 - 66); quer(b, G0, 63, G1 - G0); schraeg(b, 33, 62, 37, 55); schraeg(b, 55, 62, 51, 55); quer(b, G0, 85, 9); quer(b, G1 - 9, 85, 9); sockel(b, G0, WB - 6, G1 - G0, 6);
  // Rundes Giebelfenster
  b.stamp(M - 5, 52, ['...oooo...', '..owwwwo..', '.owgcwggwo', 'owgccwgbgo', 'owwwwwwwwo', 'owbggwggbo', '.owbgwgbo.', '..owwwwo..', '...oooo...'], { o: HOLZ[0], w: '#fffaf0', g: '#58aee0', c: '#c0f0fa', b: '#2c6cb4' });
  tuer(b, M - 9, 68); for (let x = G0; x < G1; x++) for (let j = 0; j < 5; j++) b.set(x, Math.ceil(vorn(x)) + j, PUTZ[0], j < 3 ? 190 : 100);
  for (let x = M - RAND - 1; x < M + RAND + 1; x++) for (let j = 0; j < 5; j++) b.set(x, Math.round(vorn(x)) - 2 + j, j === 0 || j === 4 ? TUER[0] : x < M ? TUER[j === 1 ? 4 : 3] : TUER[j === 1 ? 3 : 2]);
  const K = ['...oo.......', '..ohho......', '.ohdhho.....', 'ohhhhhho....', 'ohhoohhho...', '.oo..ohhho..', '......ohhho.', '.......ohhho', '........ohhh']; b.stamp(M - 11, 34, K, { o: HOLZ[0], h: '#ffe6ac', d: HOLZ[0] }).stamp(M - 1, 34, K.map((r) => [...r].reverse().join('')), { o: HOLZ[0], h: '#ecbc6c', d: HOLZ[0] }).stamp(M - 2, 42, ['aab', 'aab', 'bbb'], { a: TUER[4], b: TUER[2] });
}
function tuer(b, x, y) {
  b.rect(x - 2, y - 2, 22, 36, HOLZ[0]).rect(x - 1, y - 1, 20, 35, (X, Y, i, j) => (i < 2 || j < 2 ? HOLZ[4] : HOLZ[3])).rect(x + 1, y + 1, 16, 33, (X, Y, i, j) => (i === 0 || j === 0 || i === 15 ? TUER[0] : i % 5 === 0 ? TUER[1] : i % 5 === 1 ? TUER[3] : TUER[2]));
  b.stamp(x + 4, y + 4, ['.oooooooo.', 'oyylooyylo', 'oylloollyo', 'ollyoolyyo', 'oooooooooo', 'oylloollyo', 'ollyoolyyo', '.oooooooo.'], { o: HOLZ[0], y: '#ffc83c', l: '#fff0a0' }).rect(x + 2, y + 17, 14, 3, (X, Y, i, j) => TUER[[4, 3, 0][j]]).stamp(x + 13, y + 14, ['ab', 'bc'], { a: '#fff0a0', b: '#f0a828', c: '#8a4a1c' }).rect(x + 2, y + 31, 14, 3, (X, Y, i, j) => HOLZ[[4, 3, 1][j]]);
}
function rose(b) {
  const F = LAUB.eiche; for (const [x, y, r] of [[106, 98, 6], [103, 91, 5], [108, 85, 5], [104, 78, 5], [107, 71, 4], [101, 67, 3]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) + hash(x + i, y + j, 5) * 1.2; if (d < r + 0.5) b.set(x + i, y + j, d > r - 0.7 ? F[0] : F[Math.max(1, Math.min(5, Math.round(2.8 - (i + j * 1.4) / r + (hash((x + i) >> 1, (y + j) >> 1, 6) - 0.5) * 2.2)))]); }
  for (const [x, y] of [[104, 96], [109, 91], [102, 88], [107, 82], [103, 76], [107, 71], [100, 66], [109, 99]]) b.stamp(x - 2, y - 2, ['.oo.', 'ohmo', 'ommo', '.oo.'], { o: '#7a1030', h: '#ffb8cc', m: '#f04476' });
}
export function haus() {
  const b = new Blatt(HAUS.w, HAUS.h); hauptteil(b); schornstein(b, 86, 12); giebel(b); rose(b);
  b.stamp(57, 71, ['..o..', '.ooo.', 'ooooo', 'oyhyo', 'oyhyo', 'ooooo'], { o: HOLZ[0], y: '#ffb82c', h: '#fff4b0' }); for (const [x, y, w] of [[33, 102, 24], [31, 107, 28]]) b.rect(x, y, w, 5, (X, Y, i, j) => (j === 4 ? STEIN[0] : j < 2 ? STEIN[5 - (j && i > w - 4 ? 1 : 0)] : i % 9 === 8 ? STEIN[1] : STEIN[3]));
  for (const [x, w] of [[12, 9], [70, 28]]) for (let i = 0; i < w; i++) for (let j = 0; j < 1 + Math.floor(hash(i, x, 7) * 3); j++) b.set(x + i, B - 1 - j, GRAS[j ? 4 : 2]); return umriss(b, HOLZ[0]);
}
export function hausschatten() { const b = new Blatt(HAUS.w, HAUS.h); b.poly([[X1 - 2, 70], [X1 + 16, 86], [X1 + 16, B + 3], [X1 - 2, B + 3]], SCHATTEN).rect(X0 - 1, B, X1 - X0 + 1, 3, SCHATTEN).rect(G0, WB, G1 - G0 + 6, 3, SCHATTEN).rect(32, 112, 30, 2, SCHATTEN).rect(G1, B, 7, 8, SCHATTEN); return einSchatten(b); }
