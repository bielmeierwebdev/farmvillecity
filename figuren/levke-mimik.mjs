/** Levkes Ausdrücke. Grundlage ist das freigegebene Porträt B: Es wird unverändert neu gezeichnet, nur Augen, Brauen, Mund und
 * Wangenrot werden an ihrer Stelle ausgetauscht. Haare, Kopf, Nase und Kleidung sind dadurch in allen Ausdrücken pixelgleich. */
import { B } from './levke-portraets.mjs';
const H = 'haar', T = 'haut', Blatt = B().constructor;
// Zeichen: l Lidstrich, n K k Hautschatten, b h Haut hell, W w Augenweiß, D I i j Pupille und Iris, m u v V Lippe dunkel bis hell
export const AUSDRUCK = {
  freude: null, // das Porträt selbst
  ruhig: {
    titel: 'Ruhig', wann: 'normale Gespräche, trockene Sprüche',
    brauen: [[[31, 32.6], [35, 31], [41, 32.4]], [[51, 31.4], [57, 28.8], [61, 31.4]]],
    augen: [[31, 37, ['...KKKKK..', '..lllllll.', '.llWIDDiWl', '.nWWIDDiWn', '..nwiDjwn.', '....nnnn..']], [51, 37, ['..KKKKK...', '.lllllll..', 'lWIDDiWll.', 'nWIDDiWWn.', '.nwiDjwn..', '..nnnn....']]],
    mund: [39, 55, ['K...........mK', '.mm.uuu.uuumn.', '...mmmmmmmm...', '....vVVVVv....', '.....vvvv.....', '..............', '.....KKKK.....']],
  },
  traurig: {
    titel: 'Traurig', wann: 'ihr Vater, die Flutnacht, Abschied',
    brauen: [[[31, 34], [36, 32], [41, 29.4]], [[51, 29.4], [56, 32], [61, 34]]],
    augen: [[31, 37, ['......KKK.', '...KKllll.', '..lllIIIil', '.lnWIDDiWn', '..nwiDjwn.', '...nWWWn..', '...kkkkk..']], [51, 37, ['.KKK......', '.llllKK...', 'lWIIIlll..', 'nWIDDiWnl.', '.nwiDjwn..', '..nWWWn...', '..kkkkk...']]],
    mund: [39, 55, ['....uuu.uu....', '..nmmmmmmmmn..', '.nK.vVVVVv.Kn.', '.....vvvv.....', '..............', '....KKKKKK....']],
  },
  veraergert: {
    titel: 'Verärgert', wann: 'du hast die Plane entdeckt, Blumenstrauß',
    brauen: [[[31, 31], [36, 32.4], [42, 35.4]], [[50, 35.4], [56, 32.4], [61, 31]]],
    augen: [[31, 37, ['.KK.......', '.lllKK....', '..llllll..', '.nWWIDDlll', '..nwiDjwn.', '...nnnnn..', '...kkkk...']], [51, 37, ['.......KK.', '....KKlll.', '..llllll..', 'lllIDDWWn.', '.nwiDjwn..', '..nnnnn...', '...kkkk...']]],
    mund: [39, 56, ['....uuuuuu....', '.nmmmmmmmmmmn.', 'K...vVVVVv...K', '..............', '....KKKKKK....']],
    dazu: (p) => { p.z(T, [[45, 33], [45, 35]], 2); p.z(T, [[47.6, 34], [47.6, 35]], 2); },
  },
  ueberrascht: {
    titel: 'Überrascht', wann: 'Geschenke, Funde, Neuigkeiten',
    brauen: [[[31, 31.4], [35, 29.6], [41, 30.4]], [[51, 30], [56, 28], [61, 30.6]]],
    augen: [[31, 36, ['...KKKKK..', '..lllllll.', '.llWWWWWl.', '.nWWIDDiWl', '.nWWIDDiWn', '..nWiDjWn.', '...nnnnn..']], [51, 36, ['..KKKKK...', '.lllllll..', '.lWWWWWll.', 'lWIDDiWWn.', 'nWIDDiWWn.', '.nWiDjWn..', '..nnnnn...']]],
    mund: [40, 54, ['....uuuu....', '...uuuuuu...', '..umWWWWmu..', '..ummmmmmu..', '..ummmmmmu..', '...umvvmu...', '....VVVV....', '............', '....KKKK....']],
  },
  verlegen: {
    titel: 'Verlegen', wann: 'Komplimente, Verliebtsein',
    brauen: [[[31, 32], [35, 30], [41, 30.6]], [[51, 30.6], [57, 30], [61, 32.6]]],
    augen: [[31, 37, ['....KKKK..', '..KKKKKKK.', '.llllllll.', '.nIDDiWWln', '..IDDjwwn.', '...nnnnn..', '..kkkkk...']], [51, 37, ['..KKKK....', '.KKKKKKK..', '.llllllll.', 'nIDDiWWln.', '.IDDjwwn..', '..nnnnn...', '...kkkkk..']]],
    mund: [39, 55, ['K............K', '.mn.uuu.uu.nm.', '..mmmmmmmmmm..', '....vVVVVv....', '.....vvvv.....', '..............', '.....KKKK.....']],
    dazu: (p) => { for (const [x, y] of [[32, 50], [54, 50]]) p.s(x, y, ['..vvv..', '.vvvvv.', '..vvvv.']); }, wange: [[[30, 48.6], [35, 47.6], [40, 50], [39, 54], [33, 53.6]], [[52, 50], [57, 47.6], [62, 48], [60, 53.6], [54, 54]]],
  },
};
export const NAMEN = Object.keys(AUSDRUCK);
/** Porträt mit Ausdruck. Findet eine Ersetzung ihre Stelle nicht, bricht die Zeichnung ab, statt still etwas Falsches zu liefern. */
export function mimik(name) {
  const a = AUSDRUCK[name]; if (a === null) return B(); if (!a) throw new Error(`Unbekannter Ausdruck: ${name}`);
  const { s, z, f, locke } = Blatt.prototype, da = new Set(), ab = (k, tun) => { da.add(k); tun(); };
  try {
    Blatt.prototype.s = function (x, y, R) { const k = `${x},${y}`; if (k === '31,37') ab('auge links', () => s.call(this, ...a.augen[0])); else if (k === '51,37') ab('auge rechts', () => s.call(this, ...a.augen[1])); else if (k === '38,53') ab('mund', () => { s.call(this, ...a.mund); a.dazu?.(this); }); else s.call(this, x, y, R); return this; };
    Blatt.prototype.z = function (m, P, ...r) { const i = m === H && P.length === 3 && P[0][0] === 31 && P[0][1] === 33 ? 0 : m === H && P.length === 3 && P[0][0] === 51 && P[0][1] === 32 ? 1 : -1; if (i >= 0) ab(`braue ${i}`, () => z.call(this, m, a.brauen[i], ...r)); else z.call(this, m, P, ...r); return this; };
    Blatt.prototype.f = function (m, P, ...r) { if (m !== 'wange') return f.call(this, m, P, ...r); const i = P[0][0] === 31 ? 0 : 1; ab(`wange ${i}`, () => f.call(this, m, a.wange?.[i] ?? P, ...r)); return this; };
    const p = B(); if (da.size !== 7) throw new Error(`Levkes Porträt hat sich geändert, gefunden nur: ${[...da].join(', ')}`); return p;
  } finally { Object.assign(Blatt.prototype, { s, z, f, locke }); }
}
