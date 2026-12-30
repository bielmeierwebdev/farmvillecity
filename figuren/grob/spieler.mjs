/** Die eigene Spielfigur im groben Stil: sechs Frisuren, drei Schnitte, Farben für Haut, Haare, Oberteil und Hose frei wählbar.
 * Gezeichnet wird mit den Grundfarben. Jede steht für eine Helligkeitsstufe, das Spiel tauscht sie im Browser gegen `stufen(look)` aus. */
import { figur } from './koerper.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { weitere } from './frisuren.mjs';
import { HALTUNG, SPALTEN } from './haltungen.mjs';
import { ding, DINGE, hut, HUETE, LEER } from './huete.mjs';
import { weitereKleider } from './kleider.mjs';
export const FRISUREN = ['kurz', 'wuschel', 'bob', 'zopf', 'lang', 'locken', 'scheitel', 'igel', 'stoppel', 'glatze', 'dutt', 'zoepfe', 'flechten', 'flechtzopf', 'pony', 'wellen', 'afro', 'iro', 'undercut', 'halbzopf'], SCHNITTE = ['latzhose', 'hemd', 'rock', 'tshirt', 'ringel', 'karo', 'pullover', 'kapuze', 'jacke', 'weste', 'strickjacke', 'regenmantel', 'schuerze', 'overall', 'kleid', 'punkte', 'latzrock', 'shorts', 'tunika', 'poncho', 'anzug', 'matrose', 'festkleid'];
export const START = { skin: '#f4bc94', hairColor: '#b4723c', top: '#e05c50', pants: '#4c7cb8' };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), zu = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + hex(b)[i] * t), hell = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11, satt = (c, k) => { const m = hell(c); return c.map((v) => m + (v - m) * k); };
/** Vier Stufen je Farbe, dunkel nach hell. Sehr dunkle Töne werden angehoben, damit sie sich vom Umriss abheben. Die Haut hat sechs: Linie, Schatten am Hals, Schatten, Haut, Wange, Lippe. */
const reihe = (h) => { let c = satt(hex(h), 1.25); if (hell(c) < 70) c = mix(c, '#8478a4', (70 - hell(c)) / 90); return [mix(c, '#200c30', 0.68), mix(c, '#381040', 0.34), c, satt(mix(c, c[0] > c[2] ? '#fff0b8' : '#f0f8ff', 0.4), 1.2)].map(zu); };
export const stufen = (l) => { let c = satt(hex(l.skin), 1.12); if (hell(c) < 80) c = mix(c, '#b06840', 0.3); return { haut: [mix(c, '#4c1020', 0.62), mix(c, '#a03828', 0.46), mix(c, '#c05838', 0.24), c, mix(c, '#f45c50', 0.3), mix(c, '#a01c38', 0.62)].map(zu), haar: reihe(l.hairColor), hemd: reihe(l.top), hose: reihe(l.pants) }; };

