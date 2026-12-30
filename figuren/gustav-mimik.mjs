/** Gustavs Ausdrücke: wortkarg und nie ganz wach, winzige Bewegungen unter schweren Lidern. Nur Überraschung weckt ihn.
 * Das Mehl wandert mit den Brauen. Zeichen wie in levke-mimik.mjs. */
import { rot } from './mimik.mjs';
export { portrait, PAL } from './gustav.mjs';
export const STELLEN = { augen: ['30,36', '51,36'], mund: '41,60', brauen: ['28.6,34', '50.4,32.6'], wange: ['28,50', '58,51.6'], staub: 'mehl' };
const paar = (a) => [a, a.map(([x, y]) => [92 - x, y]).reverse()];
export const AUSDRUCK = {
  freude: { wann: 'die Katze, frische Walnüsse', brauen: paar([[28.6, 33], [34, 29.6], [41.6, 31]]),
    augen: [[30, 36, ['..KKKKKK...', '.kkkkkkkkk.', 'Kkkkkkkkkkk', '.lllllllll.', '..nIDDinl..', '...nnnnn...', '..kkkkkkk..', '..KKKKKK...']], [51, 36, ['...KKKKKK..', '.kkkkkkkkk.', 'kkkkkkkkkkK', '.lllllllll.', '..lnIDDin..', '...nnnnn...', '..kkkkkkk..', '...KKKKKK..']]],
    mund: [39, 59, ['m............m', '.mm.uuuuuu.mm.', '..mWWWWWWWWm..', '...mmmmmmmm...', '....vVVVVv....', '.....vvvv.....']] },
  ruhig: { basis: 1, wann: 'fast immer. „Hm.“' },
  traurig: { wann: 'Sonntag am Waldrand', brauen: paar([[28.6, 34.8], [34, 32.6], [41.6, 29.8]]),
    augen: [[30, 36, ['..KKKKKK...', '.kkkkkkkkk.', 'KkkkkkkkkkK', '.kkkllllll.', '.lllIDDiWl.', '..nWWWWWn..', '...nnnnn...', '...KKKKK...']], [51, 36, ['...KKKKKK..', '.kkkkkkkkk.', 'KkkkkkkkkkK', '.llllllkkk.', '.lWIDDilll.', '..nWWWWWn..', '...nnnnn...', '...KKKKK...']]],
    mund: [41, 60, ['...uuuu...', '.mmmmmmmm.', 'n..vVVv..n', '....vv....']] },
  veraergert: { wann: 'fertige Backmischung', brauen: paar([[28.6, 31.6], [34, 32], [41.8, 35]]),
    augen: [[30, 36, ['..KKKKKK...', '.kkkkkkkkk.', 'KkkkkkkkkkK', '.lllkkkkkk.', '...llllllll', '...IDDiwn..', '...nnnnn...', '..KKKKKK...']], [51, 36, ['...KKKKKK..', '.kkkkkkkkk.', 'KkkkkkkkkkK', '.kkkkkklll.', 'llllllll...', '..nIDDiw...', '...nnnnn...', '...KKKKKK..']]],
    mund: [40, 61, ['..uuuuuuuu..', 'nmmmmmmmmmmn', '....vVVv....']], dazu: (p) => { p.z('haut', [[44.6, 34], [44.6, 37]], 2); p.z('haut', [[47.4, 34], [47.4, 37]], 2); } },
  ueberrascht: { wann: 'eine Glasmurmel im Gras', brauen: paar([[28.6, 31.4], [34, 27.8], [41.6, 29]]),
    augen: [[30, 36, ['..KKKKKK...', '.lllllllll.', 'l.wWWWWwl..', '..WIDDiWWl.', '..WIDDjWn..', '...nnnnn...', '..KKKKKK...']], [51, 36, ['...KKKKKK..', '.lllllllll.', '..lwWWWWw.l', '.lWIDDiWW..', '..nWIDDjW..', '...nnnnn...', '...KKKKKK..']]],
    mund: [41, 59, ['...uuuu...', '..uuuuuu..', '..mWWWWm..', '..mmmmmm..', '..mvvvvm..', '...VVVV...']] },
  verlegen: { wann: 'du lobst sein Brot', brauen: paar([[28.6, 33.4], [34, 30.6], [41.6, 30.6]]),
    augen: [[30, 36, ['..KKKKKK...', '.KKKKKKKKK.', 'KkkkkkkkkkK', '.lllllllll.', '.nIDDiWWl..', '...nnnnn...', '..KKKKKK...']], [51, 36, ['...KKKKKK..', '.KKKKKKKKK.', 'KkkkkkkkkkK', '.lllllllll.', '.nIDDiWWl..', '...nnnnn...', '...KKKKKK..']]],
    mund: [40, 60, ['m..........m', '.mm.uuuu.mm.', '...mmmmmm...', '....vVVv....']], wange: [[[27.4, 49.4], [32, 48.4], [37, 50], [35, 54], [30, 54]], [[55, 50], [60, 48.4], [64.6, 49.4], [62, 54], [57, 54]]], dazu: (p) => rot(p, [28, 49], [57, 49]) },
};
