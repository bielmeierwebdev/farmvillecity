/** Junas Ausdrücke: still und stolz. Ihr Lächeln ist selten und klein, ihr Ärger klar. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './juna.mjs';
export const STELLEN = { augen: ['30,37', '51,37'], mund: '40,55', brauen: ['30,32.4', '51,33'], wange: ['30,50', '55,51.4'] };
export const AUSDRUCK = {
  freude: { wann: 'eine Karte stimmt, Moosbeeren', brauen: [[[30, 32], [35, 30], [41, 31.4]], [[51, 31.4], [57, 30], [62, 32]]],
    augen: [[30, 37, ['...KKKKKK..', '.llllllll..', 'll.WIDDiWl.', '..nwiDjjwn.', '...nnnnnn..', '...kkkkkk..']], [51, 37, ['..KKKKKK...', '..llllllll.', '.lWIDDiW.ll', '.nwiDjjwn..', '..nnnnnn...', '..kkkkkk...']]],
    mund: [40, 54, ['K...........K', 'nm..uu.uu..mn', '.mmuuuuuuumm.', '..mWWWWWWWm..', '...mmmmmmm...', '...vVVVVVv...', '....vvvvv....', '.............', '....KKKKK....']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, genaues Beobachten' },
  traurig: { wann: 'der Streit mit Jaro', brauen: [[[30, 34], [35, 32.2], [41, 29.6]], [[51, 29.6], [57, 32.2], [62, 34]]],
    augen: [[30, 37, ['......KKKK.', '...KKllll..', '.lllIIIiWl.', 'l.nWIDDjWl.', '...wiDjjwn.', '...nWWWWn..', '....kkkk...']], [51, 37, ['.KKKK......', '..llllKK...', '.lWIIIilll.', '.lWIDDjWn.l', '.nwiDjjw...', '..nWWWWn...', '...kkkk....']]],
    mund: [40, 56, ['....uu.uu....', '..uuuuuuuuu..', '.mmmmmmmmmmm.', 'nn..vVVVv..nn', '.............', '....KKKKK....']] },
  veraergert: { wann: 'niemand hört auf ihre Warnung', brauen: [[[30, 31], [35, 32.2], [41.6, 35]], [[50.4, 35], [57, 32.2], [62, 31]]],
    augen: [[30, 37, ['...........', 'lll........', '.llllllll..', '..lWIDDill.', '...wiDjjwn.', '....nnnnn..', '....kkkk...']], [51, 37, ['...........', '........lll', '..llllllll.', '.llIDDiWl..', '.nwiDjjw...', '..nnnnn....', '...kkkk....']]],
    mund: [40, 56, ['...uuu.uuu...', '.nmmmmmmmmmn.', 'K..vVVVVVv..K', '.............', '....KKKKK....']], dazu: (p) => { p.z('haut', [[45, 34], [45, 36]], 2); p.z('haut', [[47.6, 35], [47.6, 36]], 2); } },
  ueberrascht: { wann: 'ein Weg, den es gestern nicht gab', brauen: [[[30, 31.4], [35, 29], [41, 30.2]], [[51, 30.2], [57, 29], [62, 31.4]]],
    augen: [[30, 36, ['...KKKKKK..', '.llllllll..', 'l..lwWWwl..', '..lWIDDiWl.', '..nWIDDjWn.', '....nijjn..', '.....nnn...']], [51, 36, ['..KKKKKK...', '..llllllll.', '..lwWWwl..l', '.lWIDDiWl..', '.nWIDDjWn..', '..nijjn....', '...nnn.....']]],
    mund: [41, 55, ['...uuuuu...', '..uuuuuuu..', '.umWWWWWmu.', '.ummmmmmmu.', '..umvvvmu..', '...VVVVV...', '...........', '....KKK....']] },
  verlegen: { wann: 'deine Farm ist ihr Nullpunkt', brauen: [[[30, 33], [35, 31], [41, 30.8]], [[51, 30.8], [57, 31], [62, 33]]],
    augen: [[30, 37, ['....KKKKK..', '..KKKKKKK..', 'l.llllllll.', '..IDDiWWwn.', '..nDDjwwn..', '...nnnnn...', '....kkkk...']], [51, 37, ['..KKKKK....', '..KKKKKKK..', '.llllllll.l', '.IDDiWWwn..', '.nDDjwwn...', '..nnnnn....', '...kkkk....']]],
    mund: [40, 55, ['n...........n', '.mm.uu.uu.mm.', '...mmmmmmm...', '...vVVVVVv...', '....vvvvv....', '.............', '....KKKKK....']], wange: [[[29.4, 49.6], [34, 48.6], [39, 51], [36, 54.4], [31, 54]], [[53, 51], [58, 48.6], [62.6, 49.6], [61, 54], [56, 54.4]]], dazu: (p) => rot(p, [31, 49], [54, 49]) },
};
