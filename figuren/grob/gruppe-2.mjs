/** Zweite Gruppe im groben Stil: Valentin, Lior, Juna, Eska und Fenn. */
import { figur, um } from './koerper.mjs';
const schwung = (f) => [-1, 0, 1, 0][f] ?? 0, mal = (n, r) => Array(n).fill(r);
const weht = (B, t, x, y, f, ab = 4, r = 1) => t.forEach((z, i) => B([z], x + (i >= ab ? Math.round(schwung(f) * r) : 0), y + i));

// ---------- Valentin: Tolle mit weißer Strähne, gezwirbelter Schnurrbart, Frack mit Schößen, im Stehen die große Geste rechts ----------
const GESTE = ['.KKK.....', 'KSSSK....', 'KsSSK....', '.KwwK.KKK', '.KFfKKFFf', '.KFFfFFfd', '..KFFffdl', '...KKKKK.'];
export const valentin = figur({
  name: 'Valentin', arm: 'FFFFFwSS',
  farben: { n: '#8c402c', Z: '#d09868', Y: '#985c40', y: '#6c3c38', u: '#40202c', X: '#c4c0d4', S: '#ffc890', s: '#e49860', i: '#7c4c70', m: '#c44848', F: '#8078a8', f: '#544c78', d: '#383058', l: '#1c1430', T: '#dc3c54', t: '#94203c', G: '#ffd050', a: '#60d8c0', V: '#a49cb4', O: '#787090', o: '#504864' },
  hose: { V: '#a49cb4', O: '#787090', o: '#504864', n: '#282038', Q: '#a07884', R: '#58384c', r: '#341c30' },
  stoffe: { F: ['F', 'f', 'd', 'l'], w: ['w', 'w', 'X', 'l'], S: ['S', 'S', 's', 'n'] },
  ohneArm: (a, f, l) => f < 0 && !l && (a === 'vorn' || a === 'hinten'),
  kopf: {
    vorn: ['....KKKKKKKKK.....', '...KYYZZZYYYyK....', '..KYZwwwwwYYyyK...', '.KYYwwXXXXwYyyuK..', '.KYZwXyyyyXwyyyuK.', '.KYYXyyuuyyyyyyuK.', '.KYyyuusSuuuyyyuK.', '.KYyusSSSSuuuyyuK.', '.KyyuuuSSSSSSuyuK.', '.KyyuEESSSSEEuyuK.', '.KyuuwiSSSSiwuyuK.', '..KuSuSSssSSuSuK..', '...KsSuuuuuuSsK...', '....KKssmmssKK....'],
    hinten: ['....KKKKKKKKK.....', '...KYYZZYYYYyK....', '..KYYZYYYYwXyyK...', '.KYYZYYyYYwXyyuK..', '.KYZYYyYYyYwXyyuK.', '.KYYYyYYyYYwXyyuK.', '.KYYyYYyYYyYwyyuK.', '.KYYyYyyYYyyYyyuK.', '.KYyyYyyYyyyYyuuK.', '.KYyyYyYYyyyyyuuK.', '.KyyYyyYyyuyyuuuK.', '..KyyyuyyuyyuuuK..', '...KuuuyuuuuuuK...', '....KKKssssKKK....'],
    links: ['....KKKKKKKK......', '..KKYYZZZYYyKK....', '.KYZwwwwwwwYyyK...', '.KYwwXXXXXwwYyuK..', '.KYXyyyyyyXwwyyuK.', '..KKuuuyyyyXwyyuK.', '..KsSSuuyyyyyyyuK.', '..KuuSSSuysSyyyuK.', '..KSSSSSSusSyyyuK.', '..KSEESSSyssyyuuK.', '..KSiwSSSuuuyyuuK.', '..nSSSSuSssuyyuK..', '..KuuuuSSsKuuuK...', '...KmSSssKKKKK....'],
  },
  rumpf: {
    vorn: ['....KXwwwwwwXK....', '...KFfwwaaXXfdK...', '..KFFfTwwXtfdddK..', '....KFTwwXttdK....', '....KFfTGTtfdK....', '....KFfTGTtfdK....', '....KlfTTTtflK....', '....KlVOOOOolK....', '....KVOOOOOOoK....', '....KVOOOOOOoK....'],
    hinten: ['....KXwwwwwwXK....', '...KFfffffffddK...', '..KFFfffffffdddK..', '....KFfffffddK....', '....KFfffffddK....', '....KFfffffddK....', '....KlGllllGlK....', '....KFffKKfddK....', '....KFffKKfddK....', '....KFffKKfddK....'],
    links: ['....KwwwwwXK......', '....KwwFffddK.....', '....KTwFffddK.....', '....KTTFffddK.....', '....KTTFffddK.....', '....KTTFffddK.....', '....KVOlffddK.....', '....KVOOFfddK.....', '....KVOOFfddK.....', '....KVOOFfddK.....'],
  },
  rock: {
    vorn: [...mal(5, '...KdK......KdK...'), '...KKK......KKK...'], hinten: [...mal(4, '....KFffKKfddK....'), '....KFfdKKfddK....', '....KKKKKKKKKK....'],
    links: ['........FffddK....', ...mal(4, '........KFfddK....'), '........KKKKKK....'], schritt: ['........FffddK....', '........FffddK....', '........KFffddK...', '.........KFffddK..', '..........KKKKKK..'],
  },
  davor(a, f, B) { if (f >= 0) return; if (a === 'vorn') B(GESTE, -3, 13); if (a === 'hinten') B(um(GESTE), 12, 13); },
});