// ---------- Reihen: a 14, b 12, c 10 Felder zwischen den Umrissen, s 13 (Seite) ----------
const a = (t) => `.K${t}K.`, b = (t) => `..K${t}K..`, c = (t) => `...K${t}K...`, s = (t) => `..K${t}K.`, ohr = (t) => `.Ks${t}sK.`, mal = (n, r) => Array(n).fill(r), schwung = (f) => [-1, 0, 1, 0][f] ?? 0, OBEN = '.....KKKKKKKK.....', KINN = '....KKsSSSSsKK....';
const weht = (B, t, x, y, f, ab) => t.forEach((z, i) => B([z], x + (i >= ab ? schwung(f) : 0), y + i));
const GESICHT = ['.KsuSEESSSSEESusK.', '.KsSSwiSSSSiwSSsK.', b('SccmSssSmccS'), c('sSSmmmmSSs'), KINN], PROFIL = [s('SEESSSsssuyuu'), b('SiwSSSsSsuyu'), '..nSSccSSsuyuuK...', '..KmmSSSssKKKK....', '...KSSSssKK.......'];
const KOPF = {
  kurz: {
    vorn: [OBEN, '...KKYZYYYYYyKK...', b('YYZZYYYYZYyy'), a('YYZYYyyYYZYYyu'), a('YZYYyYYYyyYYyu'), a('YYyYYYyuuyYYyu'), a('YyYYyuSSSuyYyu'), a('yyYyuSSSSSuyuu'), a('uyuuSSSSSSSuuu'), ...GESICHT],
    hinten: [OBEN, '...KKYZYYYYYyKK...', b('YYZYYyYYYYyy'), a('YYZYYyYYyYYYyu'), ...mal(2, a('YZYYyYYyYZYyyu')), ...mal(2, a('YYYyYYyYYYyYyu')), a('yYyyYYyYYyyyuu'), ohr('yYyyYyyYyyuu'), ohr('yyuyYyuyyuuu'), b('uyyuyyuyyuuu'), c('uuuyuuuuuu'), KINN],
    links: [OBEN, '...KKYZZYYYyyKK...', b('YYZZYYYYyyyu'), s('YZZYYyYYYYyyu'), s('YYYYyYYZYYYyu'), s('yYyyYYZYYyYyu'), s('yuSSuyYYyYYyu'), s('uSSSSuYyYYyyu'), s('SSSSSSuyYyyuu'), ...PROFIL],
  },
  wuschel: {
    vorn: ['....K...KK...K....', '...KYK.KZYK.KYK...', '.KKYZYKYZYYKYYKKK.', '.KYYZYYYYYZYYYyYK.', '..KYYyYYZYYyYYyK..', 'KKYYyYYZYyYYyYyyKK', 'KYYZYYyYYyYZYYyyuK', '.KKYYyYYuyYYuyyKK.', a('YYyuYySuyuSuyu'), a('yuyuuSSSuSSSuu'), ...GESICHT],
    hinten: ['....K...KK...K....', '...KYK.KZYK.KYK...', '.KKYZYKYZYYKYYKKK.', '.KYYZYYYYYZYYYyYK.', '..KYYyYYZYYyYYyK..', 'KKYYyYYZYyYYyYyyKK', 'KYYZYYyYYyYZYYyyuK', '.KKYYyYYZyYYyyyKK.', a('YYyYYyYYYyyYyu'), a('yYZYyYYyYZYyuu'), ohr('YyyYYyyYyyuu'), ohr('yuYyyuYyuyuu'), b('uyKuyyuKyuuu'), c('uKuuyuuKuu'), KINN],
    links: ['....K...K...KK....', '...KYK.KZK.KYYK...', '.KKYZYKYZYKYZYKKK.', '..KYZYYYZYYYYYYYK.', '..KYYYyYYYYyYYyKK.', '.KYYZYYYyYYZYYyyuK', '..KyYYyYYZYYyYyuK.', '..KuyuYyYYyYYyyKK.', s('uSuSuyYyYYyYu'), s('SSSSSSuyYyyuu'), ...PROFIL],
  },
  bob: {
    vorn: [OBEN, '...KKYZZYYYYyKK...', b('YZZYYYYYYYyy'), a('YZZYYYYYYYYYyu'), a('YZYYyYYYyYYYyu'), a('YYYyYYYyYYYyyu'), a('YYyYYyYYyYYyyu'), a('YYuyYuyYuyYuyu'), a('YyuSuSSuSSuuyu'), a('YyuEESSSSEEuyu'), a('YyuwiSSSSiwuyu'), a('YyucmSssSmcuyu'), a('YYyuSmmmmSuyyu'), '..KKuKKssssKKuKK..'],
    hinten: [OBEN, '...KKYZZYYYYyKK...', b('YZZYYYYYYYyy'), a('YZZYYYyYYYYYyu'), ...mal(3, a('YZYYyYYyYYyYyu')), ...mal(3, a('YYYyYYYyYYyYyu')), a('YYYyYYyyYYyyuu'), a('YyYyYyyuYyyyuu'), a('yyyuyyuuyyuuuu'), '..KKuuuuuuuuuuKK..'],
    links: [OBEN, '...KKYZZYYYyyKK...', b('YZZYYYYYYyyu'), s('YZZYYYYYYYyyu'), s('YZYYYyYYYYYyu'), s('YYYyYYyYYZYyu'), s('YYyYYyYYZYYyu'), s('YuyYuyYYZYyyu'), s('uSuSSuYYYYyyu'), s('SEESSuYYyYyyu'), s('SiwSSuYyYYyyu'), '..nSSccuYyYyyyuK..', '..KmmSSuyyyyuuuK..', '...KSSSsKuuuuKK...'],
  },
  zopf: {
    vorn: [OBEN, '...KKYYZZYYYyKK...', b('YYYZZYYYYYyy'), a('YYYZZYYyYYYYyu'), a('YYZZYYyyyYYYyu'), a('YYZYYyuuuyYYyu'), a('YYYyuSSSSuyYyu'), a('YYyuSSSSSSuyyu'), a('yyuSSSSSSSSuuu'), ...GESICHT],
    hinten: [OBEN, '...KKYYZZYYYyKK...', b('YYYZZYYyYYyy'), a('YYYZYYyyYYYYyu'), a('YYZYYyYYyYYYyu'), ...mal(3, a('YYYyYYyyYYyYyu')), a('yYyyYyuuyYyyuu'), ohr('yyYyuuyYyyuu'), ohr('syyyuuyyyuus'), b('ssuyyuuyyuus'), c('ssuuuuuuss'), KINN],
    links: [OBEN, '...KKYYZZYYyyKK...', b('YYYZZYYYYyyu'), s('YYYYZZYYYYYyu'), s('YYyYYYZZYYYYu'), s('uyuyYYYYYYyyu'), s('SSSuyYyYYyYyu'), s('SSSSuyYyYYyyu'), s('SSSSSuyYyyyuu'), ...PROFIL],
  },
  lang: {
    vorn: [OBEN, '...KKYZYyuYYyKK...', b('YZZYYuuYYZyy'), a('YZZYYyuuyYYZyu'), a('YZYYyuSSuyYYyu'), a('YZYyuSSSSuyYyu'), a('YYYyuSSSSuyYyu'), a('YYyuSSSSSSuyyu'), a('YYyuSSSSSSuyyu'), a('YyuEESSSSEEuyu'), a('YyuwiSSSSiwuyu'), a('YyucmSssSmcuyu'), a('YYyKSmmmmSKyyu'), a('YYyuKssssKuyyu')],
    hinten: [OBEN, '...KKYZYyuYYyKK...', b('YZZYYuuYYZyy'), a('YZZYYyuuyYYZyu'), ...mal(5, a('YZYYyYuyYYyYyu')), ...mal(5, a('YYYyYYuyYyYYyu'))],
    links: [OBEN, '...KKYZZYYYyyKK...', b('YYYZZYYYYyyu'), s('YYyYYZZYYYYyu'), s('YyuyYYZZYYYyu'), s('uSSuyYYZYYyyu'), s('SSSSuyYYZYyYu'), s('SSSSSuYYZYyYu'), s('SSSSSuYyYYyYu'), s('SEESSuYyYYyYu'), s('SiwSSuYYyYyyu'), '..nSSccuYYyYyyyuK.', '..KmmSSuYYyYyyyuK.', '...KSSsKYYyYyyyuK.'],
  },
};
// Locken: ein zusammenhängender, weicher Lockenkopf mit unregelmäßigem Rand, kurze Bögen statt einzelner Kugeln
const L_OBEN = ['.....KKK..KKKK....', '...KKYZYKKYYYyK...', '..KYZZYYYYZZYYyKK.'], L_VORN = ['.KYZYYyYYZZYYYYyyK', '.KYYYyyYZYYyyYYYuK', 'KYZYYYuYYYyuYYZYyK'];
const welle = (y, l, r) => l + Array.from({ length: 18 - l.length - r.length }, (_, i) => { const x = l.length + i, q = (y < 11 ? 'ZYYyu' : 'YYyyu')[(x + 5 - [0, 1, 2, 2, 1, 0][y % 6]) % 5]; return x > 13 ? { Z: 'Y', Y: 'y', y: 'y', u: 'u' }[q] : q === 'u' && y % 3 === 0 ? 'y' : q; }).join('') + r;
KOPF.locken = {
  vorn: [...L_OBEN, ...L_VORN, 'KYYyYYYyyYYYYyYYuK', '.KyYYyuSuyYyuYYyK.', 'KYYyuSSSSuuSSuyYyK', 'KYZyuEESSSSEEuYYuK', 'KYYYywiSSSSiwyZYyK', '.KyYucmSssSmcuYyK.', 'KYYyuSSmmmmSSuYYuK', 'KyYuKKssssssKKyuuK'],
  hinten: [...L_OBEN, ...L_VORN.slice(0, 1), welle(4, '.K', 'uK'), welle(5, 'K', 'yK'), welle(6, 'K', 'uK'), welle(7, '.K', 'K.'), welle(8, 'K', 'yK'), welle(9, 'K', 'uK'), welle(10, 'K', 'uK'), welle(11, '.K', 'K.'), welle(12, 'K', 'uK'), welle(13, 'K', 'uK')],
  links: [...L_OBEN, '..KYYYYyYYZYYYYyyK', welle(4, '.KYYy', 'uK'), welle(5, '..KyuSu', 'yK'), welle(6, '..KuSSSu', 'uK'), welle(7, '..KSSSSSu', 'yK'), welle(8, '..KSSSSSu', 'uK'), welle(9, '..KSEESSu', 'yK'), welle(10, '..KSiwSSu', 'uK'), welle(11, '..nSSccSu', 'yK'), welle(12, '..KmmSSu', 'uK'), welle(13, '...KSSSsK', 'uK')],
};
const SCHWEIF = ['.KKK..', 'RKYYK.', 'rYZYyK', 'KYZYyK', '.KYZyK', '.KYYyK', '..KYyK', '..KYuK', '..KYuK', '..KyuK', '...KK.'], SCHWEIF_HINTEN = ['.KQRRrK.', '.KYYYyK.', 'KYZYYyuK', 'KYZYYyuK', 'KYZYyyuK', 'KYYZYyuK', 'KYYZYyuK', 'KyYYYyuK', '.KYYyuK.', '.KYYyuK.', '.KyYyuK.', '..KyuK..', '..KyuK..', '...KK...'];
const SCHWEIF_SEITE = ['..KKKK..', 'KRYZYYK.', 'KrYYZYyK', '.KKYYZyK', '...KYZyK', '...KYYyK', '...KYYyK', '...KYYuK', '...KYyuK', '...KYyuK', '....KuuK', '.....KK.'], STRAEHNE = ['KYYyK', 'KYyuK', 'KYyuK', 'KYyuK', 'KyyuK', '.KuK.', '..K..'];
const HAAR = {
  locken: { teile(q, f, B) { if (q === 'links' || q === 'rechts') B(['KuuyKuyuK', '.KKK.KKK.'], 9, 14); }, davor(q, f, B) { if (q === 'vorn') { B(['KuuK', '.KK.'], 0, 14); B(['KuuK', '.KK.'], 14, 14); } if (q === 'hinten') B(['.KuuKuyuKKuyuKuuK.', '..KK.KKK..KKK.KK..'], 0, 14); } },
  zopf: { teile(q, f, B) { if (q === 'vorn') weht(B, SCHWEIF, 14, 2, f, 6); else if (q !== 'hinten') weht(B, SCHWEIF_SEITE, 12, 1, f, 6); }, davor(q, f, B) { if (q === 'hinten') weht(B, SCHWEIF_HINTEN, 5, 4, f, 9); } },
  lang: { teile(q, f, B) { if (q === 'links' || q === 'rechts') weht(B, ['KYYyYyyuK', 'KYYyYyyuK', 'KYyyYyyuK', 'KYyYyyuuK', 'KyyYyyuuK', '.KuyuuuK.', '..KKKKK..'], 8, 14, f, 3); },
    davor(q, f, B) { if (q === 'vorn') { weht(B, STRAEHNE, 1, 14, f, 5); weht(B, STRAEHNE, 12, 14, f, 5); } if (q === 'hinten') B([...mal(3, a('YYYyYYuyYyYYyu')), a('YyYyYyuyyYyyuu'), b('yYyuyuuyyyuu'), c('uyuKuuKuuu'), '....KKK.KK.KKK....'], 0, 14); } },
};
{ const { K, H } = weitere({ KOPF, HAAR, SCHWEIF, OBEN, GESICHT, PROFIL, KINN, a, b, c, s, ohr, mal, weht, schwung }); Object.assign(KOPF, K); Object.assign(HAAR, H); }

