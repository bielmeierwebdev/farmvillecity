/** Henks Ausdrücke: Der Bart verdeckt fast den ganzen Mund, also erzählen buschige Brauen und Augen. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './henk.mjs';
export const STELLEN = { augen: ['27,37', '43,36'], mund: '33.6,59.6', brauen: ['34,33.6', '42,33.6'], wange: ['45,47.6', '26.6,47.6'], rand: 27 };
export const AUSDRUCK = {
  freude: { wann: 'eine gute Lügengeschichte, Hering', brauen: [[[34, 32.4], [30, 30.2], [25, 33.6], [22, 36.6]], [[42, 32.2], [49, 28.8], [56, 30.8], [61, 36]]],
    augen: [[27, 37, ['.KKKK..', 'lllllll', 'nWIDiWl', '.nnnnn.', '.kkkkk.']], [43, 36, ['...KKKKKK..', '.lllllllll.', 'lnWWIDiWWnl', '..nnnnnnn..', '..kkkkkkk..']]],
    mund: [33, 58, ['mmmmmmmmmm', 'mmmmmmmmmm', 'mWWWWWWWWm', '.mWWWWWWm.', '..mmmmmm..', '...uuuu...']], wange: [[[44.6, 47.4], [50, 45], [57, 45.4], [55, 50.6], [47, 51.4]], [[26.4, 47.4], [30, 46], [32, 50], [27.6, 51]]] },
  ruhig: { basis: 1, wann: 'normale Gespräche, der Steg' },
  traurig: { wann: 'die Kerze im Fenster', brauen: [[[34.8, 30.8], [30, 31.6], [25, 34.6], [22, 36.8]], [[41.4, 30.6], [48, 31], [55, 34], [60.6, 38.4]]],
    augen: [[27, 37, ['...KKK.', '.KKllll', 'nllIIWl', '.wIDjw.', '..nWWn.', '...nn..']], [43, 36, ['...KKKKK...', '.llllllKKK.', 'lnWWIIilll.', '..wWIDjWwnl', '...nWWWn...', '....nnn....']]],
    mund: [34, 60, ['mmmmmm.', '.uuuuum', '......m']] },
  veraergert: { wann: 'Dosenfisch, die alte Schleuse', brauen: [[[35, 37], [30, 34], [25, 33.6], [22, 36.6]], [[41.4, 37], [48, 33.2], [55, 30.6], [61, 33]]],
    augen: [[27, 37, ['.......', 'lll....', 'nllllll', '.WIDill', '..nnnn.']], [43, 36, ['...........', '.........ll', '..llllllll.', '.nlWIDiWWl.', '...nnnnn...']]],
    mund: [33, 60, ['mmmmmmmmm', 'uuuuuuuuu']] },
  ueberrascht: { wann: 'der Fisch ist wirklich so groß', brauen: [[[34, 31.6], [30, 29.8], [25, 33.4], [22, 36.6]], [[42, 31.6], [49, 28.4], [56, 30], [61, 35]]],
    augen: [[27, 36, ['.KKKK..', 'lllllll', 'lwWWWwl', 'nWIDiWl', '.wiDjw.', '..nnnn.']], [43, 35, ['...KKKKKK..', '.lllllllll.', 'l.wWWWWw.nl', '.nWWIDiWWn.', '..nwiDjwn..', '...nnnnn...']]],
    mund: [35, 58, ['..mmm..', '.mmmmm.', 'mmWWWmm', 'mmmmmmm', 'mmvvvmm', '.mvvvm.', '..uuu..']] },
  verlegen: { wann: 'beim Schummeln ertappt', brauen: [[[34, 31.4], [30, 30.6], [25, 33.8], [22, 36.6]], [[42, 31.4], [49, 29.6], [56, 32], [61, 36.8]]],
    augen: [[27, 37, ['..KKK..', '.KKKKKK', 'lllllll', '.IDiWWl', '..nnnn.', '...kk..']], [43, 36, ['...KKKKKK..', '..KKKKKKKK.', '.lllllllll.', '.nIDiWWWwnl', '...nnnnnn..', '.....kkk...']]],
    mund: [33, 59, ['........m', 'mmmmmmmm.', 'uuuuuuu..']], wange: [[[44, 47.6], [50, 45], [57.4, 45], [55, 51], [47, 52]], [[26.4, 47.4], [30, 46], [32.6, 50], [27.6, 51.6]]], dazu: (p) => rot(p, [47, 47]) },
};
