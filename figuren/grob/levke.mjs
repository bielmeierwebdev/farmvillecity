/** Muster: Levke im 16er-Raster der Landschaft. 24 × 36 Pixel, Fußpunkt unten in der Mitte.
 * Laufen: vier Haltungen (Schritt, Übergang, anderer Schritt, Übergang). Beim Schritt sinkt der Körper um einen Pixel. Noch nicht im Spiel. */
import { Blatt } from '../../landschaft/leinwand.mjs';
const F = {
  K: '#2b1018', n: '#80380f', k: '#1e2858', E: '#24102c', i: '#2c8ca4', w: '#fff8f0', m: '#b83c40', c: '#f49468',
  Z: '#fff4a8', Y: '#ffd858', y: '#eca434', u: '#b4681c',
  Q: '#ff8c5c', R: '#e0442c', r: '#a01c2c',
  S: '#ffd4a0', s: '#f4a870', t: '#c46c48',
  q: '#6ca4e0', P: '#3c6cb8', p: '#28407c',
  V: '#ffe468', O: '#f8b428', o: '#c87418', g: '#fff4c0',
};
const KOPF = ['.....KKKKKKKK.....', '...KKyYYYYyyKK....', '..KyRRQQRRRRRRuK..', '..KRRQQRRRRRRRrK..', '.KRRyYYZZYYYyRRrK.', '.KRyYYZZYYYYyyRrK.'];
const BEINE = ['...KKVOOOOOOoKK...', '....KVOOOOOooK....', '....KVOOnnVOoK....', '....KVOoKKVOoK....', '....KVOoKKVOoK....', '....KoooKKoooK....', '....KRRrKKRRrK....', '....KQRrKKQRrK....'];
export const VORN = [...KOPF,
  '.KyYYYYYYYYYYyyuK.', '.KYyYYYYsSYYYYyuK.', '.KYyYYsSSSSsYYyuK.', '.KYyYEESSSSEEYyuK.', '.KYyYwiSSSSiwYyuK.', '.KyuycSSSSSScyuyK.', '..KuKsSSmmSSsKuK..', '...KKKssssssKKK...',
  '....KkPPttPPkK....', '...KPPPPPPPPPPK...', '..KqPOPPPPPPOPpK..', '..KqPkVVOOOOkPpK..', '..KPPkVOOOOokPpK..', '..KkpkVOggOokpkK..', '..KSsnVOOOOonSsK..', '..KSsnVOOOOonSsK..', '..KSSnOOOOOonSSK..',
  ...BEINE, '...KQRRrKKRRRrK...', '...KKKKK..KKKKK...'];
export const HINTEN = [...KOPF,
  '.KRYYYYYYYYYyyyrK.', '.KYYyYYYYyYYyyuuK.', '.KYYyYYYyyYyyyuuK.', '.KYyyYYYyyYyyuuuK.', '.KYyyYYyyyyyyuuuK.', '.KyyyYyyyuyyuuuuK.', '..KyyyyyuuuuuuuK..', '...KKuuuuuuuuKK...',
  '....KkkuuuukkK....', '...KPPPPPPPPPPK...', '..KqPPOPPPPOPPpK..', '..KqPPPOPPOPPPpK..', '..KPPkPPOOPPkPpK..', '..KkpkVOOOOokpkK..', '..KSsnVOOOOonSsK..', '..KSsnVoOOoonSsK..', '..KSSnVOOOOonSSK..',
  ...BEINE, '....KRRrKKRRrK....', '....KKKK..KKKK....'];
export const LINKS = ['.....KKKKKKKK.....', '...KKYYyRRyyKK....', '..KYYZZyRQRyyuK...', '..KYZZYyRQRyyyuK..', '..KYZYYyRRRyyyuuK.', '..KYYYYyyRRryyyuK.',
  '..KYYyYYyRRryyyuK.', '..KYysYYYyRRryyuK.', '..KySSSYYyyRryyuK.', '..KSEESyYYsSyyyuK.', '..KSiwSsyYSsyyuuK.', '..nSSSSSsyyysyuK..', '..KSSSScsyyyuuK...', '...KmSSssKKKKK....',
  '.....KkstkPkK.....', '.....KPPPPPPK.....', '....KVOqPPPPK.....', '....KVOqPPPpK.....', '....KVOqPPpkK.....', '....KVOkkpkoK.....', '....KVOnSsnoK.....', '....KVOnSsnoK.....', '....KVOnSSnoK.....',
  '....KVOOnnOoK.....', '....KVOOOOOoK.....', '.....KVOOOoK......', '.....KVOOooK......', '.....KVOOoK.......', '.....KooooK.......', '.....KRRRrK.......', '.....KQRRrK.......', '...KKQRRRrK.......', '...KKKKKKKK.......'];
