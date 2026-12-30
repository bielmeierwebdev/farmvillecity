/** Jaros Ausdrücke: Ihm sieht man alles sofort an, deshalb die größten Bewegungen im Gesicht. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './jaro.mjs';
export const STELLEN = { augen: ['28,36', '43,35'], mund: '31,57', brauen: ['27.6,32', '43,31.6', '54,29'], wange: ['46,50', '28,51'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'fast immer: „Ich hab da eine Idee!“' },
  ruhig: { wann: 'Zuhören, Zeichnen, Planen', brauen: [[[27.6, 32.4], [31, 30.4], [35.4, 32]], [[43, 31.8], [48, 29], [54, 29.6]], [[54, 30], [57, 32]]],
    augen: [[28, 36, ['..KKKK.', '.lllll.', 'lWIDiWl', '.WIDiW.', '..nnnn.', '...kk..']], [43, 35, ['...KKKKK...', '..lllllll..', '.llWIDDiWl.', 'lWWWIDDiWWl', '..nwiDjwn..', '...nnnnn...']]],
    mund: [31, 57, ['..............', '.............K', 'K..uuu.uuu..mn', '.mmuuuuuuummm.', '...mmmmmmm....', '....vVVVv.....', '.....vvv......', '..............', '....KKK.......']] },
  traurig: { wann: 'der Streit mit Juna', brauen: [[[27.6, 33.6], [31, 31.8], [35.4, 30]], [[43, 30], [48, 30.8], [54, 32.6]], [[54, 33], [57, 34.4]]],
    augen: [[28, 36, ['...KKK.', '.KKllll', 'lllIIil', '.wIDiw.', '.nijjn.', '..nnn..']], [43, 35, ['..KKKK.....', '..llllKKK..', '.lWWIIIilll', '.nWWIDDiWnl', '..nwiDjwn..', '...nWWWn...', '...kkkkk...']]],
    mund: [32, 58, ['....uuu.uu...', '..mmmmmmmmm..', '.nn.vVVVv.nn.', '.K...vvv...K.', '.............', '....KKKKK....']] },
  veraergert: { wann: 'wieder verplant, schiefe Wand', brauen: [[[27.6, 31], [31, 32], [35.6, 34.4]], [[42.4, 34.4], [48, 32], [54, 30]], [[54, 30.4], [57, 30.4]]],
    augen: [[28, 36, ['.......', 'lll....', '.llllll', '.WIDiWl', '.wijjn.', '..nnnn.', '...kk..']], [43, 35, ['.........l.', '......lllll', '..lllllll..', '.llWIDDiWWl', '..nWiDjjWn.', '..nnnnnnn..', '...kkkkk...']]],
    mund: [32, 58, ['....uuuuu....', '..mmmmmmmmm..', '.mWWWWWWWWWm.', '.mm.mmmmm.mm.', '.K..vVVVv..K.', '.............', '.....KKK.....']], dazu: (p) => p.z('haut', [[39.4, 34], [39.4, 36]], 2) },
  ueberrascht: { wann: 'neue Ideen, das Mittagessen vergessen', brauen: [[[27.6, 30.6], [31, 28], [35.4, 29.4]], [[43, 30], [48, 26.6], [54, 27]], [[54, 27.6], [57, 29.4]]],
    augen: [[28, 35, ['..KKKK.', '.lllll.', 'lWWWWWl', '.WIDiW.', '.WIDiW.', '.wijjw.', '..nnnn.']], [43, 34, ['...KKKKK...', '..lllllll..', '..lWWWWWWl.', '.lWWIDDiWWl', '.nWWIDDiWn.', '..nWiDjjWn.', '...nnnnnn..']]],
    mund: [32, 57, ['...uuuuu...', '..uuuuuuu..', '.umWWWWWmu.', '.ummmmmmmu.', '.ummmmmmmu.', '..umvvvmu..', '...VVVVV...', '...........', '....KKK....']] },
  verlegen: { wann: 'ein Lob, „das planen wir zu zweit“', brauen: [[[27.6, 32], [31, 30], [35.4, 30.6]], [[43, 30.6], [48, 29], [54, 30.4]], [[54, 31], [57, 33]]],
    augen: [[28, 36, ['..KKKK.', '.KKKKK.', '.llllll', '.DDiWwn', '.iDjwn.', '..nnnn.', '...kk..']], [43, 35, ['..KKKKKK...', '.KKKKKKKK..', '.lllllllll.', '.nIDDiWWWn.', '..iDDjwwn..', '...nnnnn...', '...kkkkk...']]],
    mund: [31, 58, ['.K..........K.', '.mm.uuuuuu.mm.', '..mmmmmmmmmm..', '...mWWWWWWm...', '....mmmmmm....', '.....VVVV.....']], wange: [[[44, 50.4], [50, 48], [56, 47.6], [54, 53], [47, 54.4]], [[27.6, 50.4], [32, 49.6], [33, 53.4], [29, 54.6]]], dazu: (p) => rot(p, [46, 50]) },
};