// ---------- Kleidung ----------
const h8 = (t) => `....K${t}K....`, s7 = (t) => `....K${t}K.....`, HOSE = { V: 'V', O: 'O', o: 'o' };
const KLEID = {
  latzhose: { arm: 'RRRRCSS', rumpf: {
    vorn: [h8('QRttttRr'), c('QVRRRRRRor'), b('QRVRRRRRRorr'), h8('RGOOOOGr'), h8('RVOOOOor'), h8('RVONNOor'), ...mal(3, h8('VOOOOOOo'))],
    hinten: [h8('QRRRRRRr'), c('QVRRRRRRor'), b('QRRVRRRRorrr'), h8('RRVOOorr'), ...mal(2, h8('RVOOOOor')), ...mal(3, h8('VOOOOOOo'))],
    links: ['.....KRRRrK.......', '....KQVRRrrK......', s7('QVRRRrr'), s7('VORRRor'), s7('VOORRoo'), ...mal(4, s7('VOOOOOo'))] } },
  hemd: { arm: 'RRRRCSS', rumpf: {
    vorn: [h8('QQttttQr'), c('QRRQssQRrr'), b('QRRRRQQRRRrr'), h8('QRRrRRrr'), h8('QRRwRRrr'), h8('QRRrRRrr'), h8('QRRwRRrr'), h8('PPPGGPpp'), h8('VOOOOOOo')],
    hinten: [h8('QQQQQQQr'), c('QRRRRRRRrr'), b('QRRRRRRRRrrr'), ...mal(4, h8('QRRRRRrr')), h8('PPPPPPpp'), h8('VOOOOOOo')],
    links: ['.....KQQQrK.......', '....KQRRRrrK......', ...mal(5, s7('QRRRRrr')), s7('PPPPPpp'), s7('VOOOOOo')] } },
  rock: { arm: 'RRCSSSS', haut: true, rumpf: {
    vorn: [h8('Qttttttr'), c('QRQssssQrr'), b('QRRRQQQQRRrr'), ...mal(3, h8('QRRRRRrr')), h8('PPPGGPpp'), ...mal(2, h8('VOOoOOoo'))],
    hinten: [h8('QQQQQQQr'), c('QRRRRRRRrr'), b('QRRRRRRRRrrr'), ...mal(3, h8('QRRRRRrr')), h8('PPPPPPpp'), ...mal(2, h8('VOOoOOoo'))],
    links: ['.....KQQQrK.......', '....KQRRRrrK......', ...mal(4, s7('QRRRRrr')), s7('PPPPPpp'), ...mal(2, s7('VOOoOoo'))] },
  rock: { vorn: [...mal(2, c('VOOoOOoOoo')), ...mal(2, b('VOOOoOOOoOoo')), b('NNNNNNNNNNNN')], hinten: [...mal(2, c('VOOoOOoOoo')), ...mal(2, b('VOOOoOOOoOoo')), b('NNNNNNNNNNNN')],
    links: [...mal(4, '...KVOOOoOOooK....'), '...KNNNNNNNNNK....'], schritt: [...mal(2, '...KVOOOoOOooK....'), ...mal(2, '..KVOOOoOOOoooK...'), '..KNNNNNNNNNNNK...'] } },
};
Object.assign(KLEID, weitereKleider({ KLEID, h8, b, c, s7, mal }));
/** Gesicht: Reihen ab den Wimpern, Spalten 5 bis 12 von vorn. Wird über jede Frisur gelegt, damit alle dasselbe Gesicht haben. */
const GESICHT_VORN = ['EESSSSEE', 'wiSSSSiw', 'cSSSSSSc', 'SSSmmSSS'];
const gesicht = (k) => ({ ...k, vorn: k.vorn.map((z, i) => { const j = i - k.vorn.length + 5, g = GESICHT_VORN[j]; return g ? `${z.slice(0, 5).replace('c', 'S')}${g}${z.slice(13).replace('c', 'S')}` : z; }), links: k.links.map((z) => z.replace('nSSccS', 'tSScSS').replace('KmmS', 'KmSS')) });
function koerper(frisur, schnitt, look = START) {
  const { haut: [n, t, st, S, wange, m], haar: [u, y, Y, Z], hemd: [l, r, R, Q], hose: [N, o, O, V] } = stufen({ ...START, ...look }), k = KLEID[schnitt];
  return figur({
    name: `${frisur}-${schnitt}`, arm: k.arm, beine: k.beine ?? (k.haut ? undefined : 'hoch'), kopf: gesicht(KOPF[frisur]), rumpf: k.rumpf, rock: k.rock, ...HAAR[frisur],
    farben: { n, t, s: st, S, c: wange, m, u, y, Y, Z, l, r, R, Q, N, o, O, V, i: '#2c6cac', G: '#ffd44c', P: '#b06434', p: '#6c3424', W: '#fff8f0', v: '#d4c4dc', z: '#a090b4', d: '#3c2c44' },
    hose: { V: k.haut ? S : V, O: k.haut ? S : O, o: k.haut ? st : o, n: k.haut ? n : N, Q: '#c87840', R: '#984c2c', r: '#602c28', 1: S, 2: st, 3: '#fff8f0', 4: '#c8b8d0' },
    stoffe: { R: ['Q', 'R', 'r', 'l'], C: ['Q', 'Q', 'R', 'l'], S: ['S', 'S', 's', 'n'], W: ['W', 'W', 'v', 'z'], v: ['W', 'v', 'v', 'z'], r: ['R', 'r', 'r', 'l'], Q: ['Q', 'Q', 'R', 'l'], ...k.stoffe },
  });
}
export { DINGE, HUETE };
/** Schichten von unten nach oben: [Teil, Schicht seiner Zeichnung]. Das Spiel legt die Bögen in derselben Folge übereinander (apps/client/src/game/tint.ts). */
export const FOLGE = [['cut', 'unten'], ['hair', 'kopf'], ['extra', 'kopf'], ['hat', 'davor'], ['cut', 'arme'], ['hair', 'davor'], ['extra', 'davor']];
/** Zeichnung eines einzelnen Teils in den Grundfarben */
export function teil(art, id, look) {
  if (art === 'cut' ? !SCHNITTE.includes(id) : art === 'hair' && !FRISUREN.includes(id)) throw new Error(`Spielfigur fehlt: ${art} ${id}`);
  const { hemd: [l, r, R, Q], haar: [u, y, Y, Z] } = stufen({ ...START, ...look }); return art === 'cut' ? koerper('kurz', id, look) : art === 'hair' ? koerper(id, 'hemd', look) : art === 'hat' ? hut(id, { l, r, R, Q }) : ding(id, { l, r, R, Q, u, y, Y, Z }); }
