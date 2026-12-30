/**
 * Bäume, Büsche und Kleinkram im Frühling, 16er-Raster. Laub besteht aus einzelnen Blättern mit dunklem Umriss, die wie
 * Schindeln von unten nach oben gelegt werden. Jedes Bild kommt mit eigenem Schatten und einem Fußpunkt (ox, oy).
 */
import { BIRKE, BLUETE, GRAS, HOLZ, LAUB, SCHATTEN, STEIN } from './farben.mjs';
import { Blatt, hash } from './leinwand.mjs';
const GROSS = [['.ooo..', 'ohhmo.', 'ohmmmo', '.ommdo', '..odo.', '...o..'], ['..ooo.', '.ohhmo', 'ohmmmo', 'ommdo.', '.odo..', '..o...']];
const KLEIN = [['.oo..', 'ohmo.', 'ohmdo', '.omdo', '..oo.'], ['..oo.', '.ohmo', 'ohmmo', 'odmo.', '.oo..']], NADEL = [['.oo.', 'ohmo', 'ohmo', 'ommo', '.do.', '.oo.'], ['.oo.', 'ohmo', 'ohmo', 'omdo', '.od.', '..o.']];
const ton = (F, l) => ({ o: F[Math.max(0, l - 2)], h: F[l + 1], m: F[l], d: F[l - 1] });
/** `B` = Büschel [x, y, rx, ry]; die Vereinigung ergibt die Kronenform */
function laub(b, B, F, s, klein) {
  const bl = klein ? KLEIN : GROSS, sx = klein ? 3.9 : 4.9, sy = klein ? 2.9 : 3.7, x0 = Math.min(...B.map((q) => q[0] - q[2])), x1 = Math.max(...B.map((q) => q[0] + q[2])), y0 = Math.min(...B.map((q) => q[1] - q[3])), y1 = Math.max(...B.map((q) => q[1] + q[3])), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const t = (x, y) => { let r = -1; for (const [a, c, p, q] of B) r = Math.max(r, 1 - ((x - a) / p) ** 2 - ((y - c) / q) ** 2); return r; };
  for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) if (t(x + 0.5, y + 0.5) > 0.05) b.set(x, y, F[0]);
  for (let j = Math.ceil((y1 - y0) / sy); j >= 0; j--) for (let i = 0; i <= (x1 - x0) / sx; i++) {
    const x = x0 + (i + (j % 2) / 2 + (hash(i, j, s) - 0.5) * 0.45) * sx, y = y0 + (j + (hash(i, j, s + 1) - 0.5) * 0.5) * sy, r = t(x, y); if (r < 0.05 || (hash(i, j, s + 3) < 0.07 && r > 0.35)) continue;
    const L = 2.9 - ((x - mx) / (x1 - x0)) * 1.7 - ((y - my) / (y1 - y0)) * 3 + (r - 0.5) * 0.8 + (hash(i, j, s + 2) - 0.5) * 1.1; b.stamp(Math.round(x) - 3, Math.round(y) - 2, bl[Math.floor(hash(i, j, s + 4) * 2)], ton(F, Math.max(1, Math.min(4, Math.round(L)))));
  }
}
const STAMM = ['oclhmdo', 'oclhmdo', 'ocdhmdo', 'omlhdmo', 'omlhdmo', 'omdlmdo', 'omdlmdo', 'omlhmdo', 'omlhmdo', 'omlddmo', 'omlhdmo', 'omlhmdo', 'omdhmdo', 'omdhmdo'], WURZEL = ['....omlhmmdo....', '....omlhdmdo....', '...ommlhdmmdo...', '..ommllhmdmmdo..', '.omlmdlhmmdmmdo.', 'omlmoomlmdoommdo', 'olmo.omlmo..omdo', '.oo...omdo...oo.', '.......oo.......'];
function stamm(b, x, y, hoch, F = HOLZ, birke) {
  const key = { o: F[0], d: F[1], c: F[2], m: F[3], l: F[4], h: F[5] }; if (birke) { key.d = F[2]; key.m = F[4]; key.l = F[5]; key.c = F[3]; }
  for (let q = 0; q < hoch - 6; q++) b.stamp(x - 3, y - 6 - q, [STAMM[q % 14]], key); b.stamp(x - 8, y - 6, WURZEL, key);
  if (birke) for (const [i, j, n] of [[-2, 9, 3], [0, 13, 2], [-2, 17, 2], [1, 20, 2], [-2, 24, 3], [0, 28, 2], [-2, 32, 2]]) if (j < hoch) b.rect(x + i, y - j, n, 1, F[0]);
}
const oval = (b, x, y, rx, ry) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / (rx + 0.5)) ** 2 + (j / (ry + 0.5)) ** 2 < 1) b.set(x + i, y + j, SCHATTEN, 120); return b; };
export const BAEUME = { eiche: { w: 60, h: 76, ox: 28, oy: 68 }, birke: { w: 52, h: 84, ox: 24, oy: 76 }, fichte: { w: 56, h: 88, ox: 26, oy: 80 }, apfel: { w: 56, h: 66, ox: 26, oy: 58 } };
const BAUM = {
  eiche(b, x, y, v) { stamm(b, x, y, 28); laub(b, v ? [[x, y - 43, 21, 20], [x - 9, y - 35, 16, 14], [x + 9, y - 36, 15, 14]] : [[x, y - 42, 23, 21], [x - 5, y - 34, 19, 15], [x + 6, y - 34, 18, 15]], LAUB.eiche, 720 + v * 10); return [17, 5]; },
  birke(b, x, y, v) { const d = v ? -2 : 2; stamm(b, x, y, 40, BIRKE, true); laub(b, [[x + d, y - 60, 12, 14], [x, y - 47, 18, 15], [x - d, y - 39, 17, 11]], LAUB.birke, 731 + v * 10, true); return [14, 4]; },
  fichte(b, x, y, v) {
    const F = LAUB.fichte, n = v ? 6 : 5, H = 64; stamm(b, x, y, 16);
    for (let k = n - 1; k >= 0; k--) { const t = k / (n - 1), hw = 6 + t * 16, top = Math.round(y - 10 - H + t * (H - 20)), hg = 16 + Math.round(t * 4); b.poly([[x, top], [x + hw, top + hg - 1], [x - hw, top + hg - 1]], F[0]); const rows = Math.ceil(hg / 3.6); for (let j = rows; j >= 0; j--) { const u = j / rows, br = hw * u, m = Math.max(j ? 1 : 0, Math.round((br * 2) / 3.4)); for (let i = 0; i <= m; i++) { const a = m ? (i / m) * 2 - 1 : 0, l = Math.round(2.5 - a * 1.2 + (u > 0.8 ? 0.8 : u < 0.4 && k ? -1.2 : 0) + (hash(i, j, 13 + k + v * 9) - 0.5) * 0.9); b.stamp(Math.round(x + a * br) - 2, Math.round(top + u * hg - Math.abs(a) * 1.5) - 2, NADEL[a < 0 ? 0 : 1], ton(F, Math.max(1, Math.min(4, l)))); } } }
    b.stamp(x - 2, y - H - 14, ['.oo.', '.ho.', 'ohmo', 'ohmo', 'ohmo'], ton(F, 3)); return [17, 5]; },
  apfel(b, x, y, v) {
    stamm(b, x, y, 22); laub(b, v ? [[x + 1, y - 34, 19, 15], [x - 8, y - 28, 14, 12], [x + 9, y - 27, 13, 11]] : [[x, y - 33, 20, 16], [x - 7, y - 27, 15, 12], [x + 8, y - 28, 14, 12]], LAUB.apfel, 750 + v * 10);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const X = Math.round(x - 19 + (i + (j % 2) / 2 + hash(i, j, 20 + v) * 0.5) * 7), Y = Math.round(y - 46 + (j + hash(i, j, 22 + v) * 0.5) * 5.6); if (hash(i, j, 24 + v) < 0.22 || Y > y - 18 || !b.voll(X - 3, Y - 3) || !b.voll(X + 3, Y + 3) || !b.voll(X - 3, Y + 3) || !b.voll(X + 3, Y - 3)) continue; const u = X > x + 9 || Y > y - 24 ? 0 : 1; b.stamp(X - 2, Y - 2, ['.oco.', 'ocbco', 'cbgbc', 'obabo', '.oao.'], { o: BLUETE[0], a: BLUETE[1], b: BLUETE[2 + u], c: BLUETE[3 + u], g: '#ffc21e' }); }
    return [16, 5]; },
};
/** Ein Baum mit Schatten, `v` = Wuchsform 0 oder 1 */
export function baum(art, v = 0) { const { w, h, ox, oy } = BAEUME[art], b = new Blatt(w, h), [rx, ry] = BAUM[art](b, ox, oy, v), s = oval(new Blatt(w, h), ox + 2, oy, rx, ry); if (art === 'apfel') for (let i = 0; i < 14; i++) { const a = hash(i, v, 23) * 6.28, q = Math.sqrt(hash(i, v, 24)); s.set(Math.round(ox + 1 + Math.cos(a) * q * 21), Math.round(oy + 1 + Math.sin(a) * q * 5), BLUETE[hash(i, v, 26) > 0.5 ? 4 : 3]); } return { bild: b, schatten: s }; }

