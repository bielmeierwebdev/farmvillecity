/**
 * Der erste Stall: ein kleines Niederdeutsches Hallenhaus. Reetdach mit Halbwalm, Fachwerk mit Backstein, grünes Rundtor,
 * Heuluke und Eulenloch. Giebel zum Betrachter, damit er sich vom Wohnhaus deutlich unterscheidet.
 */
import { GRAS, STEIN } from './boden.mjs';
import { balken, DACH, GRUEN, HOLZ, sockel, strebe } from './haus.mjs';
import { Blatt, hash, rausch } from '../leinwand.mjs';

export const REET = ['#3f2a3c', '#5e4547', '#80644f', '#a3875c', '#c3a970', '#dfca90'];
const MOOS = ['#5a5a3e', '#76794a', '#969a58'], HEU = ['#8a5a34', '#c08a3c', '#e2b652', '#f6dc86'];
export const STALL = { w: 264, h: 256, ox: 116, oy: 236, fuss: { x: -96, y: -64, w: 192, h: 64 }, tor: { x: 0, w: 56, h: 72 } };
const M = 116, B = 236, HW = 96, TIEFE = 60, TRAUF = 62, STEIG = 0.66, UEBER = 11, WALM = 28;
const APEX = B - TRAUF - HW * STEIG, WX = 34, WY = APEX + WX * STEIG; // Halbwalm: Breite und Unterkante
const hang = (x) => Math.abs(x + 0.5 - M), vorn = (x) => APEX - 7 + hang(x) * STEIG;

