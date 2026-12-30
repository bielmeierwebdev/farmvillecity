/**
 * Entwurf B: ein Hofausschnitt näher an Stardew Valley. Warme, kräftige Farben, Gras aus sichtbaren Halmen, Kronen aus
 * einzelnen Blättern, dunkle Umrisse, dicht gefüllt. Nur ein Schaubild zur Entscheidung, noch keine Kacheln.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { gross, png } from '../../figuren/pinsel.mjs';
import { abstand, richtung, T } from './boden.mjs';
import { haus } from './haus.mjs';
import { Blatt, hash, rausch } from '../leinwand.mjs';
const { PNG } = createRequire(new URL('../../prototyp/package.json', import.meta.url))('pngjs');

const W = 22, H = 14, w = W * T, h = H * T;
const G = ['#17542b', '#2f8428', '#50a826', '#70c22b', '#9cda38', '#d0f05a'], GS = ['#0f3b2e', '#18592f', '#23722e', '#338a2f', '#52a336', '#7dbd42'];
const E = ['#7a3f1d', '#b26a22', '#e59f38', '#efab40', '#f4b64c', '#ffdc86'], A = ['#4b2418', '#6f3a1f', '#935228', '#ac6832', '#c98644', '#e3a75f'];
const LAUB = ['#0b2627', '#0f4a2a', '#18742c', '#309c2e', '#68c436', '#bdea50'], BUSCH = ['#0a2530', '#0d443f', '#15694f', '#26935c', '#58c06c', '#abe884'];
const HOLZ = ['#2b131c', '#552a20', '#87481f', '#b96c28', '#e09a3e', '#f8c869'], PFAHL = ['#24121e', '#472624', '#70402c', '#9a6238', '#c48c50', '#e8bb78'], STEIN = ['#2f2a40', '#5a5570', '#8a879c', '#b5b4c0', '#dadbe0', '#f6f5f0'];
const S = '#0f3040';

// ---- Boden: Erde ist die Fläche des Hofs, Gras wächst hinein
const ERDE = { 5: [6, 9], 6: [2, 13], 7: [0, 15], 8: [0, 22], 9: [0, 22], 10: [1, 13], 11: [2, 12], 12: [2, 12], 13: [3, 12], 14: [4, 11] };
const erde = (x, y) => !!ERDE[y] && x >= ERDE[y][0] && x <= ERDE[y][1];
const maske = (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].reduce((m, [i, j], k) => m | (erde(x + i, y + j) ? 1 << k : 0), 0);
function rand(x, y) { const X = Math.max(0, Math.min(W - 1, Math.floor(x / T))), Y = Math.max(0, Math.min(H - 1, Math.floor(y / T))), m = maske(X, Y), u = x - X * T, v = y - Y * T; return { d: abstand(m, u, v) + (rausch(x, y, 32, 700, 1024) - 0.5) * 12 + (rausch(x, y, 16, 701, 1024) - 0.5) * 7, n: richtung(m, u, v) }; }
/** Halme in versetzten Reihen: dunkler Fuß, helle Spitze */
const HALME = [['a.', 'ab', 'bb', 'c.'], ['.a', 'ba', 'b.', 'c.'], ['a..', 'ab.', '.bc', '.c.'], ['..a', '.ab', 'cb.', '.c.'], ['a.a', 'bab', '.bc'], ['a', 'b', 'c']];
function wiese(b, dunkel) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = rausch(x, y, 64, 702, 1024) * 0.6 + rausch(x, y, 16, 703, 1024) * 0.4, F = dunkel(x, y) ? GS : G; b.set(x, y, F[n > 0.63 ? 3 : 2]); }
  for (let j = 0; j < h / 4 + 1; j++) for (let i = 0; i < w / 4 + 1; i++) {
    const x = Math.floor(i * 4 + (j % 2) * 2 + hash(i, j, 704) * 3), y = Math.floor(j * 4 + hash(i, j, 705) * 3) - 2, n = rausch(Math.max(0, x), Math.max(0, y), 32, 706, 1024), k = hash(i, j, 707), F = dunkel(x, y + 2) ? GS : G, t = n > 0.6 ? 1 : 0; if (k < 0.24) continue;
    b.stamp(x, y, HALME[Math.floor(hash(i, j, 708) * 6)], k > 0.95 ? { a: F[5], b: F[4], c: F[1] } : k > 0.5 ? { a: F[3 + t], b: F[3], c: F[1] } : { a: F[2 + t], b: F[2], c: F[k < 0.32 ? 0 : 1] });
  }
}
function hofboden(b, dunkel) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const { d, n } = rand(x + 0.5, y + 0.5); if (d < 0) continue; const f = rausch(x, y, 16, 709, 1024) * 0.55 + rausch(x, y, 8, 710, 1024) * 0.45, oben = n[1] > 0.3 ? 4 : n[0] > 0.4 ? 2 : 1;
    b.set(x, y, d < oben * 0.6 ? E[0] : d < oben + 1.5 ? E[1] : f > 0.66 ? E[4] : f < 0.32 ? E[2] : E[3]);
  }
  for (let j = 0; j < h / 11; j++) for (let i = 0; i < w / 11; i++) { const x = Math.floor((i + hash(i, j, 711)) * 11), y = Math.floor((j + hash(i, j, 712)) * 11), k = hash(i, j, 713); if (rand(x, y).d < 8 || k < 0.45) continue; k > 0.965 ? b.stamp(x, y, ['.ab.', 'abbc', '.cc.'], { a: STEIN[4], b: STEIN[3], c: E[0] }) : k > 0.84 ? b.stamp(x, y, ['ab', 'cc'], { a: E[5], b: E[4], c: E[1] }) : b.stamp(x, y, k > 0.62 ? ['aa.', '..a'] : ['aa'], { a: E[k > 0.55 ? 2 : 4] }); }
  // Grasbüschel am Rand, über die Erde hinaus
  for (let y = 0; y < h; y += 3) for (let i = 0; i < w / 3; i++) { const x = i * 3 + (y % 2), { d, n } = rand(x, y); if (Math.abs(d) > 1.9) continue; const l = 4 + Math.floor(hash(i, y, 714) * 5), F = dunkel(x, y) ? GS : G, lit = hash(i, y, 715) > 0.4 ? 1 : 0, sx = Math.round(n[0] * 2.2), auf = n[1] < 0.3;
    for (let q = 0; q < l; q++) { const t = q / l, X = x + Math.round(sx * t), Y = auf ? y + 2 - q : y - 2 + q; b.set(X - 1, Y, F[0]).set(X + 2, Y, F[t > 0.6 ? 0 : 1]); b.set(X, Y, F[Math.min(5, (t > 0.55 ? 4 : 3) + (t > 0.75 ? lit : 0))]); if (t < 0.7) b.set(X + 1, Y, F[t > 0.4 ? 3 : 2]); } if (!auf) b.set(x + sx, y - 2 + l, F[0]); }
}
// ---- Laub aus einzelnen Blättern, von unten nach oben wie Schindeln gelegt
const BLATT = [['..ooooo..', '.ohhhmmo.', 'ohhmmmmmo', 'ohmmmmmdo', 'ommmmmddo', '.ommmddo.', '..ommdo..', '...odo...', '....o....'], ['.ooooo...', 'ohhhmmo..', 'ohmmmmmo.', 'ohmmmmmdo', '.ommmmmdo', '.oommmddo', '...ommdo.', '....odo..', '.....o...'], ['...ooooo.', '..ohhmmmo', '.ohhmmmmo', 'ohmmmmmdo', 'ohmmmmdo.', 'ommmmddo.', '.ommdoo..', '..odo....', '..o......']];
const KLEIN = [['..ooo..', '.ohhmo.', 'ohmmmdo', '.ommmdo', '..ommo.', '...oo..'], ['..ooo..', '.ohhmo.', 'ohmmmdo', 'ommmdo.', '.ommo..', '..oo...']];
function laub(b, B, F, s, o = {}) {
  const bl = o.klein ? KLEIN : BLATT, sx = o.klein ? 5.4 : 7.2, sy = o.klein ? 4 : 5.6, x0 = Math.min(...B.map((q) => q[0] - q[2])), x1 = Math.max(...B.map((q) => q[0] + q[2])), y0 = Math.min(...B.map((q) => q[1] - q[3])), y1 = Math.max(...B.map((q) => q[1] + q[3])), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const t = (x, y) => { let r = -1; for (const [a, c, p, q] of B) { const nx = (x - a) / p, ny = (y - c) / q, k = nx * nx + ny * ny; if (k < 1) r = Math.max(r, 1 - k); } return r; };
  for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) if (t(x, y) > 0.06) b.set(x, y, F[0]);
  for (let j = Math.ceil((y1 - y0) / sy); j >= 0; j--) for (let i = 0; i <= (x1 - x0) / sx; i++) {
    const x = x0 + (i + (j % 2) / 2 + (hash(i, j, s) - 0.5) * 0.6) * sx, y = y0 + (j + (hash(i, j, s + 1) - 0.5) * 0.7) * sy, r = t(x, y); if (r < 0.04) continue;
    const u = (x - mx) / ((x1 - x0) / 2), v = (y - my) / ((y1 - y0) / 2), L = 2.9 - u * 0.75 - v * 1.35 + (r - 0.5) * 0.9 + (hash(i, j, s + 2) - 0.5) * 1.3, l = Math.max(1, Math.min(4, Math.round(L))); if (hash(i, j, s + 3) < 0.06 && r > 0.3) continue;
    b.stamp(Math.round(x) - (o.klein ? 3 : 4), Math.round(y) - (o.klein ? 3 : 4), bl[Math.floor(hash(i, j, s + 4) * bl.length)], { o: F[Math.max(0, l - 2)], h: F[l + 1], m: F[l], d: F[l - 1] });
  }
}
function stamm(b, x, y, hoch, b0) {
  const R = [[-1, 1.1, 5], [-0.45, 0.55, 8], [0.35, 0.5, 8], [1, 1, 4]];
  for (let q = 0; q < hoch; q++) { const t = q / hoch, br = b0 * (0.5 + 0.12 * Math.pow(t, 4)) + Math.pow(1 - t, 7) * b0 * 0.7, l = Math.round(x - br), r = Math.round(x + br); for (let X = l; X < r; X++) { const u = (X - l) / (r - l), m = Math.sin(X * 1.25 + q * 0.09 + Math.sin(q * 0.23) * 1.2); b.set(X, y - q, X === l || X === r - 1 ? HOLZ[0] : m > 0.72 ? HOLZ[1] : HOLZ[t > 0.78 ? 2 : u < 0.22 ? 3 : u < 0.5 ? 5 : u < 0.68 ? 4 : u < 0.85 ? 3 : 2]); } }
  for (const [a, k, n] of R) for (let i = 0; i < n + 4; i++) { const X = x + a * b0 * 0.75 + Math.sign(a) * i * k, Y = y + Math.round(i * 0.55) - 2; b.rect(Math.round(X), Y - 1, 2, 4, HOLZ[0]); b.rect(Math.round(X), Y - 1, 2, 2, a < 0 ? HOLZ[4] : HOLZ[3]); }
}
function schatten(b, x, y, rx, ry) { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 < 1 + (hash((x + i) >> 2, (y + j) >> 1, 9) - 0.5) * 0.35) b.set(x + i, y + j, S, 120); }
const baum = (v) => (b, x, y) => { stamm(b, x, y, 52, 12); laub(b, [[x, y - 80, 43, 41], [x - 9, y - 66, 38, 32], [x + 11, y - 64, 36, 31]], LAUB, 720 + v * 10); };
const busch = (v, F = BUSCH) => (b, x, y) => { laub(b, [[x, y - 21, 27, 20], [x - 15, y - 14, 18, 15], [x + 15, y - 14, 18, 15]], F, 760 + v * 10, { klein: true }); if (v % 2) for (let i = 0; i < 9; i++) b.stamp(Math.round(x - 24 + hash(i, v, 1) * 44), Math.round(y - 34 + hash(i, v, 2) * 24), ['.oo.', 'ohmo', 'ommo', '.oo.'], { o: '#6b1638', h: '#ffc4d0', m: '#ee4f78' }); };
function pfosten(b, x, y) { b.rect(x - 6, y - 32, 12, 33, PFAHL[0]).rect(x - 5, y - 31, 10, 31, (X, Y, i, j) => (j < 5 ? (j === 0 || j === 4 || i === 0 || i === 9 ? PFAHL[4] : PFAHL[5]) : i === 0 ? PFAHL[2] : i < 4 ? PFAHL[4] : i < 7 ? PFAHL[3] : PFAHL[2])); for (const [i, j, n] of [[2, 9, 7], [6, 13, 8], [4, 21, 5]]) b.rect(x - 5 + i, y - 31 + j, 1, n, PFAHL[1]); for (const [X, Y] of [[-6, -32], [5, -32]]) { const k = ((y + Y) * b.w + x + X) * 4; b.px[k + 3] = 0; } b.rect(x - 4, y - 28, 8, 1, PFAHL[3]); }
const zaun = (n) => (b, x, y) => { for (const o of [-24, -12]) b.rect(x, y + o, (n - 1) * T, 8, (X, Y, i, j) => (j === 0 || j === 7 ? PFAHL[0] : j < 3 ? PFAHL[4] : j < 5 ? PFAHL[hash(X >> 3, Y, 5) > 0.75 ? 2 : 3] : PFAHL[2])); for (let i = 0; i < n; i++) pfosten(b, x + i * T, y); for (let i = 0; i < n * 5; i++) if (hash(i, y, 6) > 0.45) grasbuschel(b, x - 8 + Math.floor((i * (n - 1) * T) / (n * 5)), y + 2, i); };
function grasbuschel(b, x, y, v) { for (let i = 0; i < 4; i++) { const n = 4 + Math.floor(hash(i, v, 8) * 5), k = i < 2 ? -1 : 1; for (let q = 0; q < n; q++) b.set(x + i * 2 + (q > n / 2 ? k : 0), y - q, G[q < 1 ? 0 : q < n / 2 ? 2 : q === n - 1 ? 5 : 4]); } }
/** Hohes Unkraut, Steine, Blumen, Pflanzen */
const kraut = (b, x, y) => { for (let i = 0; i < 11; i++) { const a = (i - 5) / 5, n = 12 - Math.abs(a) * 4 + hash(i, x, 1) * 4; for (let q = 0; q < n; q++) { const X = Math.round(x + a * 5 + a * q * 0.55), l = q > n - 3 ? 5 : q > n * 0.5 ? 4 : q > 2 ? 3 : 1; b.set(X - 1, y - q, G[0]).set(X, y - q, G[l]); } } };
const stein = (b, x, y) => b.stamp(x - 9, y - 13, ['.....ooooo......', '...oohhhhhoo....', '..ohhhhlllmmo...', '.ohhhllllmmmmo..', '.ohhllllmmmmmdo.', 'ohhlllomllmmmddo', 'olllloohhllmmddo', 'olllmohhllmmdddo', 'ommmmollmmmmddo.', '.oddmommmmdddoo.', '..oooooddddoo...', '.......oooo.....'], { o: STEIN[0], h: STEIN[5], l: STEIN[4], m: STEIN[2], d: STEIN[1] });
const blumen = (F) => (b, x, y) => { for (const [i, j] of [[0, 0], [9, -5], [15, 3], [5, 7]]) b.stamp(x + i, y + j, ['..w..', '.wsw.', 'wsgsw', '.wsw.', '..w..', '..d..', '.dd..'], { w: F[0], s: F[1], g: '#ffd23c', d: G[0] }); };
const ROSETTE = ['.........oooo.........', '..oooo..ohhmoo..ooo...', '.ohhhmooohmmmoooohhoo.', '.ohhmmmohhmmmohhhhmmo.', '..ohmmmmohmmmohhmmmdo.', '..oohmmmdommmommmmdo..', '.oooohmmmommomddddooo.', 'ohhhmoommmhhmmddoohhmo', 'ohhmmmmmmhhhmmmmhhmmmo', '.ohmmmmmdmhhmmdmmmmmdo', '..oommmddmmmmmddmmmdo.', '.ooohhmmoommmdoommmoo.', '.ohhmmmdoohmmdohmmmdo.', '..ohmmddo.ohmdoommddo.', '...oooo...ohdo..oooo..', '...........oo.........'];
const pflanze = (b, x, y) => b.stamp(x - 11, y - 13, ROSETTE, { o: '#0e3b34', h: '#8fe88a', m: '#36b36a', d: '#1a7d56' });
function beet(b, X0, Y0, n, m) {
  const x0 = X0 * T, y0 = Y0 * T, wd = n * T, hg = m * T;
  for (let y = 0; y < hg; y++) for (let x = 0; x < wd; x++) { const r = 5, ex = Math.min(x, wd - 1 - x), ey = Math.min(y, hg - 1 - y); if (ex < r && ey < r && Math.hypot(r - ex, r - ey) > r + 0.5) continue; const X = x0 + x, Y = y0 + y, e = Math.min(ex, ey) + (hash(X >> 1, Y >> 1, 720) - 0.5) * 1.4; if (e < 0.2) continue; b.set(X, Y, e < 1.6 ? A[y < 4 ? 0 : 1] : e < 3.2 ? A[2] : A[rausch(X, Y, 8, 723, 1024) > 0.64 ? 4 : 3]); }
}
/** Krume: Kuhlen und Schollen in lockeren Reihen, dazu eine dunkle Mulde um jede Pflanze */
function krume(b, X0, Y0, n, m) {
  for (let j = 0; j < m * 4; j++) for (let i = 0; i < n * 3; i++) { const x = X0 * T + 5 + Math.floor((i + hash(i, j, 724) * 0.7) * T / 3), y = Y0 * T + 4 + Math.floor((j + hash(i, j, 725) * 0.6) * T / 4), k = hash(i, j, 726); if (x > (X0 + n) * T - 9 || y > (Y0 + m) * T - 6 || k < 0.2) continue; b.stamp(x, y, k > 0.75 ? ['.hh.', 'hllm', '.dd.'] : k > 0.45 ? ['dddd.', '.lll'] : ['.dd', 'll.'], { h: A[5], l: A[4], m: A[2], d: A[k > 0.45 ? 1 : 2] }); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (let y = -6; y <= 6; y++) for (let x = -12; x <= 12; x++) { const q = (x / 12) ** 2 + (y / 6) ** 2; if (q < 1) b.set((X0 + i) * T + 16 + x, (Y0 + j) * T + 23 + y, A[q > 0.72 && y < 0 ? 1 : 2]); }
}
/** Haus in kräftigen, warmen Farben */
function warm(q) { const o = new Blatt(q.w, q.h); for (let i = 0; i < q.px.length; i += 4) { if (!q.px[i + 3]) continue; const [r, g, b] = q.px.subarray(i, i + 3), l = 0.3 * r + 0.59 * g + 0.11 * b, f = (c, k) => Math.max(0, Math.min(255, Math.round(((l + (c - l) * 1.22) - 128) * 1.1 + 128 + k))); o.px.set([f(r, 6), f(g, 0), f(b, -14), 255], i); } return o; }

export function entwurf() {
  const b = new Blatt(w, h), dinge = [], ding = (f, x, y, tief = y) => dinge.push([f, Math.round(x), Math.round(y), tief]);
  const BAUM = [[18, 104, 0], [92, 70, 1], [372, 96, 2], [446, 74, 0], [520, 102, 1], [600, 78, 2], [678, 110, 0], [680, 396, 1], [28, 440, 2]];
  const dunkel = (x, y) => BAUM.some(([a, c]) => ((x - a) / 58) ** 2 + ((y - c - 2) / 27) ** 2 < 1 + (rausch(Math.max(0, x), Math.max(0, y), 16, 730, 1024) - 0.5) * 0.9) || (y < 46 + (rausch(Math.max(0, x), 0, 32, 731, 1024) - 0.5) * 30);
  wiese(b, dunkel); hofboden(b, dunkel); beet(b, 13, 10, 6, 3); krume(b, 13, 10, 6, 3); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) if (!(i === 5 && j === 2)) ding(pflanze, (13 + i) * T + 16, (10 + j) * T + 22);
  for (const [x, y, v] of BAUM) { schatten(b, x + 5, y + 2, 34, 11); ding(baum(v), x, y); }
  for (const [x, y, v, F] of [[52, 128, 0], [134, 58, 1], [404, 128, 1], [478, 132, 0, LAUB], [566, 128, 3], [640, 142, 2, LAUB], [648, 440, 1], [330, 40, 2, LAUB], [20, 176, 3], [250, 34, 0], [440, 448, 2], [70, 446, 1]]) { schatten(b, x + 4, y - 2, 30, 8); ding(busch(v, F), x, y); }
  const hx = 3 * T, hy = 6 * T - 6; b.rect(hx + 2, hy - 2, 226, 9, S, 120).rect(hx + 34, hy + 15, 90, 6, S, 120); b.poly([[hx + 220, hy - 62], [hx + 246, hy - 34], [hx + 246, hy + 6], [hx + 220, hy + 6]], S, 120); ding((c, x, y) => c.blit(warm(haus()), x - 20, y - 200), hx, hy, hy + 10);
  b.rect(412, 224, 300, 5, S, 100); ding(zaun(10), 416, 224); b.rect(408, 440, 230, 5, S, 90);
  for (const [f, x, y] of [[stein, 366, 196], [stein, 60, 250], [stein, 610, 208], [kraut, 390, 176], [kraut, 34, 236], [kraut, 300, 438], [kraut, 628, 340], [kraut, 640, 362], [kraut, 510, 176], [kraut, 348, 214], [kraut, 24, 372], [blumen(['#ffffff', '#cfe0ff']), 420, 168], [blumen(['#ff8fc0', '#ffd0e6']), 590, 170], [blumen(['#ffffff', '#cfe0ff']), 654, 190], [blumen(['#ffe34a', '#fff3a0']), 24, 332], [blumen(['#ff8fc0', '#ffd0e6']), 330, 176], [blumen(['#ffe34a', '#fff3a0']), 628, 384], [kraut, 128, 330], [kraut, 236, 292], [stein, 206, 380], [kraut, 220, 384], [kraut, 352, 398], [kraut, 372, 248], [blumen(['#ffffff', '#cfe0ff']), 52, 290]]) ding(f, x, y);
  const p = PNG.sync.read(fs.readFileSync(new URL('../../figuren/assets/levke-stehen.png', import.meta.url))), l = new Blatt(p.width, p.height); p.data.copy(l.px); schatten(b, 330, 300, 13, 4); ding((c, x, y) => c.blit(l.teil(0, 0, 48, 72), x - 24, y - 69), 328, 300);
  for (const [f, x, y] of dinge.sort((a, c) => a[3] - c[3])) f(b, x, y); return b;
}
if (process.argv[1]?.endsWith('entwurf-b.mjs')) fs.writeFileSync(new URL('../../docs/bilder/entwurf-b.png', import.meta.url), png(gross(entwurf(), 2)));
