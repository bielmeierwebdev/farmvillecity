/** Gundulas Ausdrücke: laut und lebhaft, der Mund ist immer mit dabei. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './gundula.mjs';
export const STELLEN = { augen: ['27,36', '43,35'], mund: '32,55', brauen: ['27,31.4', '43,29.6'], wange: ['45,49.6', '27,50.6'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'Neuigkeiten, Briefmarken' },
  ruhig: { wann: 'sie hört ausnahmsweise zu', brauen: [[[27, 32], [31, 28.8], [35.4, 30.6]], [[43, 30.6], [48, 27.2], [54, 27.6], [57.6, 30.6]]],
    augen: [[27, 36, ['..KKKK..', '.lllllll', 'lWIDDiWl', '.wIDDjw.', '..nnnn..', '...kk...']], [43, 35, ['...KKKKKK..', '..llllllll.', '.lWIDDiWWll', '.nWIDDjWwl.', '...nnnnnn..', '...kkkkk...']]],
    mund: [33, 57, ['............n', '..uuu.uu...m.', 'mm.uuuuu.mmm.', '..mmmmmmmm...', '...vVVVVv....', '....vvvv.....']] },
  traurig: { wann: 'ein Brief mit schwarzem Rand', brauen: [[[27, 33], [31, 30.6], [35.4, 28]], [[43, 27.8], [48, 27.4], [54, 29.6], [57.6, 32.4]]],
    augen: [[27, 36, ['....KKK.', '..KKllll', 'lllIIiWl', '.WIDDjW.', '..nijwn.', '..nWWn..', '...nn...']], [43, 35, ['...KKKKK...', '..llllKKK..', '.lWIIIilll.', 'lWWIDDjWwnl', '..nwijwwn..', '...nWWWWn..', '....nnnn...']]],
    mund: [34, 57, ['..uuu.uu....', '.uuuuuuuu...', '.mmmmmmmmm..', 'nn.vVVVv.nn.', '....vvv.....']] },
  veraergert: { wann: 'Hundekuchen, nasse Briefe', brauen: [[[27, 29], [31, 30.4], [35.8, 33]], [[42.6, 33], [48, 29.2], [54, 27], [57.6, 27.4]]],
    augen: [[27, 36, ['........', 'lll.....', '.lllllll', '.WIDDill', '..wijwn.', '...nnn..']], [43, 35, ['...........', '.........ll', '..llllllll.', '.llIDDiWWl.', '..nwijwwn..', '...nnnnn...']]],
    mund: [33, 57, ['...uuuuuuu...', '.mmmmmmmmmmm.', 'n...vVVVv...n', '.....vvv.....']], dazu: (p) => p.z('haut', [[39.4, 33], [39.4, 35]], 2) },
  ueberrascht: { wann: 'eine Postkarte ohne Absender', brauen: [[[27, 30.2], [31, 26.2], [35.4, 28]], [[43, 28], [48, 23.8], [54, 24.2], [57.6, 27.8]]],
    augen: [[27, 35, ['..KKKK..', '.lllllll', 'l.wWWwl.', '.WIDDiWl', '.WIDDjW.', '..wijwn.', '...nnn..']], [43, 34, ['...KKKKKK..', '..llllllll.', '.l.wWWWw.ll', '.lWIDDiWWl.', '.nWIDDjWWn.', '..nwijwwn..', '...nnnnn...']]],
    mund: [33, 56, ['...uuuuu....', '..uuuuuuu...', '.umWWWWWmu..', '.ummmmmmmu..', '.ummmmmmmu..', '.umvvvvvmu..', '..uvvvvvu...', '...VVVVV....']] },
  verlegen: { wann: 'du erkennst ihre Handschrift', brauen: [[[27, 32], [31, 29], [35.4, 29]], [[43, 28.8], [48, 26.8], [54, 27.4], [57.6, 30.4]]],
    augen: [[27, 36, ['..KKKK..', '.KKKKKKK', '.lllllll', 'nIDDiWwl', '.iDDjwn.', '...nnn..']], [43, 35, ['...KKKKKK..', '..KKKKKKKK.', '.llllllllll', '.nIDDiWWwn.', '..iDDjwwn..', '...nnnnn...']]],
    mund: [33, 57, ['n...........n', '.mm.uu.uu.mm.', '...mmmmmmm...', '...vVVVVVv...', '....vvvvv....']], wange: [[[44, 49.4], [50, 47.4], [56.4, 47.4], [54.4, 53], [47, 54]], [[26.8, 50], [30, 49], [32.6, 52], [29, 54]]], dazu: (p) => rot(p, [46, 49]) },
};