/** Kopftuchknoten und Zopf liegen als eigene Teile obenauf */
const um = (t) => t.map((r) => [...r].reverse().join('')), KNOTEN = ['.KK.KK.', 'KQRKQRK', 'KRRrRrK', '.KrKrK.', '..K.K..'], ZOPF = ['nYYyn', 'nyYun', 'nYyyn', '.nYun', '.nYyn', '.nRrn', '.nYun', '..nn.'];
const teile = { vorn: [[KNOTEN, 10, -1], [ZOPF, 11, 13]], hinten: [[um(KNOTEN), 1, -1], [um(ZOPF).slice(0, 5), 2, 13]], links: [[KNOTEN, 7, -1], [ZOPF, 8, 13]] };
/** Beine von vorn und hinten. Schritt: 9 Reihen, Übergang: 10 Reihen */
const VB = [
  ['...KKVOOOOOOoKK...', '....KVOOnnOooK....', '....KVOoKKOooK....', '....KVOoKKoooK....', '....KoooKKrrrK....', '....KRRrKKRrrK....', '....KQRrKKKKKK....', '...KQRRrK.........', '...KKKKK..........'],
  ['...KKVOOOOOOoKK...', '....KVOOOOOooK....', '....KVOOnnVOoK....', '....KVOoKKVOoK....', '....KVOoKKoooK....', '....KoooKKRRrK....', '....KRRrKKQRrK....', '....KQRrKKRRRrK...', '...KQRRrKKKKKK....', '...KKKKK..........'],
  ['...KKVOOOOOOoKK...', '....KVOonnVOoK....', '....KOooKKVOoK....', '....KoooKKVOoK....', '....KrrrKKoooK....', '....KRrrKKRRrK....', '....KKKKKKQRrK....', '.........KRRRrK...', '.........KKKKKK...'],
  ['...KKVOOOOOOoKK...', '....KVOOOOOooK....', '....KVOOnnVOoK....', '....KVOoKKVOoK....', '....KoooKKVOoK....', '....KRRrKKoooK....', '....KQRrKKRRrK....', '...KQRRrKKQRrK....', '....KKKKKKRRRrK...', '..........KKKKK...'],
];
/** Arme von vorn ab Reihe 17, links Spalte 2 bis 6 und rechts Spalte 11 bis 15 */
const ARM = {
  l: { vor: ['KqPkV', 'KPPkV', 'KkkSn', '.KSSn', '..KnO', '..KVO', '..KVO'], rueck: ['KqPkV', 'KPPkV', 'KkpkV', 'KssnV', 'KssnV', '.KKVO', '..KVO'] },
  r: { vor: ['okPpK', 'okPpK', 'nSkkK', 'nSSK.', 'onK..', 'ooK..', 'ooK..'], rueck: ['okPpK', 'okPpK', 'okpkK', 'onssK', 'onssK', 'ooKK.', 'ooK..'] },
};
/** Seitenansicht: Rumpf ohne Arm (Reihe 14 bis 24), Beine und Arme je Haltung */
const RUMPF = ['.....KkstkPkK.....', '.....KPPPPPPK.....', '....KVPPPPPPK.....', '....KVOOPPPpK.....', '....KVOOOPpoK.....', '....KVOOOOooK.....', '....KVOOOOooK.....', '....KVOOOOooK.....', '....KVOOOOooK.....', '....KVOOOOooK.....', '.....KVOOOoK......'];
const SB = [
  ['....KVOOOooK......', '...KVOOoKoooK.....', '..KoooK..KKoorK...', '.KRRRrK....KrrrrK.', '.KQRRK......KrrrK.', 'KQRRrK......KrrK..', 'KKKKKK.......KK...'],
  ['.....KVOOOoK......', '.....KVOOooK......', '.....KVOOoooK.....', '.....KooooKrrK....', '.....KRRRrKrrK....', '.....KQRRrKKrK....', '...KKQRRRrK.K.....', '...KKKKKKKK.......'],
  ['....KoooOOOoK.....', '...KoooKVOOoK.....', '..KoooK..KKoooK...', '.KrrrrK...KRRRRK..', '.KRrrK.....KQRRrK.', 'KRrrrK.....KRRrK..', 'KKKKKK......KKK...'],
  ['.....KVOOOoK......', '.....KVOOooK......', '.....KVOOooK......', '.....KooKRRrK.....', '.....KrrKQRRK.....', '.....KrrrKKRK.....', '...KKRrrrK.K......', '...KKKKKKK........'],
];
const HAENGT = [[7, 'qPPPn'], [7, 'qPPpn'], [7, 'qPPpk'], [7, 'kkpk'], [7, 'nSsn'], [7, 'nSsn'], [7, 'nSSn'], [8, 'nn']];
const SARM = [[[7, 'qPPPn'], [8, 'qPPk'], [9, 'qPpK'], [10, 'kkpK'], [11, 'nSsK'], [12, 'KSSK'], [13, 'KK']], HAENGT, [[7, 'qPPPn'], [6, 'nqPPk'], [5, 'nqPk'], [4, 'nkkk'], [2, 'KSSsn'], [2, 'KSSn'], [2, 'KKK']], HAENGT];
const setze = (r, x, t) => r.slice(0, x) + t + r.slice(x + t.length);
/** ansicht: vorn, hinten, links, rechts. f: 0 bis 3 Laufbild, -1 Stand. blinzelt: Augen zu. haltung: SITZEND aus haltungen.mjs */
export function levke(ansicht, f = -1, blinzelt = false, { haltung, ferneSeite = false } = {}) {
  if (ansicht === 'rechts') { const q = levke('links', f, blinzelt, { haltung, ferneSeite: true }), o = new Blatt(24, 36); for (let y = 0; y < 36; y++) for (let x = 0; x < 24; x++) q.px.copy(o.px, (y * 24 + x) * 4, (y * 24 + 23 - x) * 4, (y * 24 + 24 - x) * 4); return o; }
  const b = new Blatt(24, 36), seite = ansicht === 'links'; let z = [...{ vorn: VORN, hinten: HINTEN, links: LINKS }[ansicht]];
  if (blinzelt && ansicht !== 'hinten') { z[9] = seite ? '..KSSSSyYYsSyyyuK.' : '.KYyYSSSSSSSSYyuK.'; z[10] = seite ? '..KSEESsyYSsyyuuK.' : '.KYyYEESSSSEEYyuK.'; }
  if (haltung) z = [...z.slice(0, 23), ...haltung.beine[ansicht]];
  else if (f >= 0 && seite) z = [...z.slice(0, 14), ...RUMPF, ...SB[f]];
  else if (f >= 0) { z = [...z.slice(0, 23), ...VB[f]]; if (f % 2 === 0) { const l = f ? 'vor' : 'rueck', r = f ? 'rueck' : 'vor', nur = ansicht === 'hinten'; /* von hinten verdeckt der Körper die vordere Hand */ if (!nur || l === 'vor') ARM.l[nur ? 'rueck' : l].forEach((t, i) => { z[17 + i] = setze(z[17 + i], 2, t); }); if (!nur || r === 'vor') ARM.r[nur ? 'rueck' : r].forEach((t, i) => { z[17 + i] = setze(z[17 + i], 11, t); }); } }
  const y0 = 2 + 33 - z.length, B = (t, x, y) => b.stamp(3 + x, y0 + y, t, F); B(z, 0, 0);
  if (f >= 0 && seite) SARM[f].forEach(([x, t], i) => B([t], x, 16 + i));
  const [kn, zo] = teile[ansicht]; B(...kn); /* Der Zopf liegt über Levkes linker Schulter, nach rechts gesehen lugt er nur vorn hervor */ if (ferneSeite) B(['nYn', 'nyn', 'nYn', '.n.'], 4, 14); else zo[0].forEach((r, i) => B([r], zo[1] + (i > 3 && f >= 0 && ansicht !== 'hinten' ? [1, 0, -1, 0][f] : 0), zo[2] + i)); return b;
}