const blume = (w, s) => (b, x, y) => { for (const [i, j] of [[-6, -1], [0, -4], [4, 1]]) b.stamp(x + i, y + j - 3, ['.w.', 'wgw', '.s.', '.d.'], { w, s, g: '#ffc21e', d: GRAS[0] }); };
const busch = (F, s, beeren) => (b, x, y) => { laub(b, [[x, y - 11, 13, 10], [x - 7, y - 7, 9, 7], [x + 7, y - 7, 9, 7]], F, s, true); if (beeren) for (const [i, j] of [[-10, -9], [-4, -15], [3, -12], [9, -10], [-2, -7], [6, -5]]) b.stamp(x + i, y + j, ['.o.', 'oho', 'omo', '.o.'], { o: '#5c0e34', h: '#ffb8cc', m: '#f04476' }); };
/** Kleinkram: [Breite, Höhe, Fußpunkt x, Fußpunkt y, Zeichnung, Schatten rx, ry] */
const DING = {
  busch: [42, 30, 20, 25, busch(LAUB.busch, 760), 14, 3], beerenbusch: [42, 30, 20, 25, busch(LAUB.busch, 770, true), 14, 3], hasel: [42, 30, 20, 25, busch(LAUB.eiche, 780), 14, 3],
  kraut: [16, 14, 7, 11, (b, x, y) => b.stamp(x - 6, y - 9, ['.....h.......', '..h..l..h....', '..l.oll.l..h.', 'h.olol.ol.ol.', 'lo.lolool.lo.', '.lo.llolool.h', '.olooloolol.l', '..olomolmoll.', '..omommomomo.', '...dmdmdmdd..'], { h: GRAS[5], l: GRAS[4], m: GRAS[2], o: GRAS[1], d: GRAS[0] }), 5, 1],
  stein: [16, 14, 7, 10, (b, x, y) => b.stamp(x - 6, y - 8, ['....oooo....', '..oohhhloo..', '.ohhhhllmmo.', 'ohhhllllmmmo', 'ohlllommmmdo', 'olllmmommddo', 'ommmmmmdddo.', '.oommddddoo.', '...oooooo...'], { o: STEIN[0], h: STEIN[5], l: STEIN[4], m: STEIN[2], d: STEIN[1] }), 6, 2],
  findling: [32, 28, 15, 22, (b, x, y) => b.stamp(x - 12, y - 18, ['........oooooo..........', '.....ooohhhhhhooo.......', '...oohhGGhhhhllllooo....', '..ohhGGgGhhllllllmmmo...', '.ohhGgghhhllllllmmmmmo..', '.ohhghhhllllllolmmmmmo..', 'ohhhhhhllllllloommmmmdo.', 'ohhhhhllllllllolmmmmmddo', 'ohhhllllmmlllloommmmdddo', 'ohhllllmmmmllllommmmdddo', 'ohlllllmmmmmlllmommmdddo', 'olllllmmmmmmmlmmmommdddo', 'olllmmmmmmmmmmmmmmddddo.', 'ollmmmommmmmmmmmmdddddo.', 'ommmmmdommmmmmmddddddo..', '.ommmddddmmmmdddddddo...', '.oodddddddddddddddoo....', '...ooooooooooooooo......'], { o: STEIN[0], h: STEIN[5], l: STEIN[4], m: STEIN[2], d: STEIN[1], g: GRAS[1], G: GRAS[3] }), 13, 4],
  stumpf: [24, 22, 11, 17, (b, x, y) => b.stamp(x - 9, y - 14, ['.....oooooooo.....', '...oolllllllloo...', '..olhhhhhhhhhhlo..', '.olhhllllllllhhlo.', '.olhllhhhhhhllhlo.', '.olhhllllllllhhmo.', '..olhhhhhhhhhhmo..', '..omoollllllmooo..', '..omlmoooooomcdo..', '..omlhmdlmmdmcdo..', '..omlhmdlmmdmcdo..', '..omlhdmlmmmdcdo..', '.ommlhdmlmdmdccdo.', 'omlmoomllmdmoommdo', 'oooo.ommoomo..oooo', '......oo..oo......'], { o: HOLZ[0], d: HOLZ[1], c: HOLZ[2], m: HOLZ[3], l: HOLZ[4], h: HOLZ[5] }), 9, 3],
  margerite: [18, 14, 8, 8, blume('#ffffff', '#b0bcf0'), 0, 0], butterblume: [18, 14, 8, 8, blume('#fff04a', '#ea9a1e'), 0, 0], nelke: [18, 14, 8, 8, blume('#ffa0cc', '#d63c8a'), 0, 0],
  /** Beispielpflanze für den Acker, noch keine echte Sorte */
  setzling: [16, 14, 7, 11, (b, x, y) => b.stamp(x - 6, y - 9, ['.....oooo....', '.ooo.ohhmo.oo', 'ohhmoohmoohho', '.ohmmohmohmmo', '..oohmmmhmoo.', '.ooohmmhmmmoo', 'ohhmmmhmmmddo', 'ohmmoommdoddo', '.ooo.omdo.oo.', '......oo.....'], { o: '#08322e', h: '#96f088', m: '#2fb466', d: '#157a52' }), 0, 0],
};
export const DINGE = Object.fromEntries(Object.entries(DING).map(([k, [w, h, ox, oy]]) => [k, { w, h, ox, oy }]));
export function ding(art) { const [w, h, ox, oy, f, rx, ry] = DING[art], b = new Blatt(w, h), s = new Blatt(w, h); f(b, ox, oy); if (rx) oval(s, ox + 1, oy, rx, ry); return { bild: b, schatten: s }; }
