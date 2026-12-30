/** Ines' Ausdrücke: wortkarg, deshalb alle etwas sparsamer. Nur der Ärger ist deutlich. Zeichen wie in levke-mimik.mjs. */
export { portrait, PAL } from './ines.mjs';
export const STELLEN = { augen: ['26,37', '43,35'], mund: '33,57', brauen: ['27,33.6', '42.6,33.4', '54,29'] };
export const AUSDRUCK = {
  freude: { wann: 'ein gutes Stück Arbeit, trockener Witz', brauen: [[[27, 32.4], [30, 30.6], [35, 31.6]], [[42.6, 31.8], [48, 28.8], [54, 28]], [[54, 28.4], [58, 30]]],
    augen: [[26, 37, ['.KKKK...', 'lllllll.', 'lWIDiWl.', '.nwDjnn.', '..kkkk..']], [43, 35, ['.....KKKKK..', '..KKllllllll', '.lllWIDiWWll', '.lWwIDDjnl..', '..nnnnnnn...', '...kkkkk....']]],
    mund: [32, 56, ['.............K', 'K...........mn', 'mm.uuu.uuu.mm.', '.muuuuuuuuum..', '.mWWWWWWWWm...', '..mWWWWWwm....', '...mmuumm.....', '....vVVv......', '..............', '....kkk.......']], dazu: (p) => { p.f('haut', [[46, 48.4], [51, 46.8], [55, 45], [53, 48.6], [48, 50.4]], 5); p.z('haut', [[47.4, 53], [48.4, 56], [48, 58.6]], 3); } },
  ruhig: { basis: 1, wann: 'normale Gespräche: „Hält.“' },
  traurig: { wann: 'der Brief der Akademie, ihre Mutter', brauen: [[[27, 34.6], [31, 33], [35, 31.4]], [[42.6, 29.6], [48, 30.6], [54, 32.4]], [[54, 32.8], [58, 34.6]]],
    augen: [[26, 37, ['...KKK..', '.KKllll.', 'lllIIWl.', '.wIDDwn.', '..nDjn..', '..nnn...']], [43, 35, ['...KKKK.....', '..lllllKK...', '.lWWIIIillll', '.lWWIDDjWl..', '..nwIDjwn...', '...nWWnn....']]],
    mund: [33, 58, ['...uu.uu....', '..mmmmmmmm..', '.nn.vVVv.nn.', '.....vv.....', '............', '...KKKK.....']] },
  veraergert: { wann: 'Pfusch, vertane Zeit', brauen: [[[27, 31.4], [31, 32.8], [35.4, 35]], [[42, 35], [48, 31.8], [54, 29.6]], [[54, 30], [58, 30]]],
    augen: [[26, 37, ['........', 'llll....', '.llllll.', '.WIDjwl.', '..nnnn..', '..kkk...']], [43, 35, ['..........ll', '........llll', '..llllllll..', '.llWIDDiWl..', '..nwIDjwn...', '...nnnnn....', '....kkk.....']]],
    mund: [33, 58, ['..uuuuuuu...', 'nmmmmmmmmmn.', 'K..vVVv...K.', '............', '...KKKK.....']], dazu: (p) => p.z('haut', [[38.6, 34], [38.6, 36]], 2) },
  ueberrascht: { wann: 'Silbervogel zurück, Komplimente', brauen: [[[27, 32], [30, 30], [35, 31]], [[42.6, 31.4], [48, 28], [54, 26.8]], [[54, 27.2], [58, 29]]],
    augen: [[26, 36, ['.KKKK...', 'lllllll.', 'lWWWWWl.', '.WIDiWl.', '.wIDjn..', '..nnn...']], [43, 34, ['.....KKKKK..', '..KKlllllll.', '.lllWWWWWWll', '.lWWIDDiWl..', '.nWWIDDjWn..', '..nWIDjWn...', '...nnnnn....']]],
    mund: [33, 57, ['....uuu.....', '..uuuuuuu...', '..mWWWWWm...', '..mmmmmmm...', '...vVVVv....', '....vvv.....']] },
  verlegen: { wann: '„Ist nur ein Vogel.“', brauen: [[[27, 33.6], [30, 32], [35, 32.4]], [[42.6, 32], [48, 29.8], [54, 29.6]], [[54, 30], [58, 32]]],
    augen: [[26, 37, ['..KKK...', '.KKKKKK.', 'lllllll.', '.DDiWwn.', '..Djnn..', '..kkk...']], [43, 35, ['......KKKK..', '...KKKKKKK..', '..llllllllll', '.lIDDiWWWl..', '..nDDjwwn...', '...nnnnn....', '....kkk.....']]],
    mund: [33, 57, ['...........K', 'K..uu.uu..mn', '.muuuuuummm.', '..mmmmmm....', '..vVVVv.....', '...vvv......', '............', '...kkkk.....']], dazu: (p) => { p.f('wange', [[45, 49.6], [51, 47.4], [56, 47], [54, 51.6], [47, 53]], 0); p.f('wange', [[27.4, 48.6], [32, 48.6], [32, 51.6], [28.4, 52]], 0); p.s(48, 48, ['..VVVV.', '.VVVVV.', '.VVVV..']); } },
};
