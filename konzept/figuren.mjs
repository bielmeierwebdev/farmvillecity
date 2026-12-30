/** Baut Porträts und Spielfiguren der Bewohner und das Figurenblatt. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { Pic } from './zeichner.mjs';
import { FACE, PEOPLE } from './bewohner.mjs';
const { PNG } = createRequire(new URL('../prototyp/package.json', import.meta.url))('pngjs');
const c = 1, BASE = { white: '#f4efe6', lash: '#3a2830', mouth: '#8c3f3c', teeth: '#f6f0e4', lip: '#b5604f', blush: '#dd8a72' };
const EYES = {
  open: [['.LLLL.', 'LLLLLL', '.DDDWL', '.SDDW.', '.IDIW.', '.IIIW.', '..kk..'], ['..LLLLL.', '.LLLLLLL', 'LWDDDDWL', '.WDSDDW.', '.WIDDIW.', '.WIIIIk.', '..kkkk..']],
  wide: [['.LLLL.', 'LLLLLL', 'LDDDWL', '.SSDW.', '.SDDW.', '.IDIW.', '.IIIW.', '..kk..'], ['..LLLLL.', '.LLLLLLL', 'LWDDDDWL', '.WSSDDWL', '.WSDDDW.', '.WIDDIW.', '.WIIIIk.', '..kkkk..']],
  half: [['......', '.kkkk.', 'LLLLLL', '.DDDWL', '.IDIW.', '.IIkk.', '......'], ['........', '..kkkkk.', '.LLLLLLL', 'LWDDDDWL', '.WIDDIW.', '.kIIIkk.', '........']],
  narrow: [['......', 'LLLLL.', '.LLLLL', '.SDDWL', '.IDIW.', '..kk..'], ['........', '.LLLLLL.', 'LLLLLLLL', '.WDSDDWL', '.WIDDIW.', '..kkkk..']],
  happy: [['......', '......', '.LLLL.', 'LL..LL', '......'], ['........', '........', '..LLLL..', '.LL..LL.', 'LL....LL']],
};
const KEY = { L: ['lash', 1], W: ['white', 4], D: ['eye', 1], I: ['eye', 4], S: ['white', 6], k: ['skin', 3] };
function head(p, P) {
  const big = p.k > 0.8, w = P.w ?? 1, F = FACE[P.face].map(([x, y]) => [47 + (x - 47) * w, y]);
  p.ell('skin', 64 * w + 1.5, 44, 4, 6.5, { d: 3 }); if (big) p.line('skin', 2, [[65, 41], [67, 44], [64, 47]]);
  p.shape('skin', F, { d: 6 });
  if (!big) return; const y = P.kid ? 39 : 37;
  if (P.stubble) for (let j = 56; j < 76; j++) for (let i = 28; i < 66; i++) { const k = j * p.w + i; if (p.mat[k] === 'skin' && p.part[k] === p.n && (j > 64 || i > 57) && (i + j) % 2) p.lvl[k] = Math.max(2, p.lvl[k] - 1); }
  // Augenbrauen
  const B = { undefined: [35, 33, 34, 33, 32, 35], low: [33, 35, 36, 35, 32, 33], high: [31, 29, 31, 30, 28, 31], sad: [36, 33, 32, 32, 33, 37], raised: [35, 34, 35, 30, 27, 31], bushy: [34, 33, 35, 34, 32, 35] }[P.brows];
  p.line('brow', 3, [[32, B[0]], [36, B[1]], [40, B[2]]], P.brows === 'bushy' ? 3 : P.lash ? 1 : 2); p.line('brow', 3, [[48, B[3]], [53, B[4]], [58, B[5]]], P.brows === 'bushy' ? 3 : 2);
  const [far, near] = EYES[P.eyes]; p.stamp(33, y, far, KEY).stamp(48, y, near, KEY); if (P.lash) p.dot(56, y, 'lash', 1).dot(32, y, 'lash', 1).dot(57, y - 1, 'lash', 1);
  // Nase
  if (P.bigNose) p.ell(P.col.nose ? 'nose' : 'skin', 41, 48, 4.4, 4, { d: 4 }).line('skin', 5, [[42, 40], [41, 45]]); else P.kid ? p.line('skin', 2, [[40, 50], [42, 51]]).dot(41, 48, 'skin', 6) : p.line('skin', 3, [[42, 44], [40, 47], [39, 49]]).line('skin', 2, [[39, 50], [41, 51], [43, 50]]).dot(41, 48, 'skin', 6);
  if (P.freckles) for (const [a, b] of [[35, 49], [37, 51], [34, 52], [46, 50], [50, 49], [53, 51], [49, 52], [56, 49]]) p.dot(a, b, 'skin', 2);
  if (P.blush) for (const [a, b] of [[32, 50], [54, 50]]) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) p.dot(a + i, b + j, 'blush', 4, 'skin');
  if (P.age) { p.line('skin', 2, [[57, 46], [55, 47], [53, 47]]).line('skin', 3, [[37, 46], [35, 47]]); if (P.age > 1) p.line('skin', 3, [[46, 50], [49, 53], [49, 56]]).line('skin', 3, [[38, 28], [46, 27], [54, 28]]).line('skin', 2, [[58, 42], [60, 41]]).line('skin', 2, [[58, 44], [60, 45]]); }
  if (P.scar) p.line('skin', 6, [[52, 30], [54, 38], [58, 50]]);
  if (P.crack) p.line('skin', 1, [[59, 32], [56, 37]]).line('skin', 1, [[60, 47, c], [57, 50, c], [59, 53, c], [55, 57, c]]).line('skin', 1, [[57, 50, c], [53, 51, c]]);
  // Mund
  const m = P.mouth, my = 55;
  if (m === 'smile') p.line('mouth', 2, [[37, my], [41, my + 3], [48, my - 1]]).line('lip', 3, [[40, my + 3], [43, my + 3]]).dot(49, my - 2, 'skin', 2);
  if (m === 'flat') p.line('mouth', 2, [[38, my + 1], [42, my + 1], [46, my]]).line('skin', 3, [[40, my + 3], [43, my + 3]]);
  if (m === 'small') p.line('mouth', 2, [[39, my + 1], [42, my + 2], [45, my]]).line('skin', 3, [[41, my + 3], [43, my + 3]]);
  if (m === 'smirk') p.line('mouth', 2, [[37, my + 2], [42, my + 2], [48, my - 2]]).line('lip', 3, [[40, my + 3], [44, my + 3]]).dot(49, my - 3, 'skin', 2);
  if (m === 'o') p.ell('mouth', 42, my + 1, 2.4, 3, { flat: 1, l: 2, same: 1 });
  if (['grin', 'laugh', 'open', 'gap'].includes(m)) { const h = m === 'laugh' || m === 'open' ? 9 : 6; p.shape('mouth', [[36, my - 2, c], [42, my], [50, my - 3, c], [48, my + h - 2], [40, my + h]], { flat: 1, l: 1, same: 1 }); p.shape('teeth', [[37, my - 1, c], [42, my], [49, my - 2, c], [48, my + 1], [40, my + 2.5]], { flat: 1, l: 5, same: 1, clip: 'mouth' }); if (m === 'gap') p.dot(43, my, 'mouth', 1).dot(43, my + 1, 'mouth', 1).dot(44, my, 'mouth', 1).dot(44, my + 1, 'mouth', 1); if (h > 6) p.shape('lip', [[40, my + 5], [46, my + 3], [47, my + 7], [41, my + 8]], { flat: 1, l: 4, same: 1, clip: 'mouth' }); p.dot(51, my - 4, 'skin', 2); }
  if (P.col.lip && ['smile', 'smirk'].includes(m)) p.line('lip', 4, [[40, my + 2], [43, my + 3], [46, my + 1]]);
}
const glasses = (p) => { if (p.k < 0.8) return; for (const [cx, r] of [[36, 6], [52, 7]]) for (let a = 0; a < 6.3; a += 0.06) p.dot(cx + Math.cos(a) * r, 41 + Math.sin(a) * r, 'm', Math.sin(a) < 0 ? 5 : 3); p.line('m', 4, [[42, 41], [44, 40], [46, 41]]).line('m', 3, [[59, 41], [64, 42]]).dot(33, 39, 'white', 6).dot(48, 39, 'white', 6); };
export function portrait(P) { const p = new Pic(96, 96, 1, 0, 0), up = (fn) => { [p.k, p.ox, p.oy] = P.kid ? [0.94, 3, 16] : [1, 0, 10]; fn(p); [p.k, p.ox, p.oy] = P.kid ? [0.9, 5, 14] : [1, 0, 6]; }; up((q) => P.back(q)); p.shape('skin', [[45, 54], [62, 50], [62, 68], [68, 76], [52, 84], [38, 76], [46, 68]], { d: 4, l: 3 }); P.wear(p); up((q) => { head(q, P); P.front(q); if (P.glasses) glasses(q); }); return p.out({ ...BASE, ...P.col }); }
/** Spielfigur: 40 x 64 Pixel, gut 2,3 Köpfe hoch wie in klassischen Farm-RPGs */
export function figure(P) {
  const f = P.fig, p = new Pic(40, 64), b = (f.build ?? 0) * 0.7, L = 20 - 7 - b, R = 20 + 7 + b, col = { ...BASE, ...P.col, legs: P.col[f.legs] ?? f.legs, shoe: f.shoe, wood: '#7a5236', glow: '#f4c85a' }, K = P.kid ? 7 : 0, hip = 46, k = 0.43, hy = 1 + K;
  const headAt = (fn) => { [p.k, p.ox, p.oy] = [k, 20 - 48 * k, hy + 1]; fn(p); [p.k, p.ox, p.oy] = [1, 0, 0]; }, o = { d: 3 }, sy = 29 + K, sl = f.bare ? 'skin' : f.coat ?? f.top, hh = P.kid ? 50 : hip;
  if (f.staff) { p.shape('wood', [[33, 18, c], [35, 18, c], [35, 60, c], [33, 60, c]], o); p.shape('glow', [[31, 12, c], [37, 12, c], [37, 19, c], [31, 19, c]], { d: 2, l: 5 }); }
  headAt((q) => P.back(q));
  if (f.long) { p.shape(f.foot ? 'skin' : 'shoe', [[14, 56, c], [19, 56, c], [19, 61, c], [13, 61, c]], o).shape('shoe', [[21, 56, c], [26, 56, c], [27, 61, c], [21, 61, c]], o); p.shape('legs', [[L + 1.5, hh - 3, c], [R - 1.5, hh - 3, c], [R + 1.5, 58, c], [20, 59.5], [L - 1.5, 58, c]], { d: 4 }); }
  else for (const [x0, x1] of [[L + 0.8, 19.6], [20.4, R - 0.8]]) { p.shape(f.short ? 'skin' : 'legs', [[x0, hh - 2, c], [x1, hh - 2, c], [x1, 58, c], [x0 + 0.6, 58, c]], o); if (f.short) p.shape('legs', [[x0 - 0.4, hh - 2, c], [x1, hh - 2, c], [x1, hh + 6, c], [x0 - 0.6, hh + 6, c]], o); p.shape(f.foot ? 'skin' : 'shoe', [[x0 - 0.8, 56, c], [x1, 56, c], [x1, 61, c], [x0 - 1.4, 61, c]], o); }
  p.shape(f.top, [[L, sy + 1], [20, sy - 2], [R, sy + 1], [R - 0.4, hh, c], [L + 0.4, hh, c]], { d: 4 });
  if (f.over) p.shape(f.over, [[L + 2, sy + 7, c], [R - 2, sy + 7, c], [R - 0.4, hh + 1, c], [L + 0.4, hh + 1, c]], o).shape(f.over, [[L + 2, sy, c], [L + 4.5, sy, c], [L + 4.5, sy + 8, c], [L + 2, sy + 8, c]], o).shape(f.over, [[R - 4.5, sy, c], [R - 2, sy, c], [R - 2, sy + 8, c], [R - 4.5, sy + 8, c]], o);
  if (f.apron) p.shape(f.apron, [[L + 3, sy + 4, c], [R - 3, sy + 4, c], [R - 2, hh], [R - 1.5, hh + 7, c], [L + 1.5, hh + 7, c], [L + 2, hh]], { d: 4 });
  if (f.belt) p.shape(f.belt, [[L, hh - 3, c], [R, hh - 3, c], [R, hh - 1, c], [L, hh - 1, c]], { d: 2 });
  if (f.coat) p.shape(f.coat, [[L - 0.5, sy], [17.5, sy - 1, c], [17, hh, c], [16, hh + 7, c], [L - 1.5, hh + 7, c]], o).shape(f.coat, [[22.5, sy - 1, c], [R + 0.5, sy], [R + 1.5, hh + 7, c], [24, hh + 7, c], [23, hh, c]], o);
  if (f.strap) p.shape(f.strap, [[R - 3, sy, c], [R, sy + 1, c], [L + 3, hh, c], [L, hh, c]], { d: 2 });
  for (const s of [-1, 1]) { const x = s < 0 ? L : R; p.shape(sl, [[x - s * 1.5, sy], [x + s * 2.4, sy + 2], [x + s * 3.4, hh - 4, c], [x - s * 0.2, hh - 3, c]], o); p.ell('skin', x + s * 1.8, hh - 2, 2.1, 2.3, o); }
  if (f.chain) for (let t = 0; t < 7; t++) p.dot(L + 2 + t * ((R - L - 4) / 6), sy + 2 + Math.sin((t / 6) * Math.PI) * 5, f.chain, 5);
  if (f.scarf) p.shape(f.scarf, [[L + 1, sy - 1], [20, sy + 2], [R - 1, sy - 1], [R - 2, sy + 4], [20, sy + 6], [L + 2, sy + 4]], o).shape(f.scarf, [[23, sy + 3, c], [27, sy + 3, c], [27, sy + 13, c], [23.5, sy + 13, c]], o);
  headAt((q) => { head(q, P); }); const ey = hy + 18.5, eye = (x) => { if (P.eyes === 'happy') { for (const q of [0, 1, 2]) p.dot(x + q - 0.5, ey + (q === 1 ? 0 : 1), 'lash', 0); return; } p.dot(x, ey - 1, 'lash', 0).dot(x + 1, ey - 1, 'lash', 0).dot(x, ey, 'eye', 1).dot(x + 1, ey, 'eye', 1).dot(x, ey + 1, 'eye', 3).dot(x + 1, ey + 1, 'eye', 3); if (P.eyes === 'wide') p.dot(x, ey, 'white', 6); };
  eye(15); eye(21); if (P.mouth !== 'none') p.dot(18, ey + 5, 'mouth', 3).dot(19, ey + 5, 'mouth', 3); if (P.glasses) for (const x of [14, 20]) for (let i = 0; i < 4; i++) p.dot(x + i, ey - 2, 'm', 4).dot(x + i, ey + 2, 'm', 3);
  headAt((q) => P.front(q)); return p.out(col);
}
const png = (w, h, px) => { const q = new PNG({ width: w, height: h }); q.data = Buffer.from(px); return PNG.sync.write(q); }, url = (...a) => `data:image/png;base64,${png(...a).toString('base64')}`;
const CW = 300, CH = 262, cells = PEOPLE.map((P, i) => { const X = (i % 5) * CW + 10, Y = Math.floor(i / 5) * CH + 10, [bg, tone] = i < 6 ? ['#a9c79a', '#eef2dc'] : i < 10 ? ['#8f93b8', '#e6e4f0'] : ['#cdb083', '#f5ead0'];
  return `<g transform="translate(${X} ${Y})"><rect width="${CW - 10}" height="${CH - 10}" rx="4" fill="${tone}" stroke="#5b3a26" stroke-width="3"/><rect x="10" y="10" width="196" height="196" fill="${bg}" stroke="#8a5a36" stroke-width="4"/><image x="12" y="12" width="192" height="192" href="${url(96, 96, portrait(P))}" style="image-rendering:pixelated"/><image x="208" y="74" width="80" height="128" href="${url(40, 64, figure(P))}" style="image-rendering:pixelated"/><text x="${(CW - 10) / 2}" y="228" font-size="20" font-weight="700">${P.name}</text><text x="${(CW - 10) / 2}" y="245" font-size="13">${P.job}</text></g>`; });
fs.writeFileSync(new URL('../docs/bilder/bewohner.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW * 5 + 10} ${CH * 4 + 10}" width="${CW * 5 + 10}" height="${CH * 4 + 10}" font-family="Segoe UI, sans-serif" text-anchor="middle" fill="#3a2418"><rect width="100%" height="100%" fill="#fdf8ea"/>${cells.join('')}</svg>`);
fs.writeFileSync(new URL('./figuren.json', import.meta.url), JSON.stringify(Object.fromEntries(PEOPLE.map((P) => [P.name, Buffer.from(figure(P)).toString('base64')]))));
