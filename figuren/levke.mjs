/** Levke Harmsen, Bootsbauerin, 27. Mustercharakter des neuen Designsystems. */
import { Bild } from './pinsel.mjs';
import { pose, sicht } from './skelett.mjs';
const c = 1;
export const PAL = {
  haut: ['#5b1c38', '#a23f47', '#d5714f', '#f0996a', '#fcbf8d', '#ffdbb0'],
  haar: ['#541c34', '#8d3f33', '#c4733a', '#e8a54c', '#fad277', '#fff2b4'],
  tuch: ['#561536', '#9a2240', '#d1403f', '#ee6d4d', '#ffa06d'],
  pulli: ['#1d1338', '#272457', '#2f4180', '#3f66a6', '#5f93c6'],
  latz: ['#5f1f2e', '#a24b20', '#dc841c', '#f8b62c', '#ffe066'],
  wange: ['#f7a47c'],
  metall: ['#4b2a3c', '#9c6a4a', '#e6c068', '#fff3bd'],
  stoff: ['#6e3440', '#c08a63', '#f0d9a8', '#fff4d6'],
  weiss: ['#6d5a80', '#b9b3cf', '#ffffff'], auge: ['#2a1338', '#1c4a66', '#2f8a9b', '#6fd0c2'], lippe: ['#7a1f3c', '#c04a4f', '#e67a68', '#f7a68a'],
};
const KEY = { L: ['auge', 0], l: ['haut', 0], W: ['weiss', 2], w: ['weiss', 1], D: ['auge', 0], I: ['auge', 1], i: ['auge', 2], j: ['auge', 3], S: ['weiss', 2], k: ['haut', 3], K: ['haut', 2], n: ['haut', 1], h: ['haut', 5], o: ['metall', 0], g: ['metall', 2], q: ['metall', 1], t: ['metall', 3], m: ['lippe', 0], u: ['lippe', 1], v: ['lippe', 2], V: ['lippe', 3] };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], rev = (r) => r.map((s) => [...s].reverse().join(''));
/** Zopf: abwechselnd linke und rechte Schlaufe entlang einer Linie */
function zopf(p, P, n, o = {}) {
  const at = (t) => { const g = t * (P.length - 1), k = Math.min(P.length - 2, Math.floor(g)); return lerp(P[k], P[k + 1], g - k); };
  p.limb('haar', P, P.map((_, i) => 6.6 - i * 0.5), { base: 2 });
  const Z = { 5: ['haar', 5], 4: ['haar', 4], 3: ['haar', 3], 2: ['haar', 2], n: ['haar', 1], N: ['haar', 0] };
  for (let i = 0; i < n; i++) { const [x, y] = at(i / n).map(Math.round); p.stamp(i % 2 ? x - 1 : x - 3, y - 1, i % 2 ? ['.43N', '4332', 'n22N'] : ['N54.', '5443', 'N33n'], Z); }
  if (!o.ohne) { const [x, y] = P.at(-1), q = o.q ?? 0; p.limb('haar', [[x + q * 0.3, y + 2.5], [x + q * 0.8, y + 5], [x + q * 1.6, y + 7]], [3.6, 4, 1.6], { base: 3 }); p.flat('tuch', [[x - 2.2, y + 1.6, c], [x + 2.2, y + 1.6, c], [x + 2.2, y + 3.6, c], [x - 2.2, y + 3.6, c]], 2); p.set(x - 1, y + 2, 'tuch', 4); }
}
/** Ganzkörperfigur 48 x 72. dir: down, up, left, right. f: 0 bis 7 Laufbild, -1 Stand */
export function sprite(dir, f = -1, blink = false) {
  const p = new Bild(48, 72, PAL), H = 'haar', q = pose(f, { stemm: true }), S = sicht[dir], side = dir === 'left' || dir === 'right', up = dir === 'up', hh = q.hh, L = (x, z, h) => S({ x, z, h: hh + h }), lag = (d) => (q.go ? Math.sin(q.w * 2 - d) : 0), lag1 = (d) => (q.go ? Math.sin(q.w - d) : 0);
  const near = dir === 'left' ? 1 : -1, X0 = up ? 1 : -1;
  // Gummistiefel und Hosenbein
  const bein = (k) => { const b = q.bein[k], far = side && k !== near, D = far ? -1 : 0, ho = S(b.hip), kn = S(b.knee), fu = S(b.fuss), top = lerp(kn, fu, 0.42), he = S(b.ferse), sp = S(b.spitze);
    p.limb('latz', [ho, kn, lerp(kn, fu, 0.55)], side ? [9, 7.6, 7.4] : [8.4, 7.2, 7], { base: 3 + D });
    if (!far) { const n = lerp(ho, kn, 0.9); p.line('latz', [[n[0] + 1, n[1] + 1], [n[0] - 1.6, n[1] + 2.4]], 2 + D); }
    if (side) { p.limb('tuch', [[he[0], he[1] - 1.9], lerp([he[0], he[1] - 2.1], [sp[0], sp[1] - 1.8], 0.55), [sp[0], sp[1] - 1.5]], [5, 4.8, 3.9], { base: 2 + D }); p.limb('tuch', [top, lerp(top, fu, 0.6), [fu[0], fu[1] + 0.6]], [7.2, 6, 5.2], { base: 2 + D, cut: 1 }); const v = lerp(he, sp, 0.35), T = lerp(top, fu, 0.9); p.flat('tuch', [[T[0] - 1.6, T[1] - 1], [T[0] + 1.6, T[1] - 1], [v[0] + 1.7, v[1] - 2], [v[0] - 1.7, v[1] - 2]], 2 + D); if (!far) { p.set(sp[0], sp[1] - 2.4, 'tuch', 4); p.set(sp[0] + (dir === 'left' ? 1 : -1), sp[1] - 2.6, 'tuch', 3); } }
    else { const z = up ? he : sp, sole = up && b.pitch < -20; p.limb('tuch', [top, fu, [fu[0], fu[1] + 0.8]], [7.2, 6.6, 6.6], { base: 2, cut: 1 }); const y = Math.max(z[1], fu[1] + 1.6); p.flat('tuch', [[fu[0] - 4 - k * X0 * 0.4, y - 1.2], [fu[0] - 3, y - 4.6], [fu[0] + 3, y - 4.6], [fu[0] + 4 - k * X0 * -0.4, y - 1.2], [fu[0] + 2.8, y + 0.9], [fu[0] - 2.8, y + 0.9]], sole ? 1 : 2, { line: 0 }); if (!sole) { p.flat('tuch', [[fu[0] - 2.2, y - 5], [fu[0] + 2.2, y - 5], [fu[0] + 2, y - 2.6], [fu[0] - 2, y - 2.6]], 2); p.line('tuch', [[fu[0] - 2, y - 2], [fu[0] - 1.4, y - 2.8], [fu[0], y - 3]], 4); } }
    const d = [fu[0] - top[0], fu[1] - top[1]], l = Math.hypot(...d) || 1, nx = -d[1] / l, ny = d[0] / l, a = [top[0] + nx * 3.1, top[1] + ny * 3.1], e = [top[0] - nx * 3.1, top[1] - ny * 3.1]; p.line('tuch', [a, e], far ? 1 : 4); };
  // Arm: hochgekrempelter Ärmel, Unterarm, Hand
  const arm = (k, D = 0) => { const a = q.arm[k], sh = S(a.sh), el = S(a.el), ha = S(a.hand), m = lerp(el, ha, 0.12); p.limb('haut', [el, lerp(el, ha, 0.5), ha], [4.4, 4.2, 3.4], { base: 4 + D, line: 1 }); p.limb('haut', [lerp(el, ha, 0.98), lerp(el, ha, 1.22)], [4.6, 3.8], { base: 4 + D, line: 1 }); p.limb('pulli', [[sh[0], sh[1] + 0.6], lerp(sh, el, 0.5), m], side ? [6.6, 6.2, 5.8] : [5.8, 5.8, 5.6], { base: 3 + D }); const d = [ha[0] - el[0], ha[1] - el[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], z = lerp(el, ha, 0.3); p.limb('pulli', [[z[0] + n[0] * 1.9, z[1] + n[1] * 1.9], [z[0] - n[0] * 1.9, z[1] - n[1] * 1.9]], [2.6, 2.6], { base: 4 + D, open: 1 }); p.line('pulli', [lerp([z[0] + n[0] * 2, z[1] + n[1] * 2], ha, 0.18), lerp([z[0] - n[0] * 2, z[1] - n[1] * 2], ha, 0.18)], 0); };
  // Lappen in der rechten Gesäßtasche schwingt mit
  const lappen = () => { const a = L(-4.6, -4.4, 1.2), b = L(-4.9, -4.9 - lag1(0.4) * 1.3, -2.4), e = L(-5.2, -5 - lag1(0.9) * 2.8, -5.6); p.limb('stoff', [a, b, e], [3, 3.8, 4.4], { base: 2, cut: 1 }); p.line('tuch', [lerp(b, e, 0.55), [lerp(b, e, 0.55)[0] + 1, lerp(b, e, 0.55)[1]]], 2); };
  if (side) {
    const sg = near; arm(-near, -1); bein(-near); if (dir === 'left') lappen(); bein(near);
    if (dir === 'right') { const w = lag(0.6); zopf(p, [L(3, 3, 12.4), L(3, 4.2 + w * 0.3, 9.4), L(3, 4.4 + w * 0.7, 7.4)], 3, { q: w }); }
    const R = (P) => P.map(([z, h, e]) => [...L(0, z, h), e]);
    p.flat('pulli', R([[-2.6, 16.4], [-4.6, 13], [-4.2, 8.5], [-3.7, 5], [4, 5], [5, 9.6], [4.2, 13.4], [2.6, 16.4]]), 2, { line: 0 });
    p.flat('latz', R([[-3.9, 7], [-4.1, 5], [-5.6, 0.8], [-4.8, -3.4], [0, -4.4], [4.6, -3.2], [4.8, 1], [4.4, 5], [5.6, 9.4], [4.6, 11.4], [2.2, 11], [1.4, 7.4]]), 3, { line: 0 });
    p.flat('latz', R([[-3.6, -3.4], [3.6, -3.4], [3.2, -6], [-3.4, -6]]), 3); p.line('latz', R([[3, 11], [1.4, 14.6], [-1.6, 15.2], [-3.4, 12.2], [-3.4, 7.4]]).map((a) => a.slice(0, 2)), 3, 2); p.line('latz', R([[-3.6, 5.2], [3.8, 5.2]]).map((a) => a.slice(0, 2)), 2); p.line('latz', R([[-1.6, 3.4], [0.6, 1.4], [0.8, -0.8]]).map((a) => a.slice(0, 2)), 1);
    const hl = dir === 'left' ? 1 : -1; p.line('latz', R([[3.6 * hl, 3.6], [3.8 * hl, 0]]).map((a) => a.slice(0, 2)), 4); { const b = L(0, 3.4, 9.8); p.set(b[0], b[1], 'metall', 3); p.set(b[0], b[1] + 1, 'metall', 1); }
    if (dir === 'right') lappen();
    kopfSeite(p, q, dir, blink); arm(near); if (dir === 'left') { const w = lag(0.6), y = q.bob; zopf(p, [[30, 27 + y], [27.6, 31 + y], [24.6 + w * 0.3, 34.6 + y], [23 + w * 0.8, 38 + y]], 6, { q: w }); }
    return p;
  }
  // Vorder- und Rückansicht
  const X = up ? -1 : 1, hinten = [1, -1].sort((a, b) => (q.bein[a].fuss.z - q.bein[b].fuss.z) * X), A = [1, -1].filter((k) => q.arm[k].hand.z * X < -1.5); if (!up) lappen(); A.forEach((k) => arm(k)); hinten.forEach(bein);
  const s = q.wiege, tw = q.twist * 0.7, B = (P) => P.map(([x, h, e]) => [24 + x + (h < 6 ? s : -s * 0.4), BODEN_Y(hh + h + (h > 9 ? (x > 0 ? -tw : tw) * X * 0.5 : 0)), e]);
  p.flat('pulli', B([[-3, 17], [-6.6, 14.6], [-7.4, 11.4], [-6, 6], [6, 6], [7.4, 11.4], [6.6, 14.6], [3, 17]]), 2, { line: 0 }); p.flat('pulli', B([[-5.8, 13.6], [-3.6, 14.6], [-4.2, 8], [-5.6, 8]]), 3);
  p.flat('latz', B([[-5.8, 7.4], [0, 7], [5.8, 7.4], [6.6, 4], [7.8, 0.4], [7.4, -3.6], [1.4, -4.8], [-1.4, -4.8], [-7.4, -3.6], [-7.8, 0.4], [-6.6, 4]]), 3, { line: 0 });
  p.flat('latz', B([[-6.4, -3, c], [-1, -3.8, c], [-1, -7, c], [-6.2, -7, c]]), 3); p.flat('latz', B([[1, -3.8, c], [6.4, -3, c], [6.2, -7, c], [1, -7, c]]), 2); p.line('latz', B([[0, -2.6], [0, -8.6]]).map((a) => a.slice(0, 2)), 0); p.flat('latz', B([[3.6, 6], [5.4, 6], [6.6, 1], [6.2, -3.4], [4.4, -3]]), 2); p.line('latz', B([[-5.4, 5], [-6.4, 1], [-6.2, -3]]).map((a) => a.slice(0, 2)), 4);
  if (!up) {
    p.flat('latz', B([[-4.4, 11.6, c], [4.4, 11.6, c], [5.2, 6, c], [-5.2, 6, c]]), 3, { line: 0 }); p.flat('latz', B([[-4.6, 7.4, c], [4.8, 7.4, c], [5.2, 4.6, c], [-5.2, 4.6, c]]), 3); p.line('latz', B([[-3.4, 10.6], [3, 10.6]]).map((a) => a.slice(0, 2)), 4); p.line('latz', B([[3.6, 9.8], [4.4, 5.4]]).map((a) => a.slice(0, 2)), 2); p.flat('latz', B([[-2.2, 9.4, c], [2.4, 9.4, c], [2, 6, c], [-1.8, 6, c]]), 2, { line: 1 }); p.line('latz', B([[-5.6, 4.6], [-4, 2.4], [-3.8, 0.6]]).map((a) => a.slice(0, 2)), 1); p.line('latz', B([[5.8, 4.6], [4.2, 2.4], [4, 0.6]]).map((a) => a.slice(0, 2)), 1);
    for (const x of [-1, 1]) { p.line('latz', B([[x * 3.6 - 0.5, 11.4], [x * 4.1 - 0.5, 15.6]]).map((a) => a.slice(0, 2)), x < 0 ? 3 : 2, 2); const b = B([[x * 3.4, 10.9]])[0]; p.set(b[0], b[1], 'metall', 3, { fix: 1 }); }
  } else {
    p.flat('latz', B([[-4.8, 9.2], [0, 10], [4.8, 9.2], [5.6, 5], [-5.6, 5]]), 3, { line: 0 }); p.flat('latz', B([[-5.4, 6.4, c], [5.4, 6.4, c], [5.8, 4, c], [-5.8, 4, c]]), 3); for (const x of [-1, 1]) p.line('latz', B([[x * 4.6 - 0.5, 15.4], [x * 1.4 - 0.5, 11.4], [-x * 1.2 - 0.5, 9.4]]).map((a) => a.slice(0, 2)), x < 0 ? 3 : 2, 2); { const b = B([[-0.5, 11.2]])[0]; p.stamp(b[0], b[1], ['gt'], KEY); }
    p.line('latz', B([[-5.4, 4.2], [5.4, 4.2]]).map((a) => a.slice(0, 2)), 2); for (const x of [-1, 1]) p.flat('latz', B([[x * 3.5 - 1.9, 2.6, c], [x * 3.5 + 1.9, 2.6, c], [x * 3.5 + 1.6, -1.6, c], [x * 3.5, -2.4, c], [x * 3.5 - 1.6, -1.6, c]]), x < 0 ? 3 : 2, { line: 1 }); lappen();
  }
  [1, -1].filter((k) => !A.includes(k)).forEach((k) => arm(k));
  kopfVorn(p, q, up, blink); { const w = lag(0.6), y = q.bob; if (!up) zopf(p, [[32.4, 27 + y], [32.6 + w * 0.2, 31 + y], [31.8 + w * 0.5, 34.6 + y], [31 + w, 38 + y]], 6, { q: w }); else zopf(p, [[17.4, 26 + y], [15.6 + w * 0.3, 29.4 + y], [14.6 + w * 0.4, 32 + y]], 4, { ohne: 1 }); }
  return p;
}
const BODEN_Y = (h) => 68.5 - h;
/** Schleife: Knoten und zwei Zipfel, die beim Gehen wippen */
function schleife(p, x, y, m, w) { const X = (v) => x + m * v; p.flat('tuch', [[X(-1), y - 1], [X(-3.4), y - 4.6 - w], [X(-0.6), y - 5.6 - w], [X(1.6), y - 1]], 3, { line: 0 }); p.flat('tuch', [[X(1), y - 1.6], [X(5.4), y - 3.4 + w], [X(6), y + 0.8 + w], [X(1.4), y + 1.6]], 2, { line: 0 }); p.flat('tuch', [[x - 1.9, y - 1.9], [x + 1.9, y - 1.9], [x + 1.9, y + 1.9], [x - 1.9, y + 1.9]], 3, { line: 0 }); p.set(x - 1, y - 1, 'tuch', 4, { fix: 1 }); }
const kragen = (p, a, b, y) => { p.flat('pulli', [[a + 0.6, y - 2.4], [(a + b) / 2, y - 1.8], [b - 0.6, y - 2.4], [b + 0.4, y + 1], [(a + b) / 2, y + 2.4], [a - 0.4, y + 1]], 3, { line: 0 }); for (let x = a + 2; x < b - 0.5; x += 2) p.line('pulli', [[x, y - 0.6], [x, y + 1]], 1); };
function kopfVorn(p, q, up, blink) {
  const H = 'haar', w = q.go ? Math.round(Math.sin(q.w * 2 - 0.9)) : 0; p.dy = q.bob; p.flat('haut', [[21, 25, c], [27, 25, c], [27, 31, c], [21, 31, c]], 2); if (!up) kragen(p, 19, 29, 30.4);
  if (up) { // Haar wird vom Scheitel zur linken Schulter gestrichen und dort geflochten
    kragen(p, 19, 29, 30.4); p.flat(H, [[13, 17], [16, 7], [24, 4], [32, 7], [35, 17], [33.6, 24], [29, 28], [22, 29], [15, 28], [13, 23]], 1, { line: 0 });
    p.strand(H, [[30, 8], [34, 15], [32, 23], [24, 28.4]], 6, { amp: 0.4, ph: 1, taper: [0.7, 0.5], hi: 0.3 }); p.strand(H, [[27, 7], [31, 14], [28.6, 21], [20, 28]], 6.4, { amp: 0.5, ph: 2, taper: [0.7, 0.5], hi: 0.32 }); p.strand(H, [[24, 7], [26.4, 14], [23.6, 21], [17.4, 27.4]], 6.4, { amp: 0.5, ph: 4, taper: [0.7, 0.5], hi: 0.34 }); p.strand(H, [[21, 7], [20.6, 14], [18.6, 21], [15.8, 27]], 6.4, { amp: 0.5, ph: 5, taper: [0.7, 0.5], hi: 0.34 }); p.strand(H, [[18, 8], [14.8, 14], [14.4, 21], [15.2, 26.4]], 5, { amp: 0.4, ph: 3, taper: [0.7, 0.5], hi: 0.3 });
  } else {
    p.flat(H, [[13, 17], [16, 7], [24, 4], [32, 7], [35, 17], [34, 25], [28, 28], [20, 28], [14, 25]], 1, { line: 0 });
    p.flat('haut', [[15.6, 12, c], [32.4, 12, c], [32.8, 20], [31, 25], [27, 28.4], [24, 29.2], [21, 28.4], [17, 25], [15.2, 20]], 4, { line: 1 }); p.flat('haut', [[32, 19], [30, 25], [25, 28.4], [31, 26]], 3); p.line('haut', [[20.4, 28], [24, 29], [27.6, 28], [30.6, 25]], 2); p.flat('haut', [[16, 13, c], [32, 13, c], [32, 17], [24, 16], [16, 18]], 3);
    if (blink) { p.line('auge', [[18, 22], [21, 22]], 0); p.line('auge', [[27, 22], [30, 22]], 0); } else { p.stamp(18, 19, ['.lLL', 'lWDD', '.WIi', '..KK'], KEY); p.stamp(27, 19, ['LLl.', 'DDWl', 'iIW.', 'KK..'], KEY); }
    p.line(H, [[18, 17], [21, 17]], 1); p.line(H, [[27, 16.6], [30, 16.4]], 1); p.set(24, 23, 'haut', 3); p.set(25, 23, 'haut', 2); p.line('lippe', [[23, 26], [25, 26]], 0); p.set(26, 25, 'lippe', 1); p.set(22, 25, 'haut', 2); for (const x of [18, 19, 29, 30]) p.set(x, 24, 'wange', 0);
    p.strand(H, [[26, 9], [17, 10], [14, 18], [14.4, 24 + w * 0.4], [16, 28 + w]], 6, { amp: 0.5, ph: 2 }); p.strand(H, [[27, 9], [23, 14], [17, 17]], 6.4, { amp: 0.5, hi: 0.4, ph: 4 }); p.strand(H, [[27, 9], [31, 13], [33, 21], [33.4, 26]], 6, { amp: 0.5, taper: [0.5, 0.5], ph: 1 }); p.strand(H, [[27, 9], [29, 14], [31.4, 18.4]], 4, { amp: 0.3, ph: 2 });
  }
  p.strand(H, [[14, 13], [18, 6], [24, 4], [30, 6], [34, 13]], 5, { amp: 0.4, taper: [0.6, 0.6], hi: 0.3, ph: 2 }); p.strand('tuch', [[13.6, 16.4], [17, 9.5], [24, 7.4], [31, 9.5], [34.4, 16.4]], 4.2, { amp: 0, taper: [0.9, 0.9], base: 2, hi: 0.3 });
  schleife(p, up ? 18.6 : 29.4, 7.4, up ? -1 : 1, w); if (!up) p.set(32, 25, 'metall', 2, { fix: 1 }); p.dy = 0;
}
function kopfSeite(p, q, dir, blink) {
  const H = 'haar', w = q.go ? Math.round(Math.sin(q.w * 2 - 0.9)) : 0, l = dir === 'left', M = (P) => (l ? P : P.map(([x, y, e]) => [47 - x, y, e])), px = (x, y, m, v) => p.set(l ? x : 47 - x, y, m, v, { fix: 1 }), st = (x, y, r) => p.stamp(l ? x : 48 - x - r[0].length, y, l ? r : rev(r), KEY); p.dy = q.bob;
  p.flat('haut', M([[21, 25, c], [27, 25, c], [28, 31, c], [21, 31, c]]), 2); { const a = l ? 19.4 : 19.6; kragen(p, a, a + 8.4, 30.4); }
  p.flat(H, M([[17, 12], [21, 6], [29, 5], [35.4, 11], [36, 18], [33, 25], [28, 28], [24, 24]]), 1, { line: 0 });
  p.flat('haut', M([[15.4, 12, c], [28, 11, c], [29, 20], [27, 25.6], [22, 29.2], [18, 29.4], [16, 28, c], [15.8, 25.4, c], [15.2, 24.4, c], [14, 23.4, c], [14.8, 21.6, c], [15.4, 19.5, c]]), 4, { line: 1 }); p.flat('haut', M([[28, 19], [26, 25], [20, 29], [26, 27]]), 3); p.line('haut', M([[17.4, 29], [21.6, 29], [26, 25.6]]), 2); p.flat('haut', M([[16, 13, c], [27, 13, c], [27, 17], [16, 17]]), 3);
  if (blink) p.line('auge', M([[17, 22], [20, 22]]), 0); else st(17, 19, ['LLl.', 'DDWl', 'iIW.', 'KK..']); for (const x of [17, 18, 19, 20]) px(x, x < 19 ? 16 : 17, H, 1); px(17, 26, 'lippe', 0); px(18, 26, 'lippe', 0); px(19, 25, 'lippe', 1); px(16, 26, 'lippe', 1); px(21, 24, 'wange', 0); px(22, 24, 'wange', 0); px(16, 22, 'haut', 5);
  // Haar läuft vom Gesicht nach hinten in den Nacken
  p.strand(H, M([[29, 8], [34.4, 13], [34, 20], [29.4, 27.4]]), 7, { amp: 0.5, taper: [0.7, 0.55], ph: 1, hi: 0.3 }); p.strand(H, M([[27, 8], [30.4, 14], [30.4, 21], [28.6, 27]]), 6, { amp: 0.5, taper: [0.7, 0.55], ph: 3, hi: 0.3 }); p.strand(H, M([[26, 8], [25.6, 14], [27, 20], [28, 25.6]]), 5, { amp: 0.4, taper: [0.7, 0.5], ph: 2, hi: 0.35 });
  p.strand(H, M([[26, 7], [19, 7.4], [14.8, 13], [15.4, 18 + w * 0.4]]), 6, { amp: 0.4, ph: 2 }); p.strand(H, M([[27, 8], [24, 12], [18, 15.4]]), 6.4, { amp: 0.3, taper: [0.7, 0.2], ph: 5 }); p.strand(H, M([[25, 12], [24.4, 18], [23.4, 23 + w]]), 3, { amp: 0, hi: 0.5, ph: 2 });
  p.strand(H, M([[24, 5], [31, 6], [35.4, 12], [35.4, 18]]), 5, { amp: 0.4, taper: [0.5, 0.5], hi: 0.35, ph: 2 }); p.strand('tuch', M([[22, 4.6], [26.6, 8], [29.4, 14], [29.6, 21]]), 4.2, { amp: 0, taper: [0.9, 0.6], base: 2, hi: 0.3 });
  if (l) { schleife(p, 23.4, 7.4, 1, w); px(26, 25, 'metall', 2); px(26, 26, 'metall', 1); } else { p.flat('tuch', [[23, 6], [21.6, 2.6 - w], [25, 2 - w], [26.4, 6]], 2, { line: 0 }); px(26, 25, 'metall', 2); }
  p.dy = 0;
}
export const bild = (dir, f, b) => sprite(dir, f, b).fertig({ clean: 2, outline: false });
export function neben(L, gap = 0) { const w = L.reduce((s, i) => s + i.w + gap, 0), h = Math.max(...L.map((i) => i.h)), px = Buffer.alloc(w * h * 4); let x = 0; for (const i of L) { for (let y = 0; y < i.h; y++) i.px.copy(px, ((y + h - i.h) * w + x) * 4, y * i.w * 4, (y + 1) * i.w * 4); x += i.w + gap; } return { w, h, px }; }
export const unter = (L) => ({ w: L[0].w, h: L.reduce((s, i) => s + i.h, 0), px: Buffer.concat(L.map((i) => i.px)) });
