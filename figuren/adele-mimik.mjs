/** Adeles Ausdrücke: beherrscht, die strengen Brauen führen. Weich wird sie nur kurz. Zeichen wie in levke-mimik.mjs. */
export { portrait, PAL } from './adele.mjs';
export const STELLEN = { augen: ['31,37', '51,37'], mund: '39,55', brauen: ['30,31.6', '51,32'], wange: ['31,50', '57,50.6'] };
export const AUSDRUCK = {
  freude: { wann: 'ein fertiges Bauwerk, Rotkohl', brauen: [[[30, 31.4], [35, 29.2], [41, 31.4]], [[51, 31], [57, 27.6], [62, 29.8]]],
    augen: [[31, 37, ['...KKKKKK.', '.llllllll.', 'll.WIDDiWl', '..nwIDjwnl', '...nnnnn..', '..kkkkkk..']], [51, 37, ['.KKKKKK...', '.llllllll.', 'lWIDDiW.ll', 'lnwIDjwn..', '..nnnnn...', '..kkkkkk..']]],
    mund: [39, 54, ['n...........mn', 'mm.uuu.uuu.mm.', '.mmuuuuuuumm..', '..mWWWWWWWm...', '...mmmmmmm....', '...vVVVVv.....', '....vvvv......']] },
  ruhig: { basis: 1, wann: 'normale Gespräche, Rathaus' },
  traurig: { wann: 'die Seite, die in der Chronik fehlt', brauen: [[[30, 33.6], [35, 31.8], [41, 29.8]], [[51, 29.6], [57, 31], [62, 33.2]]],
    augen: [[31, 37, ['......KKK.', '...KKllll.', '.lllIIiiWl', 'l.nWIDDjWl', '...niDjwn.', '...nWWWn..', '....kkk...']], [51, 37, ['.KKK......', '.llllKK...', 'lWIIIilll.', 'lWIDDjWn.l', '.nwiDjn...', '..nWWWn...', '...kkk....']]],
    mund: [39, 56, ['...uuu.uuu....', '..mmmmmmmmm...', 'nn..vVVVv..nn.', '.....vvv......']] },
  veraergert: { wann: 'Stillstand, Ausreden', brauen: [[[30, 29.4], [35, 31], [41.4, 34.6]], [[50.6, 34.6], [57, 30.4], [62, 28.4]]],
    augen: [[31, 37, ['..........', 'll........', '.llllllll.', '..WIDDilll', '...niDjwn.', '....nnnn..']], [51, 37, ['..........', '........ll', '.llllllll.', 'lllIDDiW..', '.nwiDjn...', '..nnnn....']]],
    mund: [39, 56, ['...uuuuuuu....', '.nmmmmmmmmmn..', 'K...vVVVv...K.', '.....vvv......']] },
  ueberrascht: { wann: 'du bist schneller als der Plan', brauen: [[[30, 30.4], [35, 27.8], [41, 29.8]], [[51, 29.4], [57, 26], [62, 28.2]]],
    augen: [[31, 36, ['...KKKKKK.', '.llllllll.', 'l..wWWWwl.', '..WIDDiWl.', '..WWIDDjWl', '...niDjwn.', '....nnnn..']], [51, 36, ['.KKKKKK...', '.llllllll.', '.lwWWWw..l', '.lWIDDiW..', 'lWIDDjWW..', '.nwiDjn...', '..nnnn....']]],
    mund: [40, 55, ['...uuuuu...', '..uuuuuuu..', '.umWWWWWmu.', '.ummmmmmmu.', '..umvvvmu..', '...VVVVV...']] },
  verlegen: { wann: 'jemand hört ihre Rede vor leeren Stühlen', brauen: [[[30, 32], [35, 30], [41, 30.8]], [[51, 30.6], [57, 28.8], [62, 30.8]]],
    augen: [[31, 37, ['....KKKK..', '.KKKKKKKK.', 'l.llllllll', '..nIDDiWWn', '...iDDjwn.', '....nnnn..']], [51, 37, ['..KKKK....', '.KKKKKKKK.', 'llllllll.l', 'nIDDiWWn..', '.iDDjwn...', '..nnnn....']]],
    mund: [39, 55, ['............n.', 'n..uu.uu...m..', '.mm.uuuuu.mm..', '...mmmmmmm....', '....vVVVv.....', '.....vvv......']], wange: [[[30.4, 49.4], [35, 48.4], [38, 50.4], [36, 53.4], [32, 53]], [[54, 50.4], [57, 48.4], [61.6, 49.4], [60, 53], [56, 53.4]]], dazu: (p) => { for (const x of [31, 54]) p.s(x, 49, ['..VVV..', '.VVVVV.', '..VVVV.']); } },
};
