/** Valentins Ausdrücke: theatralisch, alles eine Spur zu groß. Nur die Traurigkeit ist still. Zeichen wie in levke-mimik.mjs. */
export { portrait, PAL } from './valentin.mjs';
export const STELLEN = { augen: ['27,37', '43,35'], mund: '32,58', brauen: ['27,33.4', '42.6,31.4'] };
export const AUSDRUCK = {
  freude: { basis: 1, wann: 'jeder Auftritt, auch deiner' },
  ruhig: { wann: 'normale Gespräche, Kostüme', brauen: [[[27, 34], [30.6, 32.4], [35.4, 33.6]], [[42.6, 33.4], [47, 30.6], [53, 29.6], [58, 32]]],
    augen: [[27, 37, ['.KKKK..', 'lllllll', 'llIDiWl', '.wIDjw.', '..nnnn.', '..kkk..']], [43, 35, ['....KKKKK...', '..lllllllll.', '.llWIDDiWlll', '.lWWIDDjWwl.', '..nwiDjwnn..', '...nnnnn....', '....kkkk....']]],
    mund: [32, 59, ['............K', '.K.........mn.', '..mm.uu.uumm..', '...mmmmmmm....', '....vVVVv.....', '.....vvv......']] },
  traurig: { wann: 'die verlorene Stimme', brauen: [[[27, 34.6], [31, 32.8], [35.4, 30.8]], [[42.6, 30], [47, 29.8], [53, 31.4], [58, 34]]],
    augen: [[27, 37, ['...KKK.', 'KKKllll', 'lllIIWl', '.wIDDw.', '.niDjn.', '..nnn..']], [43, 35, ['...KKKKK....', '..lllllKKK..', '.lWWIIIillll', '.nWWIDDiWwn.', '..nwiDjwn...', '...nWWWn....', '....kkkk....']]],
    mund: [33, 59, ['...uu.uu....', '..mmmmmmmm..', '.nn.vVVv.nn.', '.....vv.....', '............']] },
  veraergert: { wann: 'Fisch zum Geschenk, gekränkter Stolz', brauen: [[[27, 31], [31, 32.6], [35.6, 35]], [[42, 34.6], [47, 31], [53, 27.8], [58, 27.4]]],
    augen: [[27, 37, ['.......', 'lll....', 'lllllll', '.WIDiwl', '..nijn.', '..kkk..']], [43, 35, ['..........ll', '........llll', '..llllllll..', '.llWIDDiWl..', '..nwiDjwn...', '...nnnnn....', '....kkkk....']]],
    mund: [33, 59, ['..uuuuuuuu..', '.mmmmmmmmmm.', 'n...vVVv...n', '............']], dazu: (p) => p.z('haut', [[39, 34], [39, 36]], 2) },
  ueberrascht: { wann: 'Applaus, Opale, ein Konzertwunsch', brauen: [[[27, 32], [30.6, 29.4], [35.4, 30.4]], [[42.6, 29.4], [47, 25.4], [53, 24.4], [58, 27]]],
    augen: [[27, 36, ['.KKKK..', '.llllll', 'lwWWWwl', 'lWIDiWl', '.wIDjw.', '..nnnn.']], [43, 34, ['....KKKKK...', '..lllllllll.', '..lwWWWwlll.', 'lWWWIDDiWWl.', '.nwWIDDjwn..', '...niDjn....', '....nnn.....']]],
    mund: [33, 58, ['....uuuu...', '...uuuuuu..', '..umWWWWmu.', '..ummmmmmu.', '..ummmmmmu.', '...umvvmu..', '....VVVV...']] },
  verlegen: { wann: 'ein ehrliches Kompliment', brauen: [[[27, 33.8], [30.6, 31.6], [35.4, 31.6]], [[42.6, 31], [47, 28.8], [53, 28.6], [58, 31.2]]],
    augen: [[27, 37, ['..KKK..', 'KKKKKKK', 'lllllll', '.DDiWwl', '.iDjwn.', '..nnn..']], [43, 35, ['....KKKKK...', '..KKKKKKKK..', '.llllllllll.', '.nIDDiWWWnll', '..iDDjwwn...', '...nnnnn....', '....kkkk....']]],
    mund: [32, 59, ['K..........K..', '.mm.uu.uu.mm..', '...mmmmmmm....', '....vVVVv.....', '.....vvv......']], dazu: (p) => { p.f('wange', [[45, 50], [51, 47.8], [56, 47.4], [54, 52], [47, 53.4]], 0); p.f('wange', [[28, 50], [32, 49.4], [32.4, 52.6], [29, 53]], 0); p.s(47, 49, ['..VVVV.', '.VVVVV.', '.VVVV..']); } },
};
