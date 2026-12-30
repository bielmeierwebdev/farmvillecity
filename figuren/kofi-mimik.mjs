/** Kofis Ausdrücke: Kindergesicht mit großen Augen, alles sofort sichtbar. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './kofi.mjs';
export const STELLEN = { augen: ['31,35', '51,35'], mund: '38,53', brauen: ['30.6,30.6', '51.4,28'], wange: ['30,49', '55,50'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'Käfer, Fossilien, jede neue Frage' },
  ruhig: { wann: 'normale Gespräche, genaues Beobachten', brauen: [[[30.6, 31], [35, 28.4], [40.6, 30]], [[51.4, 29.4], [57, 27.2], [61.6, 30]]],
    augen: [[31, 35, ['...KKKKK..', '..lllllll.', '.lWWIDIWWl', '.nWIDDDIWn', '..wIDDjIw.', '...nnnnn..', '...kkkkk..']], [51, 35, ['..KKKKK...', '.lllllll..', 'lWWIDIWWl.', 'nWIDDDIWn.', '.wIDDjIw..', '..nnnnn...', '..kkkkk...']]],
    mund: [39, 55, ['m............m', '.mm.uu..uu.mm.', '..mmmmmmmmmm..', '...vVVVVVVv...', '....vvvvvv....']] },
  traurig: { wann: 'die alte Stadt', brauen: [[[30.6, 32], [35, 30.2], [40.6, 27.6]], [[51.4, 27.6], [57, 30.2], [61.4, 32]]],
    augen: [[31, 35, ['.....KKK..', '..KKllll..', '.lllIIIWl.', '.nWIDDDIWl', '..WIDDjIW.', '..wWWWWww.', '...nnnnn..']], [51, 35, ['..KKK.....', '..llllKK..', '.lWIIIlll.', 'lWIDDDIWn.', '.WIDDjIW..', '.wwWWWWw..', '..nnnnn...']]],
    mund: [40, 56, ['...uu..uu...', '..uuuuuuuu..', '.mmmmmmmmmm.', 'nn.vVVVVv.nn', '....vvvv....']] },
  veraergert: { wann: 'Rosenkohl, „dafür bist du zu klein“', brauen: [[[30.6, 29], [35, 30], [41, 32.6]], [[51, 32.6], [57, 30], [61.6, 29]]],
    augen: [[31, 35, ['..........', '.ll.......', '..llllll..', '..WIDDIlll', '..WIDDjIW.', '..wwIiiww.', '...nnnnn..']], [51, 35, ['..........', '.......ll.', '..llllll..', 'lllIDDIW..', '.WIDDjIW..', '.wwIiiww..', '..nnnnn...']]],
    mund: [40, 56, ['....uuuu....', '..uuuuuuuu..', '.mmmmmmmmmm.', 'n..vVVVVv..n', '....vvvv....']], dazu: (p) => { p.z('haut', [[45, 32], [45, 34]], 2); p.z('haut', [[47.6, 32], [47.6, 34]], 2); } },
  ueberrascht: { wann: 'ein Käfer, den keiner kennt', brauen: [[[30.6, 29], [35, 25.8], [40.6, 27.4]], [[51.4, 26.6], [57, 24.2], [61.6, 27.4]]],
    augen: [[31, 34, ['...KKKKK..', '..lllllll.', '..lwWWWwl.', '.lWWIDIWWl', '.lWIDDDIWl', '..WIDDjIW.', '..wwIiiww.', '...nnnnn..']], [51, 34, ['..KKKKK...', '.lllllll..', '.lwWWWwl..', 'lWWIDIWWl.', 'lWIDDDIWl.', '.WIDDjIW..', '.wwIiiww..', '..nnnnn...']]],
    mund: [39, 54, ['....uuuuuu....', '...uuuuuuuu...', '..umWWWWWWmu..', '..ummmmmmmmu..', '..ummvvvvmmu..', '...uvvvvvvu...', '....VVVVVV....']] },
  verlegen: { wann: 'du liest in seinem Käferheft', brauen: [[[30.6, 30.6], [35, 28.2], [40.6, 28.4]], [[51.4, 28.4], [57, 28.2], [61.6, 30.6]]],
    augen: [[31, 35, ['...KKKKK..', '..KKKKKKK.', '.llllllll.', '..IDDDIWWn', '..IDDjIWw.', '...nnnnn..']], [51, 35, ['..KKKKK...', '.KKKKKKK..', '.llllllll.', '.IDDDIWWn.', '.IDDjIWw..', '..nnnnn...']]],
    mund: [38, 54, ['m..............m', '.mm..uuuuuu..mm.', '...mmWWWWWWmm...', '....mmmmmmmm....', '.....vVVVVv.....']], wange: [[[29.6, 48.6], [34, 47.4], [38.4, 49.6], [36, 54], [31, 53.6]], [[53.6, 49.6], [58, 47.4], [62.4, 48.6], [61, 53.6], [56, 54]]], dazu: (p) => rot(p, [31, 49], [54, 49]) },
};