/** Backstein im Läuferverband, 6 x 3 Pixel mit heller Fuge */
const backstein = (x, y) => { const r = Math.floor(y / 4), v = y - r * 4, q = x + (r % 2) * 4, u = q % 8, id = hash(Math.floor(q / 8), r, 500); if (v === 3) return '#8a4a4a'; if (u === 7) return '#96544e'; return id > 0.84 ? DACH[2] : id > 0.6 ? '#cf6f55' : id < 0.12 ? '#8f3a40' : v === 0 ? '#c9654f' : '#b9553f'; };
/** Reet: feine Halme in Fallrichtung (`s` abwärts, `t` quer), dazu weiche Lagen und Moos */
function reet(s, t, x, y, hell, seed) {
  const h = hash(Math.floor(t / 1.6) + 400, Math.floor((s + hash(Math.floor(t / 1.6) + 400, 1, seed) * 14) / 9), seed), welle = rausch(x, y, 8, 512, 256), n = rausch(x, y, 32, 510, 256) * 0.6 + rausch(x, y, 16, 511, 256) * 0.4;
  if (n > 0.71 && h > 0.25) return MOOS[Math.max(0, Math.min(2, (h > 0.75 ? 2 : 1) + Math.sign(hell)))];
  const l = 3 + hell + (h > 0.8 ? 1 : h < 0.24 ? -1 : 0) + (welle > 0.74 && h > 0.4 ? 1 : welle < 0.24 && h < 0.6 ? -1 : 0); return REET[Math.max(1, Math.min(5, l))];
}
function dach(b) {
  for (let x = M - HW - UEBER; x < M + HW + UEBER; x++) {
    const links = x < M, y1 = Math.floor(vorn(x)), y0 = y1 - TIEFE, s = hang(x) * 1.2;
    for (let y = y0; y < y1; y++) { const d = y - y0, rand = HW + UEBER - hang(x); b.set(x, y, rand < 2 ? REET[links ? 2 : 0] : d < 1 ? REET[1] : reet(s, (y - vorn(x)) * 0.85, x, y, links ? 1 : -1, links ? 520 : 521)); }
  }
}
function wand(b) {
  const P = [[M - HW, B], [M + HW, B], [M + HW, B - TRAUF], [M + WX, WY], [M - WX, WY], [M - HW, B - TRAUF]]; b.poly(P, backstein);
  // Giebeldreieck mit senkrechten Brettern
  b.poly([[M + HW, B - TRAUF], [M + WX, WY], [M - WX, WY], [M - HW, B - TRAUF]], (x, y) => { const r = Math.floor(x / 7), u = x - r * 7, id = hash(r, 0, 530); return u === 6 ? HOLZ[0] : u === 0 ? HOLZ[4] : hash(x, Math.floor((y + id * 9) / 6), 531) > 0.82 ? HOLZ[1] : id > 0.6 ? HOLZ[3] : u > 4 ? HOLZ[1] : HOLZ[2]; });
  balken(b, M - HW, B - TRAUF - 2, HW * 2, 6);
  for (const x of [M - HW, M - HW + 33, M - 40, M + 35, M + HW - 38, M + HW - 5]) balken(b, x, B - TRAUF + 4, 5, TRAUF - 14);
  for (const [x, w] of [[M - HW, 60], [M + 37, 59]]) { balken(b, x, B - 32, w, 4); balken(b, x, B - 13, w, 4); }
  strebe(b, M - HW + 6, B - 14, M - HW + 27, B - 28); strebe(b, M + HW - 9, B - 14, M + HW - 31, B - 28);
  b.rect(M - HW, B - 9, HW * 2, 9, sockel);
}
/** Eisenfenster mit rundem Sturz */
function stallfenster(b, x, y, w, h) {
  b.rect(x - 2, y - 2, w + 4, h + 4, HOLZ[0]).rect(x - 1, y - 1, w + 2, h + 2, (_x, _y, i, j) => (i === 0 || j === 0 ? '#fffbee' : i === w + 1 || j === h + 1 ? '#8a6a78' : '#cfb9b0'));
  b.rect(x + 1, y + 1, w - 2, h - 2, (_x, _y, i, j) => (j < 2 ? '#27476f' : (i + j) % 13 < 3 ? '#b8e2e6' : (i + j) % 13 < 5 ? '#6aa9c4' : '#3a6f9a')); for (const i of [Math.floor(w / 3), Math.floor(w * 2 / 3)]) b.rect(x + i, y + 1, 1, h - 2, '#f3e8d2'); b.rect(x + 1, y + (h >> 1), w - 2, 1, '#f3e8d2');
  b.rect(x - 3, y + h + 2, w + 6, 3, (_x, _y, i, j) => HOLZ[4 - j]);
}
function rundtor(b) {
  const w = 56, h = 72, x0 = M - w / 2, y0 = B - h, bogen = (i, r) => { const u = (i + 0.5 - w / 2) / (w / 2 + r); return Math.abs(u) >= 1 ? 1e9 : y0 + 17 - Math.sqrt(1 - u * u) * (17 + r); };
  for (let i = -6; i < w + 6; i++) for (let y = y0 - 8; y < B; y++) if (y >= Math.floor(bogen(i, 6))) { const aus = i < 0 || i >= w || y < bogen(i, 0), k = y < bogen(i, 5) ? 4 : i < -4 ? 4 : i >= w + 4 ? 1 : 3; b.set(x0 + i, y, aus ? HOLZ[i >= w && k > 2 ? 2 : k] : HOLZ[0]); }
  for (let i = 1; i < w - 1; i++) for (let y = y0; y < B - 1; y++) { if (y < bogen(i, -2) + 1) continue; const u = i % 7, mitte = i === w / 2 - 1 || i === w / 2; b.set(x0 + i, y, mitte ? GRUEN[0] : y < bogen(i, -2) + 4 ? GRUEN[1] : u === 0 ? GRUEN[3] : u === 6 ? GRUEN[1] : hash(i, y >> 3, 540) > 0.88 ? GRUEN[1] : GRUEN[2]); }
  const leiste = (x, y, n) => b.rect(x, y, n, 5, (_x, _y, i, j) => (j === 0 ? GRUEN[4] : j === 4 ? GRUEN[0] : GRUEN[3]));
  for (const x of [x0 + 3, x0 + w / 2 + 2]) { for (let i = 0; i < 20; i++) { const X = x + 1 + i, Y = x < M ? B - 13 - i : B - 32 + i; b.rect(X, Y - 1, 2, 4, GRUEN[3]).set(X, Y - 2, GRUEN[4]).set(X + 1, Y + 3, GRUEN[0]); } leiste(x, B - 11, 23); leiste(x, B - 38, 23); }
  // Querbalken trennt Ober- und Unterflügel; Beschläge aus Eisen
  for (const [x, d] of [[x0 + 2, 1], [x0 + w - 3, -1]]) for (const y of [B - 46, B - 20]) for (let i = 0; i < 11; i++) b.set(x + i * d, y, STEIN[1]).set(x + i * d, y + 1, STEIN[0]);
  for (const x of [M - 5, M + 3]) b.rect(x, B - 31, 2, 5, '#f2b63c').set(x, B - 31, '#fff3b8').set(x + 1, B - 27, '#a0602c');
  b.rect(x0 - 6, B - 3, w + 12, 4, (_x, _y, i, j) => STEIN[[5, 4, 3, 1][j]]);
}
function heuluke(b) {
  const x = M - 13, y = B - 98, w = 26, h = 18; b.rect(x - 3, y - 3, w + 6, h + 6, (_x, _y, i, j) => (i === 0 || j === 0 ? HOLZ[4] : i === w + 5 || j === h + 5 ? HOLZ[0] : HOLZ[3])).rect(x, y, w, h, HOLZ[0]);
  for (let i = 0; i < w; i++) { const t = 5 + Math.round(Math.sin((i / w) * 3.14) * 7 + hash(i, 1, 550) * 3); for (let j = 0; j < t; j++) { const k = hash(i, Math.floor((j + hash(i, 2, 550) * 5) / 3), 551); b.set(x + i, y + h - 1 - j, HEU[j > t - 3 ? 3 : k > 0.72 ? 3 : k > 0.3 ? 2 : k > 0.1 ? 1 : 0]); } }
  for (const [i, n] of [[3, 8], [6, 5], [11, 10], [15, 6], [19, 9], [23, 5]]) for (let j = 0; j < n; j++) b.set(x + i + (j > 4 ? 1 : 0), y + h + j, HEU[j < 2 ? 2 : j === n - 1 ? 3 : 1 + (i % 2)]);
}
function giebelschmuck(b) {
  for (let x = M - HW - UEBER; x < M + HW + UEBER; x++) { const y = Math.floor(vorn(x)), links = x < M; if (hang(x) < WX - 1) continue; // dicke Reetkante
    for (let j = 0; j < 8; j++) { const k = hash(x, j >> 1, 560); b.set(x, y + j, j === 0 ? REET[links ? 5 : 4] : j === 7 ? REET[0] : REET[Math.max(1, (links ? 3 : 2) + (k > 0.7 ? 1 : k < 0.3 ? -1 : 0))]); } if (hang(x) < HW) for (let j = 8; j < 14; j++) b.set(x, y + j, HOLZ[0], j < 12 ? 150 : 75); }
  // Halbwalm: fällt vom First nach vorn ab
  const oben = APEX - 7 - WALM, unten = WY - 7; for (let y = Math.floor(oben); y < unten + 7; y++) { const t = Math.min(1, (y - oben) / (unten - oben)), w = 3 + t * (WX + 1); for (let x = Math.ceil(M - w); x < M + w; x++) { const u = (x + 0.5 - M) / w, kante = y >= unten; if (kante) { const j = y - Math.floor(unten); b.set(x, y, j === 0 ? REET[5] : j > 5 ? REET[0] : hash(x, j >> 1, 561) > 0.65 ? REET[4] : hash(x, j >> 1, 561) < 0.25 ? REET[2] : REET[3]); } else b.set(x, y, Math.abs(u) > 1 - 2.2 / w ? REET[u < 0 ? 5 : 1] : reet((y - oben) * 1.1, u * (WX + 1), x, y, u < -0.1 ? 1 : 0, 522)); } }
  for (let y = Math.floor(unten) + 7; y < unten + 12; y++) for (let x = M - WX - 2; x < M + WX + 2; x++) if (b.voll(x, y)) b.set(x, y, HOLZ[0], y < unten + 10 ? 150 : 75);
  // First aus Heidekraut mit Holzreitern
  for (let y = Math.floor(oben) - TIEFE + WALM; y < oben + 3; y++) for (let i = -5; i < 5; i++) { const k = hash(i, y >> 1, 562); b.set(M + i, y, (y + 400) % 14 < 2 && Math.abs(i + 0.5) < 5 ? HOLZ[i < 0 ? 4 : 2] : i === -5 ? '#9a6c7c' : i === 4 ? '#3f2a3c' : k > 0.7 ? '#a9788a' : k < 0.3 ? '#5b3f52' : '#7b5668'); }
  // Eulenloch mit Bewohnerin
  const e = Math.floor(oben) + 3; b.poly([[M, e - 3], [M + 9, e + 11], [M - 9, e + 11]], HOLZ[0]).stamp(M - 4, e + 2, ['..www...', '.wwwwww.', '.wdwwdw.', '.wwgwww.', 'bwwwwwwb', 'bbwwwwbb', 'bbbwwbbb'], { w: '#f8ebcb', d: HOLZ[0], g: '#f2b63c', b: '#c99a5a' }).rect(M - 9, e + 9, 18, 2, (_x, _y, i, j) => HOLZ[j ? 2 : 4]);
}
export function stall() {
  const b = new Blatt(STALL.w, STALL.h); dach(b); wand(b); for (const x of [M - HW + 12, M + HW - 26]) stallfenster(b, x, B - 52, 14, 14); heuluke(b); rundtor(b); giebelschmuck(b);
  for (const [x, w, s] of [[M - HW, 24, 1], [M - 62, 20, 2], [M + 42, 22, 3], [M + HW - 24, 26, 4]]) for (let i = 0; i < w; i++) { const n = Math.floor(hash(i, s, 570) * 6) - (i < 3 || i > w - 4 ? 2 : 0); for (let j = 0; j < n; j++) b.set(x + i, B - j, GRAS[j === n - 1 ? 4 : j > 1 ? 2 : 1]); }
  const out = new Blatt(b.w, b.h).blit(b, 0, 0); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!b.voll(x, y) && (b.voll(x - 1, y) || b.voll(x + 1, y) || b.voll(x, y - 1) || b.voll(x, y + 1))) out.set(x, y, y > B - 2 ? null : y > B - TRAUF + 14 ? HOLZ[0] : REET[0]);
  return out;
}
export function stallschatten() { const b = new Blatt(STALL.w, STALL.h), r = M + HW; b.poly([[r - 2, B - TRAUF - 14], [r + 36, B - 40], [r + 36, B + 4], [r - 2, B + 4]], '#173a46', 95).rect(M - HW - 2, B, HW * 2 + 2, 4, '#173a46', 95); for (let i = 0; i < b.px.length; i += 4) if (b.px[i + 3]) b.px.set([0x17, 0x3a, 0x46, 95], i); return b; }
