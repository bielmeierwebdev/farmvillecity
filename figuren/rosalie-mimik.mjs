/** Rosalies Ausdrücke: herzlich und offen, die Zahnlücke wie bei Fenn. Traurig wird sie still. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './rosalie.mjs';
export const STELLEN = { augen: ['30,37', '51,37'], mund: '38,54', brauen: ['30,32.6', '51,31'], wange: ['28.6,49', '55,50'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'jede Kundschaft, Tulpen, Knöpfe' },
  ruhig: { wann: 'normale Gespräche, Fundsachen sortieren', brauen: [[[30, 33], [35, 30.8], [41, 32.2]], [[51, 32.2], [57, 30.8], [62, 33]]],
    augen: [[30, 37, ['...KKKKKK..', '..lllllll..', 'l.lWIDDiWl.', '.l.WIDDjWn.', '...nwDjwn..', '....nnnn...', '....kkk....']], [51, 37, ['..KKKKKK...', '..lllllll..', '.lWIDDiWl.l', '.nWIDDjW.l.', '..nwDjwn...', '...nnnn....', '....kkk....']]],
    mund: [39, 55, ['n............n', '.mm.uu..uu.mm.', '..mmmmmmmmmm..', '...vVVVVVVv...', '....vvvvvv....']] },
  traurig: { wann: 'ein Teller zu viel', brauen: [[[30, 35], [35, 33.8], [41, 31.4]], [[51, 30], [57, 32.4], [62, 34.4]]],
    augen: [[30, 37, ['......KKK..', '...KKllll..', '.lllIIIiWl.', 'l.nWIDDjWn.', '...nwDjwn..', '...nWWWWn..', '....kkkk...']], [51, 37, ['..KKK......', '..llllKK...', '.lWIIIilll.', '.nWIDDjWn.l', '..nwDjwn...', '..nWWWWn...', '...kkkk....']]],
    mund: [39, 56, ['...uuu..uuu...', '..uuuuuuuuuu..', '.mmmmmmmmmmmm.', 'nn..vVVVVv..nn', '.....vvvv.....']] },
  veraergert: { wann: 'jemand wirft etwas Brauchbares weg', brauen: [[[30, 30.6], [35, 31.4], [41.4, 34.2]], [[50.6, 34.2], [57, 31.4], [62, 30.6]]],
    augen: [[30, 37, ['...........', '.ll........', '..llllllll.', '..lWIDDill.', '...nwDjwn..', '....nnnn...']], [51, 37, ['...........', '........ll.', '.llllllll..', '.llIDDiWl..', '..nwDjwn...', '...nnnn....']]],
    mund: [39, 56, ['....uuuuuu....', '.nmmmmmmmmmmn.', 'K...vVVVVv...K', '.....vvvv.....']], dazu: (p) => { p.z('haut', [[45, 34], [45, 36]], 2); p.z('haut', [[47.6, 35], [47.6, 36]], 2); } },
  ueberrascht: { wann: 'der zweite Handschuh taucht auf', brauen: [[[30, 32.4], [35, 30.6], [41, 30.6]], [[51, 29.4], [57, 28], [62, 31.2]]],
    augen: [[30, 36, ['...KKKKKK..', '..lllllll..', 'l.lwWWWwl..', '.l.WIDDiWl.', '...WIDDjWn.', '...nwDjwn..', '....nnnn...']], [51, 36, ['..KKKKKK...', '..lllllll..', '..lwWWWwl.l', '.lWIDDiW.l.', '.nWIDDjW...', '..nwDjwn...', '...nnnn....']]],
    mund: [39, 55, ['....uuuuuu....', '...uuuuuuuu...', '..umWWwWWWmu..', '..ummmmmmmmu..', '..ummvvvvmmu..', '...uvvvvvvu...', '....VVVVVV....']] },
  verlegen: { wann: 'du lobst ihren Erdbeerkuchen', brauen: [[[30, 32.8], [35, 30.4], [41, 30.2]], [[51, 30.2], [57, 30.4], [62, 32.8]]],
    augen: [[30, 37, ['....KKKKK..', '..KKKKKKK..', 'l.llllllll.', '.lnIDDiWWn.', '...iDDjwn..', '....nnnn...', '....kkk....']], [51, 37, ['..KKKKK....', '..KKKKKKK..', '.llllllll.l', '.nIDDiWWn..', '..iDDjwn...', '...nnnn....', '....kkk....']]],
    mund: [38, 55, ['K..............K', '.mm..uu..uu..mm.', '...mmuuuuuumm...', '....mWWwWWWm....', '.....mmmmmm.....', '.....vVVVVv.....']], wange: [[[28.4, 49], [33, 47.4], [38.4, 50], [36, 54.4], [30, 54]], [[53.6, 50], [59, 47.4], [63.6, 49], [62, 54], [56, 54.4]]], dazu: (p) => rot(p, [30, 49], [55, 49]) },
};
