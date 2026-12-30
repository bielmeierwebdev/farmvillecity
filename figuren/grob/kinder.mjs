/** Kinder der Spielfigur: Säugling in der Wiege, Krabbelkind und Kind, das läuft. Gleiche Grundfarben wie die Spielfigur, das Spiel färbt sie um. */
import { Blatt } from '../../landschaft/leinwand.mjs';
import { bogen } from './bogen.mjs';
import { kind, START, stufen } from './spieler.mjs';
export const KINDERFRISUREN = ['kurz', 'zopf', 'locken'];
export const kinderbogen = (frisur, look) => bogen(kind(frisur, look));
const farben = (look) => { const { haut: [n, t, s, S, c, m], haar: [u, y, Y, Z], hemd: [l, r, R, Q] } = stufen({ ...START, ...look }); return { n, t, s, S, c, m, u, y, Y, Z, l, r, R, Q, K: '#2b1018', E: '#2b1018', i: '#2c6cac', w: '#ffffff', W: '#fff8f0', v: '#d4c4dc' }; };
const KRABBELN = {
  vorn: ['....KKKKKK....', '...KYZYYYyK...', '..KYZYYYYyuK..', '..KYYySSyYuK..', '..KySSSSSSuK..', '..KSESSSSESK..', '..KSiSSSSiSK..', '..KcSSmmSScK..', '...KsSSSSsKK..', '..KQRRRRRRrK..', '.KQRKRRRRKRrK.', '.KSSKrrrrKSSK.', '..KK.KKKK.KK..'],
  hinten: ['....KKKKKK....', '...KYZYYYyK...', '..KYZYYYYyuK..', '..KYYYyYYyuK..', '..KYYyYYyYuK..', '..KyYYyYYyuK..', '..KuyyuyyuuK..', '...KsuuuusK...', '..KQRRRRRRrK..', '.KQRRRRRRRRrK.', '.KRRWWWWWWrrK.', '.KSKvWWWWvKSK.', '..K.KKKKKK.K..'],
  links: ['...KKKKKKK........', '..KYZZYYYyKK......', '.KYZYYYYYYyuK.....', '.KyuYYYYYYyuK.....', '.KSSuYyYYyyuK.....', '.KSESSuyyyuuKKK...', '.KSiSSSsuuKRRRrKK.', '.KcSSSSsKQRRRRrrWK', '..KmSSsKQRRRRrWWvK', '...KKKKQRRKRrKWvK.', '.....KSSK..KSSK...', '.....KKK...KKKK...'],
};
/** Krabbelkind: Spalten 0 bis 3 krabbeln, 4 sitzt, 5 blinzelt */
export function krabbelbogen(look) {
  const P = farben(look), b = new Blatt(6 * 24, 4 * 36), dreh = (T) => T.map((z) => [...z].reverse().join(''));
  ['vorn', 'hinten', 'links', 'rechts'].forEach((a, r) => { for (let f = 0; f < 6; f++) { let T = a === 'rechts' ? dreh(KRABBELN.links) : KRABBELN[a]; if (f === 5) T = T.map((z) => z.replace(/E/g, 'S').replace(/i/g, 'E')); const w = T[0].length, geht = f < 4, hub = geht && f % 2 ? 1 : 0, x = f * 24 + Math.floor((24 - w) / 2) + (geht && a !== 'links' && a !== 'rechts' ? [-1, 0, 1, 0][f] : 0);
    // Beim Krabbeln heben und senken sich Kopf und Rumpf, Hände und Knie bleiben auf dem Boden
    b.stamp(x, r * 36 + 35 - T.length, T, P); if (hub) { const kopf = T.slice(0, -2), o = new Blatt(24, 36); o.stamp(x - f * 24, 35 - T.length - 1, kopf, P); b.blit(o, f * 24, r * 36); } } });
  return b;
}
const WIEGE = [['..KKKKKK..', '.KSyYYySK.', 'KSSSySSSSK', 'KSEESSEESK', 'KcSSmmSScK', 'KQRRRRRRrK', 'KRRRRRRRrK'], ['..KKKKKK..', '.KSyYYySK.', 'KSSSySSSSK', 'KSiSSSSiSK', 'KcSSmmSScK', 'KSRRRRRRSK', 'KRRRRRRRrK']];
/** Säugling für die Wiege: schläft oder schaut, je 10 × 7 Pixel */
export function saeugling(look) { const P = farben(look), b = new Blatt(20, 7); WIEGE.forEach((T, i) => b.stamp(i * 10, 0, T, P)); return b; }
