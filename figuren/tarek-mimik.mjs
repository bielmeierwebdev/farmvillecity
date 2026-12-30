/** Tareks Ausdrücke: sanft und müde. Selbst sein Ärger ist eher Enttäuschung. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './tarek.mjs';
export const STELLEN = { augen: ['30,37', '51,37'], mund: '40,56', brauen: ['30,34', '51,31'] };
export const AUSDRUCK = {
  freude: { wann: 'ein Tier ist gesund, Ziegenkäse', brauen: [[[30, 33.6], [34, 31], [41, 30.6]], [[51, 30.6], [58, 31], [62, 33.6]]],
    augen: [[30, 37, ['...KKKKKK..', '..llllllll.', '.llWIDDiWWl', 'l.nwiDjwn..', '...nnnnn...', '..kkkkkk...']], [51, 37, ['..KKKKKK...', '.llllllll..', 'lWWIDDiWll.', '..nwiDjwn.l', '...nnnnn...', '...kkkkkk..']]],
    mund: [40, 56, ['m...........m', 'mm.uuuuuuu.mm', '.mmmmmmmmmmm.', '..mWWWWWWWm..', '...mwWWWwm...', '....vVVVv....']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, alles dreimal prüfen' },
  traurig: { wann: 'sein Fehler in der Klinik', brauen: [[[30, 35], [35, 33.2], [41, 30.4]], [[51, 30.4], [57, 33.2], [62, 35]]],
    augen: [[30, 37, ['......KKKK.', '...KKlllll.', '..lllIIIiWl', '.lnwIDDiwn.', '..nwiDjwn..', '...nWWWn...']], [51, 37, ['.KKKK......', '.lllllKK...', 'lWIIIilll..', '.nwWIDDiwnl', '..nwiDjwn..', '...nWWWn...']]],
    mund: [40, 57, ['.............', '...mmmmmmm...', '.mm.vVVVv.mm.', '.....vvv.....']] },
  veraergert: { wann: 'ein Tier wird schlecht behandelt', brauen: [[[30, 32], [35, 32.6], [42, 34.8]], [[50, 34.8], [57, 32.6], [62, 32]]],
    augen: [[30, 37, ['...........', '.lll.......', '..llllllll.', 'l.wWIDDiwll', '..nwiDjwn..', '...nnnnn...']], [51, 37, ['...........', '.......lll.', '.llllllll..', 'llwWIDDiw.l', '..nwiDjwn..', '...nnnnn...']]],
    mund: [40, 57, ['.............', '.mmmmmmmmmmm.', '.n..vVVVv..n.']], dazu: (p) => { p.z('haut', [[45, 34], [45, 36]], 2); p.z('haut', [[47.6, 35], [47.6, 36]], 2); } },
  ueberrascht: { wann: 'Fundtiere, ein Fohlen bei Nacht', brauen: [[[30, 32.6], [34, 30], [41, 29.8]], [[51, 29.8], [58, 30], [62, 32.6]]],
    augen: [[30, 36, ['...KKKKKK..', '..llllllll.', '..lwWWWwll.', '.lWWIDDiWWl', 'l.nwIDDiwn.', '...nijjn...', '....nnnn...']], [51, 36, ['..KKKKKK...', '.llllllll..', '.llwWWWwl..', 'lWWIDDiWWl.', '.nwIDDiwn.l', '..nijjn....', '...nnnn....']]],
    mund: [40, 56, ['...uuuuuuu...', '..umWWWWWmu..', '..ummmmmmmu..', '...ummmmmu...', '....uvvvu....', '.....VVV.....']] },
  verlegen: { wann: 'ein Lob, sein Allergieplan für zwei', brauen: [[[30, 34], [35, 31.6], [41, 30.4]], [[51, 30.4], [57, 31.6], [62, 34]]],
    augen: [[30, 37, ['....KKKKK..', '..KKKKKKKK.', '.lllllllll.', 'l.IDDiWWwn.', '..nDDjwwn..', '...nnnnn...']], [51, 37, ['..KKKKK....', '.KKKKKKKK..', '.lllllllll.', '.nIDDiWWw.l', '..nDDjwwn..', '...nnnnn...']]],
    mund: [40, 56, ['m...........m', 'nmm.......mmn', '..mmmmmmmmm..', '...vVVVVVv...', '....vvvvv....']], dazu: (p) => { p.f('wange', [[31, 46.6], [35, 45.6], [39, 47], [37, 49.6], [32, 49.4]], 0); p.f('wange', [[53, 47], [57, 45.6], [61, 46.6], [60, 49.4], [55, 49.6]], 0); rot(p, [32, 46], [54, 46]); } },
};
