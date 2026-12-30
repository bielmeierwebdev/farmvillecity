/** Amaras Ausdrücke: ruhig und wissend, die hohe Braue kommentiert alles. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './amara.mjs';
export const STELLEN = { augen: ['27,37', '43,36'], mund: '32,55', brauen: ['27,32.6', '43,30.6'], wange: ['46,49'] };
export const AUSDRUCK = {
  freude: { wann: 'jemand kommt gesund zurück, Orchideen', brauen: [[[27, 31.8], [31, 29], [35, 30]], [[43, 29.6], [49, 26.4], [54.6, 27.2], [58, 30.4]]],
    augen: [[27, 37, ['.KKKK..', 'llllll.', 'WIDiWl.', 'nnnnn..', 'kkkkk..']], [43, 36, ['...KKKKKK..', '.lllllllll.', 'l.WWIDiWWll', '..nwIDjwn.l', '...nnnnnn..', '..kkkkkkk..']]],
    mund: [32, 54, ['.............m', 'm...uuu.uu..mm', 'mmuuuuuuuuumm.', '.mWWWWWWWWWm..', '..mmWWWWWmm...', '..uvVVVVvvu...', '...uvVVvvu....', '....uuuuu.....']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, Diagnosen' },
  traurig: { wann: 'ein Patient, für den sie zu spät kam', brauen: [[[27, 33.6], [31, 31.6], [35, 29.4]], [[43, 29], [49, 28.4], [54.6, 30.6], [58, 33.4]]],
    augen: [[27, 37, ['...KK..', '.KKlll.', 'llIIWl.', 'WIDjWl.', '.wiwn..', '.nWWn..', '..nn...']], [43, 36, ['...KKKKK...', '.llllllKK..', 'l.WWIIIlll.', '..WWIDjWwll', '..nwiiwwn..', '...nWWWWn..', '....nnnn...']]],
    mund: [33, 56, ['...uuu.uu...', '..uuuuuuuu..', '.mmmmmmmmmm.', 'mm.vVVVvv.mm', '...uvVvu....', '....uuu.....']] },
  veraergert: { wann: 'schon wieder die Mine, rohe Pilze', brauen: [[[27, 30], [31, 31.4], [35.6, 34]], [[42.6, 34], [49, 30.2], [54.6, 28.4], [58, 29]]],
    augen: [[27, 37, ['.......', 'lll....', 'lllllll', 'WIDjll.', '.wiwn..', '..nn...']], [43, 36, ['...........', '.........ll', '..llllllll.', '.llWIDiWWl.', '..nwijwwn..', '...nnnnn...']]],
    mund: [33, 56, ['...uuuuuu...', '.uuuuuuuuuu.', 'mmmmmmmmmmmm', '..uvVVVvvu..', '....uuuu....']], dazu: (p) => p.z('haut', [[39.4, 33], [39.4, 35]], 2) },
  ueberrascht: { wann: 'die Kinder sagen „Zuhause“', brauen: [[[27, 31], [31, 28.2], [35, 29.2]], [[43, 28.8], [49, 25.6], [54.6, 26.2], [58, 29.4]]],
    augen: [[27, 36, ['.KKKK..', 'llllll.', 'wWWWwl.', 'WIDiWl.', 'WIDjWl.', '.wiwn..', '..nn...']], [43, 35, ['...KKKKKK..', '.lllllllll.', 'l.wWWWWw.ll', '..WWIDiWWl.', '..WWIDjWWn.', '..nwiiwwn..', '...nnnnn...']]],
    mund: [34, 55, ['...uuuu...', '..uuuuuu..', '.uuWWWWuu.', '.ummmmmmu.', '.ummmmmmu.', '.uuvVVvuu.', '..uvVVvu..', '...uuuu...']] },
  verlegen: { wann: 'jemand fragt, wie es ihr geht', brauen: [[[27, 32], [31, 30], [35, 30]], [[43, 29.4], [49, 27.6], [54.6, 28.4], [58, 31.2]]],
    augen: [[27, 37, ['.KKKK..', 'KKKKKK.', 'llllll.', 'IDiWWl.', '.iiwn..', '..nn...']], [43, 36, ['...KKKKKK..', '..KKKKKKKK.', '.lllllllll.', '.nIDiWWWnll', '..iDjwwwn..', '...nnnnn...']]],
    mund: [32, 55, ['............m.', 'm...uuu.uu.mm.', '.mmuuuuuuumm..', '..mmmmmmmmm...', '...uvVVVvu....', '....uvVvu.....', '.....uuu......']], wange: [[[44.6, 49], [50, 46.8], [56.4, 47], [54, 52.4], [47, 53.4]]], dazu: (p) => rot(p, [47, 49]) },
};
