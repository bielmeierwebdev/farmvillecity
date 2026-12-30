/** Vierte Gruppe im groben Stil: Amara, Kofi, Nela, Traudl und Egon. Kofi und Nela sind Kinder: kürzere Beine und Arme, Kopf fast so groß wie bei Erwachsenen. */
import { figur, um } from './koerper.mjs';
const mal = (n, r) => Array(n).fill(r), schwung = (f) => [-1, 0, 1, 0][f] ?? 0;
const weht = (B, t, x, y, f, ab = 3) => t.forEach((z, i) => B([z], x + (i >= ab ? schwung(f) : 0), y + i));

// ---------- Amara: lange Flechtzöpfe mit Goldringen, rotes Haartuch mit Schleife links, weißer Kittel, Arzttasche in der linken Hand ----------
const SCHLEIFE = ['.KKKK.', 'KQRRRK', 'RRRrRK', 'KRrKK.', 'KRrK..', '.KK...'], A_OBEN = ['.....KKKKKKKK.....', '...KKyYYYYyyuKK...', '..KyRQQRRRRRRryK..', '.KyRRQRRRRRRRrryK.'];
const FLECHTEN = ['.KYyuYyuYyuYyuYyK.', '.KyYuyYuyYuyYuyYK.'], TASCHE = ['..KK..', 'KKKKKK', 'KPPPpK', 'KPRTpK', 'KppppK', 'KKKKKK'];
export const amara = figur({
  name: 'Amara', arm: 'AAAAASS', ruhig: (l) => l,
  farben: { n: '#401c1c', Z: '#906c78', Y: '#644854', y: '#3c2836', u: '#22141f', S: '#ac6844', s: '#844830', c: '#c05c44', i: '#7c4020', m: '#c0444c', Q: '#ff9070', R: '#f04c40', r: '#a82c3c', G: '#ffd048', A: '#ffffff', C: '#e8e0e4', D: '#b8acc8', L: '#74648c', H: '#40b0a4', h: '#207878', P: '#d88c48', p: '#94522c', T: '#80e0b0', v: '#6c5494' },
  hose: { V: '#9880c0', O: '#6c5494', o: '#483870', n: '#2c2048', Q: '#cc7c48', R: '#a05030', r: '#6c3028' },
  stoffe: { A: ['A', 'C', 'D', 'L'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: [...A_OBEN, '.KRRruuuuuuuurrrK.', '.KryuSSSSSSSSuyrK.', '.KYyuSSSSSSSSuYyK.', '.KyYuuuSSSSuuuyYK.', '.KYyuSSSSSSSSuYyK.', '.KyYSEESSSSEESyYK.', '.KYySwiSSSSiwSYyK.', '.KyYGcSSssSScGyYK.', '.KYyKsSSmmSSsKYyK.', '.KyYKKssssssKKyYK.'],
    hinten: [...A_OBEN, '.KRRrYyYyYyYyrrrK.', ...[0, 1, 0, 1, 0, 1, 0, 1, 0].map((i) => FLECHTEN[i])],
    links: ['.....KKKKKKKK.....', '...KKyYYYYYyyKK...', '..KRQQRRRRRRyyuK..', '..KRQRRRRRRRRryuK.', '..KrrrrrRRRRRrryK.', '..KuuuuuurRRRrYyK.', '..KSSSSSuyurrYuyK.', '..KuuuSSuYyuYyuyK.', '..KSSSSSuyYuyYuyK.', '..KSEESSuYyuYyuyK.', '..KSiwSSuyYuyYuyK.', '..nSSScGuYyuYyuyK.', '..KmmSSsuyYuyYuyK.', '...KSSsKuYyuYyuyK.'],
  },
  rumpf: {
    vorn: ['....KCChhhhDDK....', '...KACCHHHHDDDK...', '..KAACCHHHHDDDDK..', ...mal(3, '....KACHHHhCDK....'), '....KACvvvvCDK....', ...mal(2, '....KACLvvLCDK....')],
    hinten: ['....KCCCCCCDDK....', '...KACCCCCCDDDK...', '..KAACCCCCCDDDDK..', ...mal(2, '....KACCCCCDDK....'), '....KLLLLLLLLK....', ...mal(3, '....KACCCLCDDK....')],
    links: ['.....KCCCCDK......', '....KHCCCCDDK.....', '....KHCCCCDDK.....', ...mal(6, '....KACCCCDDK.....')],
  },
  rock: {
    vorn: ['...KKACL..LCDKK...', '....KACL..LCDK....', ...mal(2, '...KAACL..LCDDK...'), '...KLLLK..KLLLK...'], hinten: ['...KKACCCLCDDKK...', '....KACCCLCDDK....', ...mal(2, '...KAACCCLCDDDK...'), '...KLLLLLKLLLLK...'],
    links: [...mal(4, '....KACCCCDDK.....'), '....KLLLLLLLK.....'], schritt: [...mal(2, '....KACCCCDDK.....'), '...KAACCCCCDDK....', '..KAACCCCCCCDDK...', '..KLLLLLLLLLLLK...'],
  },
  teile(a, f, B) {
    if (a === 'vorn') B(SCHLEIFE, 15, 2); else if (a === 'links') B(['.KKK.', 'KQRRK', 'KRRRK', 'KrKrK', '.K.K.'], 11, 4);
    if (a === 'links' || a === 'rechts') weht(B, ['KyYuyYuK', 'KYyuYyuK', 'KyYuyYuK', 'KYyuYyuK', 'KGGuGGuK', 'KYyuYyuK', '.KK.KKK.'], 9, 14, f);
    if (a === 'rechts') B(['KKK', 'KPP', 'KPR', 'Kpp', 'KKK'], 2, 22);
  },
  davor(a, f, B) {
    const Z = ['KYyK', 'KyYK', 'KYyK', 'KyYK', 'KGGK', 'KYyK', '.KK.'];
    if (a === 'vorn') { B(TASCHE, 12, 22); weht(B, Z, 1, 14, f, 9); weht(B, Z, 13, 14, f, 9); }
    if (a === 'hinten') { B(TASCHE, 0, 22); B([1, 0, 1, 0].map((i) => FLECHTEN[i]), 0, 14); B(['.KGGuGGuGGuGGuGGK.', '.KyYuyYuyYuyYuyYK.', '..KKKKKKKKKKKKKK..'], 0, 18); B(um(SCHLEIFE), -3, 2); }
    if (a === 'links') B(TASCHE, 6, 22);
  },
});

// ---------- Kofi, 10: kurzes krauses Haar, abstehende Ohren, oranges Shirt, Lupe um den Hals, großer grüner Rucksack, blaue Turnschuhe ----------
const K_OBEN = ['.....KKKKKKKK.....', '...KKyYyYyYyuKK...', '..KyYyZyYyZyYyuK..', '..KYyYyYyYyYyYuK..', '..KyYuyuYyuyuyuK..'];
export const kofi = figur({
  name: 'Kofi', arm: 'AASSS', beine: 'knie', klein: 1,
  farben: { n: '#4c2020', Z: '#806474', Y: '#54404e', y: '#362834', u: '#20141f', S: '#bc744c', s: '#8c4c34', c: '#d86c4c', i: '#7c4020', m: '#a43c40', H: '#ffd070', A: '#ff9c38', a: '#e0681c', l: '#7c2c18', G: '#80c868', g: '#48945c', d: '#285c40', P: '#e09848', T: '#80d8f0', V: '#c4b098', O: '#988474', o: '#6c5c5c' },
  hose: { V: '#c4b098', O: '#988474', o: '#6c5c5c', n: '#3c3038', 1: '#bc744c', 2: '#8c4c34', 3: '#ffffff', 4: '#c8c4dc', Q: '#98c8f8', R: '#4c80d0', r: '#2c4c94' },
  stoffe: { A: ['H', 'A', 'a', 'l'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: [...K_OBEN, '..KuuSSSSSSSSuuK..', '..KuSuuSSSSuuSuK..', '.KKuSSSSSSSSSSuKK.', '.KsSSEESSSSEESSsK.', '.KsSSwiSSSSiwSSsK.', '..KKcSSSssSSScKK..', '...KsSmwwwwmSsK...', '....KKssmmssKK....'],
    hinten: [...K_OBEN, '..KYyYuYyYyuYyuK..', '..KyYyYyuYyYyuuK..', '..KYuYyYyYuYyYuK..', '.KsYyuYyYyuYyuusK.', '.KsyYyYuyYyYyuusK.', '..KuYyuYyuYyuuuK..', '...KuuuuuuuuuuK...', '....KKssssssKK....'],
    links: ['.....KKKKKKKK.....', '...KKyYyYyYyuKK...', '..KyYyZyYyZyYyuK..', '..KYyYyYyYyYyYyuK.', '..KuuuuyYyYyYyyuK.', '..KSSSSuyYyYyYyuK.', '..KuuSSSuyYyYyuuK.', '..KSSSSSSusSyYuuK.', '..KSEESSSSsSuyuK..', '..KSiwSSSSssuuuK..', '..nSSSScSSssuKK...', '..KmwmSSSssKK.....', '...KSSSssKK.......'],
  },
  rumpf: {
    vorn: ['....KGAssssAGK....', '...KHGAAssAAGaK...', '..KHAGPAAAAPGaaK..', '....KGAPwTPAgK....', '....KGAATTAAgK....', '....KHAAAAAaaK....', '....KVOOOOOOoK....'],
    hinten: ['....KHAAAAAaaK....', '...KHAAAAAAAaaK...', '..KHHAAAAAAAaaaK..', ...mal(3, '....KHAAAAAaaK....'), '....KVOOOOOOoK....'],
    links: ['.....KAAAaK.......', '....KHAAGaaK......', '....KPAAGAaaK.....', '....KTTAGAaaK.....', '....KTAAGAaaK.....', '....KHAAAAaaK.....', '....KVOOOOOoK.....'],
  },
  teile(a, f, B) { if (a === 'links' || a === 'rechts') B(['.KKKK..', 'KGGGgK.', 'KPGGggK', 'KGGGggK', 'KgggggK', 'KGGGgdK', 'KGGggdK', 'KdddddK', '.KKKKK.'], 10, 14); },
  davor(a, f, B) { if (a === 'hinten') B(['..KKKKKKKK..', '.KGGGGGGggK.', 'KGPGGGGGPggK', 'KGPGGGGGPggK', 'KGggggggggdK', 'KGgGGGGGgdgK', 'KGgGGGGggdgK', 'KgddddddddgK', '.KKKKKKKKKK.'], 3, 14); },
});

// ---------- Nela, 7, die Kleinste: zwei Zöpfe mit Gänseblümchen, Blick an dir vorbei, gelbes Shirt, pinke Latzhose, violette Gummistiefel ----------
const N_ZOPF = ['.KwwK.', 'KwwwwK', 'wwGGww', 'KwwwwK', '.KwwK.', '.KyYK.', '.KYuK.', '.KFFK.', '.KyuK.', '..KK..'];
export const nela = figur({
  name: 'Nela', arm: 'AASSS', beine: 'hoch', klein: 2,
  farben: { n: '#542420', Z: '#987880', Y: '#68505c', y: '#44303e', u: '#281a26', S: '#c88058', s: '#985038', c: '#ec7c64', i: '#7c4020', m: '#a8444c', G: '#ffc838', H: '#fff8b4', A: '#ffe060', a: '#e0a030', l: '#8c5424', L: '#ffcce0', F: '#ff8cc0', f: '#e0508c' },
  hose: { V: '#ffcce0', O: '#ff8cc0', o: '#e0508c', n: '#7c2454', Q: '#cca8f4', R: '#8c5ccc', r: '#5c3494' },
  stoffe: { A: ['H', 'A', 'a', 'l'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYYYuuYYyKK...', '..KYYZYyuuYZYyyK..', '..KYZYyyuuyYZYyK..', '.KYYZyyuSSuyYYyuK.', '.KYYyyuSSSSuyYyuK.', '.KYyyuSSSSSSuyyuK.', '.KyyuSSSSSSSSuyuK.', '.KyuSEESSSSEESuyK.', '.KyuSiwSSSSiwSuyK.', '..KuccSSssSSccuK..', '..KKKsSSmmSSsKKK..', '....KKssssssKK....'],
    hinten: ['.....KKKKKKKK.....', '...KKYYYuuYYyKK...', '..KYYZYyuuYZYyyK..', '..KYZYyyuuyYZYyK..', '.KYYZyyuuuyYYyyuK.', '.KYYyYyyuuyYyYyuK.', '.KYyYYyyuuyYYyyuK.', '.KyYYyyuuuuyYYyuK.', '.KyYyyuuuuuuyYyuK.', '.KyyyuuuuuuuuyyuK.', '..KyuuuKKKKuuuyK..', '...KKKssssssKKK...', '....KKssssssKK....'],
    links: ['.....KKKKKKKK.....', '...KKYYYYYyyuKK...', '..KYYZZYYYYyyyuK..', '..KYZZYYyYYYYyyuK.', '..KYYYyuuyYYYYyuK.', '..KYyusSSuyYYYyuK.', '..KyusSSSSuyYYyuK.', '..KusSSSSSuyYyyuK.', '..KSEESSSSuyyyuK..', '..KSiwSSSSuyyuuK..', '..nSSSccSsuuuuK...', '..KSmSSSssKKKK....', '...KSSSssKK.......'],
  },
  rumpf: {
    vorn: ['....KFAssssAfK....', '...KHFAAAAAAfaK...', '..KHAFFFFFFFfaaK..', '....KLFFGGFFfK....', ...mal(2, '....KLFFFFFFfK....')],
    hinten: ['....KAAAAAAaaK....', '...KHFAAAAAAfaK...', '..KHAAFAAAAfAaaK..', ...mal(3, '....KLFFFFFFfK....')],
    links: ['.....KAAAaK.......', '....KLAAAaaK......', '....KLFAAAaaK.....', ...mal(3, '....KLFFFFffK.....')],
  },
  davor(a, f, B) { if (a === 'vorn' || a === 'hinten') { weht(B, N_ZOPF, -2, 8, f < 0 ? f : [2, 1, 1, 1][f], 4); weht(B, N_ZOPF, 14, 8, f < 0 ? f : [1, 1, 0, 1][f], 4); } else weht(B, N_ZOPF, 10, 7, f, 4); },
});

// ---------- Traudl: kräftig, blonder Zopfkranz, rote Wangen, weiße Bluse, grünes Mieder, rote Schürze, Kochlöffel rechts ----------
const KRANZ = ['.....KKKKKKKK.....', '...KKZYuZYuZYKK...', '..KZYuZYYuZYYuyK..', '.KZYuYYyuYYyuYyuK.', '.KuyuyuyuyuyuyuuK.', '.KyYZYYZYYZYYyyuK.'];
export const traudl = figur({
  name: 'Traudl', arm: 'wwwwSS', breit: 1, kraeftig: true,
  farben: { n: '#a04430', Z: '#fff4b0', Y: '#fcd460', y: '#d89834', u: '#905828', S: '#ffd4b0', s: '#f0a078', c: '#ff7c70', i: '#7c4c70', m: '#cc3044', G: '#ffd048', X: '#d4cce0', x: '#8c80a4', L: '#80cc98', T: '#409470', t: '#2c6850', D: '#183c3c', Q: '#ff7058', R: '#e03440', r: '#a01c34', P: '#e8b070', p: '#a86838' },
  hose: { V: '#ffffff', O: '#f4f0f8', o: '#ccc4dc', n: '#8c80a4', Q: '#947070', R: '#604450', r: '#3c2834' },
  stoffe: { w: ['w', 'w', 'X', 'x'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: [...KRANZ, '.KYYyYyYYyYyYyyuK.', '.KYyuSsSSSsSuYyuK.', '.KyuSSSSSSuuSuyuK.', '.KuuSuuSSSSSSSuuK.', '.KsuSEESSSSEESusK.', '.KsSSwiSSSSiwSssK.', '..KGccSSssSSccGK..', '...KsSmwwwwmSsK...', '....KKssmmssKK....'],
    hinten: [...KRANZ, ...mal(4, '.KYYZYYyYYyZYyyuK.'), ...mal(2, '.KsYZYYyYYyZYyusK.'), '..KYyYYyYyyYyyuK..', '...KuyyuyyuyyuK...', '....KKssssssKK....'],
    links: ['.....KKKKKKKK.....', '...KKZYuZYuZKK....', '..KZYuZYYuZYYuKK..', '..KYuYYyuYYyuYyuK.', '..KuyuyuyuyuyuyuK.', '..KYYZYYYyuYYyyuK.', '..KYyyYYZYYuYYyuK.', '..KusSSuYYZYuYyuK.', '..KuuSSSuYYyuYyuK.', '..KSSSSSSusSyYyuK.', '..KSEESSSSsSyyuK..', '..KSiwSSSSssyuuK..', '..nSSSccSsGuKK....', '..KmwwSSSssKK.....', '...KsSSSssKK......'],
  },
  rumpf: {
    vorn: ['....KwwssssXXK....', '..KKwwwsssXXXXKK..', '.KwwwLwwwwXTXXXXK.', ...mal(2, '...KwLTTGTTTtXK...'), '...KrrrrrrrrrrK...', ...mal(2, '...KLQRRRRRRrtK...')],
    hinten: ['....KwwwwwXXXK....', '..KKwwwwwwXXXXKK..', '.KwwwLTTTTTtXXXXK.', ...mal(2, '...KwLTTTTTTtXK...'), '...KrrrRQRRrrrK...', '...KLTTRrRrTttK...', '...KLTTRTTrTttK...'],
    links: ['....KwwwwXK.......', '...KwwwwwXXK......', ...mal(3, '...KTLwwwXXXK.....'), '...KrrrrrrrrK.....', ...mal(2, '...KQRLTTTttK.....')],
  },
  rock: {
    vorn: [...mal(4, '..KLLQRRRRRRRrtK..'), '..KLLTTTTTTTtttK..', '..KDDDDDDDDDDDDK..'], hinten: [...mal(5, '..KLLTTTTTTTtttK..'), '..KDDDDDDDDDDDDK..'],
    links: [...mal(4, '...KQRLTTTTttK....'), '...KLLTTTTTttK....', '...KDDDDDDDDDK....'], schritt: [...mal(2, '...KQRLTTTTttK....'), '..KQRLTTTTTTttK...', '..KLLTTTTTTTttK...', '..KDDDDDDDDDDDK...'],
  },
  teile(a, f, B) { if (a === 'vorn') B(['KPK', 'KPK', 'KpK', 'KpK'], 4, 15); if (a === 'rechts') B(['PP', 'PP', '.p', '.p'], 4, 16); },
});

// ---------- Egon: leicht gebeugt, Hut mit Grubenlampe, Narbe über dem linken Auge, langer gebundener Bart, rotes Hemd, geflickte Latzhose ----------
export const egon = figur({
  name: 'Egon', arm: 'RRRRSSS', beine: 'hoch',
  farben: { n: '#803428', Z: '#e4e4f0', Y: '#acacc0', y: '#7c7c94', u: '#545068', S: '#f0b484', s: '#c07c54', c: '#dc6c54', f: '#ffe4cc', i: '#5c7480', m: '#8c3c40', L: '#c89468', B: '#94604c', b: '#64403c', D: '#3c2028', G: '#ffd048', W: '#fffce0', Q: '#f08468', R: '#cc4c40', r: '#8c2c38', l: '#4c1828', V: '#9cb0d0', O: '#7084ac', o: '#4c5880', P: '#d08848', p: '#8c4c2c', A: '#f0b850', a: '#b07434' },
  hose: { V: '#9cb0d0', O: '#7084ac', o: '#4c5880', n: '#283050', Q: '#906464', R: '#5c3c44', r: '#3c2430' },
  stoffe: { R: ['Q', 'R', 'r', 'l'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: ['.....KKK..KKK.....', '....KLBBKKBBbK....', '...KLBBKGGKBBbK...', ...mal(2, '...KLBKGWWGKBbK...'), '..KDDDDKGGKDDDDK..', 'KLLLBBBBBBBBBBbbbK', '.KKKKKKKKKKKKKKKK.', '.KYuZZZSSSSZZfyuK.', '.KYuSEESSSSEEfyuK.', '.KsuSwiSssSiwSusK.', '.KsYssSSssSSssYsK.', '..KYZZYZZZZYZZyK..', '..KYZYZZmmZYZYuK..', '...KYZYZYZYZyuK...'],
    hinten: ['.....KKK..KKK.....', '....KLBBKKBBbK....', ...mal(3, '...KLBBBBBBBbbK...'), '..KDDDDDDDDDDDDK..', 'KLLLBBBBBBBBBBbbbK', '.KKKKKKKKKKKKKKKK.', ...mal(2, '.KYZYYZYYZYYZyyuK.'), ...mal(2, '.KsZYYZYYZYYZyusK.'), '..KYZYYZYYZYyyuK..', '..KyYyYyYyYyyuuK..', '...KKuyuyuyuuKK...'],
    links: ['.....KKK..KKK.....', '....KLBBKKBBbK....', '.KKKLBBBBBBBbbK...', 'KGGKLBBBBBBBbbK...', 'KWGKLBBBBBBBbbK...', '.KKKDDDDDDDDDDDK..', 'KLLLBBBBBBBBBBbbK.', 'KKKKKKKKKKKKKKKKK.', '..KZZSSSuYZYyuK...', '..KEESSSuYZYyuK...', '..KiwSSSYssYyuK...', '.nSSSScSYssYyuK...', '..KZZZYZZYYyuK....', '..KYmZYZYYyuK.....', '..KYZYZYZyuK......'],
  },
  rumpf: {
    vorn: ['....KQRRRRRRrK....', '...KQVRRRRRRorK...', '..KQRVOOOOOOorrK..', ...mal(3, '....KVOOOOOOoK....'), '....KppppppppK....', '....KVOOOOOOoK....'],
    hinten: ['....KQRRRRRRrK....', '...KQRVRRRRoRrK...', '..KQRRRVRRoRrrrK..', '....KRRVOOoRrK....', ...mal(2, '....KVOOOOOOoK....'), '....KppppppppK....', '....KVOOOOOOoK....'],
    links: ['.....KRRRrK.......', '....KVRRRrrK......', '....KVRRRrrrK.....', ...mal(3, '....KVOOOOooK.....'), '....KpppppppK.....', '....KVOOOOooK.....'],
  },
  davor(a, f, B) {
    if (a === 'vorn') B(['....KYZYZYZyuK....', '.....KYZYZYuK.....', '.....KYYZYyuK.....', '......KYZyuK......', '......KPPppK......', '.......KYyK.......', '........KK........'], 0, 14);
    else if (a !== 'hinten') B(['..KYZYZYyuK.......', '..KYZYYyuK........', '..KYZYyuK.........', '...KPPpK..........', '...KYyK...........', '....KK............'], 0, 14);
    if (a === 'vorn') B(['AA', 'Aa', 'aa'], 10, 23); else if (a === 'links') B(['AA', 'Aa', 'aa'], 5, 24); else if (a === 'hinten') B(['AA', 'Aa'], 10, 24);
  },
});
export const GRUPPE = { amara, kofi, nela, traudl, egon };
