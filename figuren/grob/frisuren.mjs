/** Vierzehn weitere Frisuren. Buchstaben: Z Glanz, Y Haar, y Schatten, u Tiefe, S Haut, s Hautschatten, K Umriss, R/r Band in der Farbe des Oberteils.
 * Reihe 14 minus Zeilenzahl ist oben: Mit 16 Zeilen ragt eine Frisur zwei Pixel über den Scheitel. */
export function weitere({ KOPF, HAAR, SCHWEIF, OBEN, GESICHT, PROFIL, KINN, a, b, c, s, ohr, mal, weht, schwung }) {
  const { kurz, bob, zopf, lang } = KOPF, sp = (t) => t.map((z) => [...z].reverse().join('')), K = {}, H = {};
  const ohneU = (t) => t.map((z) => z.replace(/u/g, 's'));
  K.scheitel = {
    vorn: [OBEN, '...KKYYYYZYYyKK...', b('YYyYYYZZYYyy'), a('YYyYYYuZZZYYyu'), a('YYyYYuYuYZZYyu'), a('YyYYuSuYuYZYyu'), a('YyYuSSSuYuYYyu'), a('yYuSSSSSuYuYyu'), a('uuSSSSSSSuuuyu'), ...GESICHT], hinten: kurz.hinten,
    links: [OBEN, '...KKYZZYYYyyKK...', b('ZZYYYYYYyyyu'), s('ZYYYYYYYYYyyu'), s('YYuuYYYYYYYyu'), s('YuSSuYYYYyYyu'), s('uSSSSuYYyYyyu'), s('SSSSSSuYyYyyu'), s('SSSSSSuyYyyuu'), ...PROFIL],
  };
  const spitzen = ['...K..KK.K..KK....', '..KYKKYZKYKKYyK...', '..KYYKYZYYZYKYyKK.'];
  K.igel = {
    vorn: [...spitzen, a('YYZYYZYYZYYyYu'), a('YZYyYYyYYyYYyu'), a('YYuYyuYYuyYuyu'), a('YuSuyuSuySuSuu'), a('uSSSuSSSuSSSSu'), a('uSSSSSSSSSSSSu'), ...GESICHT],
    hinten: ['....K.KK.K..KK....', '...KYKZYKYKKYyK...', '.KKYYKYZYYZYKYyK..', a('YYZYYZYYZYYyYu'), a('YZYyYYyYYyYYyu'), ...mal(2, a('YYyYZYyYZyYYyu')), a('YyYYyYYyYyYyuu'), a('yYyyYyyYyyYyuu'), a('yyYuyyYuyyuyuu'), ohr('yuyyuyyuyyuu'), ohr('uyyuyyuyuuuu'), b('ssuuyuuyuuss'), c('ssssssssss'), KINN],
    links: ['...K..KK..KK..K...', '..KYKKZYKKYYKKYK..', '..KYYKYZYKYZYKYYK.', s('YYZYYYZYYYYyu'), s('YuYyYYYyYYyYu'), s('uSuYyYyYYyYyu'), s('SSSuyuYyYYyyu'), s('SSSSSSuyYyyuu'), s('SSSSSSSuyyuuu'), ...PROFIL],
  };
  K.igel.hinten = K.igel.hinten.slice(0, 14);
  K.stoppel = {
    vorn: [OBEN, '...KKyYyYyyYyKK...', b('yYyYyYyYyyyu'), a('yYyYyYyYyYyyuu'), a('YyYyYyYyyyyyyu'), a('yyuyuyuyuyuyuu'), a('yuSuSuSuSuSuuu'), a('yuSSSSSSSSSSuu'), a('uSSSSSSSSSSSSu'), ...GESICHT],
    hinten: [OBEN, '...KKyYyYyyYyKK...', b('yYyYyYyYyyyu'), ...[0, 1, 0, 1, 0, 1].map((i) => a(i ? 'YyYyYyYyYyyyuu' : 'yYyYyYyYyyyyyu')), a('uyuyuyuyuyuyuu'), ohr('uyuyuyuyuyuu'), ohr('suyuyuyuyuus'), b('sssuyuyuusss'), c('ssssssssss'), KINN].slice(0, 14),
    links: [OBEN, '...KKyYyYyyYyKK...', b('YyYyYyYyyyyu'), s('yYyYyYyYyyyuu'), s('uyuyYyYyYyyyu'), s('SuSuyYyYyyyuu'), s('SSSSuyYyYyyyu'), s('SSSSSuyuyyyuu'), s('SSSSSSuyuyuyu'), ...PROFIL],
  };
  K.glatze = {
    vorn: [OBEN, '...KKSSSSSSSsKK...', b('SSSSSSSSSSss'), ...mal(5, a('SSSSSSSSSSSSss')), a('SSSSSSSSSSSSss'), ...ohneU(GESICHT)],
    hinten: [OBEN, '...KKSSSSSSSsKK...', b('SSSSSSSSSSss'), ...mal(6, a('SSSSSSSSSSSSss')), ...mal(2, ohr('SSSSSSSSSSss')), b('sSSSSSSSSsss'), c('sSsSSSssss'), KINN],
    links: [OBEN, '...KKSSSSSSssKK...', b('SSSSSSSSSsss'), ...mal(6, s('SSSSSSSSSSSss')), ...ohneU(PROFIL)],
  };
  // Dutt: hochgestecktes Haar mit Knoten auf dem Kopf
  K.dutt = {
    vorn: ['......KKKKKK......', '.....KYZZYyuK.....', '....KKuYYYyuKKK...', ...zopf.vorn.slice(1)].slice(0, 16), hinten: ['......KKKKKK......', '.....KYZZYyuK.....', '....KKuYYYyuKKK...', ...zopf.hinten.slice(1)].slice(0, 16),
    links: ['..........KKKKK...', '.........KYZYyuK..', '.....KKKKKYYYyuK..', '...KKYYZZYuuyuKK..', ...zopf.links.slice(2)],
  };
  for (const v of ['vorn', 'hinten']) K.dutt[v] = [...K.dutt[v].slice(0, 3), ...zopf[v].slice(1)];
  K.zoepfe = { vorn: zopf.vorn, hinten: zopf.hinten.map((z, i) => (i > 0 && i < 12 ? `${z.slice(0, 8)}u${z.slice(9)}` : z)), links: zopf.links };
  const links2 = sp(SCHWEIF).map((z) => z.replace(/Y/g, 'Z').replace(/ZZ/g, 'YZ'));
  H.zoepfe = { teile(q, f, B) { if (q === 'vorn' || q === 'hinten') { weht(B, SCHWEIF, 14, 4, f, 6); weht(B, links2, -2, 4, f, 6); } }, davor(q, f, B) { if (q === 'links' || q === 'rechts') weht(B, ['.KRrK.', 'KYZYyK', 'KYZYyK', 'KYZYyK', 'KYYyuK', 'KYYyuK', '.KYyuK', '.KYuK.', '..KK..'], 9, 7, f, 5); } };
  // Geflochtene Zöpfe: schräge Maschen, unten ein Band
  const flecht = (n) => [...Array.from({ length: n }, () => ['KYZuK', 'KZuYK', 'KuYyK']).flat(), 'KRRrK', 'KYyuK', '.KKK.'];
  K.flechten = { vorn: zopf.vorn.map((z, i) => (i > 0 && i < 5 ? `${z.slice(0, 8)}uy${z.slice(10)}` : z)), hinten: K.zoepfe.hinten, links: zopf.links };
  H.flechten = { teile() {}, davor(q, f, B) { if (q === 'vorn' || q === 'hinten') { weht(B, flecht(3), 0, 11, f, 8); weht(B, flecht(3), 13, 11, f, 8); } else weht(B, flecht(3), 9, 11, f, 8); } };
  K.flechtzopf = { vorn: K.scheitel.vorn, hinten: zopf.hinten, links: zopf.links };
  H.flechtzopf = { teile() {}, davor(q, f, B) { if (q === 'vorn') weht(B, flecht(3), 12, 12, f, 8); else if (q === 'hinten') weht(B, ['.KRRrK.', ...flecht(4).map((z) => `.${z}.`)].map((z) => z.slice(1, 6)), 6, 9, f, 9); else weht(B, ['KRRrK', ...flecht(4)], 12, 7, f, 9); } };
  // Lang mit geradem Pony
  K.pony = { vorn: [...bob.vorn.slice(0, 9), ...lang.vorn.slice(9)], hinten: [...bob.hinten.slice(0, 9), ...mal(5, a('YYYyYYYyYYyYyu'))], links: [...bob.links.slice(0, 9), ...lang.links.slice(9)] };
  H.pony = { teile: HAAR.lang.teile, davor: HAAR.lang.davor };
  // Wellen bis zur Schulter
  const W = ['KYZYyK', '.KYYyK', '.KYyuK', 'KYYyuK', 'KyyuK.', '.KKK..'];
  K.wellen = { vorn: [...K.scheitel.vorn.slice(0, 8), a('YuSSSSSSSSuyyu'), '.KYyuEESSSSEEuyyuK'.slice(0, 18), 'KYYyuiiSSSSiiuYyuK'.replace('ii', 'wi').replace('ii', 'iw'), '.KYyucmSssSmcuyyK.', 'KYYyuSmmmmmmSuYyuK', 'KYyuKKssssssKKyyuK'], hinten: [...bob.hinten.slice(0, 9), '.KYYyYYYyyYYYyyuK.', 'KYYyYYyYYyYYyYyyuK', '.KYyYYyYYyYYyYyuK.', 'KYYyYyyYYyyYyYyyuK', 'KyYyuYyyYyyuyyyuuK'], links: [...K.scheitel.links.slice(0, 9), s('SEESSuYYyYYyu'), '..KSiwSSuYYYyYYyuK', '..nSSccuYYyYYyyuK.', '..KmmSSuYyYYyyyyuK', '...KSSSsKYyYyyyuuK'] };
  H.wellen = { teile(q, f, B) { if (q === 'links' || q === 'rechts') weht(B, ['KYYyYyyuK', '.KyYyyuuK', 'KyyuyyuuK', '.KKKKKKK.'], 8, 14, f, 2); }, davor(q, f, B) { if (q === 'vorn') { weht(B, W, 0, 13, f, 4); weht(B, sp(W).map((z) => z.replace(/Z/g, 'Y')), 12, 13, f, 4); } if (q === 'hinten') B(['KYyYuYYyYYyuYyYyuK', '.KyYyuyYyyuyyYyuK.', '..KuuKKuuyuKKuuK..', '...KK..KKK...KK...'], 0, 14); } };
  // Afro: eine große runde Form mit feiner, gleichmäßiger Krause
  const AFRO = [[5, 12], [3, 14], [2, 15], [1, 16], [0, 17], [0, 17], [0, 17], [0, 17], [0, 17], [0, 17], [0, 17], [1, 16], [1, 16], [2, 15], [3, 14], [4, 13]];
  const krause = (y, x) => { const l = (x - 4) * 0.09 + y * 0.07, p = (x * 5 + y * 3 + ((x * y) % 3)) % 7; return l < 0.35 ? (p < 2 ? 'Z' : p === 5 ? 'y' : 'Y') : l < 1 ? (p < 1 ? 'Z' : p > 4 ? 'y' : 'Y') : l < 1.5 ? (p > 4 ? 'u' : p < 2 ? 'Y' : 'y') : p > 3 ? 'u' : 'y'; };
  const kugel = AFRO.map(([l, r], y) => Array.from({ length: 18 }, (_, x) => (x < l || x > r ? '.' : y === 0 || y === 15 || x === l || x === r || (y < 4 && (x < AFRO[y - 1][0] || x > AFRO[y - 1][1])) || (y > 10 && y < 15 && (x < AFRO[y + 1][0] || x > AFRO[y + 1][1])) ? 'K' : krause(y, x))).join(''));
  const lege = (basis, rand, oben) => basis.map((z, y) => [...z].map((k, x) => { const r = rand[y - oben]; const g = r && r[x]; return g && g !== '.' ? g : k; }).join(''));
  K.afro = { vorn: lege(kugel, ['.....uSSSSSSu.....', '....uSSSSSSSSu....', '....SSSSSSSSSS....', '....SEESSSSEES....', '....SwiSSSSiwS....', '....SSSSSSSSSS....', '....sSSSmmSSSs....', '.....sSSSSSSs.....'], 8), hinten: kugel, links: lege(kugel, ['..KSSSSu..........', '..KSSSSSu.........', '..KSSSSSu.........', '..KSEESSu.........', '..KSiwSSu.........', '..nSSccSu.........', '..KmmSSsu.........', '...KSSSssK........'], 8) };
  // Irokese: Kamm in der Mitte, Seiten kurz geschoren
  K.iro = {
    vorn: ['......KKKKKK......', '.....KZYYYyyK.....', '.....KYZYYyuK.....', '...KKKYZYYyuKKK...', '..KSSuYZYYyuSssK..', a('SuuuYZYYyuuuss'), a('SuuuYYYYyuuuss'), a('uuuuYYYyyuuuuu'), a('uuuSuYyyuSuuuu'), a('uSSSSuuuSSSSSu'), a('uSSSSSSSSSSSSu'), ...GESICHT],
    hinten: ['......KKKKKK......', '.....KZYYYyyK.....', '.....KYZYYyuK.....', '...KKKYZYYyuKKK...', '..KSuuYZYYyuuusK..', ...mal(5, a('uuuuYYYYyuuuuu')), a('SuuuyYYyyuuuus'), ohr('uuuyYyyuuuuu'), ohr('suuuyyyuuuus'), b('ssuuuyyuuuss'), c('sssuyuusss'), KINN].slice(0, 16),
    links: ['...KKKKKKKKKKK....', '..KZYYZYYZYYyyKK..', '..KYZYYZYYYYYyyuK.', '..KYYyYYyYYyYYyuK.', '..KuyuYyuYyuYyyuK.', s('SuuuuuuuuyYyu'), s('SSuuuuuuuuyyu'), s('SSSuuuuuuuuyu'), s('SSSSuuuuuuuuu'), s('SSSSSSuuuuuuu'), s('SSSSSSSuuuuuu'), ...PROFIL],
  };
  for (const v of ['vorn', 'hinten', 'links']) K.iro[v] = K.iro[v].map((z, y) => (y < 5 ? z : [...z].map((k, x) => (k === 'u' && (v === 'links' || x < 6 || x > 11) && (x + y * 2) % 5 ? 's' : k)).join('')));
  for (const v of ['vorn', 'links']) K.iro[v] = K.iro[v].slice(0, 11).concat(v === 'vorn' ? GESICHT : PROFIL);
  // Undercut: oben volles, zur Seite gelegtes Haar, unten kurz
  K.undercut = {
    vorn: ['.....KKKKKKKKK....', '...KKZYYYZZYYYKK..', '..KYZZYYYYYZYYYyK.', '..KYYYYZZYYYYYyyK.', '..KYYyYYYYZYYyyuK.', '..KyuyYYyYYYYyyuK.', a('uSSuyuYyYYyyuu'), a('uSSSSSuyuyuuuu'), a('uSSSSSSSuuSSSu'), ...GESICHT],
    hinten: ['.....KKKKKKKKK....', '...KKZYYYZZYYYKK..', '..KYZZYYYYYZYYYyK.', '..KYYYYZZYYYYYyyK.', '..KYYyYYYYZYYyyuK.', '..KyyYyYYyYYyYyuK.', a('uyuyuyyuyyuyuu'), a('uuuuuuuuuuuuuu'), a('usuuuuuuuuuuuu'), a('uuuuuuuuuuuuuu'), ohr('uuuuuuuuuuuu'), ohr('suuuuuuuuuus'), b('sssuuuuuusss'), c('ssssssssss'), KINN].slice(0, 14),
    links: ['...KKKKKKKKKK.....', '..KYZZYYYYYyyKK...', '.KYZZYYYYZYYYyyK..', '.KYYYYYZZYYYYYyuK.', '.KYyYYYYYYYyYYyuK.', '..KuyuYyYYyYyyuuK.', s('SSuuuuyuyyuuu'), s('SSSSuuuuuuuuu'), s('SSSSSuuuuuuuu'), ...PROFIL],
  };
  // Halb hochgebunden: lang, oben mit Band zusammengenommen
  K.halbzopf = { vorn: [...zopf.vorn.slice(0, 7), a('YYuSSSSSSSSuyu'), a('YyuSSSSSSSSuyu'), ...lang.vorn.slice(9)], hinten: lang.hinten.map((z) => z.replace('yuy', 'YyY').replace('yuuy', 'YyyY').replace('uu', 'yY')), links: [...zopf.links.slice(0, 7), ...lang.links.slice(7)] };
  H.halbzopf = { teile: HAAR.lang.teile, davor(q, f, B) { HAAR.lang.davor(q, f, B); if (q === 'hinten') weht(B, ['KQRKrRrK', 'KRRRRrrK', '.KKYYKK.', '.KYZYyK.', '.KYZYyK.', '.KYYyuK.', '..KyuK..', '...KK...'], 5, 4, f, 5); else if (q === 'links' || q === 'rechts') B(['.KKK.', 'KQRrK', 'KRKrK', '.K.K.'], 13, 3); } };
  return { K, H };
}
