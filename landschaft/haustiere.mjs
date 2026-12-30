/** Hund, Katze, Kuh und Ziege, Pixel für Pixel gezeichnet. Aufbau wie in tiere.mjs: [Breite, Höhe, Zeichner(b, x, y, Reihe, Schritt)], Reihe 0 vorn, 1 hinten, 2 rechts, Fußpunkt (x, y). */
const S = [0, 1, 0, -1];
/** Bein mit Pfote oder Huf: C = [hell, dunkel], P = Farbe der letzten Reihen */
const bein = (b, x, y0, y1, C, P, w = 3, n = 2) => b.rect(x, y0, w, y1 - y0, (X, Y, i) => (Y >= y1 - n ? P[i === w - 1 ? 1 : 0] : C[i === w - 1 ? 1 : 0]));
const HUND = { F: '#f4b860', f: '#d88c3c', g: '#a85c2c', D: '#94502c', E: '#683420', W: '#fffaf0', w: '#e4d0bc', K: '#1c1020', T: '#f4788c', R: '#e03c40', r: '#a02038', G: '#ffd44c', a: '#ffffff' };
const HUND_VORN = ['....FFFFffg...', '..DFFFWWfffE..', '.DDFFfWWffgEE.', 'DDDFffWWffgEEE', 'DDEFaKWWaKgEEE', 'DDEfKKWWKKgEEE', 'DDEfWWWWWWgEE.', '.DEfWWKKWWgEE.', '.DE.WWKKWw.E..', '....wWTTww....', '....RRGGRr....', '...fWWGGWWg...', '..FfWWWWWwgg..', '..FfWWWWWwgg..', '..ffwWWWwwgg..'];
const HUND_HINTEN = ['....FFFFffg...', '..DFFFFffffE..', '.DDFFFffffgEE.', 'DDDFFffffggEEE', 'DDEFfffffggEEE', 'DDEffffffggEEE', 'DDEfffffgggEE.', '.DE.fffggg.E..', '....RRRRRr....', '...FFffffgg...', '..FFFfffffgg..', '..FFffffffgg..', '..Fffffffggg..', '..ffffffgggg..', '..ggfffffggg..'];
const HUND_KOPF = ['..FFFFf......', '.FFFfffW.....', '.DDFffaKWw...', 'DDDDffKKWWWKK', 'DDEDfffWWWWKK', 'DDEEffWWWWWw.', '.DEEgfwwwTT..', '.DEERRRr.T...', '..EE.rG......'], HUND_RUMPF = ['.FFFFFFFFFFf..', 'FFFFFFFFFFFffW', 'FffffffffffffW', 'ffffffffffffWW', 'fffffffffffwWw', '.gggggwwwwwgw.'];
const KATZE = { F: '#ffc070', f: '#f4943c', g: '#c4602c', S: '#b04c24', W: '#fffaf0', w: '#ecd4c0', K: '#1c1020', P: '#ff9cac', G: '#8cdc5c', a: '#ffffff', H: '#fffaf0' };
const KATZE_VORN = ['.F........f.', 'FfP......Pfg', 'FPPfFSFSfPPg', 'FFFFfSfSffgg', 'SFFfffffffgS', 'FfGKffffGKfg', 'SfGKfWWfGKgS', 'FfWWWPPWWWfg', '.fWWKWWKWWg.', '..wWWWWWWw..', '...FWWWWg...', '..FfWWWWfg..', '..SfWWWWfS..', '..ffwWWwgg..'];
const KATZE_HINTEN = ['.F........f.', 'FFf......ffg', 'FFffFSFSffgg', 'FFFffSfSffgg', 'SFFfffffffgS', 'FFffSffSffgg', 'SFffffffffgS', '.fffSffSfgg.', '..FffffffG..'.replace('G', 'g'), '..SffSSffS..', '..Ffffffgg..', '..SffSSffS..', '..ffffffgg..'];
const KATZE_KOPF = ['..F...F...', '.FPf.FPf..', '.FFfSfSff.', 'FFSfffffff', 'FffSffGKff', 'SfffffGKWP', 'fffSfWWWWW', '.gffffWWw.'], KATZE_RUMPF = ['.FFSFFSFFSFf', 'FFfSffSffSff', 'fffSffSffSff', 'ffffffffffff', '.ggwwwwwwgg.'];
const KUH = { W: '#fffaf0', w: '#dcccc8', v: '#b09ca4', D: '#6c4c5c', E: '#443040', N: '#ffc0b8', n: '#e08c90', K: '#1c1020', h: '#f4e4b8', H: '#c8a878', a: '#ffffff', U: '#ffb0b4', u: '#dc8088', i: '#f4a0a4' };
const KUH_KOPF = ['.hH..........hH.', '.hhH........Hhh.', '..hWWWWWWWWWwh..', 'DDDDDWWWWWWEEEEE', '.DiDDDWWWWEEEiE.', '..DDaKWWWWaKEE..', '...WKKWWWWKKw...', '...WWWWWWWWww...', '...WWWWWWWWww...', '..NNNNNNNNNNNn..', '..NNKNNNNNNKNn..', '..NNNNNNNNNNnn..', '...nNNNNNNnnn...'];
const KUH_RUMPF = ['.....WWWWWWWWww.....', '...WWWWWWWWWWWwww...', '..DDDWWWWWWWWWWwww..', '.DDDDDWWWWWWWWWEEww.', '.DDDDDDWWWWWWWEEEEw.', 'DDDDDDDWWWWWWWEEEEEw', 'DDDDDDWWWWWWWWEEEEEw', 'WDDDDWWWWWWWWWWEEEww', 'WWDDWWWWWWWWWWWWEwww', 'WWWWWWWWWWWWWWWWwwww', 'WWWWWWWWWWWWWWWwwwww', '.WWWWWWWWWWWWWwwwww.', '.WWWWWWWWWWWWwwwwww.', '..wWWWWWWWWWwwwwwv..', '...wwwwwwwwwwwwvv...'];
const ZIEGE = { F: '#f0dcbc', f: '#d4b088', g: '#a87c60', D: '#8c5c44', E: '#64403c', W: '#fff8ec', w: '#dcc8b4', K: '#1c1020', h: '#b0a090', H: '#74646c', a: '#fcd860', P: '#f0a8a0' };
const ZIEGE_KOPF = ['.hH........hH.', '..hH......hH..', '..hhH....hhH..', '...hhffffhH...', 'Ff.FFDWWDff.gg', '.FPFFDWWDffPg.', '..FFKDWWDKfg..', '...FKDWWDKf...', '...FfDWWDfg...', '....FWWWWg....', '....WWKKWw....', '.....wPPw.....', '......WW......', '......Ww......', '......W.......'];
const ZIEGE_RUMPF = ['....FFFFffff....', '..FFFFffffffff..', '.FFFfffffffffgg.', '.FFffffffffffgg.', 'FFfffffffffffggg', 'FffffffffffffGgg'.replace('G', 'g'), 'fffffffffffffggg', '.ffffffffffgggg.', '.gfffffffggggg..', '...gggggggggg...'];
export const HAUSTIERE = {
  /** Beagle mit Blesse, Hängeohren und rotem Halsband. Wedelt im Laufen. */
  hund: [32, 28, (b, x, y, r, f) => {
    const s = S[f], h = f % 2, C = [HUND.f, HUND.g], Q = [HUND.W, HUND.w];
    if (r === 2) {
      const dunkel = [HUND.g, '#844428'], w = [0, 1, 2, 1][f];
      b.stamp(x - 12 - (w >> 1), y - 17 - h + (w >> 1), ['WW..', 'WW..', 'fF..', '.fF.', '.ffF', '..ff'], HUND);
      bein(b, x - 6 - s * 2, y - 7, y - (s > 0 ? 1 : 0), dunkel, Q); bein(b, x + 3 + s * 2, y - 7, y - (s < 0 ? 1 : 0), dunkel, Q); bein(b, x - 8 + s * 2, y - 7, y - (s < 0 ? 1 : 0), C, Q); bein(b, x + 1 - s * 2, y - 7, y - (s > 0 ? 1 : 0), C, Q);
      b.stamp(x - 9, y - 12 - h, HUND_RUMPF, HUND).stamp(x + 1, y - 21 - h, HUND_KOPF, HUND); return;
    }
    const T = r ? HUND_HINTEN : HUND_VORN; for (const k of [-1, 1]) bein(b, x + (k < 0 ? -5 : 2), y - 5, y - (s * k > 0 ? 1 : 0), C, Q); b.stamp(x - 7, y - 4 - T.length - h, T, HUND);
    if (r) { const w = [-1, 0, 1, 0][f]; b.stamp(x - 1 + w * 2, y - 14 - h, ['WW', 'WW'], HUND).stamp(x - 1 + w, y - 12 - h, ['WF', 'Ff'], HUND).stamp(x - 1, y - 10 - h, ['Ff', 'fg', 'gg'], HUND).set(x - 2, y - 9 - h, HUND.g).set(x + 1, y - 9 - h, HUND.g); }
  }],
  /** Getigerte Katze mit grünen Augen */
  katze: [30, 26, (b, x, y, r, f) => {
    const s = S[f], h = f % 2, C = [KATZE.f, KATZE.g], Q = [KATZE.W, KATZE.w];
    if (r === 2) {
      const dunkel = [KATZE.g, '#983c20'], w = [0, 1, 0, -1][f];
      b.stamp(x - 12 + (w > 0 ? 1 : 0), y - 18 - h, ['.Ff.', 'FS..', 'Ff..', 'SS..', '.Ff.', '.SSf', '..Ff'], KATZE);
      bein(b, x - 5 - s * 2, y - 6, y - (s > 0 ? 1 : 0), dunkel, Q, 2, 1); bein(b, x + 3 + s * 2, y - 6, y - (s < 0 ? 1 : 0), dunkel, Q, 2, 1); bein(b, x - 7 + s * 2, y - 6, y - (s < 0 ? 1 : 0), C, Q, 2, 1); bein(b, x + 1 - s * 2, y - 6, y - (s > 0 ? 1 : 0), C, Q, 2, 1);
      b.stamp(x - 8, y - 10 - h, KATZE_RUMPF, KATZE).stamp(x + 1, y - 17 - h, KATZE_KOPF, KATZE); return;
    }
    const T = r ? KATZE_HINTEN : KATZE_VORN; for (const k of [-1, 1]) bein(b, x + (k < 0 ? -4 : 2), y - 4, y - (s * k > 0 ? 1 : 0), C, Q, 2, 1);
    if (!r) b.stamp(x + 4 + (s > 0 ? 1 : 0), y - 10 - h, ['..Ff', '..SS', '..Ff', '.SS.', 'ff..'], KATZE); b.stamp(x - 6, y - 3 - T.length - h, T, KATZE);
    if (r) b.stamp(x - 1 + (s > 0 ? 1 : 0), y - 14 - h, ['.Ff', '.SS', 'Ff.', 'SS.', 'Ff.', 'SS.', 'Fg.'], KATZE);
  }],
  /** Schwarzbunte Kuh von vorn und hinten, die Seite kommt aus dem Baukasten */
  kuh: [40, 34, (b, x, y, r, f) => {
    const s = S[f], h = f % 2, C = [KUH.W, KUH.w], Q = [KUH.D, KUH.E];
    for (const k of [-1, 1]) bein(b, x + (k < 0 ? -8 : 4), y - 8, y - (s * k > 0 ? 1 : 0), C, Q, 4, 2);
    if (r) { b.stamp(x - 8, y - 26 - h, KUH_KOPF.slice(0, 5).map((z) => z.replace(/i/g, 'D')), KUH); b.stamp(x - 10, y - 22 - h, KUH_RUMPF, KUH).stamp(x - 3, y - 8 - h, ['UUUUuu', 'UUUuuu', '.U..u.'], KUH); const w = [0, 1, 0, -1][f]; b.rect(x - 1, y - 21 - h, 2, 3, KUH.W).rect(x - 1 + (w >> 1), y - 18 - h, 2, 7, (X, Y, i) => (i ? KUH.v : KUH.w)).stamp(x - 2 + w, y - 11 - h, ['.DE.', 'DDEE', '.DE.'], KUH); }
    else b.stamp(x - 10, y - 22 - h, KUH_RUMPF, KUH).stamp(x - 8, y - 27 - h + (f === 2 ? 1 : 0), KUH_KOPF, KUH);
  }],
  /** Ziege mit Blesse, Hörnern und Bart */
  ziege: [32, 32, (b, x, y, r, f) => {
    const s = S[f], h = f % 2, C = [ZIEGE.f, ZIEGE.g], Q = [ZIEGE.D, ZIEGE.E];
    for (const k of [-1, 1]) bein(b, x + (k < 0 ? -6 : 3), y - 8, y - (s * k > 0 ? 1 : 0), C, Q);
    if (r) b.stamp(x - 7, y - 22 - h, ZIEGE_KOPF.slice(0, 6).map((z) => z.replace(/[DWP]/g, 'f')), ZIEGE).stamp(x - 8, y - 17 - h, ZIEGE_RUMPF, ZIEGE).stamp(x - 2, y - 17 - h - (s ? 1 : 0), ['.WW.', 'WWWw', '.Ww.', '.Ww.'], ZIEGE);
    else b.stamp(x - 8, y - 17 - h, ZIEGE_RUMPF, ZIEGE).stamp(x - 7, y - 26 - h, ZIEGE_KOPF, ZIEGE);
  }],
};
