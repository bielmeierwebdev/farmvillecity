/** Noors Ausdrücke: klug und spitzzüngig, die rechte Braue spricht mit. Die Brille liegt immer darüber. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './noor.mjs';
export const STELLEN = { augen: ['31,37', '51,37'], mund: '39,54', brauen: ['30,31', '51,29.4'], wange: ['30,48.6', '55,50.4'] };
export const AUSDRUCK = {
  freude: { wann: 'alte Bücher, ein gewonnenes Wortgefecht', brauen: [[[30, 30.6], [34, 28.6], [41, 30]], [[51, 29.6], [57, 27], [62, 29]]],
    augen: [[31, 37, ['...KKKKK..', 'l.lllllll.', '.llWIDDiWl', '..nwiDjwn.', '...nnnnn..', '..kkkkk...']], [51, 37, ['..KKKKK...', '.lllllll.l', 'lWIDDiWll.', '.nwiDjwn..', '..nnnnn...', '...kkkkk..']]],
    mund: [39, 54, ['K............K', 'mm.uuu.uuu..mm', '.mmuuuuuuuumm.', '..mWWWWWWWWm..', '...mwWWWWwm...', '....vVVVVv....', '.....vVVv.....']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, leiser Spott' },
  traurig: { wann: 'die fehlende Seite, Abschied', brauen: [[[30, 31], [35, 29.4], [41, 27]], [[51, 27], [57, 29.4], [62, 31]]],
    augen: [[31, 37, ['......KKK.', 'l..KKllll.', '.lllIIIiWl', '..WWIDDiWl', '..nwiDjwn.', '...nWWWn..']], [51, 37, ['.KKK......', '.llllKK..l', 'lWIIIllll.', 'lWIDDiWW..', '.nwiDjwn..', '..nWWWn...']]],
    mund: [39, 55, ['...uuu.uuu...', '..uuuuuuuuu..', '.mmmmmmmmmmm.', 'nn.vVVVVVv.nn', '....vVVVv....', '.....nnn.....']] },
  veraergert: { wann: 'Eselsohren, Glücksbringer', brauen: [[[30, 28.6], [35, 29.6], [41.6, 31.8]], [[50.4, 31.8], [57, 28.6], [62, 26.4]]],
    augen: [[31, 37, ['..........', 'l.KKKKKKK.', '.llllllll.', '..WWIDDill', '..nwiDjwn.', '...nnnnn..']], [51, 37, ['..........', '.KKKKKKK.l', '.llllllll.', 'llIDDiWW..', '.nwiDjwn..', '..nnnnn...']]],
    mund: [39, 55, ['...uuu.uuu...', '.muuuuuuuuum.', '.mmmmmmmmmmm.', 'n...vVVVv...n', '.............', '....KKKKK....']], dazu: (p) => p.z('haut', [[46, 33], [46, 35]], 2) },
  ueberrascht: { wann: '„Gut. Fall 214.“', brauen: [[[30, 29.4], [34, 27], [41, 28.4]], [[51, 27.6], [57, 25], [62, 27]]],
    augen: [[31, 36, ['...KKKKK..', 'l.lllllll.', '..llwWWwl.', '.lWWIDDiWl', '..nwIDDiwn', '...nijjn..', '....nnn...']], [51, 36, ['..KKKKK...', '.lllllll.l', '.lwWWwll..', 'lWIDDiWWl.', 'nwIDDiwn..', '.nijjn....', '..nnn.....']]],
    mund: [40, 54, ['...uuuuu...', '..uuuuuuu..', '.umWWWWWmu.', '.ummmmmmmu.', '..umvvvmu..', '...VVVVV...', '...........', '....KKK....']] },
  verlegen: { wann: 'Fall 213: du', brauen: [[[30, 31], [35, 29.4], [41, 29.6]], [[51, 29], [57, 28.4], [62, 30.4]]],
    augen: [[31, 37, ['....KKKK..', 'l.KKKKKKK.', '.llllllll.', '..IDDiWWwn', '..iDjwwwn.', '...nnnnn..']], [51, 37, ['..KKKK....', '.KKKKKKK.l', '.llllllll.', 'nIDDiWWw..', '.iDjwwwn..', '..nnnnn...']]],
    mund: [39, 55, ['K...........K', 'mm.uuu.uuu.mm', '.mmuuuuuuumm.', '...mmmmmmm...', '...vVVVVVv...', '....vvvvv....', '.....nnn.....']], wange: [[[29.4, 48], [35, 48], [39, 50.4], [36, 53.4], [31, 52.4]], [[53, 50.4], [57, 48], [62.6, 48], [61, 52.4], [56, 53.4]]], dazu: (p) => rot(p, [31, 49], [55, 49]) },
};
