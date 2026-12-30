/** Dritte Gruppe im groben Stil: Adele, Henk, Rosalie, Gustav und Gundula. */
import { figur } from './koerper.mjs';
const mal = (n, r) => Array(n).fill(r), vornOderHinten = (a) => a === 'vorn' || a === 'hinten';

// ---------- Adele: grauer Haarknoten, eine Braue hoch, roter Blazer mit Amtskette, dunkler Rock, grüne Gummistiefel ----------
const KNOTEN = ['.KKKK.', 'KYZYyK', 'KZYyuK', 'KYyyuK', '.KuuK.'];
export const adele = figur({
  name: 'Adele', arm: 'RRRRRSS',
  farben: { n: '#94483c', Z: '#ffffff', Y: '#d8d4e4', y: '#a49cb4', u: '#645c78', S: '#ffd4b4', s: '#e8a488', b: '#40344c', i: '#48849c', m: '#c03448', Q: '#ff7058', R: '#dc2c3c', r: '#981c34', l: '#500c24', X: '#ccc4d4', G: '#ffd048', D: '#8480ac', d: '#58547c', e: '#3c385c' },
  hose: { V: '#94e868', O: '#48b454', o: '#2c7c48', n: '#1c4c38', Q: '#94e868', R: '#48b454', r: '#2c7c48' },
  stoffe: { R: ['Q', 'R', 'r', 'l'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: ['.....KKKKKKKK.....', '...KKYYZyyZYYKK...', '..KYYZYyuuyZYYyK..', '..KYZYyussuyYZyK..', '.KYYZyusSSsuyZYyK.', '.KYZyusSssSsuyZyK.', '.KYYusSSSSSSsuyyK.', '.KYyuSSSSSSbbuyuK.', '.KyuSbbSSSSSSSuyK.', '.KsusEESSSSEEsusK.', '.KsSSwiSSSSiwSssK.', '..KwSSsSssSsSSwK..', '...KsSSmmmsSSsK...', '....KKssssssKK....'],
    hinten: ['.....KKKKKKKK.....', '...KKYYZyyZYYKK...', '..KYYZYyuuyZYYyK..', '..KYZYYyuuyYZYyK..', ...mal(4, '.KYYZYYyuuyYZYyuK.'), '.KYYZYyyuuyYYyyuK.', '.KyYYYyyuuyYyyuuK.', '.KsyYYyuuuuyyuusK.', '..KwyyuuuuuuuuwK..', '...KKuussssuuKK...', '....KKssssssKK....'],
    links: ['.....KKKKKKKK.....', '...KKYYZYYYyyKK...', '..KYYZZYYYYYyyuK..', '..KYZZYYyYYYYyyuK.', '..KYZYyyYYZYYyyuK.', '..KYyusSuYYZYyyuK.', '..KusSSSsuYYYyyuK.', '..KSbbSSSSuYyysuK.', '..KSSSSSSSsSsyuuK.', '..KSEESSSSSssyuuK.', '..KSiwSSsSuwyuuK..', '..nSSSSSsSsuuuK...', '..KmmSSSssKKKK....', '...KSSSssKK.......'],
  },
  rumpf: {
    vorn: ['....KXwwwwwwXK....', '...KQRwwwwXXRrK...', '..KQRRGwwXGRRrrK..', '....KQRGwGRrrK....', '....KQRRGRRrrK....', ...mal(2, '....KQRRlRRrrK....'), '....KllllllllK....', '....KDddddddeK....'],
    hinten: ['....KXwwwwwwXK....', '...KQGGRRRRGGrK...', '..KQRRRGGGGRrrrK..', ...mal(4, '....KQRRlRRrrK....'), '....KllllllllK....', '....KDddddddeK....'],
    links: ['.....KwwwXK.......', '....KwwRRRrK......', '....KGQRRRRrK.....', ...mal(4, '....KQRRRRRrK.....'), '....KlllllllK.....', '....KDddddeeK.....'],
  },
  rock: { vorn: ['...KKDdddddeeKK...', ...mal(3, '....KDdddddeeK....'), '....KKKKKKKKKK....'], hinten: ['...KKDdddddeeKK...', ...mal(3, '....KDdddddeeK....'), '....KKKKKKKKKK....'], links: [...mal(4, '....KDddddeeK.....'), '....KKKKKKKKK.....'], schritt: [...mal(2, '....KDddddeeK.....'), '...KDddddddeeK....', '...KKKKKKKKKKK....'] },
  teile(a, f, B) { B(KNOTEN, vornOderHinten(a) ? 6 : 9, -2); },
});

// ---------- Henk: breit, weißer Rauschebart, Kapitänsmütze mit Anker, Pfeife, cremefarbener Strickpullover ----------
const H_MUETZE = ['.....KKKKKKKK.....', '...KKLLBBBBBbKK...'], H_HAAR = '.KYZYYZYYZYYZYyuK.';
export const henk = figur({
  name: 'Henk', arm: 'XXXXXSS', breit: 1, kraeftig: true, beine: 'hoch',
  farben: { n: '#94402c', Z: '#ffffff', Y: '#e4e8f4', y: '#b4bcd4', u: '#7880a4', S: '#ffc088', s: '#e08c5c', c: '#f07450', i: '#2c8ca4', m: '#a84440', L: '#7098dc', B: '#3c5cac', b: '#283c80', D: '#141c48', k: '#40344c', G: '#ffd048', W: '#fff8dc', X: '#f0dcb0', x: '#ccaa80', l: '#8c6850', P: '#d08048', p: '#8c4028', V: '#7490c4', O: '#4c689c', o: '#34487c' },
  hose: { V: '#7490c4', O: '#4c689c', o: '#34487c', n: '#1c2850', Q: '#906464', R: '#5c3c44', r: '#3c2430' },
  stoffe: { X: ['W', 'X', 'x', 'l'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: [H_MUETZE[0], '...KKLLBGGBBbKK...', '..KLLBGBGGBGBbbK..', '.KLBBBBGGGGBBBbbK.', '.KBBBBBBBBBBBBbbK.', '.KDGGGGGGGGGGGGDK.', '..KkkkkkkkkkkkkK..', '.KyKKKKKKKKKKKKyK.', '.KYyZZZSSSSZZZyuK.', '.KsySEESSSSEESysK.', '.KsYSwiSssSiwSysK.', '..KYccSssssSccuK..', '..KYZZZYZZYZZYuK..', '..KYZYZZmmZZYZyK..', '...KYZYZZZZYZyK...'],
    hinten: [...H_MUETZE, '..KLLBBBBBBBBbbK..', '.KLBBBBBBBBBBBbbK.', '.KBBBBBBBBBBBBbbK.', '.KDGGGGGGGGGGGGDK.', '.KDDDDDDDDDDDDDDK.', ...mal(4, H_HAAR), '.KsYZYYZYYYZYyusK.', '..KYZYYZYYYZyyuK..', '..KyYyYYyYYyYyuK..', '...KKyuyyuyyuKK...'],
    links: ['......KKKKKKKK....', '....KKLLBBBBbbK...', '...KLLBBBBBBBbbK..', '...KLBBBBBBBBBbbK.', '...KBBBBBBBBBBbbK.', '...KGGGGGGGGGGGDK.', 'KKkkkkkkkkDDDDDDK.', '.KKKKKKKKYZYYYyuK.', '...KZZSSSyZYYYyuK.', '..KSEESSSYZsSYyuK.', '..KSiwSScYZssYyuK.', '.nSScSScSYZYYyuK..', '..KZZZZYZZYYyuK...', '..KYmZZYZYYyuK....', '..KYZZYZYyyuK.....'],
  },
  rumpf: {
    vorn: ['....KWWXXXXxxK....', '..KKWWWXXXXXxxKK..', '.KWWWWXXXXXXxxxxK.', '...KWWXXXXXXxxK...', '...KWXWXxXWXxxK...', '...KWWXXXXXXxxK...', '...KWWXXXXXXxxK...', '...KxWxWxWxWxxK...', '....KVOOOOOOoK....'],
    hinten: ['....KWWXXXXxxK....', '..KKWWWXXXXXxxKK..', '.KWWWWXXXXXXxxxxK.', ...mal(4, '...KWWXXXXXXxxK...'), '...KxWxWxWxWxxK...', '....KVOOOOOOoK....'],
    links: ['....KWWXXXxK......', '...KWWXXXXxxK.....', ...mal(5, '...KWWXXXXxxxK....'), '...KxWxWxWxWxK....', '....KVOOOOOoK.....'],
  },
  davor(a, f, B) {
    if (a === 'vorn') { B(['....KYZYZZYyuK....', '.....KyZYYyuK.....', '......KKKKKK......'], 0, 14); B(['KKK...', 'KPpKKK', 'KPpppp', '.KKKKK'], 2, 10); }
    else if (a !== 'hinten') { B(['..KYZYZYyuK.......', '...KyYYyuK........', '....KKKK..........'], 0, 14); B(['KKK..', 'KPpK.', 'KPppp', '.KKK.'], -2, 11); }
  },
});

// ---------- Rosalie: klein und rundlich, kastanienbrauner Bob mit rotem Band, Zahnlücke, grünes Kleid, gelbe Schürze mit Schlüsseln ----------
const R_BAND = ['.....KKKKKKKK.....', '...KKYYZZYYyyKK...', '..KYRQQRRRRRRryK..', '.KYRQRRRRRRRRRryK.'];
export const rosalie = figur({
  name: 'Rosalie', arm: 'TTTTSS', breit: 1,
  farben: { n: '#94402c', Z: '#f09c60', Y: '#bc5830', y: '#8c3828', u: '#541c24', Q: '#ff8068', R: '#e83440', r: '#a01c34', S: '#ffd0a0', s: '#ec9c70', c: '#ff8c78', i: '#8c9428', m: '#c03448', L: '#7cc8a4', T: '#409480', t: '#2c6860', D: '#183c44', H: '#fff4a4', A: '#ffd048', a: '#e8a028', X: '#e0ccb0', e: '#dce4f0' },
  hose: { V: '#ffd0a0', O: '#ffd0a0', o: '#ec9c70', n: '#94402c', Q: '#cc7c48', R: '#a05030', r: '#6c3028' },
  stoffe: { T: ['L', 'T', 't', 'D'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: [...R_BAND, '.KYRRYYZZZYyyyRrK.', '.KYRYYZZYYYyuuRyK.', '.KYRYYYYYyuSSSuyK.', '.KYYYYYyuSSSSSuyK.', '.KYYYyuSSSSSSSuyK.', '.KYYyEESSSSEESuyK.', '.KYYywiSSSSiwSuyK.', '.KYYccSSssSSccuyK.', '.KYyusSmwwmSsuuyK.', '..KKuKKssssKKuKK..'],
    hinten: [...R_BAND, '.KYRYYZYYYYyyyRyK.', '.KYYYYZYYyYYyyyuK.', ...mal(2, '.KYYZYYyYYYyYyyuK.'), '.KYZYYyYYZYyYyyuK.', '.KYZYYyYZYYyYyyuK.', '.KYYYyYYZYyYyyuuK.', '.KYYyYYyYYyYyyuuK.', '.KyyYyyuyyuyyuuuK.', '..KKuuKuuuuKuuKK..'],
    links: ['.....KKKKKKKK.....', '...KKYYYRQyyyKK...', '..KYYZZYRQRyyyuK..', '..KYZZYYRQRYYyyuK.', '..KYZYYyRRRYYYyuK.', '..KYYYyuRRrYZYyuK.', '..KYyusSYRrYZYyuK.', '..KyuSSSYRrYZYyuK.', '..KuSSSSYyYYYYyuK.', '..KSEESSYyYYyYyuK.', '..KSiwSSYYyYyYyuK.', '..nSSScSuYyYyYyuK.', '..KmwSSsuyuyyuyuK.', '...KSSSsKuKuuKKK..'],
  },
  rumpf: {
    vorn: ['....KwwssssXXK....', '..KKLwwwXXXXTtKK..', '.KLLLHAAAAAaTtttK.', '...KLHAAAAAaetK...', '...KLHAAAAAaeeK...', '...KaaaaaaaaaaK...', ...mal(2, '...KHAAAAAAAaaK...')],
    hinten: ['....KwwwwwXXXK....', '..KKLTTTTTTTTtKK..', '.KLLLATTTTATTtttK.', '...KLTATTATTttK...', '...KLTTAATTTttK...', '...KAAAAAAAAaaK...', '...KLTAaaATTttK...', '...KLTATTaTTttK...'],
    links: ['....KwwwwXK.......', '...KwwLTTTtK......', ...mal(3, '...KHALTTTttK.....'), '...KaaAAAAaaK.....', ...mal(2, '...KHALTTTttK.....')],
  },
  rock: {
    vorn: [...mal(3, '..KLHAAAAAAAaatK..'), '..KLHaaaaaaaaatK..', '..KLTTTTTTTTtttK..', '..KDDDDDDDDDDDDK..'], hinten: [...mal(5, '..KLLTTTTTTTtttK..'), '..KDDDDDDDDDDDDK..'],
    links: [...mal(4, '...KHALTTTTttK....'), '...KLLTTTTTttK....', '...KDDDDDDDDDK....'], schritt: [...mal(2, '...KHALTTTTttK....'), '..KHALTTTTTTttK...', '..KLLTTTTTTTttK...', '..KDDDDDDDDDDDK...'],
  },
});

// ---------- Gustav: groß und schwer, hohe Bäckermütze, Schnauzer, Bartschatten, gestreiftes Hemd, lange weiße Schürze, Brötchen rechts ----------
const G_MUETZE = ['...KKKKKKKKKKKK...', ...mal(2, '..KwwwwXwwwXwXXK..'), '...KwwwXwwwXXXK...', '...KXXXXXXXXxxK...', '...KwwwwwwwwXXK...'];
export const gustav = figur({
  name: 'Gustav', arm: 'hhhhSSS', breit: 1, kraeftig: true,
  farben: { n: '#8c402c', Y: '#947058', y: '#745444', u: '#4c3430', S: '#ffc898', s: '#e09868', b: '#d8a07c', i: '#7c4c28', m: '#a84440', X: '#dcd4e0', x: '#a898ac', H: '#d0ecf8', h: '#94c4e4', j: '#6494c0', l: '#2c4878', P: '#ffd884', p: '#ec9c40', q: '#b0602c', V: '#a88068', O: '#805c50', o: '#583c3c' },
  hose: { V: '#a88068', O: '#805c50', o: '#583c3c', n: '#38242c', Q: '#8c6464', R: '#5c3c48', r: '#382430' },
  stoffe: { h: ['H', 'h', 'j', 'l'], S: ['S', 'S', 's', 'n'] },
  ohneArm: (a, f, l) => !l && (a === 'vorn' || a === 'rechts'),
  kopf: {
    vorn: [...G_MUETZE, '..KuuSSSSSSSSuuK..', '..KYuSSSSSSSSuuK..', '..KuSYwYSSYwYSuK..', '.KsuSEESSSSEESusK.', '.KsSSwiSssSiwSssK.', '.KsSSSSssssSSSssK.', '..KsYYYYuuYYYYsK..', '..KbYubbmmbbuYbK..', '...KKbbbbbbbbKK...'],
    hinten: [...G_MUETZE, '..KYuYYuYYuYYuuK..', ...mal(2, '..KYyYYyYYyYyuuK..'), ...mal(3, '.KsYyYYyYYyYyuusK.'), '..KsuyuyyuyyuusK..', '...KssssssssssK...', '...KKssssssssKK...'],
    links: ['..KKKKKKKKKKKKK...', ...mal(2, '.KwwwwXwwwwXwXXK..'), '..KwwwXwwwwXXXK...', '...KXXXXXXXxxK....', '...KwwwwwwwXXK....', '..KSSSSSsuYyuuK...', '..KSSSSSSsuYyuK...', '..KYwYSSSsuyyuK...', '..KSEESSSSsSuuK...', '..KSiwSSSSssuuK...', '.nSSSSSSSsssuuK...', '..KYYYYSbssKKK....', '..KuYbbbbssK......', '...KbbbbssKK......'],
  },
  rumpf: {
    vorn: ['....KHhsssshjK....', '..KKHwhHhhhwjjKK..', '.KHHhwwwwwwXjjjjK.', ...mal(3, '...KhwwwwwwXXjK...'), '...KxxxxxxxxxxK...', ...mal(3, '...KwwwwwwwXXXK...')],
    hinten: ['....KHHhhhhjjK....', '..KKHwhhhhhwjjKK..', '.KHHhwhHhHhwjjjjK.', ...mal(3, '...KHhwHhHwhjjK...'), '...KwwwwwwwXXXK...', '...KVOOwXwOOooK...', '...KVOOwOXOOooK...', '...KVOOOOOOOooK...'],
    links: ['....KhhssjK.......', '...KHwhhhjjK......', '...KwwHhhhjjK.....', ...mal(3, '..KwwwHhhhjjK.....'), '..KxxxwwwwXXK.....', ...mal(3, '..KwwwVOOOooK.....')],
  },
  rock: { vorn: [...mal(5, '...KwwwwwwwXXXK...'), '...KxxxxxxxxxxK...'], links: [...mal(5, '..KwwX............'), '..KKKK............'], schritt: [...mal(2, '..KwwX............'), '.KwwwX............', '.KwwX.............', '.KKKK.............'] },
  teile(a, f, B) { if (a === 'links') B(['.KKKK', 'KPPpK', 'KpppK', '.KSSK', '..KK.'], -1, 17); },
  davor(a, f, B) {
    if (a === 'vorn') B(['KHHhjl....', 'KHHhjKKKK.', 'KHHhKPPpqK', 'KHhjKpppqK', 'KHhjSSSsK.', '.KKKKKKK..'], 0, 16);
    if (a === 'rechts') B(['.......lHhjl', '..KKKKlHhjjl', '.KPPpqKHhjl.', '.KpppqhhjjK.', '..KSSSsKKK..', '...KKKK.....'], -1, 16);
  },
});

// ---------- Gundula: kupferblonde Locken, blaue Uniform mit Posthornmütze, Ledertasche links, kurze Hose, Socken ----------
export const gundula = figur({
  name: 'Gundula', arm: 'BBBBBSS', beine: 'knie',
  farben: { n: '#a04430', Z: '#ffe48c', Y: '#fcb048', y: '#e07c2c', u: '#a04c20', S: '#ffd4a8', s: '#f4a478', c: '#ff8c78', i: '#7454b0', m: '#c83448', L: '#80acf0', B: '#4474cc', b: '#2c4c9c', D: '#142058', G: '#ffd048', P: '#d88c48', p: '#94522c', V: '#6c98e4', O: '#4068b8', o: '#2c4488' },
  hose: { V: '#6c98e4', O: '#4068b8', o: '#2c4488', n: '#1c2c60', 1: '#ffd4a8', 2: '#f4a478', 3: '#ffffff', 4: '#c8c4dc', Q: '#dc8c50', R: '#ac5834', r: '#74342c' },
  stoffe: { B: ['L', 'B', 'b', 'D'], S: ['S', 'S', 's', 'n'] },
  kopf: {
    vorn: ['....KKKKKKKKKK....', '...KLLBBBBBBbbK...', '..KLLBBGGGBBBbbK..', '..KLBBBGBGGBBbbK..', '..KGGGGGGGGGGGGK..', '..KDbbbbbbbbbbDK..', '.KYyKKKKKKKKKKyuK.', 'KYZYyYSSSSSyYyYyuK', 'KZYyySSSSSSSSyYyuK', 'KYyYyEESSSSEEyZYuK', 'KyYZywiSSSSiwyYyuK', 'KYZYyccSssSccyYZuK', 'KyYyuSSmwwmSSuyYuK', '.KuuKKsSmmSsKKuuK.'],
    hinten: ['....KKKKKKKKKK....', '...KLLBBBBBBbbK...', '..KLLBBBBBBBBbbK..', '..KLBBBBBBBBBbbK..', '..KGGGGGGGGGGGGK..', '..KYZYyYZYyYYyuK..', '.KYZYyYZYyuYZYyuK.', 'KYZYyuYYyuYZYyuyuK', 'KYZYuYYyuYZYyuYyuK', 'KyuYYyYZYyuYYuYZuK', 'KYyYZYuyYYyuYZYyuK', 'KYyuYZYyuYYyuYyuuK', '.KuYYyuYZYyuYYyuK.', '..KuuKuuyuKuuuKK..'],
    links: ['.....KKKKKKKKK....', '....KLLBBBBBbbK...', '...KLLGBBBBBBbbK..', '...KLBBBBBBBBbbK..', '...KGGGGGGGGGGGK..', '.KKbbbbDyYZYyYyK..', '.KKKKKKyYZYyYZYyK.', '...KSSSyYyuYZYyuuK', '..KSSSSyZYyuYYyuuK', '..KSEESyYyuYZYyuuK', '..KSiwSuYZYyuYYyuK', '.nSSScSsuYyuYZyuK.', '..KmwmSsKuYyuYyuK.', '...KSSSsKKuuKuKK..'],
  },
  rumpf: {
    vorn: ['....KLwwGGwwbK....', '...KLBBwGGwBBbK...', '..KLBPPBwBBBbbbK..', '....KLPPBBBbbK....', '....KLBPPBBbbK....', '....KLBBPPBbbK....', '....KLBBBPPbbK....', '....KDDDDDDPDK....', '....KVOOOOOOoK....'],
    hinten: ['....KLBBBBBBbK....', '...KLGGGGGGGGbK...', '..KLBBBBBBPPbbbK..', '....KLBBBBPPbK....', '....KLBBBPPbbK....', '....KLBBPPBbbK....', '....KLBPPBBbbK....', '....KDPDDDDDDK....', '....KVOOOOOOoK....'],
    links: ['....KwwBBbK.......', '....KwBBBBbbK.....', ...mal(5, '....KLBBBBbbK.....'), '....KDDDDDDDK.....', '....KVOOOOOoK.....'],
  },
  teile(a, f, B) {
    const T = ['KKKKK', 'KwwwK', 'KPPpK', 'KPGpK', 'KpppK', 'KKKKK'], s = [0, 0, 1, 0][f] ?? 0;
    if (a === 'vorn') B(T, 14 + s, 19); else if (a === 'hinten') B(T, -1 - s, 19); else if (a === 'links') B(['KKKKKK', 'KwwwwK', 'KPPPpK', 'KpGGpK', 'KppppK', 'KKKKKK'], 8 + s, 19); else B(['P.....', 'PP....', '.PP...', '..PP..', '...PP.'], 5, 16);
  },
});
export const GRUPPE = { adele, henk, rosalie, gustav, gundula };
