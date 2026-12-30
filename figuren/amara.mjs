/** Amara Okoye, 41, Ärztin: ruhig, humorvoll, durchschaut jeden. Arzttasche mit den Stickern ihrer Kinder. */
import { Blatt, falten, flaeche, hals, schultern, strang, geflecht } from './blatt.mjs';
import { bilder, gesichtSeite, gesichtVorn, mantel } from './koerper.mjs';
const c = 1, H = 'haar';
export const PAL = {
  haut: ['#210c1c', '#451b29', '#64302c', '#844535', '#a25c41', '#c98659'], haar: ['#120b1a', '#221627', '#382537', '#543b4b', '#7b5a66', '#a68289'], tuch: ['#5e1630', '#a82f3f', '#e5574c', '#ff866a', '#ffbd94'], kittel: ['#5a4c70', '#a29ab4', '#d6d0d8', '#f3eee6', '#ffffff'], hemd: ['#123a48', '#1d6166', '#33908a', '#62bda3', '#a5e0c4'],
  hose: ['#1d1734', '#322850', '#4d3f70', '#6c5b8e', '#9180ae'], schuh: ['#2a1326', '#54272f', '#7f4137', '#a96345', '#cd8c60'], tasche: ['#331526', '#66302c', '#96502f', '#c17b40', '#e3a95e'], stethoskop: ['#191a30', '#33395a', '#55608a'], wange: ['#a94c3f'], metall: ['#4b2a3c', '#a8743a', '#e9c25c', '#fff3bd'], stern: ['#e9c25c', '#7fd0a0', '#ff9ec0'], weiss: ['#6d5a80', '#cfc6da', '#ffffff'], auge: ['#160913', '#3d1d1b', '#78442a', '#b67c44'], lippe: ['#3b0f22', '#7b2c38', '#ab4a4c', '#d17a6c'],
};
export function portrait() {
  const p = new Blatt(PAL); p.dy = 7; const Z = (P, w = 5.4, g = 2) => geflecht(p, H, P, w, g);
  p.f(H, [[25, 32], [23.6, 16], [33, 2], [48, -3], [63, 2], [72, 17], [73, 40], [70, 62], [56, 62]], 1, { line: 0 }); hals(p, 40, 57, 72); p.dy = 0;
  schultern(p, 'kittel', { g: 3, w: -1, s: 1 }); p.f('hemd', [[38, 77, c], [59, 77, c], [54, 101, c], [43, 101, c]], 2, { line: 0 }); p.f('haut', [[41, 76, c], [57, 76, c], [49, 89, c]], 3, { line: 1 }); p.f('haut', [[42, 75, c], [56, 75, c], [49, 81]], 2); p.z('hemd', [[46, 91], [46, 100]], 3);
  p.f('kittel', [[37, 75, c], [30, 80], [25, 89, c], [32, 91, c], [31, 95, c], [43, 101, c], [42, 90]], 4, { line: 0 }); p.f('kittel', [[60, 75, c], [68, 80], [73, 89, c], [66, 91, c], [67, 95, c], [54, 101, c], [55.4, 90]], 2, { line: 0 }); p.z('kittel', [[16, 91], [19, 100]], 2); p.z('kittel', [[82, 91], [80, 100]], 1);
  // Stethoskop
  p.z('stethoskop', [[37, 77], [34, 86], [37, 94], [44, 99]], 1, 2); p.z('stethoskop', [[60, 77], [62, 86], [58, 94], [52, 99]], 1, 2); p.z('stethoskop', [[36.6, 78], [34, 86], [36.6, 93]], 2); p.f('metall', [[33.6, 79, c], [37.6, 79, c], [37, 83, c], [33, 83, c]], 2, { line: 0 });
  p.dy = 7; flaeche(p, [[42, 12], [29, 18], [25.6, 31], [26.8, 38], [24.6, 45], [27, 54], [32.6, 62.6], [38.6, 67.6], [44, 67.4], [51, 62], [57.6, 53.6], [61, 44], [61, 22]], 'halb'); falten(p, 'halb', 1);
  p.f('haut', [[59, 37, c], [62, 35.6], [66, 38], [65, 46], [61.6, 50], [59, 49, c]], 4, { line: 1 }); p.z('haut', [[61.6, 39], [63.6, 41], [62, 45]], 2); p.s(60, 50, ['.oo.', 'ogto', 'o..o', 'og.o', '.oo.']);
  p.f('wange', [[46, 49], [50, 47.4], [55, 47.8], [53, 51], [47.4, 51.8]], 0); p.z('haut', [[27.8, 46.6], [31, 47.4]], 5); p.z('haut', [[46.4, 46.6], [54, 44.8]], 5, 1, { h: 2 }); p.f('haut', [[36.6, 63.6], [41.4, 63], [42, 65], [38, 65.6]], 5);
  p.s(27, 37, ['.KKKK..', 'llllll.', 'WIDiWl.', 'WIDjWl.', '.wiwn..', '..nn...']); p.s(43, 36, ['...KKKKKK..', '.lllllllll.', 'l.WWIDiWWll', '..WWIDjWW.l', '..nwiiwwn..', '...nnnnn...']);
  p.z(H, [[27, 32.6], [31, 30], [35, 31]], 0, 1, { h: 2 }); p.z(H, [[43, 30.6], [49, 27.4], [54.6, 28], [58, 31]], 0, 1, { h: 2 });
  p.s(30, 41, ['.....hbk...', '.....hbk...', '....hhbk...', '....hhbk...', '...bhhbbk..', '..bhhhbbkk.', '.bbhhbbbbkK', 'nkbbbbbbkkK', 'nKKkbbkKKKn', '.nnKnnnnKn.']);
  p.s(32, 55, ['....uuu.uu....', '...uuuuuuuu..m', 'mmuuuuuuuuumm.', '.mmmmmmmmmmm..', '..uvVVVVvvu...', '...uvVVvvu....', '....uuuuu.....']);
  // Haaransatz, Tuch und Zöpfe
  p.f(H, [[27, 30], [28, 20], [35, 15], [47, 13], [58, 16], [63, 25], [64, 36], [59, 27], [52, 21], [42, 20], [32, 23]], 1); for (const [a, b] of [[[33, 23], [34, 14]], [[38, 21], [39, 13]], [[44, 20.4], [44, 12]], [[50, 21], [49, 12]], [[55, 24], [54, 14]], [[59, 28], [58, 16]]]) p.z(H, [a, b], 3);
  for (const [i, x] of [[0, 30], [1, 38], [2, 47], [3, 56]]) p.z(H, [[x, 9], [x + 3 + i, 2], [x + 10 + i, -1]], 3, 1, { on: [H] });
  Z([[72, 22], [77.4, 46], [77, 66], [78, 88]], 6.6, 2); Z([[69, 25], [72, 46], [71, 66], [72, 91]], 6.6, 2); Z([[64.6, 28], [66.4, 48], [65, 66], [65.6, 84]], 6.8, 2); Z([[23.6, 25], [18.4, 42], [18.6, 62], [17, 84]], 6.6, 2); Z([[25, 26], [22.6, 44], [23.4, 60], [22.6, 78]], 6.4, 2);
  for (const [x, y] of [[17, 84], [22.6, 78], [65.6, 84], [78, 88]]) p.f('metall', [[x - 2.6, y - 6, c], [x + 2.6, y - 6, c], [x + 2.6, y - 3, c], [x - 2.6, y - 3, c]], 2, { line: 0 });
  p.f('tuch', [[24, 28], [24, 17], [31, 9], [46, 5.4], [61, 8.6], [70, 19], [70, 29], [64, 25], [58, 18.4], [46, 14.4], [34, 16.6], [28, 22]], 2, { line: 0 }); p.f('tuch', [[25.6, 20], [31, 12], [42, 8], [40, 11], [31, 16], [27, 22]], 3); p.f('tuch', [[62, 11], [68, 19], [68.6, 26], [64, 22], [59, 16]], 1); p.z('tuch', [[32, 14.6], [46, 10.6], [58, 14]], 1); for (const [x, y] of [[29, 18], [36, 11], [44, 8], [53, 9], [61, 14]]) p.s(x, y, ['tt', 'tg']);
  p.f('tuch', [[67, 24], [76, 18], [82, 22], [76, 27]], 3, { line: 0 }); p.f('tuch', [[67, 26], [75, 29], [79, 37], [71, 34]], 2, { line: 0 }); p.f('tuch', [[65, 21], [70, 20.6], [72, 26], [68, 29], [64, 27]], 3, { line: 0 }); return p;
}
const kopf = (z) => {
  const { p, up, side, dir, M, l, wipp: w } = z; p.dy = z.dy; const X = (P) => (side ? M(P) : P), F = (m, P, k, o = { line: 0 }) => p.flat(m, X(P), k, o), LL = (m, P, k, ...r) => p.line(m, X(P), k, ...r), Z = (P, n, g = 2, b = 3.8) => { const Q = X(P); strang(p, H, Q.map((q) => q.slice(0, 2)), b, g); const [x, y] = Q.at(-1); p.set(x - 1, y - 1, 'metall', 2, { fix: 1 }); p.set(x, y - 1, 'metall', 2, { fix: 1 }); p.set(x + 1, y - 1, 'metall', 1, { fix: 1 }); };
  const knoten = (x, y) => { p.limb('tuch', [[x, y], [x + 4, y - 2.4]], [2.6, 3.4], { base: 3 }); p.limb('tuch', [[x, y], [x + 3.6, y + 3 + w * 0.5]], [2.6, 3.4], { base: 2 }); };
  if (up) { F('haut', [[20.8, 25, c], [27.2, 25, c], [27.6, 32, c], [20.4, 32, c]], 2); F('kittel', [[18.4, 29.6], [24, 29], [29.6, 29.6], [30.4, 32.6], [24, 33.6], [17.6, 32.6]], 3); F(H, [[14.4, 17], [16.6, 8.4], [24, 5], [31.4, 8.4], [33.6, 17], [33, 28], [15, 28]], 1); for (const [x, e] of [[15.4, 37], [32.6, 37], [19.6, 39], [28.4, 39], [24, 40]]) Z([[x, 14], [x + (x - 24) * 0.05, 26], [x + (x - 24) * 0.04, e + w]], 8, 2, 5); F('tuch', [[14.2, 15], [16.4, 9], [24, 6], [31.6, 9], [33.8, 15], [32, 16.4], [24, 11.4], [16, 16.4]], 2); LL('tuch', [[17, 11], [23, 7.6]], 3); knoten(12.6, 15.6); return; }
  if (side) { const vorn = dir === 'left'; F(H, [[18, 10], [22, 5.6], [29, 5], [34.4, 11], [34.4, 22], [32, 28], [26, 27], [24, 18]], 1); gesichtSeite(z, { nase: 0.7, braue: 15, hals: 2.8, ohr: false }); LL('lippe', [[15.8, 26], [18.4, 26]], 1); px2(z, 16, 27, 'lippe', 2); px2(z, 17, 27, 'lippe', 2); F('kittel', [[19, 29.6], [24, 29], [29, 28.6], [29.8, 32.2], [24, 33.6], [18.4, 32.6]], 3); F(H, [[16.4, 14], [20, 11], [26, 12], [25.4, 17], [22, 14.6]], 1, {}); Z([[32, 14], [33.4, 25], [32.6, 38 + w]], 9, 2, 4.8); Z([[27.6, 14], [28.8, 25], [28, 40 + w]], 9, 2, 5); F('tuch', [[15.4, 13.4], [18, 8.6], [25, 6.4], [31, 9], [34.2, 15], [30.6, 17.4], [26, 12.4], [18.4, 13.6]], 2); LL('tuch', [[18, 11], [23, 8.6]], 3); px2(z, 25, 24, 'metall', 2); px2(z, 25, 25, 'metall', 3); if (vorn) knoten(28.4, 15.6); return; }
  F(H, [[14.4, 18], [16.4, 8.4], [24, 5], [31.6, 8.4], [33.6, 18], [33.6, 28], [14.4, 28]], 1); gesichtVorn(z, { ohren: false, kiefer: 0, kinn: 0, hals: 2.8, brauen: [16, 15.6, 1], mund: () => { p.line('lippe', [[22, 26], [26, 26]], 0); p.set(27, 25, 'lippe', 0); p.line('lippe', [[23, 25], [25, 25]], 1); p.line('lippe', [[22, 27], [26, 27]], 2); } }); p.set(20, 24, 'haut', 3); p.set(28, 24, 'haut', 3);
  F(H, [[15.6, 17], [16.6, 12], [24, 10.6], [31.4, 12], [32.4, 17], [29.6, 14], [24, 12.8], [18.4, 14]], 1, {}); F('kittel', [[18.4, 29], [23.4, 32.8], [20.8, 35.4], [17, 32.4]], 4); F('kittel', [[29.6, 29], [24.6, 32.8], [27.2, 35.4], [31, 32.4]], 3);
  Z([[14.6, 15], [13.4, 26], [14.6, 38 + w]], 9, 2, 5); Z([[33.4, 15], [34.6, 26], [33.4, 38 + w]], 9, 2, 5); for (const x of [16, 32]) { p.set(x, 24, 'metall', 2, { fix: 1 }); p.set(x, 25, 'metall', 3, { fix: 1 }); }
  F('tuch', [[14.2, 15.6], [16, 9], [24, 6], [32, 9], [33.8, 15.6], [31, 13], [24, 10.4], [17, 13]], 2); LL('tuch', [[17, 11], [22.6, 8]], 3); knoten(34, 14);
};
const px2 = (z, x, y, m, v) => z.px(x, y, m, v);
const TK = { o: ['tasche', 0], a: ['tasche', 1], b: ['tasche', 2], d: ['tasche', 3], t: ['metall', 3], g: ['metall', 2], s: ['stern', 0], u: ['stern', 1], r: ['stern', 2], W: ['weiss', 2], R: ['tuch', 2] };
const tasche = (z) => { const { p, q, L, hh, side, lag1 } = z, a = q.arm[1].hand, h = L(a.x, a.z, a.h - hh), x = Math.round(h[0] + (side ? lag1(0.9) * 0.6 : 0)) - 4, y = Math.round(h[1]); p.stamp(x, y, ['..ooooo..', '..o...o..', 'ooooooooo', 'oddddddbo', 'odWRWbsbo', 'obRRRbbbo', 'obWRWurbo', 'oabbbbbao', 'ooooooooo'], TK); };
export const FIGUR = {
  name: 'Amara Okoye', kurz: 'Amara', beruf: 'Ärztin', satz: ['Du bist gegen einen Stein gelaufen.', 'Der Stein lässt ausrichten,', 'es geht ihm gut.'], pal: PAL, portrait,
  mass: { thigh: 10, shin: 9.7, hip: 3.5, shoulder: 6.5, rumpf: 13 }, umriss: [6.6, 7.4, 6, 7.4], brust: 5.2, top: 'hemd', aermel: 'lang', aermelM: 'kittel', schaft: 0.86, saum: 0.9, beinB: [7.6, 6.4, 6], schuhBase: 2,
  haltung: (q, hh) => { if (!q.go) { q.arm[-1].el = { x: -9.6, z: -1.6, h: hh + 6.6 }; q.arm[-1].hand = { x: -7.6, z: 2, h: hh + 0.8 }; } },
  vorn: (z) => { const { p, B } = z; mantel(z, 'kittel', -10.4, { offen: 2.8 }); for (const s of [-1, 1]) p.line('stethoskop', B([[s * 3, 15.6], [s * 4, 11], [s * 2.4, 8]]), s < 0 ? 2 : 1); p.line('stethoskop', B([[-2.4, 8], [0, 7], [2.4, 8]]), 1); const m = B([[-2, 6.6]])[0]; p.set(m[0], m[1], 'metall', 3, { fix: 1 }); p.set(m[0] + 1, m[1], 'metall', 2, { fix: 1 }); p.line('kittel', B([[-6.8, 0.6], [-4, 0.6]]), 1); p.line('kittel', B([[4.2, 0.6], [7, 0.6]]), 1); },
  hinten: (z) => mantel(z, 'kittel', -10.4), seite: (z) => { mantel(z, 'kittel', -10.4); z.p.line('stethoskop', z.R([[2.6, 15], [4.4, 10.6], [4.8, 7.6]]), 1); },
  hinter: (z) => { if (z.dir === 'right') tasche(z); }, davor: (z) => { if (z.dir !== 'right') tasche(z); }, kopf,
};
export const bild = bilder(FIGUR);
