/** Erste Gruppe im groben Stil: Tarek, Ines, Jaro und Noor. Erkennungszeichen wie in den freigegebenen feinen Figuren. */
import { figur, um } from './koerper.mjs';
const schwung = (f) => [-1, 0, 1, 0][f] ?? 0, rechts = (a) => a === 'rechts', links = (a) => a === 'links';

// ---------- Tarek: runde Locken, kurzer Bart, mintgrüner Schal, weißer Kittel, Kätzchen links an der Brust ----------
const T_OBEN = ['.....KKKK.KKK.....', '...KKYYyKKYYyKK...', '..KYZYyuYZYyuYyK..', '.KYYyuYYyYyuYYyuK.', '.KyuYZYyuyYZYyuuK.', 'KYYuYYyuYuYYyuYyuK', 'KYyuyyuYZYuyyuyyuK'];
export const tarek = figur({
  name: 'Tarek', arm: 'AAAAASS',
  farben: { n: '#5c2820', Z: '#8c7484', Y: '#5c4458', y: '#3c2c40', u: '#241828', S: '#dc9058', s: '#b86838', t: '#8c4828', i: '#8c4c20', m: '#e08870', b: '#50282c', B: '#3c1c24', v: '#8c6448', A: '#ffffff', C: '#e8e0e4', D: '#b8acc8', L: '#74648c', H: '#80984c', h: '#5c7038', G: '#38b090', T: '#88e4bc', g: '#1c7870', o: '#f49030', O: '#ffc060', e: '#3c1828' },
  hose: { V: '#ac8460', O: '#8c6448', o: '#644434', n: '#40282c', Q: '#cc7c48', R: '#a05030', r: '#6c3028' },
  stoffe: { A: ['A', 'C', 'D', 'L'], S: ['S', 'S', 's', 'n'] }, beine: 'hoch',
  kopf: {
    vorn: [...T_OBEN, 'KyuYYuuuuuuuuYyuuK', '.KuyusSSSSSSsuyuK.', '.KsuSEESSSSEESusK.', '.KsSSwiSSSSiwSssK.', '..KKbbSbssbSbbKK..', '...KbbbBmmBbbbK...', '....KKbbbbbbKK....'],
    hinten: [...T_OBEN, 'KyuYYyuYYyuYyuyuuK', 'KyuYZYyuYYyuYZyuuK', 'KYyuYyuYZYyuyYyuuK', '.KyuuyYYyuyYyuuuK.', '.KuYYyuyyuYyuyuuK.', '..KuyuuyuuyuuuuK..', '...KKuuKuuKuuKK...'],
    links: ['.....KKKK.KKKK....', '...KKYYyKKYYyuK...', '..KYZYyuYZYyuYyK..', '..KYyuYYyuyYZYyuK.', '.KyuYZYyuYYyuYyuuK', '.KYYuYyuYZYyuyYyuK', '.KyuuyuuYYyuYYyuuK', '..KuuSSSuyuYZYyuuK', '..KSSSSSSuuYyuuyuK', '..KSEESSSsSuyYyuuK', '..KSiwSSSssuyyuuK.', '..nSSSSbbbbuuyuuK.', '..KbmbbbbbbKuuuK..', '...KKbbbbbKKKKK...'],
  },
  rumpf: {
    vorn: ['....KCChhhhDDK....', '...KACCHHHHDDDK...', '..KAACCHHHHDDDDK..', '....KACHHHhCDK....', '....KACHHHhCDK....', '....KACHHHhCDK....', '....KACeeeeCDK....', '....KACLvvLCDK....', '....KACLvvLCDK....'],
    hinten: ['....KCCCCCCDDK....', '...KACCCCCCDDDK...', '..KAACCCCCCDDDDK..', '....KACCCCCDDK....', '....KACCCCCDDK....', '....KLLLLLLLLK....', '....KACCCLCDDK....', '....KACCCLCDDK....', '....KACCCLCDDK....'],
    links: ['.....KCCCCDK......', '....KACCCCDDK.....', ...Array(7).fill('....KACCCCDDK.....')],
  },
  rock: {
    vorn: ['...KKACL..LCDKK...', '....KACL..LCDK....', '...KAACL..LCDDK...', '...KAACL..LCDDK...', '...KLLLK..KLLLK...'],
    hinten: ['...KKACCCLCDDKK...', '....KACCCLCDDK....', '...KAACCCLCDDDK...', '...KAACCCLCDDDK...', '...KLLLLLKLLLLK...'],
    links: ['....KACCCCDDK.....', '....KACCCCDDK.....', '....KACCCCDDK.....', '....KACCCCDDK.....', '....KLLLLLLLK.....'],
    schritt: ['....KACCCCDDK.....', '....KACCCCDDK.....', '...KAACCCCCDDK....', '..KAACCCCCCCDDK...', '..KLLLLLLLLLLLK...'],
  },
  teile(a, f, B) {
    if (a === 'vorn') { B(['.KTTGGGGGgK.', 'KTGGGGGGGggK'], 3, 14); B(['TGg', 'TGg', 'TGg', 'TGg'], 5, 16); B(['g.g'], 5 + Math.max(0, schwung(f)), 20); }
    else if (a === 'hinten') B(['.KTTGGGGGgK.', 'KTGGGGGGGggK', '.KggggggggK.'], 3, 14);
    else { B(['KTTGGGggK', 'KTGGGGGgggK', '.KggggggK'], 4, 13); if (rechts(a)) { B(['KTG', 'KTG', 'KTG', 'KTg'], 4, 16); B(['KgK'], 4 + Math.max(-1, schwung(f)), 20); } else B(['.K.K.', 'KoKoK', 'KoooK', 'KeoeK', 'KOeOK', '.KOOL'], 2, 15); }
  },
  davor(a, f, B) { if (a === 'vorn') B(['K...K', 'oK.Ko', 'ooooo', 'oeoeo', 'oOeOo', 'LLLLL'], 8, 15); },
});