const weg = parseInt(LEER.slice(1), 16);
/** Legt `oben` auf `unten`. Die Löschfarbe der Hüte macht den Pixel darunter leer. */
export function drauf(unten, oben) { unten.blit(oben, 0, 0); for (let i = 0; i < unten.px.length; i += 4) if (unten.px[i + 3] && unten.px.readUIntBE(i, 3) === weg) unten.px.fill(0, i, i + 4); return unten; }
/** Ganze Figur: Frisur, Kleidung, Farben, dazu Hut und Zubehör. `haltung` ist ein Name aus haltungen.mjs. */
export function spieler(frisur, schnitt, look = START, { hat = 'ohne', extra = 'ohne' } = {}) {
  const T = { cut: teil('cut', schnitt, look), hair: teil('hair', frisur, look), ...(hat !== 'ohne' && { hat: teil('hat', hat, look) }), ...(extra !== 'ohne' && { extra: teil('extra', extra, look) }) };
  return (ansicht, f = -1, blinzelt = false, haltung) => { const b = new Blatt(24, 36); for (const [t, schicht] of FOLGE) if (T[t]) drauf(b, T[t](ansicht, f, blinzelt, { schicht, haltung: haltung && HALTUNG[haltung] })); return b; };
}
/** Beispiele für pruefen.mjs: jede Frisur, jede Kleidung, jeder Hut und jedes Zubehör einmal */
export const GRUPPE = Object.fromEntries([...FRISUREN.map((f, i) => [f, spieler(f, SCHNITTE[i % SCHNITTE.length])]), ...SCHNITTE.map((q) => [q, spieler('kurz', q)]), ...HUETE.map((h) => [h, spieler('bob', 'hemd', START, { hat: h })]), ...DINGE.map((d) => [d, spieler('kurz', 'hemd', START, { extra: d })])]);
/** Bogen eines Teils für das Spiel: eine Spalte je Haltung, vier Reihen je Ansicht, die zweite Schicht des Teils darunter */
export const SCHICHTEN = { cut: ['unten', 'arme'], hair: ['kopf', 'davor'], extra: ['kopf', 'davor'], hat: ['davor'] };
export function teilbogen(art, id) {
  const z = teil(art, id), S = SCHICHTEN[art], b = new Blatt(SPALTEN.length * 24, S.length * 4 * 36), lauf = { steht: [-1], blinzelt: [-1, true] };
  S.forEach((schicht, s) => ['vorn', 'hinten', 'links', 'rechts'].forEach((a, r) => SPALTEN.forEach((n, i) => { const h = HALTUNG[n], [f, blinzelt] = h ? [-1, h.zu] : lauf[n] ?? [Number(n.at(-1))]; b.blit(z(a, f, blinzelt, { schicht, haltung: h }), i * 24, (s * 4 + r) * 36); })));
  return b;
}
/** Wo die Hände in jeder Haltung sind, in Pixeln des Einzelbilds: { haltung: [vorn, hinten, links, rechts] } */
export function haende() { const z = teil('cut', 'hemd'); return Object.fromEntries(Object.entries(HALTUNG).map(([n, h]) => [n, ['vorn', 'hinten', 'links', 'rechts'].map((a) => z(a, -1, false, { haltung: h }).hand)])); }
/** Kind der Spielfigur, zwei Köpfe hoch, in kurzer Hose. Lange Haare wippen wie bei den Großen. */
export function kind(frisur, look = START) {
  const { haut: [n, t, st, S, wange, m], haar: [u, y, Y, Z], hemd: [l, r, R, Q], hose: [N, o, O, V] } = stufen({ ...START, ...look }), k = KLEID.shorts, kurz = (T) => T.map((z) => z), H = frisur === 'zopf' ? { teile: (q, f, B) => { if (q === 'vorn') weht(B, SCHWEIF.slice(0, 8), 14, 2, f, 5); else if (q !== 'hinten') weht(B, SCHWEIF_SEITE.slice(0, 8), 12, 1, f, 5); }, davor: (q, f, B) => { if (q === 'hinten') weht(B, SCHWEIF_HINTEN.slice(0, 10), 5, 3, f, 7); } } : HAAR[frisur];
  const rumpf = Object.fromEntries(Object.entries(k.rumpf).map(([a, T]) => [a, kurz(T).filter((_, i) => i !== 4 && i !== 5)]));
  return figur({ name: `kind-${frisur}`, arm: 'RCSSS', beine: 'knie', klein: 2, kopf: gesicht(KOPF[frisur]), rumpf, ...H,
    farben: { n, t, s: st, S, c: wange, m, u, y, Y, Z, l, r, R, Q, N, o, O, V, i: '#2c6cac', G: '#ffd44c', W: '#fff8f0', v: '#d4c4dc' }, hose: { V, O, o, n: N, Q: '#f4e4d0', R: '#d8bca8', r: '#98707c', 1: S, 2: st, 3: '#fff8f0', 4: '#c8b8d0' },
    stoffe: { R: ['Q', 'R', 'r', 'l'], C: ['Q', 'Q', 'R', 'l'], S: ['S', 'S', 's', 'n'] } });
}
