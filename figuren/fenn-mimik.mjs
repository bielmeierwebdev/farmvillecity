/** Fenns Ausdrücke: offen, er versteckt nichts und kennt keine Pose. Die Zahnlücke bleibt sichtbar. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './fenn.mjs';
export const STELLEN = { augen: ['30,36', '51,36'], mund: '38,54', brauen: ['29,33', '51,31'], wange: ['30.4,50', '56,51'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'warmes Brot, Tiere, Regen' },
  ruhig: { wann: 'normale Gespräche, wörtlich genommen', brauen: [[[29, 33.6], [34, 30.8], [41, 32.2]], [[51, 32.2], [58, 30.8], [63, 33.6]]],
    augen: [[30, 36, ['...KKKKKK..', '..lllllll..', '.lWWIDDiWl.', 'l.WWIDDiWW.', '..nwiDjjwn.', '...nnnnnn..', '....kkkk...']], [51, 36, ['..KKKKKK...', '..lllllll..', '.lWIDDiWWl.', '.WWIDDiWW.l', '.nwiDjjwn..', '..nnnnnn...', '...kkkk....']]],
    mund: [39, 55, ['n............n', '.mm.uu..uu.mm.', '..mmmmmmmmmm..', '...vVVVVVVv...', '....vvvvvv....', '..............', '....KKKKKK....']] },
  traurig: { wann: 'der Geruch der Bäckerei', brauen: [[[29, 35], [34, 32.6], [41, 29.8]], [[51, 29.8], [58, 32.6], [63, 35]]],
    augen: [[30, 36, ['......KKK..', '...KKllll..', '.lllIIIiWl.', 'l.nWIDDiWW.', '..nwiDjjwn.', '...nWWWWn..', '....kkkk...']], [51, 36, ['..KKK......', '..llllKK...', '.lWIIIilll.', '.WWIDDiWn.l', '.nwiDjjwn..', '..nWWWWn...', '...kkkk....']]],
    mund: [39, 56, ['...uuu..uuu...', '..uuuuuuuuuu..', '.mmmmmmmmmmmm.', 'nn.vVVVVVVv.nn', '.....vvvv.....', '..............', '....KKKKKK....']] },
  veraergert: { wann: 'verschlossene Türen, Schuhe', brauen: [[[29, 31], [34, 32], [41.6, 34.4]], [[50.4, 34.4], [58, 32], [63, 31]]],
    augen: [[30, 36, ['...........', '.lll.......', '..llllllll.', 'l.WWIDDill.', '..nWiDjjWn.', '...nnnnnn..', '....kkkk...']], [51, 36, ['...........', '.......lll.', '.llllllll..', '.llIDDiWW.l', '.nWiDjjWn..', '..nnnnnn...', '...kkkk....']]],
    mund: [39, 56, ['....uuuuuu....', '..mmmmmmmmmm..', '.mWWWWwWWWWWm.', '..mmmmmmmmmm..', '.K..vVVVVv..K.', '..............', '....KKKKKK....']], dazu: (p) => { p.z('haut', [[45, 34], [45, 36]], 2); p.z('haut', [[47.6, 35], [47.6, 36]], 2); } },
  ueberrascht: { wann: 'Redewendungen, das Dorf bei Tag', brauen: [[[29, 32], [34, 28.8], [41, 29.8]], [[51, 29.8], [58, 28.8], [63, 32]]],
    augen: [[30, 35, ['...KKKKKK..', '..lllllll..', '..lwWWWwl..', '.lWWIDDiWl.', 'l.WWIDDiWW.', '..nWiDjjWn.', '...nnnnnn..']], [51, 35, ['..KKKKKK...', '..lllllll..', '..lwWWWwl..', '.lWIDDiWWl.', '.WWIDDiWW.l', '.nWiDjjWn..', '..nnnnnn...']]],
    mund: [39, 55, ['....uuuuuu....', '...uuuuuuuu...', '..umWWwWWWmu..', '..ummmmmmmmu..', '..ummmmmmmmu..', '...umvvvvmu...', '....VVVVVV....', '..............', '.....KKKK.....']] },
  verlegen: { wann: 'er bittet dich um deine Hand', brauen: [[[29, 33.4], [34, 31], [41, 30.6]], [[51, 30.6], [58, 31], [63, 33.4]]],
    augen: [[30, 36, ['....KKKKK..', '..KKKKKKKK.', '.lllllllll.', 'l.IDDiWWWn.', '..iDDjjWWn.', '...nnnnnn..', '....kkkk...']], [51, 36, ['..KKKKK....', '.KKKKKKKK..', '.lllllllll.', '.IDDiWWWn.l', '.iDDjjWWn..', '..nnnnnn...', '...kkkk....']]],
    mund: [38, 55, ['K..............K', '.mm..uu..uu..mm.', '...mmuuuuuumm...', '....mWWwWWWm....', '.....mmmmmm.....', '.....vVVVVv.....', '................', '.....KKKKKK.....']], wange: [[[29.4, 49.6], [34, 48.6], [38.4, 50.6], [36, 54], [31, 53.6]], [[53.6, 50.6], [58, 48.6], [62.6, 49.6], [61, 53.6], [56, 54]]], dazu: (p) => rot(p, [31, 49], [54, 49]) },
};
