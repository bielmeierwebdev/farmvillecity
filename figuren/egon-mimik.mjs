/** Egons Ausdrücke: brummig, die Augen fast zu. Brauen und Lider erzählen, die Narbe bleibt stehen. Zeichen wie in levke-mimik.mjs. */
export { portrait, PAL } from './egon.mjs';
export const STELLEN = { augen: ['27,38', '43,37'], mund: '34.6,60.6', weg: ['35.6,62.6'], brauen: ['34,34.4', '42,34'], rand: 27 };
export const AUSDRUCK = {
  freude: { wann: 'Pfefferminz, die Geschichte einer Narbe', brauen: [[[34, 33.4], [30, 31.2], [26, 34.2], [24, 37.6]], [[42, 33], [48, 29.8], [55, 31.2], [60, 36.4]]],
    augen: [[27, 38, ['.KKKK..', 'lllllll', 'nnIDinl', '.kkkkk.', '..KKK..']], [43, 37, ['..kkkkkkk..', '.KKKKKKKKK.', 'llllllllll.', '.lnwIDiwnl.', '..kkkkkkkk.', '...KKKKKK..']]],
    mund: [33, 60, ['mmmmmmmmm', 'mWWWWWWWm', '.mmmmmmm.', '..vvvvv..']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, brummig' },
  traurig: { wann: 'das Schachbrett ohne Gegner', brauen: [[[34.6, 31.6], [30, 32.4], [26, 35], [24, 37.8]], [[41.4, 31.4], [48, 31.6], [55, 34], [60, 38.6]]],
    augen: [[27, 38, ['...KKK.', '.KKllll', 'nllIiWl', '.wWWWn.', '..nnn..']], [43, 37, ['..kkkkkk...', '.KKKKKKKKK.', '.lllllllkk.', 'lnWWIDillll', '..wWWWWWwn.', '...nnnnnn..']]],
    mund: [34, 60, ['.mmmmmm.', 'mmuuuumm', 'm......m']] },
  veraergert: { wann: 'Vögel in Käfigen, Leichtsinn im Stollen', brauen: [[[35, 37.4], [30, 34.6], [26, 34.2], [24, 37.6]], [[41.4, 37.2], [48, 33.6], [55, 31.2], [60, 34]]],
    augen: [[27, 38, ['.......', 'lll....', 'nllllll', '.nIDill', '..KKK..']], [43, 37, ['...........', '.KKKKKKKlll', '.lllllllll.', '.llnIDiwn..', '...nnnnnn..', '...KKKKKK..']]],
    mund: [33, 61, ['mmmmmmmmm', '.uuuuuuu.']] },
  ueberrascht: { wann: 'Lior steht vor ihm', brauen: [[[34, 32], [30, 30], [26, 33.6], [24, 37.4]], [[42, 32], [48, 28.6], [55, 29.8], [60, 35]]],
    augen: [[27, 37, ['.KKKK..', 'lllllll', 'lwWWWwl', 'nWIDiWl', '.wIijw.', '..nnn..']], [43, 37, ['...KKKKKK..', '.lllllllll.', 'l.wWWWWw.ll', '.nWWIDiWWn.', '..nwIijwn..', '...KKKKKK..']]],
    mund: [35, 60, ['.mmmmm.', 'mmmmmmm', 'mmvvvmm', '.mvvvm.']] },
  verlegen: { wann: 'du fragst nach seinem besten Freund', brauen: [[[34, 33], [30, 32.2], [26, 34.6], [24, 37.6]], [[42, 32.4], [48, 31], [55, 32.8], [60, 37.4]]],
    augen: [[27, 38, ['.KKKK..', 'KKKKKKK', 'lllllll', '.IDiWn.', '..nnn..']], [43, 37, ['..KKKKKKK..', '.KKKKKKKKK.', '.lllllllll.', '.nIDiWWWnll', '..nnnnnnnn.', '...KKKKKK..']]],
    mund: [33, 60, ['.......mm', 'mmmmmmmm.', '.uuuuuu..']], dazu: (p) => { p.f('wange', [[45, 48.6], [51, 46.8], [56, 47], [54, 52], [47, 53]], 0); p.f('wange', [[28, 49], [31, 49], [32, 52], [29, 53.4]], 0); } },
};
