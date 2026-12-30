/** Kleine Wildtiere: Schmetterlinge, Libellen, Vögel, Frösche, Eichhörnchen. Alle schauen nach rechts, links wird im Spiel gespiegelt. Fußpunkt unten in der Mitte. */
import { umriss } from './bauteile.mjs';
import { Blatt } from './leinwand.mjs';
const K = '#1c1020', a = '#ffffff';
const bild = (rows, P, rand = '#24121c') => { const w = Math.max(...rows.map((r) => r.length)), b = new Blatt(w + 2, rows.length + 2).stamp(1, 1, rows, P); return rand ? umriss(b, rand) : b; };
// Schmetterling: Flügel offen, halb, zu. Ohne schwarze Umrandung, sonst bleibt nur ein Klecks.
const FALTER = [['DF...FD', 'FfF.FfF', 'DfaKafD', '.FfKfF.', '.gG.Gg.', '..g.g..'], ['.D...D.', '.FF.FF.', '.fFKFf.', '..fKf..', '..G.G..', '.......'], ['...D...', '..FF...', '..fFK..', '..DfK..', '...G...', '.......']];
const FALTERFARBEN = [{ F: '#fcc83c', f: '#fff08c', D: '#7c3c1c', G: '#f49830', g: '#7c3c1c' }, { F: '#5c9cf0', f: '#b4dcfc', D: '#24346c', G: '#3c70d0', g: '#24346c' }, { F: '#fcf8f0', f: '#fff0c0', D: '#8c7c70', G: '#ecdcc8', g: '#8c7c70' }, { F: '#f07838', f: '#fcc060', D: '#4c1c28', G: '#c84828', g: '#4c1c28' }];
const LIBELLE = [['..c...c...', '...c.cc...', 'BbBbBBbGG.', '...c.cc...', '..c...c...'], ['..........', '..cccccc..', 'BbBbBBbGG.', '..........', '..........']];
// Singvögel: steht, pickt, hüpft, Flügel oben, Flügel unten
const VOGEL = [
  ['.....OOO...', '....OOaKO..', '....OOKKBSS', 'D..OFFBBBs.', 'DDFFFffBBw.', '.DDFffgBww.', '...gwwwww..', '....l.l....'],
  ['...........', '...........', 'D..OFFF....', 'DDFFFffOO..', '.DDFfgOOaK.', '..gwwBOOKKS', '...wwBBBBSs', '....l.l....'],
  ['.....OOO...', '....OOaKO..', '....OOKKBSS', 'D..OFFBBBs.', 'DDFFFffBBw.', '.DDFffgBww.', '..lgwwwww..', '.l..l......'],
  ['...DD......', '...DFD.....', '...DFFDOO..', '....FfOOaK.', 'DD.FFfOOKKS', '.DDFFBBBBs.', '...gwwBBw..', '....wwww...'],
  ['...........', '......OOO..', 'DD...OOaKO.', '.DDFFOOKKBS', '..gFFfBBBs.', '...DFfwBw..', '...DFD.....', '...DD......'],
];
const VOGELFARBEN = {
  spatz: { O: '#a0623c', F: '#b47c4c', f: '#d8a870', g: '#8c5c3c', D: '#5c3c30', B: '#e8d0b0', w: '#f8ecd8', S: '#6c5448', s: '#483834', l: '#c88858' },
  rotkehlchen: { O: '#8c7850', F: '#9c8858', f: '#b8a470', g: '#706040', D: '#584c38', B: '#f07830', w: '#f4ece0', S: '#5c4c44', s: '#40343c', l: '#b07850' },
  blaumeise: { O: '#4c8cdc', F: '#6ca45c', f: '#90c470', g: '#3c74b8', D: '#345ca4', B: '#fff8ec', w: '#fcdc54', S: '#4c4c5c', s: '#343040', l: '#6c7c98' },
};
const MOEWE = [
  ['.........WWW....', '........WWaKW...', '........WWKKSSS.', '........WWWWsSr.', '...ggggGWWWw....', 'KKgggGGGWWWw....', '.KKKggGGGWWw....', '...wWWWWWWw.....', '.....wwwww......', '......l..l......', '......ll.ll.....'],
  ['................', '................', '................', '....gggg........', '...ggggGGWWW....', 'KKgggGGGWWaKW...', '.KKKgGGGWWKKSS..', '...wWWWWwWWWsSS.', '.....wwwww...rS.', '......l..l......', '......ll.ll.....'],
  ['.........WWW....', '........WWaKW...', '........WWKKSSS.', '........WWWWsSr.', '...ggggGWWWw....', 'KKgggGGGWWWw....', '.KKKggGGGWWw....', '...wWWWWWWw.....', '....wwwwww......', '....l....l......', '...ll.....ll....'],
  ['.KK.............', '.KgK............', '..ggG...........', '...gGG...WWW....', '...gGGG.WWaKW...', '....GGGGWWKKSSS.', 'WWWWGGGWWWWWsSr.', '.wWWWWWWWWWw....', '...wwwwwww......', '................', '................'],
  ['................', '................', '................', '.........WWW....', '........WWaKW...', 'WWWWGGGGWWKKSSS.', '.wWgGGGWWWWWsSr.', '..ggGGWWWWWw....', '..gGGwwwww......', '.KggG...........', 'KKK.............'],
];
const MOEWENFARBEN = { W: '#fffcf8', w: '#d8dce8', G: '#b4bcd0', g: '#98a0b8', K: '#2c2838', S: '#fcc03c', s: '#e09028', r: '#e04838', l: '#f0a040', a: '#ffffff' };
const FROSCH = [
  ['.....FF....', '....FaKF...', '..FFFKKFFF.', '.FffFFfffF.', 'FfGfffffww.', 'FgfffgfwwW.', 'gFFggffwww.', '.gg.gg.gg..'],
  ['.....FF....', '....FaKF...', '..FFFKKFFF.', '.FffFFffffF', 'FfGffffWWWW', 'FgfffgWWWWW', 'gFFggfWWWWw', '.gg.gg.www.'],
  ['........FF..', '.......FaKF.', '.....FFFKKFF', '...FFffffffF', '.FFfGffffww.', 'FffffggwwW..', 'gg.gg...gg..', 'g........g..'],
];
const FROSCHFARBEN = { F: '#98e058', f: '#5cb83c', g: '#2c7c38', G: '#3c9438', W: '#fcfcc8', w: '#dce898', K, a };
// Eichhörnchen: sitzt, knabbert, zwei Laufbilder
const HORN = [
  ['..TTT.........', '.TttTT..F.....', 'TttttT.FFF....', 'TtttTT.FFaKF..', 'TttTT.FFfKKfF.', '.TtTT.FffffWF.', '.TttTFFffWWw..', '..TtTFfffffWF.', '..TTFFfffWWff.', '..TFFfffWWW...', '...FffgfWWw...', '...gfffgwww...', '....ggggffg...'],
  ['..TTT.........', '.TttTT..F.....', 'TttttT.FFF....', 'TtttTT.FFaKF..', 'TttTT.FFfKKfF.', '.TtTT.FfffWWN.', '.TttTFFffffNNn', '..TtTFfffWffNn', '..TTFFfffWWf..', '..TFFfffWWW...', '...FffgfWWw...', '...gfffgwww...', '....ggggffg...'],
  ['................', '................', '................', '..TTTT......F...', '.TttttTT...FFF..', 'TttTTttTT.FFaKF.', 'TtT..TttTFFfKKfF', '......TtFFffffW.', '.......FFffffWw.', '......FfffffWw..', '......fffgwwff..', '.....gg....f.ff.', '....gg......f...'],
  ['................', '................', '................', '.TTTTT......F...', 'TtttttTT...FFF..', 'TtTTTttTT.FFaKF.', '......TtTFFfKKfF', '......TtFFffffW.', '.......FFffffWw.', '......FfffffWw..', '.......ffgwwff..', '........gg.ff...', '.........gf.....'],
];
const HORNFARBEN = { F: '#e88848', f: '#c86430', g: '#8c4024', T: '#f0a05c', t: '#d06c34', W: '#fff4e0', w: '#e8d0b4', N: '#b07840', n: '#6c4428', K, a };
export const WILDTIERE = {};
FALTERFARBEN.forEach((F, i) => FALTER.forEach((r, f) => { WILDTIERE[`falter-${i}-${f}`] = bild(r, { K, a: F.f, ...F }, null); }));
LIBELLE.forEach((r, f) => { WILDTIERE[`libelle-${f}`] = bild(r, { B: '#2c80b8', b: '#74d4ec', G: '#3cb084', c: '#e4f8fc' }, null); });
for (const [id, P] of Object.entries(VOGELFARBEN)) VOGEL.forEach((r, f) => { WILDTIERE[`${id}-${f}`] = bild(r, { K, a, ...P }); });
MOEWE.forEach((r, f) => { WILDTIERE[`moewe-${f}`] = bild(r, MOEWENFARBEN); });
FROSCH.forEach((r, f) => { WILDTIERE[`frosch-${f}`] = bild(r, FROSCHFARBEN); });
HORN.forEach((r, f) => { WILDTIERE[`eichhorn-${f}`] = bild(r, HORNFARBEN); });
