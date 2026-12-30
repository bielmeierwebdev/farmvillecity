/** Jungtiere, Pixel für Pixel gezeichnet: großer Kopf, kurze Beine, weiches Fell. Aufbau wie in tiere.mjs, Reihe 0 vorn, 1 hinten, 2 rechts. Der Name ist `jung-` und die Tierart. */
const S = [0, 1, 0, -1], K = '#1c1020', a = '#ffffff';
/**
 * o.P Farben, o.bein [hell, dunkel, Huf hell, Huf dunkel, Breite, Länge, Reihen Huf], o.vx Beine von vorn, o.sx Beine von der Seite (hinten fern, vorn fern, hinten nah, vorn nah),
 * vorn, hinten, seite: Teile [dx, Höhe der Oberkante über dem Boden, Zeilen, hüpft der Kopf versetzt] in Malreihenfolge
 */
export const jung = (w, h, o) => [w, h, (b, x, y, r, f) => {
  const s = S[f], hop = f % 2, [c1, c2, h1, h2, bw, len, n] = o.bein, bein = (X, y1, fern) => b.rect(X, y - len, bw, y1 - y + len, (_, Y, i) => (Y >= y1 - n ? (fern || i === bw - 1 ? h2 : h1) : fern || (i === bw - 1 && bw > 1) ? c2 : c1));
  if (r === 2) { const [a0, a1, a2, a3] = o.sx; bein(x + a0 - s, y - (s > 0 ? 1 : 0), true); bein(x + a1 + s, y - (s < 0 ? 1 : 0), true); bein(x + a2 + s, y - (s < 0 ? 1 : 0)); bein(x + a3 - s, y - (s > 0 ? 1 : 0)); }
  else o.vx.forEach((X, i) => bein(x + X, y - (s * (i ? 1 : -1) > 0 ? 1 : 0)));
  for (const [dx, up, rows, lag] of [o.vorn, o.hinten, o.seite][r]) b.stamp(x + dx, y - up - (lag ? (f === 1 || f === 2 ? 1 : 0) : hop), rows, o.P);
}];
/** Küken: P mit F hell, f mittel, g dunkel, S Schnabel, m Zeichnung */
const kueken = (P, vorn, hinten, seite, bein = ['#f09c30', '#c87020', '#f09c30', '#c87020', 1, 2, 1]) => jung(16, 16, { P: { K, a, ...P }, bein, vx: [-2, 1], sx: [-1, 0, -1, 1], vorn: [[-4, 9, vorn]], hinten: [[-4, 9, hinten]], seite: [[-5, 9, seite]] });
const KALB = { W: '#fffaf0', w: '#dcccc8', v: '#b09ca4', D: '#6c4c5c', E: '#443040', N: '#ffc0b8', n: '#e08c90', K, i: '#f4a0a4', a };
const ZICKLEIN = { F: '#f4e4c8', f: '#dcbc94', g: '#b48c6c', D: '#8c5c44', E: '#64403c', W: '#fff8ec', w: '#dcc8b4', K, h: '#b0a090', H: '#74646c', P: '#f0a8a0', a };
const LAMM = { W: '#fffcf4', w: '#ece4dc', v: '#c4b8c0', D: '#6c5c68', E: '#4c4048', e: '#382c38', K, P: '#f0a8a8', a };
const CRIA = { F: '#fce0b8', f: '#ecc08c', g: '#c8946c', G: '#a07050', W: '#fff4e0', w: '#ecd4b4', K, P: '#c87870', a };
const FERKEL = { F: '#ffd4cc', f: '#fcb4b0', g: '#e08c94', G: '#b8647c', N: '#ec7890', n: '#8c2c50', M: '#ffa4b0', K, a };
const HASE = { F: '#fcf8ff', f: '#e4dcf0', g: '#b8acd0', P: '#f8b4c4', W: '#ffffff', w: '#e8e0f0', K, a };
export const JUNGTIERE = {
  'jung-huhn': kueken({ F: '#fff49c', f: '#fcdc50', g: '#e0a830', S: '#f08828', s: '#c86018' },
    ['..FFff..', '.FFffff.', '.FKffKg.', 'FFfSSffg', 'FFfssffg', 'FFffffgg', '.Fffffg.', '..fggg..'], ['..FFff..', '.FFffff.', '.Ffffff.', 'FFffffgg', 'FfFffgfg', 'FffFgffg', '.fffggg.', '..gFFg..'], ['....FFff..', '...FFffff.', '...FffKff.', '...FffffSS', 'fFFFffffs.', 'FFffgffg..', '.fffggfg..', '..ffggg...']),
  'jung-wachtel': kueken({ F: '#ecd09c', f: '#c49860', g: '#8c6440', m: '#5c4030', S: '#d8a060', s: '#a87848' },
    ['..FmmF..', '.FfmmfF.', '.FKffKg.', '.FfSSfg.', 'FmffffmF', 'FfmffmgF', '.fffggg.', '..gggg..'], ['..FmmF..', '.FfmmfF.', '.ffmmfg.', '.ffmmfg.', 'FmfmmfmF', 'fFmmmmFg', '.fFmmFg.', '..gmmg..'], ['..........', '....Fmmf..', '...FmffKf.', '...FfffFSS', '.mmmfffF..', 'fFFmmmfg..', '.fffFFfg..', '..gfffg...']),
  'jung-ente': kueken({ F: '#fff0a0', f: '#f8d860', g: '#d0a440', m: '#8c6840', M: '#64482c', S: '#f49838', s: '#c06820' },
    ['..mmmm..', '.FmmmmF.', '.FKffKg.', '.FfSSfg.', 'mFSSSSgM', 'mFfssfgM', '.Fffffg.', '..fggg..'], ['..mmmm..', '.mmmmmM.', '.mmmmmM.', '.FmmmMg.', 'mmmmmmMM', 'mFmmmMgM', '.mmmmMM.', '..mMMM..'], ['....mmmm..', '...mmmmmf.', '...FffKff.', '...FfffSSS', 'm.FFffffss', 'mmmmmffg..', '.FmmMffg..', '..fffgg...']),
  'jung-strauss': jung(20, 26, { P: { F: '#f4dca8', f: '#d4ac70', g: '#a07848', m: '#5c4438', S: '#e8b888', K, a }, bein: ['#e8b088', '#b87c60', '#c88c68', '#a06850', 1, 6, 1], vx: [-2, 1], sx: [-1, 1, -2, 2],
    vorn: [[-4, 12, ['.mFffFm.', 'mFffffgm', 'FfmffmgF', 'FffmmffF', 'mfffffgm', 'FmffffmF', '.FfgggF.', '..gggg..']], [-3, 20, ['.FFff.', 'FFffff', 'FKffKg', '.fSSg.', '..SS..', '..Ff..', '..fg..', '.mFgm.', '.FFfg.'], 1]],
    hinten: [[-4, 12, ['.mFffFm.', 'mFfmmfgm', 'FfmffmgF', 'FmffffmF', 'mffmmfgm', 'FmffffmF', '.FfmmgF.', '..gggg..']], [-3, 20, ['.FmmF.', 'FFmmff', 'Ffmmfg', '.fmmg.', '..mm..', '..Fg..', '..mg..', '..Fg..'], 1]],
    seite: [[-7, 12, ['..mFFmffm..', 'mFFfmffmff.', 'FmfffmfffmF', 'fFmfffmfffg', 'mffmfffmfg.', '.fgfgffgg..', '..ggggg....']], [0, 20, ['.FFff...', 'FFmfff..', 'FffKffSS', '.fffSS..', '..Ff....', '..mf....', '.FFg....', '.Fmg....', 'FFfg....'], 1]] }),
  'jung-kaninchen': jung(18, 18, { P: HASE, bein: ['#e4dcf0', '#b8acd0', '#ffffff', '#d0c4e0', 2, 1, 1], vx: [-3, 1], sx: [-3, 1, -4, 2],
    vorn: [[-4, 11, ['.FP..Pg.', '.FP..Pg.', '.Fg..fg.', '.FFfffg.', 'FFffffgg', 'FKffffKg', 'FffPPffg', '.FWWWwg.', '.fWWwwg.', '..Wwww..']]], hinten: [[-4, 11, ['.FF..fg.', '.FF..fg.', '.Fg..fg.', '.FFfffg.', 'FFffffgg', 'Ffffffgg', 'FfffffgG'.replace('G', 'g'), 'FfWWWwgg', '.fWWWwg.', '..gwwg..']]],
    seite: [[-6, 11, ['.....FP.....', '.....FPg....', '.....fPg....', '.....FFff...', '....FFffff..', '....FfffKf..', '.FFFFfffffP.', 'WWffffffWw..', 'WWfffffgWw..', '.gffffggg...']]] }),
  'jung-kuh': jung(30, 26, { P: KALB, bein: ['#fffaf0', '#dcccc8', '#6c4c5c', '#443040', 3, 8, 2], vx: [-5, 2], sx: [-5, 4, -7, 2],
    vorn: [[-6, 14, ['.WWWWWWWWww.', 'DDWWWWWWWWww', 'DDDWWWWWWEEw', 'DDWWWWWWEEEw', 'WWWWWWWWWEww', '.WWWWWWWwww.', '..wwwwwwvv..']], [-7, 22, ['....WWWWWW....', '...WWWWWWWw...', 'DDDDWWWWWWEEEE', 'DiiDDWWWWEEiiE', '.DDDDWWWWEEEE.', '..DaKWWWWaKE..', '..DKKWWWWKKE..', '..WWWWWWWWww..', '...NNNNNNNn...', '...NKNNNNKn...', '....nNNNnn....'], 1]],
    hinten: [[-7, 21, ['...WWWWWWWw...', 'DDDDDWWWWEEEEE', '.DDDDWWWWEEEE.', '...DWWWWWWE...']], [-6, 18, ['..WWWWWWWw..', '.DDWWWWWWww.', 'DDDDWWWWWEEw', 'DDDDWWWWEEEE', 'DDDWWWWWEEEE', 'WDWWWWWWWEEw', 'WWWWWWWWWWww', 'WWWWWWWWWwww', '.WWWWWWWwww.', '..wwwwwwvv..']], [-1, 17, ['Ww', 'Ww', 'Ww', 'wv', 'wv', 'DE', 'DE'], 1]],
    seite: [[-10, 14, ['.W', 'Wv', 'Wv', 'Dv', 'DE', 'DE']], [-9, 15, ['.WWWDDDWWWWWWW..', 'WWWDDDDDWWWWWWW.', 'WWWDDDDDWWWWEEWW', 'WWWWDDDWWWWEEEEw', 'wWWWWWWWWWWWEEww', 'wwWWWWWWWWWWWwww', '.wwwwwwwwwwwwww.', '...vwwwwwwwwv...']], [0, 22, ['...WWWWW....', 'DDDDWWWWW...', 'DiiDDWWWWW..', '.DDDEWaKWW..', '..DDEWKKWWW.', '..DEWWWWNNNN', '..WWWWWNNNKN', '...wwwwNNNNn', '....wwwwnnn.'], 1]] }),
  'jung-ziege': jung(26, 24, { P: ZICKLEIN, bein: ['#dcbc94', '#b48c6c', '#8c5c44', '#64403c', 2, 8, 2], vx: [-4, 2], sx: [-4, 3, -6, 1],
    vorn: [[-5, 13, ['.FFfffffg.', 'FFffWWffgg', 'FfffWWffgg', 'FfffWwffgg', 'ffffffffgg', '.gffffggg.']], [-7, 21, ['....hH..hH....', '....FFffff....', 'FFfFFDWWDffFgg', '.FPFFDWWDffPg.', '...FaKWWaKg...', '...FKKWWKKg...', '....DWWWWD....', '....WWWWWw....', '....WWKKww....', '.....wPPw.....'], 1]],
    hinten: [[-7, 20, ['....hH..hH....', '....FFffff....', 'FFfFFfffffffgg', '.FgFFfffffggg.', '....fffffg....']], [-5, 16, ['..FFfffg..', '.FFfffffg.', 'FFffffffgg', 'Ffffffffgg', 'Ffffffffgg', 'ffffffffgg', 'fffffffggg', '.gffffggg.']], [-1, 18, ['WW', 'WW', 'Ww', 'Ww'], 1]],
    seite: [[-9, 17, ['WW.', '.WW', '.Wf']], [-8, 14, ['.FFFFFffff....', 'FFfffffffffF..', 'Ffffffffffffg.', 'fffffffffffffg', 'fffffffffffggg', '.gfffWWWWfggg.', '..gggwwwwgg...']], [1, 21, ['..hH......', '..hhFFF...', '.gFFFfDW..', 'gPFFfaKWW.', 'gPfffKKWWW', '.gfffDDWWK', '..fffDWWWw', '..FFf.www.', '..Fff.....'], 1]] }),
  'jung-schaf': jung(26, 24, { P: LAMM, bein: ['#6c5c68', '#4c4048', '#4c4048', '#382c38', 2, 6, 1], vx: [-4, 2], sx: [-4, 3, -6, 1],
    vorn: [[-6, 14, ['..WWWWWWww..', '.WWwWWWWwww.', 'WWWWWWwWWwww', 'WwWWWWWWWwwv', 'WWWWwWWWwwwv', 'WWWWWWWWwwvv', '.WWwWWwwwvv.', '..wwwwwvvv..']], [-7, 20, ['....WWWWww....', '...WWWwWWWw...', '..DWWWWWWwwD..', 'DDDDWDDDDwDDEE', '.PDDDDDDDDEEP.', '...DaKDDaKE...', '...DKKDDKKE...', '...DDDDDDEE...', '....DDPPDE....', '.....DEEE.....'], 1]],
    hinten: [[-7, 19, ['....WWWWww....', '...WWWwWWWw...', 'DDDWWWWWWwwDEE', '.DDWWWWWwwwEE.']], [-6, 16, ['..WWWwWWww..', '.WWWWWWWwww.', 'WWwWWWWwWwww', 'WWWWWwWWWwww', 'WwWWWWWWwwwv', 'WWWWWWwWwwwv', 'WWWwWWWWwwvv', 'WWWWWWWwwwvv', '.WWwWWwwwvv.', '..wwwwwvvv..']], [-1, 14, ['WWw', 'Www', 'Wwv', 'Wwv', '.wv'], 1]],
    seite: [[-10, 12, ['WW', 'Ww', 'Ww', 'wv']], [-9, 14, ['..WWWWWwWWWw..', '.WWwWWWWWWWWw.', 'WWWWWWwWWWWwww', 'WwWWWWWWWWwWww', 'WWWWwWWWwWWwwv', 'wWWWWWWWWWwwwv', '.wwWWwWWwwwvv.', '..vwwwwwwvvv..']], [0, 20, ['..WWWw....', '.WWWWWw...', 'DDWWWWDD..', 'DDDWDDaKD.', '.PDDDDKKDD', '..DDDDDDDP', '..EEDDDDDE', '...EEEEEE.'], 1]] }),
  'jung-alpaka': jung(26, 30, { P: CRIA, bein: ['#ecc08c', '#c8946c', '#a07050', '#7c5440', 3, 8, 1], vx: [-4, 1], sx: [-4, 3, -6, 1],
    vorn: [[-5, 15, ['.FFFfffgg.', 'FFfFfffggg', 'FfffffFfgg', 'FFffffffgg', 'FffFffffgg', 'fffffffggg', '.gffffggg.']], [-5, 27, ['.FF....fg.', '.FP....Pg.', '.FFWWWWfg.', '..WWWWWw..', '.WWWWWWWw.', '.FaKffaKg.', '.FKKffKKg.', '.FfWWWwfg.', '..WWKKww..', '..FwPPwg..', '..FFffgg..', '..FFfffg..', '..FfFfgg..', '..FFfffg..'], 1]],
    hinten: [[-5, 27, ['.FF....fg.', '.Ff....gg.', '.FFWWWWfg.', '..WWWWWw..', '.FWWWWWwg.', '.FFfffffg.', '.FfffFffg.', '.Ffffffgg.', '..FFffgg..', '..FfFfgg..', '..FFfffg..', '..FFffgg..']], [-5, 16, ['.FFFfffgg.', 'FFfffFfggg', 'FfffffffGg'.replace('G', 'g'), 'FFffffffgg', 'FffFffffgg', 'FfffffFfgg', 'fffffffggg', '.gffffggg.']], [-1, 16, ['WWw', 'WWw', 'Www', '.w.'], 1]],
    seite: [[-10, 16, ['WW.', 'WWw', '.ww']], [-8, 16, ['..FFFFfff.....', '.FFfffFffff...', 'FFffffffffffg.', 'FffFffffFfffgg', 'Fffffffffffggg', 'fffffFfffffggg', '.gffffffffggg.', '..ggggggggg...']], [1, 27, ['..FF.....', '..Fg.....', '.FFWWW...', '.FWWWWW..', '.FFfaKfW.', '.FffKKWWW', '.FfffWWWK', '.FFfffwwP', '.FFfg....', '.FFfg....', '.FfFg....', 'FFFfg....', 'FFffg....', 'FFFfg....'], 1]] }),
  'jung-schwein': jung(24, 20, { P: FERKEL, bein: ['#fcb4b0', '#e08c94', '#b8647c', '#8c4860', 2, 4, 1], vx: [-4, 2], sx: [-4, 3, -5, 1],
    vorn: [[-5, 10, ['.FFffffgg.', 'FFffffffgg', 'Ffffffffgg', 'fffffffggg', '.ffffggg..', '..gggggg..']], [-6, 15, ['FF........gg', 'FNF......fNg', 'fNNFFFfffNNg', '.gFFFffffgg.', '.FFffffffgg.', '.FaKffffaKg.', '.FKKffffKKg.', '.FfMMMMMNfg.', '.ffMnNNnNgg.', '..fMnNNnNg..', '...NNNNNg...'], 1]],
    hinten: [[-6, 15, ['FF........gg', 'FfF......ffg', 'fffFFFfffffg', '.gFFFffffgg.']], [-5, 12, ['.FFFffffg.', 'FFffffffgg', 'Ffffffffgg', 'Ffffffffgg', 'fffffffggg', 'fffffffggg', '.gfffgggg.', '..gggggg..']], [-1, 11, ['.GG', 'G.G', 'GG.', '.G.'], 1]],
    seite: [[-10, 11, ['.G.', 'G.G', '.GG']], [-8, 12, ['..FFFFFfff....', '.FFFfffffffF..', 'FFfffffffffff.', 'Ffffffffffffgg', 'ffffffffffffgg', 'gfffffffffggg.', '.gffffffgggg..', '..gggggggg....']], [0, 15, ['..FF.....', '..FNF....', '..fNNFf..', '.FFfNfff.', 'FFffffff.', 'FfffaKff.', 'FfffKKfMN', 'ffffffMNn', 'gffffgMNn', '.ggfgg.N.'], 1]] }),
};