// ---------- Ines: groß, kräftige Arme, hoher Pferdeschwanz, Lederschürze, ein Handschuh links, Hammer hinten rechts ----------
const SCHWANZ = ['...KKKK.', '..KYZYyK', '.gBYYYyK', '.BKYYYyK', '...KYYyK', '...KYZyK', '...KYYuK', '...KYYyK', '...KYYyK', '...KYyuK', '...KYyuK', '...KyuK.', '....KK..'];
const weht = (B, t, x, y, f, r = 1) => t.forEach((z, i) => B([z], x + (i > 7 ? Math.round(schwung(f) * r) : 0), y + i));
export const ines = figur({
  name: 'Ines', arm: 'SSSSSSS', armLinks: 'SSSSGGG', beine: 'hoch', kraeftig: true,
  farben: { n: '#94402c', Z: '#9cc0ec', Y: '#5478b8', y: '#344484', u: '#1c2050', S: '#ffc890', s: '#e4946c', t: '#b45c44', i: '#7898b8', m: '#b43c44', T: '#d83c3c', U: '#94202c', L: '#b4702c', M: '#e09c48', l: '#7c4420', d: '#54281c', g: '#e8a848', B: '#8c4c20', W: '#dce8f0', x: '#8c98b0', h: '#c07838', G: '#8c5028' , H: '#5c3020', V: '#7c88a4', O: '#5c6484', o: '#40446c' },
  hose: { V: '#8c98b4', O: '#5c6890', o: '#40446c', n: '#24203c', Q: '#8c6050', R: '#5c3c3c', r: '#3c2430' },
  stoffe: { S: ['S', 'S', 's', 'n'], G: ['h', 'G', 'H', 'K'] },
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYYYYYyyKK....', '..KYYZZYYYyyyuKK..', '..KYZZYYYyyyyyuK..', '.KYYZYYYyyYyyyuuK.', '.KYYYYYyyYYyyyyuK.', '.KYYYYyySSyYyyyuK.', '.KYYYysSSSSyYyyuK.', '.KYyysSSSSSuuyyuK.', '.KYyuEESSSSEEyyuK.', '.KYyuwiSSSSiwyuKK.', '.KyuKSSSssSSSKsK..', '..KuKSSSmmSSsKWK..', '...KKKssssssKKK...'],
    hinten: ['.....KKKKKKKK.....', '...KKYYYYYyyKK....', '..KYYYYYYyyyyuKK..', '..KYYZYYYyyyyyuK..', '.KYYZYYYyyYyyyuuK.', '.KYYYYYyyYYyyyyuK.', '.KYYYyYYyyYyyyuuK.', '.KYYyyYYyyyyyyuuK.', '.KYyyyYyyyyyyuuuK.', '.KYyyyyyyyyuyuuuK.', '.KsyyyyyyuuuuuusK.', '..KsuyyyuuuuuusK..', '...KuuuuuuuuuuK...', '....KKKssssKKK....'],
    links: ['.....KKKKKKK......', '...KKYYYYyyyKK....', '..KYYZZYYYyyyyK...', '..KYZZYYYyyyyyyK..', '..KYZYYYyyYYyyyK..', '..KYYYYyyYYyyyuK..', '..KYYyySyYyyyyuK..', '..KYyuSSSyYyyuuK..', '..KKSSSSSyyyyuuK..', '..KSEESSSyysSyuK..', '..KSiwSSSyssyuK...', '..nSSSSSssuKKKK...', '..KmSSSSsuKK......', '...KSSSsKKK.......'],
  },
  rumpf: {
    vorn: ['....KSSssssSsK....', '..KKSLTTTTTTlsKK..', '.KSSSLTTTTTTlssKK.', '....KLTTTTTTlK....', '....KMLLLLLLlK....', '....KMLLLLLLlK....', '....KddddddddK....', '....KMLLLLLLlK....', '....KMLddddLlK....', '....KMLlLLlLlK....'],
    hinten: ['....KSSssssSsK....', '..KKSTlTTTTlUsKK..', '.KSSKTTlTTlTUssKK.', '....KTTTllTUUK....', '....KTTTllTUUK....', '....KTTlTTlUUK....', '....KddddddddK....', '....KVOOllOOoK....', '....KVOlOOlOoK....', '....KVOlOOlOoK....'],
    links: ['.....KSSSsK.......', '....KLSSSssK......', '....KLTTTTUUK.....', '....KLLTTTUUK.....', '....KMLLTTUUK.....', '....KMLLTTUUK.....', '....KdddddddK.....', '....KMLlOOOoK.....', '....KMLlOOOoK.....', '....KMLlOOOoK.....'],
  },
  rock: { vorn: ['...KKMLlLLlLlKK...', '....KMLLLLLLlK....', '....KMLLLLLLlK....', '....KllllllllK....'], links: ['....KMLl..........', '....KMLl..........', '....KMLl..........', '....KKKK..........'], schritt: ['....KMLl..........', '...KMLLl..........', '..KMLLl...........', '..KKKK............'] },
  teile(a, f, B) {
    if (a === 'vorn') weht(B, SCHWANZ, 13, -1, f);
    else if (a === 'hinten') { weht(B, ['...KK...', '..KBgK..', '.KYBBYK.', 'KYYZYyuK', 'KYZYYyuK', 'KYZYYyuK', 'KYZYYyuK', 'KYYYyyuK', 'KyYYyyuK', '.KYYyuK.', '.KyYyuK.', '.KyYyuK.', '..KyuK..', '..KyuK..', '...KK...'], 5, 1, f); B(['KWWxK', 'KxxKK', '.KhK.', '.KhK.', '.KhK.'], 9, 21); }
    else weht(B, ['...KKK..', '..KYZYK.', '.gBYYYyK', '.BKYYYyK', '...KYYyK', '...KZYyK', '...KYYuK', '...KYYyK', '...KYYyK', '...KYyuK', '...KYyuK', '...KyyuK', '....KuuK', '.....KK.'], 12, 0, f, -1);
    if (links(a)) B(['W'], 10, 11);
  },
  davor(a, f, B) { if (rechts(a)) B(['KWWK', 'KxxK', '.KhK', '.KhK'], 10, 20); },
});

