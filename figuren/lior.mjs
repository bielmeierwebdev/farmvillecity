/** Lior, 28 seit zwanzig Jahren, Laternenwärter: höflich, altmodisch, tags aus Stein. Haut mit einem Hauch Grau. */
import { Blatt, flaeche, hals, schultern } from './blatt.mjs';
import { bilder, gesichtSeite, gesichtVorn, KEY, mantel } from './koerper.mjs';
const c = 1, H = 'haar';
export const PAL = {
  haut: ['#322a46', '#63586f', '#8c7f8f', '#b0a3aa', '#cdc2c3', '#ebe3dc'], haar: ['#2c2c48', '#535878', '#838ca8', '#adb8ca', '#d3dce4', '#f8fbfa'], mantel: ['#0e1030', '#181f4c', '#26336c', '#3b4f90', '#6078b4'], hemd: ['#3c3a5a', '#7f7f9c', '#b2b4c6', '#d9dbe0', '#f6f6f2'],
  hose: ['#15152c', '#262843', '#3c3f5c', '#585c78', '#7d8198'], schuh: ['#120f22', '#262138', '#403850', '#61566a', '#8d8090'], holz: ['#2c1628', '#55302f', '#7f4d36', '#a87148', '#cd9a62'], licht: ['#a8501f', '#e58a2c', '#ffc54a', '#ffe993', '#fffbe0'],
  wange: ['#b79aa0'], metall: ['#40283c', '#94683c', '#dcb255', '#fff0b4'], weiss: ['#5f5a80', '#bdbcd0', '#ffffff'], auge: ['#2b1420', '#a3541c', '#ee9a28', '#ffd763'], lippe: ['#4b3049', '#7e5a6b', '#a07d86', '#c0a1a2'],
};
const mir = (P) => [...P, ...P.map(([x, y, e]) => [92 - x, y, e]).reverse().filter(([x]) => x !== 46)];
/** Laterne am Stab. x, y = Aufhängung */
const laterne = (p, x, y) => { p.z('metall', [[x - 2, y + 3], [x, y], [x + 2, y + 3]], 1); p.f('metall', [[x - 5, y + 7, c], [x - 2, y + 3, c], [x + 2, y + 3, c], [x + 5, y + 7, c]], 2, { line: 0 }); p.f('licht', [[x - 4.6, y + 7, c], [x + 4.6, y + 7, c], [x + 3.8, y + 19, c], [x - 3.8, y + 19, c]], 1, { line: 0 }); p.f('licht', [[x - 2.6, y + 9], [x + 2.6, y + 9], [x + 2, y + 17], [x - 2, y + 17]], 2); p.f('licht', [[x, y + 9], [x + 1.8, y + 13], [x + 1, y + 16.6], [x - 1, y + 16.6], [x - 1.8, y + 13]], 4); p.z('metall', [[x - 3, y + 8], [x - 2.6, y + 18]], 1); p.z('metall', [[x + 3, y + 8], [x + 2.6, y + 18]], 0); p.f('metall', [[x - 5, y + 18, c], [x + 5, y + 18, c], [x + 4, y + 22, c], [x - 4, y + 22, c]], 2, { line: 0 }); };
export function portrait() {
  const p = new Blatt(PAL); p.f('holz', [[2, 30, c], [6, 30, c], [6, 101, c], [2, 101, c]], 2, { line: 0 }); p.z('holz', [[3, 34], [3, 100]], 3); p.z('metall', [[3, 31], [5, 27], [10, 27], [11, 31]], 2, 2); laterne(p, 11.6, 31);
  p.dy = 3; p.f(H, [[24, 24], [31, 8], [46, 1.6], [61, 8], [69, 24], [73, 60], [76, 90, c], [17, 90, c], [20, 60]], 1, { line: 0 }); hals(p, 38, 54, 77); p.dy = 0;
  schultern(p, 'mantel', { g: 2, s: 1, w: -1 }); p.f('hemd', [[38, 78, c], [54, 78, c], [50, 92, c], [42, 92, c]], 3, { line: 0 }); p.z('hemd', [[46, 82], [46, 91]], 1); p.f('hemd', [[48, 80], [53, 80], [49.6, 91]], 2);
  // hoher Stehkragen mit goldener Kante
  p.f('mantel', [[33, 68, c], [38, 74], [44, 88], [45.4, 101, c], [28, 101, c], [27, 84]], 3, { line: 0 }); p.f('mantel', [[59, 68, c], [54, 74], [48, 88], [46.6, 101, c], [64, 101, c], [65, 84]], 2, { line: 0 }); p.z('metall', [[34.4, 71], [39, 77], [43.6, 88], [44.4, 100]], 2); p.z('metall', [[57.6, 71], [53, 77], [48.4, 88], [47.6, 100]], 1); p.z('mantel', [[30, 82], [33, 74]], 4); p.s(41, 91, ['.oo...oo.', 'ogtoooggo', 'oqggggqqo', '.oo...oo.']);
  p.dy = 3; flaeche(p, mir([[46, 12], [32, 17], [28.6, 30], [28.8, 43], [31, 53], [36.4, 62], [42.6, 69]]), 'vorn', { kinn: 69 }); p.f('haut', [[36, 28], [46, 20], [56, 28], [59, 34], [33, 34]], 4);
  p.z('haut', [[32, 47], [37, 48.4]], 5, 1, { h: 2 }); p.z('haut', [[55, 48.4], [59, 47]], 5); p.f('haut', [[32, 53], [37, 54], [37, 60], [34, 57]], 3); p.f('haut', [[42.6, 64], [49, 64], [48.4, 67], [43.4, 67]], 5);
  p.s(31, 38, ['...KKKKK..', '.llllllll.', 'll.IjDDil.', '..WIjDDiWl', '...wijiw..', '....nnnnn.', '...kkkkk..']); p.s(51, 38, ['..KKKKK...', '.llllllll.', '.lIjDDi.ll', 'lWIjDDiW..', '..wijiw...', '.nnnnn....', '..kkkkk...']);
  p.z(H, [[31, 34.4], [35, 32], [41, 32.6]], 1); p.z(H, [[34, 33], [40, 33.4]], 1); p.z(H, [[51, 32.6], [57, 32], [61, 34.4]], 1); p.z(H, [[52, 33.4], [58, 33]], 1);
  p.s(41, 41, ['....hbk...', '....hbk...', '....hbk...', '....hhk...', '....hhk...', '...hhhk...', '...hhhbk..', '..khhhbkK.', '..nkhhkKn.', '...KnnnK..']); p.s(40, 56, ['............n', 'nm..uu.uu.mm.', '.mmmmmmmmmm..', '...vVVVVVv...', '....vvvvv....', '.............', '....KKKKK....']);
  p.f(H, [[46, 8], [32, 13], [28, 26], [28, 40], [31, 30], [38, 20], [46, 15], [54, 20], [61, 30], [64, 40], [64, 26], [60, 13]], 2);
  p.f(H, [[27, 22], [34, 8], [46, 3], [58, 8], [65, 22], [46, 12]], 3); p.locke(H, [[46, 6], [31, 14], [23, 36], [21.6, 62], [27, 90]], 13, { t: [0.55, 0.2], glanz: [0.16, 0.42], linien: [0.1] }); p.locke(H, [[45, 11], [34, 17], [28.4, 34], [27.4, 56], [32, 82]], 8, { t: [0.5, 0.15], glanz: [0.2, 0.5], linien: [0] }); p.locke(H, [[46, 6], [61, 14], [68.6, 36], [70, 62], [65.6, 90]], 13, { t: [0.55, 0.2], glanz: [0.14, 0.34], g: 3, linien: [0.1] }); p.locke(H, [[47, 11], [57, 17], [63.6, 34], [65, 56], [61, 80]], 8, { t: [0.5, 0.15], glanz: [0.2, 0.42], g: 2, linien: [0] }); p.locke(H, [[45, 9], [40, 16], [34, 24], [31.6, 38]], 4.6, { t: [0.7, 0.1], glanz: [0.3, 0.6] });
  // feine Steinadern an Schläfe und Hals
  p.z('haut', [[59, 40], [60.4, 44], [59, 47], [60, 51]], 2, 1, { on: ['haut'] }); p.z('haut', [[43, 73], [45, 76], [44, 79]], 1, 1, { on: ['haut'] }); return p;
}
const kopf = (z) => {
  const { p, up, side, M, lag } = z; p.dy = z.dy; const w = lag(0.6), T = (P, W, ph, o) => p.strand(H, side ? M(P) : P, W, { amp: 0.4, ph, taper: [0.5, 0.35], hi: 0.25, base: 2.7, ...o }), kr = (P, l = 3) => { p.flat('mantel', side ? M(P) : P, l, { line: 0 }); };
  if (up) { p.flat(H, [[14.4, 17], [16.6, 8], [24, 4.6], [31.4, 8], [33.6, 17], [34, 32], [33 + w * 0.4, 44], [15 + w * 0.4, 44], [14, 32]], 1, { line: 0 }); for (const s of [-1, 1]) { T([[24 + s, 6], [24 + s * 6.8, 10.6], [24 + s * 9, 24], [24 + s * 8 + w, 45]], 6.6, 2 + s); T([[24 + s, 6], [24 + s * 4.6, 14], [24 + s * 5, 28], [24 + s * 4 + w, 47]], 6.4, 5 + s); } T([[24, 5.4], [24, 18], [24, 32], [24 + w, 48]], 6, 1); return; }
  if (side) { p.flat(H, M([[17, 12], [21, 6], [29, 5], [34.4, 11], [34.4, 26], [34 + w * 0.5, 42], [28, 42], [25, 20]]), 1, { line: 0 }); gesichtSeite(z, { nase: 0.5, kinn: 0.4, braue: 16, hals: 2.7, wangen: false, ohr: false, auge: ['LLl.', 'ijDl', 'jiW.', 'KK..'] }); kr([[18.6, 28], [21, 30.6], [28, 29], [28.6, 32.6], [23, 34.4], [18.4, 33]]); T([[25, 5.6], [33, 9], [34, 24], [35 + w * 1.2, 45]], 6.6, 1); T([[24, 6], [30, 11], [31, 25], [31 + w, 44]], 6.4, 3); T([[22, 6.4], [26, 11], [27, 23], [26.6 + w * 0.8, 40]], 6, 5); T([[24, 6], [18, 8], [16.6, 13], [18, 18]], 4.6, 2, { taper: [0.6, 0.1] }); T([[23, 7], [22, 13], [22.6, 21], [23 + w * 0.5, 30]], 3.4, 4, { taper: [0.6, 0.1] }); return; }
  p.flat(H, [[14, 18], [16, 8], [24, 4.4], [32, 8], [34, 18], [33.6, 30], [14.4, 30]], 2, { line: 0 }); gesichtVorn(z, { ohren: false, kiefer: -0.6, kinn: 0.5, hals: 2.7, brauen: [17, 16.6, 1], wangen: false, augen: [['lLLL', '.iDj', '.jii', '..nn'], ['LLLl', 'jDi.', 'iij.', 'nn..']], mund: () => { p.line('lippe', [[22, 26], [26, 26]], 0); } }); p.set(18, 20, 'weiss', 2, { fix: 1 }); p.set(30, 20, 'weiss', 2, { fix: 1 }); kr([[18.4, 28], [23.4, 33], [21, 36], [16.6, 33]]); kr([[29.6, 28], [24.6, 33], [27, 36], [31.4, 33]], 2);
  p.flat('haut', [[19, 13], [24, 9.4], [29, 13], [30, 16], [18, 16]], 3); p.flat(H, [[16.6, 8], [20, 5], [24, 3.6], [28, 5], [31.4, 8], [24, 9]], 3, { line: 0 }); T([[24, 6.4], [17, 8.4], [13.6, 20], [13.6, 33], [15 + w * 0.8, 46]], 6.4, 1); T([[24, 7], [18.4, 10.6], [16.4, 19], [17 + w * 0.4, 34]], 3.8, 2, { taper: [0.6, 0.1] }); T([[24, 6.4], [31, 8.4], [34.4, 20], [34.4, 33], [33 + w * 0.8, 46]], 6.4, 3); T([[24, 7], [29.6, 10.6], [31.6, 19], [31 + w * 0.4, 34]], 3.8, 4, { taper: [0.6, 0.1] });
};
/** Laternenstab in der rechten Hand, auf dem Boden bei jedem Schritt leicht angehoben */
const stab = (z) => {
  const { p, L, lag, dir, q } = z, sw = lag(0.9), a = L(-9.6, 11, 9), u = a[0], y1 = 67 - (q.go ? 1 + Math.round(Math.abs(Math.sin(q.w)) * 1.4) : 0) + (dir === 'up' ? -3 : 0), y0 = a[1] - 23, d = dir === 'down' || dir === 'left' ? -1 : 1, X = Math.round(u);
  p.flat('holz', [[X - 1, y0, c], [X + 1.4, y0, c], [X + 1.4, y1, c], [X - 1, y1, c]], 2, { line: 0 }); p.line('holz', [[X, y0 + 1], [X, y1 - 1]], 3); p.line('metall', [[X, y0], [X + d * 3, y0 - 1], [X + d * 5, y0 + 1]], 2);
  const x = Math.round(X + d * 5 + sw * 0.8), y = Math.round(y0 + 2); p.stamp(x - 2, y, ['.ogo.', 'oggqo', 'o1b2o', 'o3c1o', 'o1b1o', 'oqqqo'], { ...KEY, 1: ['licht', 1], 2: ['licht', 2], 3: ['licht', 3], b: ['licht', 3], c: ['licht', 4] });
};
const griff = (z) => { const a = z.L(-9.6, 11, 9); for (const [i, j, l] of [[-1, 0, 4], [0, 0, 4], [1, 0, 2], [-1, 1, 3], [0, 1, 3], [1, 1, 2]]) z.p.set(Math.round(a[0]) + i, Math.round(a[1]) + j, 'haut', l, { fix: 1 }); };
export const FIGUR = {
  name: 'Lior', kurz: 'Lior', beruf: 'Laternenwärter', satz: ['Guten Abend. Oder sagt man das', 'nicht mehr? Es ist hier immer', 'Abend.'], pal: PAL, portrait, fest: -1,
  mass: { thigh: 10.5, shin: 10.1, hip: 3.4, shoulder: 6.5, rumpf: 13.2, arm: 7.2, unter: 6.6 }, umriss: [6.4, 7.2, 5.8, 6.8], brust: 4.2, top: 'hemd', aermel: 'lang', aermelM: 'mantel', schaft: 0.5, saum: 0.7, beinB: [7.4, 6.4, 5.8], schuhBase: 2,
  haltung: (q, hh) => { q.arm[-1].el = { x: -9.6, z: 5, h: hh + 7 }; q.arm[-1].hand = { x: -9.6, z: 10, h: hh + 9 }; },
  hinter: (z) => { if (z.dir === 'up') stab(z); if (z.dir === 'left') { stab(z); griff(z); } },
  vorn: (z) => { const { p, B } = z; mantel(z, 'mantel', -14.6, { offen: 0.6, weite: 1.4 }); for (const s of [-1, 1]) p.line('metall', B([[s * 0.9, 12], [s * 0.9, 1], [s * 1.6, -13]]), s < 0 ? 2 : 1); for (const h of [10.6, 6.6]) { const b = B([[0, h]])[0]; for (const i of [-1, 0, 1]) p.set(b[0] + i, b[1], 'metall', i ? 2 : 3, { fix: 1 }); } p.line('mantel', B([[-6, 4.6], [6, 4.6]]), 1); stab(z); },
  hinten: (z) => { mantel(z, 'mantel', -14.6, { weite: 1.4 }); z.p.line('metall', z.B([[-7.4, -13.2], [0, -13.8], [7.4, -13.2]]), 1); }, seite: (z) => { mantel(z, 'mantel', -14.6); if (z.dir === 'right') stab(z); }, kopf, davor: (z) => { if (z.dir === 'right' || z.dir === 'down') griff(z); },
};
export const bild = bilder(FIGUR);
