/** Eskas Ausdrücke: staunend und ungeübt, wie zum ersten Mal ausprobiert. Der Raureif bleibt auf dem Lid liegen. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './eska.mjs';
export const STELLEN = { augen: ['27,35', '43,34'], mund: '34,55', brauen: ['28,29.6', '43.4,28.6'], wange: ['45,50', '27.4,51'] };
/** Bei gesenktem Lid rutscht der Raureif mit nach unten, sonst schweben die Punkte über dem Auge */
function reif(p) {
  for (const [x, y] of [[27, 35], [29, 34], [31, 34], [33, 35], [44, 34], [46, 33], [48, 33], [50, 33], [52, 34], [54, 35]]) { const i = (y - 1 + p.dy) * p.w + x; if (p.mat[i] === 'haut') p.set(x, y, 'haut', p.lvl[i]); }
  for (const [x, y, l] of [[30, 35, 2], [32, 36, 2], [34, 36, 1], [46, 35, 2], [48, 35, 2], [50, 35, 1], [52, 34, 2], [54, 34, 2]]) p.set(x, y, 'weiss', l, { fix: 1 });
}
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'Sommerfrüchte, rote Wolle' },
  ruhig: { wann: 'normale Gespräche, Zuhören', brauen: [[[28, 30.4], [31.4, 28.8], [35, 30.2]], [[43.4, 30], [48, 27.6], [55, 28.8]]],
    augen: [[27, 35, ['..KKKK..', '.llllll.', 'l.IDDi.l', '.WIDDiWl', '.WiDjjW.', '..nnnn..', '...kk...']], [43, 34, ['...KKKKKK..', '..llllllll.', '.l.IDDDi.ll', 'l.WIDDDiW.l', '..WiDDjjW..', '..nnnnnnn..', '...kkkkk...']]],
    mund: [34, 55, ['.........n', '..uu.uu.m.', '.muuuuum..', '...mmmm...', '..vVVVv...', '...vvv....']] },
  traurig: { wann: 'der 28. Winter, die Flut', brauen: [[[28, 31.4], [31.4, 29.8], [35, 27.8]], [[43.4, 27], [48, 27.6], [55, 30]]],
    augen: [[27, 35, ['...KKK..', '.KKllll.', 'lllIIi.l', '.nIDDiWl', '.WiDjjW.', '..wWWw..', '..nnnn..']], [43, 34, ['...KKKKKK..', '..llllllKK.', '.l.IIIIilll', '..WIDDDiWnl', '..WiDDjjW..', '..nwWWWwn..', '...nnnnn...', '....kkk....']]],
    mund: [34, 56, ['..uu.uu...', '.mmmmmmm..', 'nn.vVv.nn.', '...vvv....']] },
  veraergert: { wann: 'heiße Suppe, Spott über Schnee', brauen: [[[28, 28.6], [31.4, 29.8], [35.4, 32.4]], [[43, 32.4], [48, 29.4], [55, 27]]],
    augen: [[27, 35, ['........', 'lll.....', '.lllllll', '.WIDDil.', '.WiDjjW.', '..wijw..', '..nnnn..']], [43, 34, ['...........', '........lll', '..llllllll.', '.llIDDDiW..', '..WiDDjjW..', '..nwijjwn..', '...nnnnn...', '....kkk....']]],
    mund: [34, 56, ['...uuuu...', '.nmmmmmmn.', 'K.vVVVv..K', '..vvvvv...']], dazu: (p) => { p.z('haut', [[39.4, 32], [39.4, 34]], 2); reif(p); } },
  ueberrascht: { wann: '„Stimmt es, dass Gras kitzelt?“', brauen: [[[28, 28.6], [31.4, 26.4], [35, 27.6]], [[43.4, 27], [48, 24], [55, 25.6]]],
    augen: [[27, 34, ['..KKKK..', '.llllll.', 'l.wWWw.l', '.WIDDiWl', '.WIDDiWl', '.WiDjjW.', '..wijw..', '..nnnn..']], [43, 33, ['...KKKKKK..', '..llllllll.', '.l.wWWWw.ll', 'l.WIDDDiW.l', '..WIDDDiW..', '..WiDDjjW..', '..nwijjwn..', '...nnnnn...']]],
    mund: [34, 55, ['...uuuu...', '..uuuuuu..', '.umWWWWmu.', '.ummmmmmu.', '.ummvvmmu.', '..uvvvvu..', '...VVVV...']] },
  verlegen: { wann: 'jemand hält ihre kalte Hand', brauen: [[[28, 30], [31.4, 28.2], [35, 28.2]], [[43.4, 27.8], [48, 26.6], [55, 28.6]]],
    augen: [[27, 35, ['..KKKK..', '.KKKKKK.', 'l.lllll.', '.IDDiWWl', '.iDDjWw.', '..nnnn..', '...kk...']], [43, 34, ['...KKKKKK..', '..KKKKKKKK.', '.l.lllllll.', '..IDDDiWWnl', '..iDDjjWw..', '...nnnnn...', '....kkk....']]],
    mund: [34, 55, ['n........n', '.m.uu.uum.', '..mmmmmm..', '..vVVVVv..', '...vvv....']], wange: [[[43.6, 50], [50, 47.6], [56.4, 48], [54, 53.4], [46, 54.6]], [[26.8, 50.6], [31, 49], [33, 52.4], [29, 54.6]]], dazu: (p) => rot(p, [46, 49]) },
};