// ---------- Jaro: schlaksig, orange Strubbelhaare, Bleistift, grüne Latzhose mit einem Träger, freie Knöchel ----------
const J_OBEN = ['....KK...KK.......', '.KK.KYKKKYYK.KK...', '.KYKKYYYYZYYKYYK..', '..KYYYZZYYYYYYyKK.', '.KYYYZZYYYyYYYYyyK', 'KYYYYZYYYyuYYYyyuK', '.KKYYYYYyuYYYyyuK.', '.KYYYYYyuYYYyyuuK.'];
export const jaro = figur({
  name: 'Jaro', arm: 'WWWWSSSS', beine: 'kurz', armX: 7,
  farben: { n: '#a04430', Z: '#ffd070', Y: '#fc9830', y: '#e05c18', u: '#a03018', S: '#ffd4a8', s: '#f4a478', c: '#f08858', i: '#389048', m: '#b83c40', W: '#fff8e0', X: '#ecd8b0', x: '#b89c84', L: '#7c6058', G: '#5cac48', V: '#94d450', g: '#34803c', d: '#1c5038', P: '#ffd83c', p: '#d88820' },
  hose: { V: '#94d450', O: '#5cac48', o: '#34803c', n: '#1c4434', Q: '#cc7c48', R: '#a05030', r: '#6c3028', 1: '#ffd4a8', 2: '#f4a478' },
  stoffe: { W: ['W', 'X', 'x', 'L'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: [...J_OBEN, '.KYYyYYuSuYYyuyuK.', '.KYuKuSSSSSuSSuuK.', '.KsSSEESSSSEESssK.', '.KsSSwiSSSSiwSssK.', '..KKcSSSssSSScKK..', '...KsSmwwwwmSsK...', '....KKssmmssKK....'],
    hinten: [...J_OBEN, '.KYYYyuYYYyuYYyuK.', '.KYYyuYYYyuYYyuuK.', 'KYYyuYYYyuYYyyuuK.', '.KYyuYYyyuYyyuuuK.', '..KuuYyyuuyyuuuK..', '...KKuyuuuyuKuuK..', '....KKKssssKKKK...'],
    links: ['....KK...KK..KK...', '...KYKKKYYKKYYK...', '..KYYYYYZYYYYYKKK.', '.KYYYZZYYYYYyYYYyK', '.KYYZZYYYYyYYYYyuK', '..KYYYYYyuYYYYyuK.', '.KYYYYYyuYYYyyyuuK', '.KYYuYYuuYYYyuYyuK', '..KuSuYuSuYyuYYyuK', '..KSSSSSSSsuyYyuuK', '..KSEESSSssSuyyuK.', '..KSiwSSSSsSuyuuK.', '.KSSSSScScSsuyuK..', '..KmwwmSSssKuKK...', '...KSSSssKKK......'],
  },
  rumpf: {
    vorn: ['....KWWssssWXK....', '...KWWWXssXWXXK...', '..KWWVGWWXXWXxxK..', '....KVGWWXXXxK....', '....KVGGGGGggK....', '....KVGddddGgK....', '....KVGdGGdGgK....', '....KVGddddGgK....', '....KVGGGGGGgK....', '....KVGGGGGGgK....'],
    hinten: ['....KWWWWWXXXK....', '...KWWWWWXXXXxK...', '..KWWWWWXXXGGxxK..', '....KWWWXXGGxK....', '....KWWXXGGxxK....', '....KVGGGGGggK....', '....KVGGGGGGgK....', '....KVddGGddgK....', '....KVddGGddgK....', '....KVGGGGGGgK....'],
    links: ['.....KWWWXK.......', '....KWWWXXxK......', '....KWWWXXxxK.....', '....KVGWXXxxK.....', '....KVGGXXxxK.....', '....KVGGGXxxK.....', '....KVGGGGggK.....', '....KVGGGGggK.....', '....KVGGGGggK.....', '....KVGGGGggK.....'],
  },
  teile(a, f, B) { if (a === 'vorn') { B(['..KPP', 'PPpK.'], 13, 7); B(['P', 'P'], 9, 18); } else if (links(a)) B(['pPPPPP'], 8, 8); else if (a === 'hinten') B(['PPK', '.KpK'], 0, 7); else B(['Vg', 'Vg', 'VG'], 5, 15); },
});

// ---------- Noor: klein, zwei Haarknoten mit gelben Spangen, Brille, Rollkragen, langer Mantel, Buch links im Arm ----------
const DUTT = ['.KKKK.', 'KYZYyK', 'KZYyuK', 'KYyyuK', 'KyyuuK', '.KgGK.'];
export const noor = figur({
  name: 'Noor', arm: 'MMMMSS', beine: 'hoch',
  farben: { n: '#481c20', Z: '#c08c84', Y: '#845460', y: '#583448', u: '#341c30', S: '#b06840', s: '#8c4830', i: '#6c3414', m: '#d0585c', g: '#c87c20', G: '#ffd048', M: '#a858a0', N: '#743c80', L: '#c884b8', l: '#48205c', D: '#a86018', p: '#fff0c0', t: '#1c7c80', T: '#40b4a0', V: '#8474b0', O: '#5c4c90' },
  hose: { V: '#8474b0', O: '#5c4c90', o: '#403068', n: '#281c44', Q: '#e06c54', R: '#b43840', r: '#7c1c30' },
  stoffe: { M: ['L', 'M', 'N', 'l'], S: ['S', 'S', 's', 'n'] },
  ohneArm: (a, f, l) => l && a !== 'hinten',
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYZYuuYZYKK...', '..KYZYYyuuYZYyyK..', '.KYZYYyyuuyYYYyuK.', '.KYYYyyuuuuyYYyuK.', '.KYYyyuusSuuyYyuK.', '.KYyyuusSSsuuyyuK.', '.KYyuusSSSSsuuyuK.', '.KyuuGGSSSSGGuuuK.', '.KyuGEEGGGGEEGuuK.', '.KuuGwiGssGiwGuuK.', '..KKsGGSssSGGsKK..', '...KsSSSmmSSSsK...', '....KKssssssKK....'],
    hinten: ['.....KKKKKKKK.....', '...KKYZYuuYZYKK...', '..KYZYYyuuYZYyyK..', '.KYZYYyyuuyYYYyuK.', '.KYYYyyyuuyyYYyuK.', '.KYYyYyyuuyYyYyuK.', '.KYYyYyyuuyYyyuuK.', '.KYyYYyyuuyYyyuuK.', '.KYyYyyyuuyyYyuuK.', '.KyyYyyuuuuyYyuuK.', '.KyyyyyuuuuyyyuuK.', '..KyyyuuuuuuyyuK..', '...KuuuuuuuuuuK...', '....KKKssssKKK....'],
    links: ['.....KKKKKKKK.....', '...KKYYYYYYyyKK...', '..KYYZZYYYyyyyuK..', '..KYZZYYYYyYYyyuK.', '..KYYYYYyyYYYyyuK.', '..KYYyyuuyYYyyyuK.', '..KyuusSuuyYYyyuK.', '..KusSSSSuyYYYyuK.', '..KSGGSSSSuuyyyuK.', '..KGEEGGGGsuyyuuK.', '..KGiwGSSSssuyuuK.', '..nSGGSSSSssuyuK..', '..KmmSSSsssKKKK...', '...KSSSssKKK......'],
  },
  rumpf: {
    vorn: ['....KLGGGGGGNK....', '...KLMGDDDDGNNK...', '..KLMMMGGGDNNNNK..', '....KLMGGGDNNK....', '....KLMGGGDNNK....', '....KLMGGGDNNK....', '....KLMlVOlNNK....', '....KLMlOOlNNK....'],
    hinten: ['....KGGGGGGGDK....', '...KLMMMMMMNNNK...', '..KLLMMMMMMNNNNK..', '....KLMMMMMNNK....', '....KLMMMMMNNK....', '....KllllllllK....', '....KLMMMMMNNK....', '....KLMMMMMNNK....'],
    links: ['.....KGGGGDK......', '....KLMMMMNNK.....', ...Array(6).fill('....KLMMMMNNK.....')],
  },
  rock: {
    vorn: ['...KKLMl..lNNKK...', '...KLppl..lppNK...', '...KLMMl..lMNNK...', '...KLMMl..lMNNK...', '...KLMMl..lMNNK...', '...KlllK..KlllK...'],
    hinten: ['...KKLMMMMMNNKK...', '...KLppMMMMppNK...', '...KLMMMMMMMNNK...', '...KLMMMMMMMNNK...', '...KLMMMMMMMNNK...', '...KllllllllllK...'],
    links: ['....KLMMMMNNK.....', '....KLMpppNNK.....', '....KLMMMMNNK.....', '....KLMMMMNNK.....', '....KLMMMMNNK.....', '....KlllllllK.....'],
    schritt: ['....KLMMMMNNK.....', '....KLMpppNNK.....', '...KLMMMMMMNNK....', '..KLMMMMMMMMNNK...', '..KlllllllllllK...'],
  },
  teile(a, f, B) {
    if (a === 'vorn' || a === 'hinten') { B(DUTT, -1, -2); B(DUTT, 13, -2); } else B(DUTT, 8, -3);
    if (rechts(a)) B(['KKKK', 'KTtp', 'KTtp', 'KTtp', 'KKKK'], 1, 17);
  },
  davor(a, f, B) {
    if (a === 'vorn') B(['KKKKKKNNK', 'KTTtplNNK', 'KTTtplNNK', 'KTTSSMNNK', 'KTtsSNNlK', 'KKKKKKKK.'], 7, 16);
    if (links(a)) B(['......lMMNl', 'KKKKK.lMMNl', 'KTTtpKLMMNl', 'KTTSSMMMNl.', 'KTtsSNNNl..', 'KTTtpKKKK..', 'KKKKK......'], 1, 16);
  },
});
export const GRUPPE = { tarek, ines, jaro, noor };
