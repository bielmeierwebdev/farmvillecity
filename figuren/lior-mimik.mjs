/** Liors Ausdrücke: höflich und leise, halb Stein. Kleine Bewegungen, das Bernsteinauge trägt den Rest. Zeichen wie in levke-mimik.mjs. */
export { portrait, PAL } from './lior.mjs';
export const STELLEN = { augen: ['31,38', '51,38'], mund: '40,56', brauen: ['31,34.4', '34,33', '51,32.6', '52,33.4'] };
const braue = (a, b) => [a, b, a.map(([x, y]) => [92 - x, y]).reverse(), b.map(([x, y]) => [92 - x, y]).reverse()];
export const AUSDRUCK = {
  freude: { wann: 'Geschichten vom Tag, Sonnenblumen', brauen: braue([[31, 33.6], [35, 31], [41, 31.4]], [[34, 32], [40, 32.4]]),
    augen: [[31, 38, ['...KKKKK..', '.llllllll.', 'll.IjDDil.', '..WIjDDiWl', '...nnnnn..', '..kkkkkk..']], [51, 38, ['..KKKKK...', '.llllllll.', '.lIjDDi.ll', 'lWIjDDiW..', '..nnnnn...', '..kkkkkk..']]],
    mund: [40, 55, ['m...........m', 'mm.uuu.uuu.mm', '.mmuuuuuuumm.', '..mWWWWWWWm..', '...mwWWWwm...', '....vVVVv....', '.....vvv.....']] },
  ruhig: { basis: 1, wann: 'normale Gespräche bei Nacht' },
  traurig: { wann: 'kurz vor der Dämmerung', brauen: braue([[31, 35.4], [35, 33.2], [41, 30.4]], [[34, 34.6], [41, 31.4]]),
    augen: [[31, 38, ['......KKK.', '...KKllll.', '.lllIDDil.', '..wIjDDiWl', '...wiDiw..', '...nWWWn..', '...kkkkk..']], [51, 38, ['.KKK......', '.llllKK...', '.lIDDilll.', 'lWIjDDiw..', '..wiDiw...', '..nWWWn...', '...kkkkk..']]],
    mund: [40, 57, ['...uuu.uuu...', '..mmmmmmmmm..', '.nn.vVVVv.nn.', '.....vvv.....', '.............', '....KKKKK....']] },
  veraergert: { wann: 'jemand löscht eine Laterne', brauen: braue([[31, 31.6], [35, 32.4], [41.4, 34.8]], [[34, 33.2], [41, 35.8]]),
    augen: [[31, 38, ['..........', '.ll.......', '..lllllll.', '..WIjDDill', '...wijiwn.', '....nnnnn.', '...kkkkk..']], [51, 38, ['..........', '.......ll.', '.lllllll..', 'llIjDDiW..', '.nwijiw...', '.nnnnn....', '..kkkkk...']]],
    mund: [40, 57, ['...uuuuuuu...', '.nmmmmmmmmmn.', 'K...vVVVv...K', '.............', '....KKKKK....']], dazu: (p) => { p.z('haut', [[45, 35], [45, 37]], 2); p.z('haut', [[47.6, 36], [47.6, 37]], 2); } },
  ueberrascht: { wann: 'ein Foto vom blauen Himmel', brauen: braue([[31, 32.4], [35, 30], [41, 30.6]], [[34, 31], [40, 31.4]]),
    augen: [[31, 37, ['...KKKKK..', '.llllllll.', 'l..wWWWwl.', '..WIjDDiWl', '..WIjDDiWn', '...nijin..', '....nnn...']], [51, 37, ['..KKKKK...', '.llllllll.', '.lwWWWw..l', 'lWIjDDiW..', 'nWIjDDiW..', '..nijin...', '...nnn....']]],
    mund: [41, 56, ['...uuuuu...', '..uuuuuuu..', '.umwWWWwmu.', '.ummmmmmmu.', '..umvvvmu..', '...VVVVV...', '...........', '...KKKKK...']] },
  verlegen: { wann: 'du bleibst bis zum Morgen', brauen: braue([[31, 34], [35, 31.6], [41, 30.8]], [[34, 32.8], [40, 32]]),
    augen: [[31, 38, ['....KKKK..', '..KKKKKKK.', 'l.lllllll.', '..jDDiWWwn', '..nDDjwwn.', '...nnnnn..', '...kkkk...']], [51, 38, ['..KKKK....', '.KKKKKKK..', '.lllllll.l', 'njDDiWWw..', '.nDDjwwn..', '..nnnnn...', '...kkkk...']]],
    mund: [40, 56, ['n...........n', 'nmm.uuuuu.mmn', '..mmmmmmmmm..', '...vVVVVVv...', '....vvvvv....']], dazu: (p) => { const W = [[31.6, 49], [36, 48], [39, 50], [37, 53], [32.6, 52.6]]; p.f('wange', W, 0); p.f('wange', W.map(([x, y]) => [92 - x, y]), 0); } },
};
