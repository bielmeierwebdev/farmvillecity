/** Nelas Ausdrücke: Sie schaut fast immer knapp an dir vorbei, dorthin, wo der Elf steht. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './nela.mjs';
export const STELLEN = { augen: ['31,34', '51,34'], mund: '39,53', brauen: ['31,30', '51.4,29'], wange: ['28.6,48.6', '55,49.6'] };
export const AUSDRUCK = {
  freude: { wann: 'ihr Lieblingself, Waffeln', brauen: [[[31, 29.4], [35, 26.6], [40.6, 28]], [[51.4, 28], [57, 26.6], [61, 29.4]]],
    augen: [[31, 34, ['...KKKKK..', '..lllllll.', '.lWWWIDIll', '.lWWIDDDIl', '..nwIDjin.', '...nnnnn..', '..kkkkkk..']], [51, 34, ['..KKKKK...', '.lllllll..', 'l.WWWIDIl.', '.WWWIDDDIl', '..nwIDjin.', '..nnnnnn..', '..kkkkkk..']]],
    mund: [39, 53, ['m............m', 'mm..uuuuuu..mm', '.mmuuuuuuuumm.', '..mWWWWWWWWm..', '...mmWWWWmm...', '....mvvvvm....', '.....VVVV.....']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, sie sieht jemanden hinter dir' },
  traurig: { wann: 'Dunkelheit', brauen: [[[31, 31.4], [35, 30], [40.6, 27.4]], [[51.4, 27.4], [57, 30], [61, 31.4]]],
    augen: [[31, 34, ['.....KKK..', '..KKllll..', '.lllIIIll.', '.nWWIDDDIl', '..WWIDDjI.', '..wwIIiii.', '...WWWWw..', '...nnnnn..']], [51, 34, ['..KKK.....', '.llllKKK..', 'l.WWIIIll.', '.WWWIDDDIn', '.WWWIDDjI.', '..wwIIiii.', '..WWWWww..', '..nnnnn...']]],
    mund: [41, 55, ['...uuuu...', '.mmmmmmmm.', 'n..vVVv..n', '....vv....']] },
  veraergert: { wann: 'niemand glaubt ihr', brauen: [[[31, 28.6], [35, 29.4], [41, 32]], [[51, 32], [57, 29.4], [61, 28.6]]],
    augen: [[31, 34, ['..........', '.ll.......', '..lllllll.', '..WWIDDlll', '..WWIDDjI.', '..wwIIiii.', '...wwiiw..', '...nnnnn..']], [51, 34, ['..........', '.......ll.', '.lllllll..', 'lllWIDDIl.', '.WWWIDDjI.', '..wwIIiii.', '..wwwiiw..', '..nnnnn...']]],
    mund: [40, 55, ['...uuuuuu...', '.mmmmmmmmmm.', 'm..vVVVVv..m', '....VVVV....']] },
  ueberrascht: { wann: 'du siehst den Elf auch', brauen: [[[31, 28.6], [35, 25.8], [40.6, 27.2]], [[51.4, 27.2], [57, 25.8], [61, 28.6]]],
    augen: [[31, 33, ['...KKKKK..', '..lllllll.', '..lwWWWwl.', '.lWWWIDIll', '.lWWIDDDIl', '..WWIDDjI.', '..wwIIiii.', '...wwiiw..', '...nnnnn..']], [51, 33, ['..KKKKK...', '.lllllll..', '.lwWWWwl..', 'l.WWWIDIl.', '.WWWIDDDIl', '.WWWIDDjIl', '..wwIIiii.', '..wwwiiw..', '..nnnnn...']]],
    mund: [41, 54, ['...uuuu...', '..uuuuuu..', '.uummmmuu.', '.uummmmuu.', '..uuvvuu..', '...VVVV...']] },
  verlegen: { wann: 'sie platzt fast vor Geheimnis', brauen: [[[31, 30], [35, 27.8], [40.6, 27.8]], [[51.4, 27.8], [57, 27.8], [61, 30]]],
    augen: [[31, 34, ['...KKKKK..', '..KKKKKKK.', '.llllllll.', '..wWWIDDDI', '..wwWIDDj.', '...nnnnn..', '...kkkkk..']], [51, 34, ['..KKKKK...', '.KKKKKKK..', '.llllllll.', '..wWWIDDDI', '..wwWIDDj.', '..nnnnnn..', '..kkkkk...']]],
    mund: [39, 54, ['m............m', '.mm.uuuuuu.mm.', '...mmmmmmmm...', '....vVVVVv....']], wange: [[[28, 48.4], [33, 46.8], [38.4, 49.4], [36, 54.4], [30, 54]], [[53.6, 49.4], [59, 46.8], [64, 48.4], [62, 54], [56, 54.4]]], dazu: (p) => rot(p, [30, 49], [55, 49]) },
};