// ---------- Lior: graue Steinhaut, langes Silberhaar, nachtblauer Mantel mit Goldkante, Laternenstab in der rechten Hand ----------
const LATERNE = ['..K..', '.KGK.', 'KGGGK', 'KoToK', 'KTWTK', 'KTWTK', 'KoToK', 'KGGGK', '.KKK.'], L_A = '.KYZYYyYZYyYYyYuK.', L_B = '.KYYYYyYZYyYZyYuK.', L_C = '.KYZYYyYYYyYZyyuK.', L_KOPF = ['.....KKKKKKKK.....', '...KKYZZYYZYyKK...', '..KYYZYyYZYyYYyK..', '..KYZYYyYZYyYYyK..', L_A, L_A, L_A, L_B, L_B, L_B, L_C, L_C, L_C, L_C];
/** Der Stab bleibt beim Schritt auf dem Boden stehen, während der Körper sinkt */
const stab = (B, f, x = -2) => { const o = f >= 0 && f % 2 === 0 ? -1 : 0; B(mal(24, 'KhK'), x, 9 + o); B(['KKK'], x, 33 + o); B(LATERNE, x - 1, 1 + o); };
export const lior = figur({
  name: 'Lior', arm: 'MMMMMMSS', beine: 'hoch',
  farben: { n: '#4c3c58', Z: '#ffffff', Y: '#d4e0f0', y: '#98a8c8', u: '#5c6890', S: '#d0c4cc', s: '#a090a4', i: '#ff9c10', m: '#8c5c7c', L: '#6c90e0', M: '#3c5cb8', N: '#28408c', l: '#141c50', G: '#f8c040', W: '#fffce0', T: '#ffdc60', o: '#f08c20', h: '#a86838' },
  hose: { V: '#5c6090', O: '#404470', o: '#2c2c50', n: '#181838', Q: '#7c7090', R: '#4c4460', r: '#2c2440' },
  stoffe: { M: ['L', 'M', 'N', 'l'], S: ['S', 'S', 's', 'n'] },
  ohneArm: (a, f, l) => !l && a !== 'links',
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYZZuuZYyKK...', '..KYYZYyuuyZYYyK..', '..KYZYYyssyYZYyK..', '.KYYZYysSSsyYZYyK.', '.KYZYYsSSSSsYYYyK.', '.KYZYySSSSSSyYYyK.', '.KYZYySSSSSSyYYyK.', '.KYYYyuuSSuuyYYuK.', '.KYZYyEESSEEyYYuK.', '.KYZYywiSSiwyYYuK.', '.KYYYySSssSSyYYuK.', '.KYZYyKSmmSKyYYuK.', '.KYYYyuKKKKuyYYuK.'], hinten: L_KOPF,
    links: ['.....KKKKKKKK.....', '...KKYZZYYYyyKK...', '..KYYZYYYYYYYyyK..', '..KYZYYyYYYYYyyuK.', '..KYYYyyYYZYYYyuK.', '..KYYyuyYYZYYYyuK.', '..KyysSuYZYYYyyuK.', '..KsSSSuYZYyYYyuK.', '..KuuSSuYZYyYYyuK.', '..KSEESuYYYyYYyuK.', '..KSiwSuYYYyYYyuK.', '..nSSSSuYYYyYYyuK.', '..KmmSsuYYyYYyyuK.', '...KKKKuYYyYYyyuK.'],
  },
  rumpf: {
    vorn: ['....KLMGGGGNNK....', '...KLMMMGGNNNNK...', '..KLMMMMGGNNNNNK..', ...mal(3, '....KLMMGGNNNK....'), '....KllGWWGllK....', ...mal(3, '....KLMMGGNNNK....')],
    hinten: ['....KLMMMMNNNK....', '...KLMMMMMNNNNK...', '..KLMMMMMMNNNNNK..', ...mal(7, '....KLMMMMNNNK....')],
    links: ['.....KGMMMNK......', '....KGMMMMNNK.....', ...mal(4, '....KGMMMMNNK.....'), '....KlllllllK.....', ...mal(3, '....KGMMMMNNK.....')],
  },
  rock: {
    vorn: ['...KKLMMGlNNNKK...', ...mal(4, '...KLMMMGlNNNNK...'), '...KGGGGGKGGGGK...'], hinten: ['...KKLMMMMNNNKK...', ...mal(4, '...KLMMMMMNNNNK...'), '...KGGGGGGGGGGK...'],
    links: [...mal(5, '....KGMMMMNNK.....'), '....KGGGGGGGK.....'], schritt: ['....KGMMMMNNK.....', '....KGMMMMNNK.....', '...KGMMMMMMNNK....', '..KGMMMMMMMMNNK...', '..KGGGGGGGGGGGK...'],
  },
  teile(a, f, B) {
    if (a === 'links' || a === 'rechts') { weht(B, [...mal(3, 'KYyYYyuK'), 'KYyYYyuK', 'KYYyYyuK', 'KYyYYyuK', 'KyYyYuuK', 'KyYuKyuK', '.KuK.KK.', '..K.....'], 9, 14, f, 3); if (a === 'links') { stab(B, f); B(['KKKKK', 'SSLMM', 'sSMNN', 'KKKKK'], -1, 18); } }
  },
  davor(a, f, B) {
    if (a === 'vorn') { const l = [...mal(3, 'KYZYK'), 'KYYyK', 'KYZyK', 'KYyyK', '.KYyK', '.KyK.', '..K..']; stab(B, f); B(['KKKKK', 'SSLMM', 'sSMNN', 'KKKKK'], -1, 18); weht(B, l, 1, 14, f, 4, 0); weht(B, um(l).map((r) => r.replace(/Z/g, 'Y').replace(/y/g, 'u')), 12, 14, f, 4, 0); }
    if (a === 'hinten') { B([L_A, L_A, L_A, L_B, L_B, '.KYYYYyYYYyYZyyuK.', '.KyYYyyYYyyYYyyuK.', '..KYYyKYYyKYyuuK..', '..KyK.KyyuK.KuK...', '...K...KKK...K....'], 0, 14); const A = um(['KKKKK', 'SSMNK', 'sSNNK', 'KKKKK']); stab(B, f, 17); B(A, 14, 18); }
    if (a === 'rechts') { stab(B, f); B(['.......lLMNl', '......lLMMNl', 'KKKKKlLMMNl.', 'SSLLMMMMNl..', 'sSMMMNNNl...', 'KKKKKKKK....'], -1, 16); }
  },
});

