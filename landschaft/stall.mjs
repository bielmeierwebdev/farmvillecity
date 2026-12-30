/** Der erste Stall: ein kleines Niederdeutsches Hallenhaus. Dickes Reetdach mit Halbwalm, Backsteinfachwerk, grünes Rundtor, Heuluke und Eulenloch. */
import { einSchatten, fenster, quer, schraeg, senkrecht, sockel, umriss } from './bauteile.mjs';
import { GRAS, HOLZ, REET, SCHATTEN, STEIN, TUER, ZIEGEL } from './farben.mjs';
import { Blatt, hash } from './leinwand.mjs';
export const STALL = { w: 136, h: 124, ox: 58, oy: 114, fuss: { x: -48, y: -48, w: 96, h: 48 }, tor: { x: 0, w: 28, h: 36 } };
const M = 58, B = 114, HW = 48, TIEFE = 32, TRAUF = 33, STEIG = 0.6, UEBER = 7, WX = 18, WALM = 15, APEX = B - TRAUF - HW * STEIG, hang = (x) => Math.abs(x + 0.5 - M), vorn = (x) => Math.floor(APEX - 4 + hang(x) * STEIG), WY = Math.round(APEX - 4 + WX * STEIG), HEU = ['#8a4a1c', '#d08a20', '#f6c238', '#ffec90'];
const backstein = (x, y) => { const r = Math.floor(y / 3), q = x + (r % 2) * 3, id = hash(Math.floor(q / 6), r, 500); return y % 3 === 2 || q % 6 === 5 ? ZIEGEL[1] : ZIEGEL[id > 0.75 ? 4 : id < 0.25 ? 2 : 3]; };
/** Reet in dicken Lagen: Jede Lage endet in ausgefransten Halmen mit dunkler Kante. `s` abwärts, `t` quer. */
function reet(s, t, h, seed) { const k = Math.floor(t / 2) + 200, z = hash(k, 1, seed) * 4, r = Math.floor((s + z) / 9), v = s + z - r * 9, g = hash(k, r, seed + 1), l = v < 1 ? 1 : v < 2 ? 2 : (t & 1) === 0 && g > 0.55 ? 2 : v > 5 && g > 0.35 ? 4 : g > 0.86 ? 4 : 3; return REET[Math.max(0, Math.min(5, l + h))]; }
function dach(b) { for (let x = M - HW - UEBER; x < M + HW + UEBER; x++) { const y1 = vorn(x); for (let y = y1 - TIEFE; y < y1; y++) b.set(x, y, reet(hang(x) * 1.1, y - y1 + 100, x < M ? 0 : -1, x < M ? 520 : 524)); } }
function wand(b) {
  b.rect(M - HW, B - TRAUF, HW * 2, TRAUF, backstein).poly([[M + HW, B - TRAUF], [M + WX, WY], [M - WX, WY], [M - HW, B - TRAUF]], (x) => { const u = ((x % 5) + 5) % 5; return HOLZ[u === 4 ? 0 : u === 0 ? 4 : hash(Math.floor(x / 5), 0, 530) > 0.6 ? 3 : 2]; });
  quer(b, M - HW, B - TRAUF - 1, HW * 2); for (const x of [M - HW, M - 31, M + 27, M + HW - 4]) senkrecht(b, x, B - TRAUF + 3, TRAUF - 8); for (const x of [M - HW, M + 18]) { quer(b, x, B - 16, 30); quer(b, x, B - 8, 30); } schraeg(b, M - 43, B - 9, M - 35, B - 13); schraeg(b, M + 41, B - 9, M + 33, B - 13); sockel(b, M - HW, B - 5, HW * 2, 5);
  fenster(b, M - 42, B - 27, 9, 9); fenster(b, M + 33, B - 27, 9, 9);
}
function tor(b) {
  const w = 28, h = 36, x0 = M - 14, bogen = (i, r) => { const u = (i + 0.5 - 14) / (14 + r); return Math.abs(u) >= 1 ? 1e9 : B - h + 9 - Math.sqrt(1 - u * u) * (9 + r); };
  for (let i = -4; i < w + 4; i++) for (let y = B - h - 5; y < B; y++) if (y >= Math.floor(bogen(i, 4))) { const drin = i >= 0 && i < w && y >= bogen(i, 0); b.set(x0 + i, y, drin ? TUER[0] : y < bogen(i, 3) || i === -4 || i === w + 3 ? HOLZ[0] : i < 1 || y < B - h - 1 ? HOLZ[4] : HOLZ[3]); }
  for (let i = 1; i < w - 1; i++) for (let y = B - h; y < B - 1; y++) if (y >= bogen(i, -1) + 1) b.set(x0 + i, y, i === 13 || i === 14 ? TUER[0] : i % 5 === 0 ? TUER[1] : i % 5 === 1 ? TUER[3] : TUER[2]);
  for (const [x, d] of [[x0 + 2, 1], [x0 + 15, -1]]) { for (let i = 0; i < 11; i++) { const y = d > 0 ? B - 5 - i : B - 15 + i; b.set(x + i, y - 1, TUER[4]).set(x + i, y, TUER[3]).set(x + i, y + 1, TUER[0]); } for (const y of [B - 6, B - 19]) b.rect(x, y, 11, 4, (X, Y, i, j) => TUER[[4, 3, 3, 0][j]]); }
  for (const y of [B - 24, B - 10]) { b.rect(x0 + 1, y, 5, 1, STEIN[3]).rect(x0 + 1, y + 1, 5, 1, STEIN[0]).rect(x0 + 22, y, 5, 1, STEIN[3]).rect(x0 + 22, y + 1, 5, 1, STEIN[0]); } b.stamp(M - 4, B - 14, ['ab....ab', 'ac....ac'], { a: '#fff0a0', b: '#f0a828', c: '#a86018' }).rect(x0 - 4, B - 2, w + 8, 3, (X, Y, i, j) => STEIN[[5, 3, 0][j]]);
}
function oben(b) {
  for (let x = M - HW - UEBER; x < M + HW + UEBER; x++) { if (hang(x) < WX - 1) continue; const y = vorn(x), k = hash(x >> 1, 1, 560); for (let j = 0; j < 5; j++) b.set(x, y + j, j === 0 ? REET[x < M ? 5 : 4] : j === 4 ? REET[0] : REET[(x < M ? 3 : 2) + (k > 0.6 ? 1 : k < 0.25 && j > 1 ? -1 : 0)]); if (hang(x) < HW) for (let j = 5; j < 8; j++) b.set(x, y + j, HOLZ[0], j < 7 ? 150 : 80); }
  const o = Math.round(APEX - 4 - WALM); for (let y = o; y < WY + 5; y++) { const t = Math.min(1, (y - o) / (WY - o)), w = 2 + t * WX; for (let x = Math.ceil(M - w); x < M + w; x++) { const j = y - WY; b.set(x, y, j >= 0 ? (j === 0 ? REET[5] : j === 4 ? REET[0] : REET[hash(x >> 1, 2, 561) > 0.6 ? 4 : hash(x >> 1, 2, 561) < 0.25 ? 2 : 3]) : Math.abs(x + 0.5 - M) > w - 1.2 ? REET[x < M ? 5 : 0] : reet(y - o + 2, Math.round(((x + 0.5 - M) / w) * WX) + 60, x < M ? 1 : 0, 540)); } } for (let y = WY + 5; y < WY + 8; y++) for (let x = M - WX - 1; x < M + WX + 1; x++) b.set(x, y, HOLZ[0], y < WY + 7 ? 150 : 80);
  for (let y = o - TIEFE + WALM; y < o + 2; y++) for (let i = -3; i < 3; i++) b.set(M + i, y, (y + 100) % 7 === 0 ? HOLZ[i < 0 ? 4 : 2] : i === -3 ? '#b87a94' : i === 2 ? '#3a1c2c' : hash(i, y, 562) > 0.6 ? '#9c5e7c' : '#7c4664');
  b.stamp(M - 6, o + 1, ['.....oo.....', '....oooo....', '..oowwwwoo..', '..owdwwdwo..', '..owdwwdwo..', '.oowwggwwoo.', '.oobwwwwboo.', 'llllllllllll', 'mmmmmmmmmmmm'], { o: HOLZ[0], w: '#fff2d0', d: HOLZ[0], g: '#f0a828', b: '#d09a58', l: HOLZ[4], m: HOLZ[1] });
}
export function stall() {
  const b = new Blatt(STALL.w, STALL.h); dach(b); wand(b); oben(b); const y = WY + 7; b.rect(M - 8, y, 16, 10, HOLZ[0]).rect(M - 7, y + 1, 14, 9, '#1c0a14').stamp(M - 7, y + 3, ['....h..h......', '..hmhhmhmh.h..', '.hmhmhmmhmhmh.', 'hmhmlmhmlmhmmh', 'mlmhmlmhmlmhml', 'lmlmlmlmlmlmlm', '.l.m..l.m.l.m.', '...l....l.....'], { h: HEU[3], m: HEU[2], l: HEU[1] }); tor(b);
  for (const [x, w] of [[M - HW, 26], [M + 20, 28]]) for (let i = 0; i < w; i++) { const n = Math.floor(hash(i, x, 570) * 3.4); for (let j = 0; j < n; j++) b.set(x + i, B - 1 - j, GRAS[j === n - 1 ? 4 : 2]); } return umriss(b, HOLZ[0]);
}
export function stallschatten() { const b = new Blatt(STALL.w, STALL.h), r = M + HW; b.poly([[r - 1, B - 38], [r + 18, B - 20], [r + 18, B + 3], [r - 1, B + 3]], SCHATTEN).rect(M - HW - 1, B, HW * 2 + 1, 3, SCHATTEN); return einSchatten(b); }
