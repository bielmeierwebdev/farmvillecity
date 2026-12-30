/** Sechs weitere Wesen der Mine. Aufbau wie in tiere.mjs: [Breite, Höhe, Zeichner(b, x, y, Reihe, Schritt)], Reihe 0 vorn, 1 hinten, 2 rechts, Fußpunkt (x, y). */

import { hash } from './leinwand.mjs';
import { form } from './pferd.mjs';
const K = '#1c1020', W = '#ffffff', TAKT = [0, 1, 0, -1];
/** Kuppel oder Kugel mit Licht von oben links in fünf Stufen, F dunkel nach hell */
const E = (b, x, y, rx, ry, F, muster) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { if ((i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2 > 1) continue; const l = -(i / rx) * 0.6 - j / ry, L = l > 0.95 ? 4 : l > 0.25 ? 3 : l < -0.65 ? 1 : 2; b.set(Math.round(x + i), Math.round(y + j), muster?.(i, j, L) ?? F[L]); } };
const auge = (b, x, y, c = W) => b.rect(x, y, 2, 3, K).set(x, y, c);
export const MINENWESEN = {
  /** Stollenkäfer: kupferner Panzer mit Naht, Kopfschild mit Grubenlicht, sechs Beine */
  stollenkaefer: [32, 24, (b, x, y, r, f) => {
    const F = ['#4c1c14', '#86381c', '#c8642c', '#f09848', '#fcd48c'], D = ['#241824', '#3c2c3c', '#5c4858', '#84707c', '#b0a0a4'], s = TAKT[f];
    if (r === 2) {
      for (const [i, k] of [[-7, 1], [-1, -1], [5, 1]]) { b.rect(x + i + s * k, y - 5, 2, 5, D[1]).set(x + i + 2 + s * k, y - 1, D[1]); }
      E(b, x + 9, y - 7, 4.4, 4, D); b.line(x + 11, y - 10, x + 14, y - 14, D[2], 2, 1).rect(x + 12, y - 6, 3, 2, D[1]).rect(x + 13, y - 4, 1, 2, D[1]); auge(b, x + 10, y - 9, '#fff0a0');
      form(b, [[x - 12, y - 4], [x - 11, y - 11], [x - 5, y - 17], [x + 2, y - 17], [x + 7, y - 12], [x + 8, y - 4]], F.slice(0, 5), { o: 3, u: 3 });
      for (let j = 0; j < 12; j++) b.set(x + 5 - Math.round(j * 0.15), y - 14 + j, F[0]); for (const [i, j] of [[-7, -13], [-3, -15], [-8, -8], [-2, -9]]) b.rect(x + i, y + j, 2, 2, F[1]).set(x + i, y + j, F[0]);
    } else {
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const h = (i % 2 ? s : -s) * k; b.line(x + k * 6, y - 8 + i * 2, x + k * 11, y - 6 + i * 2 - h, D[1], 2, 1).rect(x + k * 11 + (k > 0 ? 1 : 0), y - 5 + i * 2 - h, 1, 2, D[1]); }
      if (r === 0) { E(b, x, y - 10, 9, 8, F, (i, j, L) => (i === 0 ? F[0] : hash((i + 20) >> 1, (j + 20) >> 1, 5) > 0.86 ? F[Math.max(0, L - 2)] : null)); E(b, x, y - 5, 6, 4, D); for (const k of [-1, 1]) { auge(b, x + k * 3 - (k > 0 ? 1 : 0), y - 7, '#fff0a0'); b.line(x + k * 3, y - 2, x + k * 5, y, D[1], 2, 1).line(x + k * 4, y - 9, x + k * 7, y - 13, D[2], 1, 1); } b.rect(x - 1, y - 9, 3, 2, '#fff4b0').rect(x, y - 9, 1, 1, W); }
      else { E(b, x, y - 13, 5, 3.4, D); E(b, x, y - 8, 9, 8, F, (i, j, L) => (i === 0 ? F[0] : hash((i + 20) >> 1, (j + 20) >> 1, 5) > 0.86 ? F[Math.max(0, L - 2)] : null)); }
    }
  }],
  /** Pilzling: steht still wie ein Pilz und läuft erst los, wenn man nah ist */
  pilzling: [28, 30, (b, x, y, r, f) => {
    const s = TAKT[f], H = ['#5c0c24', '#a01c34', '#d83c3c', '#f47850', '#ffc48c'], T = ['#5c3c40', '#b08c74', '#e4cca4', '#f8ecd0', '#fffdf4'], hop = f % 2;
    for (const k of [-1, 1]) b.rect(x + k * 3 - 1, y - 3 - (s * k > 0 ? 1 : 0), 3, 3, T[0]).rect(x + k * 3 - 1, y - 3 - (s * k > 0 ? 1 : 0), 2, 1, T[1]);
    form(b, [[x - 5, y - 13 - hop], [x + 5, y - 13 - hop], [x + 6, y - 6 - hop], [x + 4, y - 2 - hop], [x - 4, y - 2 - hop], [x - 6, y - 6 - hop]], T.slice(1), { o: 2, u: 2 });
    for (let i = -8; i <= 8; i++) b.rect(x + i, y - 14 - hop, 1, Math.abs(i) > 6 ? 1 : 2, i % 2 ? T[1] : T[2]);
    form(b, [[x - 12, y - 15 - hop], [x - 10, y - 21 - hop], [x - 4, y - 26 - hop], [x + 4, y - 26 - hop], [x + 10, y - 21 - hop], [x + 12, y - 15 - hop], [x + 6, y - 13.4 - hop], [x - 6, y - 13.4 - hop]], H, { o: 3, u: 3 });
    for (const [i, j, w] of r === 1 ? [[-7, -20, 3], [0, -24, 3], [5, -18, 3], [-2, -17, 2]] : [[-8, -19, 3], [-2, -23, 4], [6, -20, 3], [2, -17, 2]]) b.rect(x + i, y + j - hop, w, 2, T[4]).rect(x + i + 1, y + j - 1 - hop, w - 2, 4, T[4]).set(x + i + w - 1, y + j + 1 - hop, T[2]);
    if (r === 0) { for (const k of [-3, 2]) auge(b, x + k, y - 11 - hop); b.rect(x - 1, y - 6 - hop, 2, 1, T[0]).set(x - 4, y - 7 - hop, '#f4a090').set(x + 4, y - 7 - hop, '#f4a090').line(x - 4, y - 13 - hop, x - 2, y - 12 - hop, K).line(x + 4, y - 13 - hop, x + 2, y - 12 - hop, K); } else if (r === 2) { auge(b, x + 2, y - 11 - hop); b.set(x + 5, y - 6 - hop, T[0]).line(x + 1, y - 13 - hop, x + 4, y - 12 - hop, K); }
  }],
  /** Geröllwurm: Glieder aus Felsbrocken, das Maul voran. Taucht zwischendurch in den Boden. */
  geroellwurm: [40, 32, (b, x, y, r, f) => {
    const F = ['#2c2430', '#5c5060', '#8c8088', '#b8aca8', '#e4dccc'], M = ['#5c1828', '#a83440', '#e8646c'], w = [0, 1, 2, 1][f];
    const stein = (X, Y, a, c, n) => E(b, X, Y, a, c, F, (i, j, L) => (j === Math.round(c * 0.5) && Math.abs(i) < a - 1 ? F[1] : hash(i + 30, j + 30, n) > 0.93 ? F[Math.max(0, L - 1)] : null));
    if (r === 2) { stein(x - 14, y - 4, 4, 3.4, 1); stein(x - 8, y - 6 - w, 5, 4.6, 2); stein(x - 1, y - 9 - (w >> 1), 6, 5.6, 3); stein(x + 6, y - 14 + (w >> 1), 7, 7, 4); b.poly([[x + 8, y - 15], [x + 14, y - 17], [x + 14, y - 9], [x + 8, y - 12]], M[1]).rect(x + 10, y - 14, 4, 3, M[0]); for (const i of [9, 12]) b.set(x + i, y - 16, W).set(x + i, y - 11, W).set(x + i, y - 12, W); auge(b, x + 5, y - 18, '#fcd850'); b.rect(x + 1, y - 22, 3, 3, F[3]).rect(x - 3, y - 16, 3, 3, F[3]); }
    else { stein(x + 3, y - 3, 8, 3.4, 1); stein(x - 2, y - 7 - (w >> 1), 9, 5, 2); stein(x, y - 16 - w, 9, 9, 4); for (const i of [-6, 4]) b.rect(x + i, y - 27 - w, 3, 4, F[3]).set(x + i + 2, y - 24 - w, F[1]); if (r === 0) { E(b, x, y - 13 - w, 5, 4, [M[0], M[0], M[0], M[0], M[0]]); E(b, x, y - 11 - w, 3, 2, [M[1], M[1], M[2], M[2], M[2]]); for (const i of [-4, -1, 2]) b.rect(x + i, y - 17 - w, 2, 2, W).set(x + i, y - 15 - w, W); auge(b, x - 6, y - 21 - w, '#fcd850'); auge(b, x + 5, y - 21 - w, '#fcd850'); } }
    for (const [i, j] of [[-16, 0], [-11, 1], [10, 0], [14, 1], [5, 1]]) b.rect(x + i, y - 1 + j - (f % 2), 2, 1, F[2]);
  }],
  /** Irrlicht: blaue Flamme mit hellem Kern, schwebt */
  irrlicht: [26, 34, (b, x, y, r, f) => {
    const F = ['#1c3c9c', '#2c74dc', '#54bcf4', '#a8f0fc', '#ffffff'], u = [0, 1, 2, 1][f], l = [-2, 1, 2, -1][f], cy = y - 13 - u;
    form(b, [[x - 8, cy], [x - 7, cy - 6], [x - 3, cy - 9], [x + l, cy - 17], [x + 3, cy - 9], [x + 7, cy - 5], [x + 8, cy + 1], [x + 4, cy + 7], [x - 4, cy + 7]], [F[0], F[1], F[2]], { o: 2, u: 3 });
    form(b, [[x - 5, cy + 1], [x - 3, cy - 5], [x + (l >> 1), cy - 10], [x + 3, cy - 4], [x + 5, cy + 2], [x, cy + 5]], [F[2], F[3], F[4]], { o: 2, u: 2 });
    if (r !== 1) { const d = r === 2 ? 2 : 0; b.rect(x - 3 + d, cy - 1, 2, 4, '#1c2454').rect(x + 2 + d, cy - 1, 2, 4, '#1c2454').set(x - 3 + d, cy - 1, W).set(x + 2 + d, cy - 1, W).rect(x + d, cy + 3, 1, 1, '#1c2454'); }
    for (const [i, j, k] of [[-10, -4, 0], [10, -9, 1], [-7, -15, 2], [9, 4, 3]]) if ((k + f) % 4 < 3) b.set(x + i, cy + j - ((k + f) % 4), F[3]).set(x + i, cy + j + 1 - ((k + f) % 4), F[1]);
  }],
  /** Splitterigel: Stacheln aus Amethyst. Beim Rollen (Schritt 1 und 3) zieht er den Kopf ein. */
  splitterigel: [34, 28, (b, x, y, r, f) => {
    const G = ['#3c1454', '#7430a4', '#b060e0', '#e0a0fc', '#fce8ff'], S = ['#4c2c30', '#94684c', '#d8a878', '#f4d8ac', '#fff4dc'], rund = f % 2, cx = r === 2 ? x - 2 : x, cy = y - 9;
    if (!rund) for (const k of r === 2 ? [-6, 2] : [-4, 3]) b.rect(cx + k, y - 3, 3, 3, S[1]);
    if (!rund && r === 2) { E(b, cx + 10, y - 6, 5, 4, S); b.rect(cx + 15, y - 6, 2, 2, K); auge(b, cx + 10, y - 9); b.rect(cx + 7, y - 11, 3, 2, S[2]); }
    const stachel = (w, l) => { const dx = Math.sin(w), dy = -Math.cos(w), X = cx + dx * 5, Y = cy + dy * 4; for (let i = 0; i < l; i++) { const n = i < l * 0.55 ? 3 : i < l - 1.4 ? 2 : 1; for (let k = 0; k < n; k++) b.set(X + dx * i + (k - (n >> 1)) * -dy, Y + dy * i + (k - (n >> 1)) * dx, G[i > l - 2 ? 4 : k === 0 ? 3 : k === 1 ? 2 : 1]); } };
    const dreh = rund ? (f === 1 ? 0.25 : 0.6) : 0; E(b, cx, cy, 9, 7.5, G); for (let i = 0; i < (rund ? 11 : 8); i++) { const w = rund ? (i / 11) * 6.28 + dreh : -1.7 + i * 0.48 - (r === 2 ? 0.35 : 0); stachel(w, 7 + (i % 2) * 2); }
    for (const [i, j] of [[-4, -3], [1, -5], [4, -1], [-2, 1], [2, 2], [-6, 1]]) { b.set(cx + i, cy + j, G[4]).set(cx + i, cy + j + 1, G[3]).set(cx + i + 1, cy + j + 1, G[1]); }
    if (!rund && r === 0) { E(b, x, y - 6, 6.4, 5.4, S); E(b, x, y - 4, 3, 2, [S[3], S[3], S[3], S[4], S[4]]); b.rect(x - 1, y - 6, 3, 2, K).set(x - 1, y - 6, '#8c6c70'); auge(b, x - 5, y - 9); auge(b, x + 4, y - 9); b.set(x - 5, y - 5, '#f4988c').set(x + 5, y - 5, '#f4988c'); }
  }],
  /** Moosgolem: großer Fels mit Moos auf den Schultern und einem Pilz im Nacken */
  moosgolem: [48, 48, (b, x, y, r, f) => {
    const F = ['#282430', '#4c4a54', '#747480', '#a0a0a4', '#d0d0c8'], M = ['#1c4428', '#2c6c30', '#4c9c38', '#80c848', '#c4ec70'], s = TAKT[f], u = f % 2;
    const fels = (P, n) => { form(b, P, F, { o: 3, u: 4, rund: false }); void n; };
    for (const k of [-1, 1]) { const h = s * k > 0 ? 2 : 0; fels([[x + k * 6 - 5, y - 11], [x + k * 6 + 5, y - 11], [x + k * 6 + 6, y - h], [x + k * 6 - 6, y - h]], 1); }
    const arm = (k, vorn) => { const v = s * k * 2 * (vorn ? 1 : -1), X = x + k * 16; fels([[X - 4, y - 30 - u], [X + 4, y - 30 - u], [X + 5, y - 18 - v], [X - 5, y - 18 - v]], 2); fels([[X - 5, y - 17 - v], [X + 5, y - 17 - v], [X + 6, y - 8 - v], [X + 3, y - 5 - v], [X - 4, y - 5 - v], [X - 6, y - 9 - v]], 3); b.rect(X - 1, y - 8 - v, 1, 3, F[0]).rect(X + 2, y - 8 - v, 1, 3, F[0]); };
    if (r !== 2) { arm(-1, true); arm(1, true); } else arm(-0.35, false);
    fels([[x - 13, y - 31 - u], [x - 6, y - 35 - u], [x + 7, y - 35 - u], [x + 13, y - 30 - u], [x + 12, y - 15 - u], [x + 6, y - 9 - u], [x - 7, y - 9 - u], [x - 12, y - 16 - u]], 4);
    for (const P of [[[-7, -20], [-3, -17], [-4, -13]], [[6, -26], [3, -22], [5, -18]]]) P.slice(1).forEach((p, i) => b.line(x + P[i][0], y + P[i][1] - u, x + p[0], y + p[1] - u, F[0]));
    const d = r === 2 ? 4 : 0; fels([[x - 7 + d, y - 42 - u], [x + 6 + d, y - 42 - u], [x + 8 + d, y - 34 - u], [x + 5 + d, y - 28 - u], [x - 6 + d, y - 28 - u], [x - 8 + d, y - 35 - u]], 5);
    if (r === 0) { for (const k of [-5, 2]) b.rect(x + k, y - 36 - u, 4, 3, '#1c1020').rect(x + k + 1, y - 36 - u, 2, 2, '#fce860'); b.rect(x - 3, y - 31 - u, 6, 1, '#1c1020'); } else if (r === 2) { b.rect(x + 7, y - 36 - u, 4, 3, '#1c1020').rect(x + 8, y - 36 - u, 2, 2, '#fce860').rect(x + 8, y - 31 - u, 3, 1, '#1c1020'); }
    for (let i = -14; i <= 14; i++) { const h = 3 + Math.floor(hash(i, 3, 9) * 4), Y = y - 35 - u + Math.round((Math.abs(i) / 14) ** 2 * 5); if (Math.abs(i - d) < 8) continue; for (let j = 0; j < h; j++) b.set(x + i, Y + j, M[j === 0 ? 4 : j < h - 1 ? 3 - (i % 3 === 0 ? 1 : 0) : 1]); }
    for (let i = -7; i <= 6; i++) { const h = 2 + Math.floor(hash(i, 5, 9) * 3); for (let j = 0; j < h; j++) b.set(x + i + d, y - 43 - u + j, M[j === 0 ? 4 : j < h - 1 ? 3 : 1]); }
    if (r === 2) arm(-0.1, true); b.rect(x - 11, y - 39 - u, 2, 4, '#f4e4c4').rect(x - 13, y - 41 - u, 6, 2, '#d83c3c').rect(x - 12, y - 42 - u, 4, 1, '#f47850').set(x - 11, y - 41 - u, '#ffffff');
  }],
};