// ---------- Juna: zwei rostrote Zöpfe, Jaros Nase und Augen, moosgrüner Pullover, Kartenrollen und Kompass links, hohe Stiefel ----------
const ZOPF = ['KYyK', 'KyYK', 'KYuK', 'KyYK', 'KYuK', 'KyYK', 'KLlK', 'KYuK', '.KK.'], ROLLEN = ['..KKK.', '.KppqK', '.KppqK', 'KppqK.', 'KppqK.', 'KLLlK.', 'KLLlK.', 'KLLlK.', 'KKKK..'];
export const juna = figur({
  name: 'Juna', arm: 'GGGGGSS', beine: 'hoch',
  farben: { n: '#a04430', Z: '#ffa060', Y: '#dc5828', y: '#ac3820', u: '#702018', S: '#ffd4a8', s: '#f4a478', c: '#f08858', i: '#389048', m: '#c05850', b: '#4860a8', G: '#a0c454', g: '#6c8c38', d: '#48642c', D: '#243818', L: '#d88840', l: '#8c4c24', p: '#fff4d0', q: '#dcb880', A: '#ffd848', V: '#b89068', O: '#8c664c', o: '#604438' },
  hose: { V: '#b89068', O: '#8c664c', o: '#604438', n: '#382428', Q: '#a0b4bc', R: '#506878', r: '#304050' },
  stoffe: { G: ['G', 'g', 'd', 'D'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYZZYuYYyKK...', '..KYYZZYyuYYYyuK..', '..KYZZYyuyYYYyuK..', '.KYYZYYyuyYYYYyuK.', '.KYYYYyuSuyYYYyuK.', '.KYYYyuSSSSuyYyuK.', '.KYYyuSSSSSSuyyuK.', '.KYyuuuSSSSuuuyuK.', '.KYyuEESSSSEEuyuK.', '.KYyuwiSSSSiwuyuK.', '..KuucSSssSScuuK..', '..KuKsSSmmSbsKuK..', '...KKKssssssKKK...'],
    hinten: ['.....KKKKKKKK.....', '...KKYZYuuYYyKK...', '..KYYZYyuuyYYYyK..', '..KYZYYyuuyYYYyK..', '.KYYZYyuuuuyYYYyK.', '.KYYYYyYuuYyYYyuK.', '.KYYYyYYuuYYyYyuK.', '.KYYyYYyuuyYYyyuK.', '.KYyYYyyuuyyYYyuK.', '.KYyYyyuuuuyyYyuK.', '.KyyyyuuuuuuyyyuK.', '..KyyuuKKKKuuyuK..', '...KuuKssssKuuK...', '....KKKssssKKK....'],
    links: ['......KKKKKKK.....', '....KKYYYYYyyKK...', '...KYYZZYYYYyyuK..', '..KYYZZYYYYYYyyuK.', '..KYZZYYyYYYYyyuK.', '..KYYYyuuyYYYYyuK.', '..KYyusSSuyYYYyuK.', '..KyusSSSSuyYYyuK.', '..KuuuSSSSusYYyuK.', '..KSEESSSSuyYYyuK.', '..KSiwSSSScuyYyuK.', '.KSSSSScSssuyyuK..', '..KmmSSSssKuuuK...', '...KSSSsKKKKKK....'],
  },
  rumpf: {
    vorn: ['....KdGGGGggdK....', '...KGGggggggLdK...', '..KGGGggggLLdddK..', '....KGgggLLgdK....', '....KGggLLggdK....', '....KGLLggggdK....', '....KddddddddK....', '....KVOOOOAAoK....', '....KVOOOOAAoK....'],
    hinten: ['....KdGGGGggdK....', '...KGGgggggdddK...', '..KGGGgggggddddK..', ...mal(3, '....KGgggggddK....'), '....KddddddddK....', ...mal(2, '....KVOOOOOOoK....')],
    links: ['.....KGGggdK......', ...mal(5, '....KGGgggddK.....'), '....KdddddddK.....', ...mal(2, '....KVOOOOOoK.....')],
  },
  teile(a, f, B) { if (a === 'vorn') B(['...KKK', '..KpqK', '..KpqK', '.KpqK.', '.KpqK.', 'KpqK..', 'KLlK..'], 15, 6); else if (a !== 'hinten') { B(ROLLEN, 12, 10); if (a === 'links') B(['AA', 'AA'], 5, 21); } },
  davor(a, f, B) {
    if (a === 'hinten') B(['KKK......', 'KppK.....', 'KppqK....', '.KppqK...', '..KppqK..', '..KLLLlK.', '...KLLLlK', '....KLLlK', '.....KKK.'], 0, 9);
    if (a === 'vorn' || a === 'hinten') { weht(B, ZOPF, 0, 12, f, 4, 0); weht(B, ZOPF, 14, 12, f, 4, 0); } else weht(B, ZOPF, 10, 12, f, 4);
  },
});

// ---------- Eska: zierlich, eisweißes Haar mit Eiskristall, große blaue Augen, roter Schal, hellblauer Mantel mit Pelzsaum ----------
export const eska = figur({
  name: 'Eska', arm: 'MMMMwS', beine: 'hoch',
  farben: { n: '#94587c', Z: '#ffffff', Y: '#dcf4ff', y: '#a4d0ec', u: '#6490c0', S: '#fff0e8', s: '#f0c0c4', c: '#ff9cac', i: '#2070d0', j: '#58c0f8', m: '#d04868', a: '#30a8f0', L: '#d0f4fc', M: '#88d0f0', N: '#509cd4', l: '#2c5894', X: '#c0cce4', Q: '#ff7c60', R: '#e42c38', r: '#981c38' },
  hose: { V: '#a0b4e0', O: '#7088c0', o: '#506498', n: '#343c70', Q: '#ffffff', R: '#e0e8f8', r: '#a0a8cc' },
  stoffe: { M: ['L', 'M', 'N', 'l'], w: ['w', 'w', 'X', 'l'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYZZZuYYyKK...', '..KYZZZZYuYZYyuK..', '.KYZZZYZYYuYZYyuK.', '.KYZZYYZYYYuYYyuK.', '.KYZYYyZYyYYaYyuK.', '.KYYYyuYyuYaaayuK.', '.KYYyuSYuSuuaYyuK.', '.KYyySSuSSSSSyyuK.', '.KYyuEESSSSEEyyuK.', '.KYyuwiSSSSiwyyuK.', '..KyuwjSSSSjwyuK..', '..KuKccSmmSccKuK..', '...KKKssssssKKK...'],
    hinten: ['.....KKKKKKKK.....', '...KKYZZYuYYyKK...', '..KYZZYYuYZYyyuK..', '.KYZZYYuYYuZYYyuK.', '.KYZYYyYYYuYZYyuK.', '.KYZYYyYZYyYYZyuK.', '.KYYYyYYZYyYYYyuK.', '.KYZYyYYYyyYZYyuK.', '.KYYyYYZyuYYYyyuK.', '.KYYyYYyyuYYyyuuK.', '.KYyyYyyuyYyyuyuK.', '..KyuYyuKyYuKyuK..', '...KKyuKsKyuKuK...', '....KKKssssKKK....'],
    links: ['.....KKKKKKKK.....', '...KKYZZYYuYyKK...', '..KYZZZYYuYZYyyK..', '..KYZZYYYYYZYYyuK.', '..KYZYYaYYZYYYyuK.', '..KYYYaaayZYYyyuK.', '..KYYuSaYuYYYyyuK.', '..KYuSSYuuYYyYyuK.', '..KuSSSSuYYyYYyuK.', '..KSEESSuYYyYyuuK.', '..KSiwSSuYyuYyuK..', '..nSjwScuyYuyuKK..', '..KmSScsKuyKuK....', '...KSSSsKKKKK.....'],
  },
  rumpf: {
    vorn: ['....KLMMMMMNNK....', '...KLMMMMMNNNNK...', '..KLMMMMwNNNNNNK..', ...mal(5, '....KLMMwMNNNK....')],
    hinten: ['....KLMMMMMNNK....', '...KLMMMMMNNNNK...', '..KLMMMMMMNNNNNK..', ...mal(5, '....KLMMMMNNNK....')],
    links: ['.....KLMMMNK......', ...mal(7, '....KLMMMMNNK.....')],
  },
  rock: {
    vorn: ['...KKLMMwMNNNKK...', '...KLMMMwMNNNNK...', '...KLMMMwMNNNNK...', '..KLLMMMwMNNNNNK..', '..KwwXwwXwwXwwXK..', '..KKKKKKKKKKKKKK..'], hinten: ['...KKLMMMMNNNKK...', '...KLMMMMMNNNNK...', '...KLMMMMMNNNNK...', '..KLLMMMMMNNNNNK..', '..KwwXwwXwwXwwXK..', '..KKKKKKKKKKKKKK..'],
    links: ['....KLMMMMNNK.....', '....KLMMMMNNK.....', '...KLMMMMMNNNK....', '...KLMMMMMNNNK....', '...KwwXwwXwwXK....', '...KKKKKKKKKKK....'], schritt: ['....KLMMMMNNK.....', '...KLMMMMMMNNK....', '..KLMMMMMMMMNNK...', '..KwwXwwXwwXwwK...', '..KKKKKKKKKKKKK...'],
  },
  davor(a, f, B) {
    const ENDE = ['KQRrK', 'KQRrK', 'KQRrK', 'KQRrK', 'Kr.rK'];
    if (a === 'vorn' || a === 'hinten') { weht(B, ENDE, 9, 15, f, 3); B(['KQQRRRRRRRrK', '.KrrRRRrrrK.'], 3, 14); }
    else { weht(B, ['KQRrK.', 'KQRrK.', '.KQRrK', '.KQRrK', '.Kr.rK'], 11, 14, f, 2, 1); B(['KQQRRRRRRrK', '.KrrRRrrrK.'], 3, 14); }
  },
});

// ---------- Fenn: wildes braunes Haar mit Blütenkranz, kräftige Brauen, Zahnlücke, Blätterumhang, nackte Füße, Rindenarmreif rechts ----------
const F_OBEN = ['....KK....KK......', '.KK.KYKKKKYYKKK...', 'KYYKYYYZYYYYYYYKKK', '.KYYZZYYYYYYZYyyyK', '.KYZZYYYYYYYYYyuK.', 'KYYYYYYyYYYyYYyyuK', '.KYyYYyuYYyuYYyuK.', 'KYYyYYyuYYyuYYyuuK'], KRANZ = ['.GPPgGwwwGgPPG..', 'GPAPgdwAwdgPAPg.'];
export const fenn = figur({
  name: 'Fenn', arm: 'SSSSBSS', armLinks: 'SSSSSSS', beine: 'kurz',
  farben: { n: '#8c4024', Z: '#f0bc6c', Y: '#c0843c', y: '#90582c', u: '#583020', S: '#ffc484', s: '#e09450', c: '#f07c50', i: '#789828', m: '#b83c40', P: '#ff88b8', A: '#ffd840', W: '#fff4d0', X: '#ecd098', x: '#b89460', G: '#a0dc48', g: '#4ca838', d: '#1c6038', B: '#7c5038', b: '#54301c', V: '#c89c50', O: '#987444', o: '#684c30' },
  hose: { V: '#c89c50', O: '#987444', o: '#684c30', n: '#3c2820', Q: '#ffdca8', R: '#ffc484', r: '#e09450', 1: '#ffc484', 2: '#e09450' },
  stoffe: { S: ['S', 'S', 's', 'n'], B: ['B', 'B', 'b', 'K'] },
  kopf: {
    vorn: [...F_OBEN, 'KYYyuuuSuSSuuuyyuK', 'KYyyusSSSSSSsuyyuK', '.KyyuEESSSSEEuyuK.', '.KyuuwiSSSSiwuyuK.', '..KuKcSSssSScKuK..', '...KsSmwwnwmSsK...', '....KKssmmssKK....'],
    hinten: [...F_OBEN, 'KYYyYyuYYYyuYYyyuK', 'KYyYYyuYYyuYYyuuuK', '.KYYyuYYyuuYyyuuK.', '.KyYyuyYyuyYyuuuK.', '..KyuKyyuuKyuKuK..', '..KKuuKuuuuuKuKK..', '....KKKssssKKK....'],
    links: ['....KKK...KK......', '...KYYYKKKYYKKKK..', '..KYYYYZYYYYYYYYK.', '.KYYZZYYYYYZYYYyyK', '.KYZZYYYYYYYYYYyuK', '..KYYYYyYYYYyYYyuK', '.KYYyYuYYyYYYyYyuK', '.KYyuSSuYYyuYYyuuK', '..KuuuSSuYyuYYYyuK', '..KsSSSSSuysSYYyuK', '..KSEESSSussSyyuK.', '..KSiwSSSuuuYYyuuK', '..nSSSSScsKuyyuK..', '..KmwmSSssKKuuK...', '...KSSSssKKKKK....'],
  },
  rumpf: {
    vorn: ['....KXssssssXK....', '...KWWXXXXXXxxK...', '..KWWWXssXXxxxxK..', '....KWXssXXxxK....', '....KWXXXXXxxK....', '....KBBBBBBBBK....', ...mal(3, '....KWXXXXXxxK....')],
    hinten: ['....KXXXXXXXXK....', '...KWWXXXXXXxxK...', '..KWWWXXXXXxxxxK..', ...mal(2, '....KWXXXXXxxK....'), '....KBBBBBBBBK....', ...mal(3, '....KWXXXXXxxK....')],
    links: ['.....KWXXXxK......', ...mal(4, '....KWXXXXxxK.....'), '....KBBBBBBBK.....', ...mal(3, '....KWXXXXxxK.....')],
  },
  rock: { vorn: ['....KxxxxxxxxK....'], hinten: ['....KxxxxxxxxK....'], links: ['....KxxxxxxxK.....'], schritt: ['....KxxxxxxxK.....'] },
  teile(a, f, B) { if (a === 'vorn' || a === 'hinten') B(KRANZ, 1, 2); else B(['GPPgGwwwGgPPGg', 'PAPgdwAwdgPAPd'], 2, 2); },
  davor(a, f, B) {
    if (a === 'vorn') B(['.KGgGKKGgGK.', 'KGgdGggGdgGK', 'KgGgdKKdgGgK', '.KdgK..KgdK.', '..KK....KK..'], 3, 14);
    else if (a === 'hinten') B(['.KGgGgGgGgK.', 'KGgdGggGdgGK', 'KgGgdGGdgGgK', '.KdgGgdGgdK.', '..KKdgGdKK..', '....KKKK....'], 3, 14); else B(['.KGgGgGK.', 'KGgdGgdgK', 'KgGgdGgdK', '.KdKgdKK.', '..K.KK...'], 4, 14);
  },
});
export const GRUPPE = { valentin, lior, juna, eska, fenn };
