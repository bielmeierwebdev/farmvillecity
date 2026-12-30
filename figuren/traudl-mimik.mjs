/** Traudls Ausdrücke: laut und großzügig, großer Mund, die hohe Braue der Familie Roth. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './traudl.mjs';
export const STELLEN = { augen: ['30,37', '51,37'], mund: '36,53', brauen: ['29.4,33', '51,29.6'], wange: ['27,49', '55,49'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'Gäste, leere Teller' },
  ruhig: { wann: 'normale Gespräche am Tresen', brauen: [[[29.4, 33.2], [35, 31], [41, 32.4]], [[51, 30.6], [57, 27.2], [63, 30]]],
    augen: [[30, 37, ['..KKKKKKK..', '.lllllllll.', 'll.WIDDiWl.', 'l..WIDDjWn.', '...nwiiwn..', '....nnnn...']], [51, 37, ['..KKKKKKK..', '.lllllllll.', '.lWIDDiW.ll', '.nWIDDjW..l', '..nwiiwn...', '...nnnn....']]],
    mund: [37, 55, ['m................m', 'mm...uuu..uuu...mm', '.mm.uuuuuuuuuu.mm.', '...mmmmmmmmmmmm...', '....vVVVVVVVVv....', '.....vvvvvvvv.....']] },
  traurig: { wann: 'das verlorene Kochbuch der Mutter', brauen: [[[29.4, 34.6], [35, 32.4], [41, 29.8]], [[51, 28.4], [57, 29.6], [63, 33]]],
    augen: [[30, 37, ['......KKK..', '..KKKllll..', '.lllIIIiWl.', 'l.nWIDDjWn.', '...nwiiwn..', '...nWWWWn..', '....nnnn...']], [51, 37, ['..KKK......', '..llllKKK..', '.lWIIIilll.', '.nWIDDjWn.l', '..nwiiwn...', '..nWWWWn...', '...nnnn....']]],
    mund: [38, 56, ['....uuu..uuu....', '..uuuuuuuuuuuu..', '.mmmmmmmmmmmmmm.', 'nn..vVVVVVVv..nn', '.....vvvvvv.....']] },
  veraergert: { wann: 'ein voller Teller geht zurück, Diätbier', brauen: [[[29.4, 30.6], [35, 31.6], [41.4, 34.4]], [[50.6, 33.6], [57, 29], [63, 27.4]]],
    augen: [[30, 37, ['...........', '.ll........', '..llllllll.', '..lWIDDill.', '...nwiiwn..', '...nnnnnn..']], [51, 37, ['...........', '........ll.', '.llllllll..', '.llIDDiWl..', '..nwiiwn...', '..nnnnnn...']]],
    mund: [38, 56, ['.....uuuuuu.....', '...uuuuuuuuuu...', '..mWWWWWWWWWWm..', '.mmmmmmmmmmmmmm.', 'm...vVVVVVVv...m', '.....vvvvvv.....']], dazu: (p) => { p.z('haut', [[45, 34], [45, 36]], 2); p.z('haut', [[47.6, 34], [47.6, 36]], 2); } },
  ueberrascht: { wann: 'eine Seite des Buchs im Schlick', brauen: [[[29.4, 31.6], [35, 28.4], [41, 30]], [[51, 27.8], [57, 23.8], [63, 27]]],
    augen: [[30, 36, ['..KKKKKKK..', '.lllllllll.', 'll.wWWWwl..', 'l..WIDDiWl.', '...WIDDjWn.', '...nwiiwn..', '...nnnnnn..']], [51, 36, ['..KKKKKKK..', '.lllllllll.', '..lwWWWw.ll', '.lWIDDiW..l', '.nWIDDjW...', '..nwiiwn...', '..nnnnnn...']]],
    mund: [38, 54, ['.....uuuuuu.....', '....uuuuuuuu....', '...umWWWWWWmu...', '...ummmmmmmmu...', '...ummmmmmmmu...', '...ummvvvvmmu...', '....uvvvvvvu....', '.....VVVVVV.....']] },
  verlegen: { wann: 'du merkst, dass sie Rezepte rät', brauen: [[[29.4, 33], [35, 31], [41, 30.8]], [[51, 29.4], [57, 27], [63, 30]]],
    augen: [[30, 37, ['..KKKKKKK..', '.KKKKKKKKK.', 'l.llllllll.', '..nIDDiWWn.', '...iDDjwn..', '...nnnnnn..']], [51, 37, ['..KKKKKKK..', '.KKKKKKKKK.', '.llllllll.l', '.nIDDiWWn..', '..iDDjwn...', '..nnnnnn...']]],
    mund: [37, 54, ['m................m', 'mm...uuu..uuu...mm', '.mmuuuuuuuuuuuumm.', '...mWWWWWWWWWWm...', '....mmmmmmmmmm....', '.....vVVVVVVv.....']], dazu: (p) => rot(p, [29, 49], [56, 49]) },
};
