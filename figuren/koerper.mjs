/** Gemeinsamer Körper aller Bewohner auf dem Skelett. Jede Figur liefert Palette, Maße, Haltung, Kleidung und Kopf. */
import { Bild } from './pinsel.mjs';
import { pose, sicht } from './skelett.mjs';
const c = 1;
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], rev = (r) => r.map((s) => [...s].reverse().join(''));
export const KEY = { l: ['haut', 0], n: ['haut', 1], K: ['haut', 2], k: ['haut', 3], b: ['haut', 4], h: ['haut', 5], W: ['weiss', 2], w: ['weiss', 1], L: ['auge', 0], D: ['auge', 0], I: ['auge', 1], i: ['auge', 2], j: ['auge', 3], m: ['lippe', 0], u: ['lippe', 1], v: ['lippe', 2], V: ['lippe', 3], o: ['metall', 0], q: ['metall', 1], g: ['metall', 2], t: ['metall', 3] };
export function figur(C, dir, f = -1, blink = false) {
  const p = new Bild(48, 72, C.pal), q = pose(f, C.mass), S = sicht[dir], side = dir === 'left' || dir === 'right', up = dir === 'up', hh = q.hh, r = { rumpf: 13.2, ...C.mass }.rumpf, near = dir === 'left' ? 1 : -1, X = up ? -1 : 1, tw = q.twist * 0.7;
  C.haltung?.(q, hh); const hoch = (h) => (h > 0 ? h * (r / 13.2) : h), lag = (d) => (q.go ? Math.sin(q.w * 2 - d) : 0), lag1 = (d) => (q.go ? Math.sin(q.w - d) : 0);
  const L = (x, z, h) => S({ x, z, h: hh + hoch(h) }), R = (P) => P.map(([z, h, e]) => [...L(0, z, h), e]), B = (P) => P.map(([x, h, e]) => [24 + x + (h < 6 ? q.wiege : -q.wiege * 0.4), 68.5 - hh - hoch(h) - (h > 9 ? (x > 0 ? -tw : tw) * X * 0.5 : 0), e]);
  const l = dir !== 'right', M = (P) => (l ? P : P.map(([x, y, e]) => [47 - x, y, e])), z = { p, q, C, dir, side, up, near, X, hh, blink, lag, lag1, L, R, B, M, l, dy: Math.round(35.25 - hh - r), wipp: q.go ? Math.round(Math.sin(q.w * 2 - 0.9)) : 0, px: (x, y, m, v) => p.set(l ? x : 47 - x, y, m, v, { fix: 1 }), st: (x, y, rows, K = KEY) => p.stamp(l ? x : 48 - x - rows[0].length, y, l ? rows : rev(rows), K) };
  const bein = (k) => {
    const b = q.bein[k], far = side && k !== near, D = far ? -1 : 0, ho = S(b.hip), kn = S(b.knee), fu = S(b.fuss), he = S(b.ferse), sp = S(b.spitze), top = lerp(kn, fu, C.schaft), W = C.beinB ?? [8.4, 7.2, 7], sb = C.schuhBase ?? 2, m = 'schuh';
    if (C.socke) p.limb(C.socke, [lerp(kn, fu, 0.45), fu], [5.2, 4.8], { base: 3 + D });
    if (C.kurzhose) { // kurze Hose: Bein in Hautfarbe, Socke, Hosenbein bis übers Knie
      p.limb('haut', [ho, kn, lerp(kn, fu, 0.5), fu], [6.4, 5.4, 5.4, 4.4], { base: 4 + D, line: 1 }); if (!far) p.set(kn[0], kn[1] + 1, 'haut', 3); p.limb('strumpf', [lerp(kn, fu, 0.52), fu], [5.8, 5.2], { base: 3 + D, cut: 1 }); p.limb('hose', [ho, lerp(ho, kn, C.kurzhose)], side ? [8.6, 8.4] : [8.2, 8], { base: 3 + D, cut: 1 });
    } else p.limb('hose', [ho, kn, lerp(kn, fu, C.saum ?? 0.55)], side ? W.map((w) => w + 0.4) : W, { base: 3 + D, cut: C.socke ? 1 : 0 }); if (C.socke) { const e = lerp(kn, fu, (C.saum ?? 0.55) - 0.02); p.line('hose', [[e[0] - 2.6, e[1]], [e[0] + 2.6, e[1]]], 4 + D); }
    if (!far && !C.kurzhose) { const n = lerp(ho, kn, 0.9); p.line('hose', [[n[0] + 1, n[1] + 1], [n[0] - 1.6, n[1] + 2.4]], 2 + D); }
    if (side) { p.limb(m, [[he[0], he[1] - 1.9], lerp([he[0], he[1] - 2.1], [sp[0], sp[1] - 1.8], 0.55), [sp[0], sp[1] - 1.5]], [5, 4.8, 3.9], { base: sb + D }); if (C.schaft < 0.8) p.limb(m, [top, lerp(top, fu, 0.6), [fu[0], fu[1] + 0.6]], [6.8, 6, 5.2], { base: sb + D, cut: 1 }); const v = lerp(he, sp, 0.35), T = lerp(top, fu, 0.9); p.flat(m, [[T[0] - 1.6, T[1] - 1], [T[0] + 1.6, T[1] - 1], [v[0] + 1.7, v[1] - 2], [v[0] - 1.7, v[1] - 2]], sb + D); if (!far) { p.set(sp[0], sp[1] - 2.4, m, sb + 2); p.set(sp[0] + (dir === 'left' ? 1 : -1), sp[1] - 2.6, m, sb + 1); } }
    else { const e = up ? he : sp, sole = up && b.pitch < -20, y = Math.max(e[1], fu[1] + 1.6); if (C.schaft < 0.8) p.limb(m, [top, fu, [fu[0], fu[1] + 0.8]], [7, 6.4, 6.4], { base: sb, cut: 1 }); p.flat(m, [[fu[0] - 3.8, y - 1.2], [fu[0] - 2.9, y - 4.4], [fu[0] + 2.9, y - 4.4], [fu[0] + 3.8, y - 1.2], [fu[0] + 2.7, y + 0.9], [fu[0] - 2.7, y + 0.9]], sole ? 1 : sb, { line: 0 }); if (!sole) { if (C.schaft < 0.8) p.flat(m, [[fu[0] - 2.2, y - 5], [fu[0] + 2.2, y - 5], [fu[0] + 2, y - 2.6], [fu[0] - 2, y - 2.6]], sb); p.line(m, [[fu[0] - 2, y - 2], [fu[0] - 1.4, y - 2.8], [fu[0], y - 3]], sb + 2); } }
    if (C.barfuss) { p.limb('haut', [lerp(kn, fu, 0.62), [fu[0], fu[1] + 1.2]], [2.8, 3], { base: 4 + D, open: 1 }); if (!side && !up) for (const i of [-1.6, 0, 1.6]) p.set(fu[0] + i, Math.max(sp[1], fu[1] + 1.6) - 0.6, m, 1); else if (side && !far) p.set(sp[0] + (dir === 'left' ? 1 : -1), sp[1] - 0.6, m, 1); }
    if (C.stulpe) { const d = [fu[0] - top[0], fu[1] - top[1]], n = Math.hypot(...d) || 1, nx = -d[1] / n, ny = d[0] / n; p.line(m, [[top[0] + nx * 3, top[1] + ny * 3], [top[0] - nx * 3, top[1] - ny * 3]], far ? sb : sb + 2); }
  };
  const arm = (k, D = 0) => {
    const a = q.arm[k], sh = S(a.sh), el = S(a.el), ha = S(a.hand), am = C.armB ?? 1, hm = C.handschuh?.[k] ?? 'haut', hb = hm === 'haut' ? 4 : 3, art = C.aermel ?? 'lang', sm = C.aermelM;
    if (art !== 'lang') p.limb('haut', art === 'nackt' || art === 'kurz' ? [[sh[0], sh[1] + 0.6], lerp(sh, el, 0.5), el, lerp(el, ha, 0.45), lerp(el, ha, 0.9), lerp(el, ha, 1.25)] : [el, lerp(el, ha, 0.5), lerp(el, ha, 0.9), lerp(el, ha, 1.25)], (art === 'nackt' || art === 'kurz' ? [6, 5.8, 4.8, 5, 4, 4.2] : [4.4, 4.2, 3.8, 4.2]).map((w) => w * am), { base: 4 + D, line: 1 });
    if (art === 'lang' || hm !== 'haut') p.limb(hm, [lerp(el, ha, 0.98), lerp(el, ha, 1.22)], [4.6, 3.8], { base: hb + D, line: hm === 'haut' ? 1 : 0 });
    if (hm !== 'haut') p.limb(hm, [lerp(el, ha, 0.7), lerp(el, ha, 1)], [5, 4.4], { base: hb + D });
    if (art === 'lang') p.limb(sm, [[sh[0], sh[1] + 0.6], lerp(sh, el, 0.5), el, lerp(el, ha, 0.9)], (side ? [6.6, 6.2, 6, 5.6] : [5.8, 5.8, 5.8, 5.4]).map((w) => w * am), { base: 3 + D, cut: 1 });
    if (art === 'kurz') p.limb(sm, [[sh[0], sh[1] + 0.6], lerp(sh, el, 0.5), lerp(sh, el, 0.95)], (side ? [6.8, 6.6, 6.6] : [6, 6.2, 6.4]).map((w) => w * am), { base: 3 + D, cut: 1 });
    if (art === 'hoch') { p.limb(sm, [[sh[0], sh[1] + 0.6], lerp(sh, el, 0.5), lerp(el, ha, 0.12)], (side ? [6.6, 6.2, 5.8] : [5.8, 5.8, 5.6]).map((w) => w * am), { base: 3 + D }); const d = [ha[0] - el[0], ha[1] - el[1]], e = Math.hypot(...d) || 1, n = [-d[1] / e, d[0] / e], y = lerp(el, ha, 0.3); p.limb(sm, [[y[0] + n[0] * 1.9, y[1] + n[1] * 1.9], [y[0] - n[0] * 1.9, y[1] - n[1] * 1.9]], [2.6, 2.6], { base: 4 + D, open: 1 }); p.line(sm, [lerp([y[0] + n[0] * 2, y[1] + n[1] * 2], ha, 0.18), lerp([y[0] - n[0] * 2, y[1] - n[1] * 2], ha, 0.18)], 0); }
  };
  const [U1, U2, U3, U4] = C.umriss ?? [6.6, 7.4, 6, 7.8], kopf = () => { C.kopf(z); p.dy = 0; };
  if (side) {
    arm(-near, -1); bein(-near); C.hinter?.(z); bein(near); const b = C.brust ?? 4.6;
    p.flat(C.top, R([[-2.6, 16.4], [-4.6, 13], [-4.2, 8.5], [-3.7, 4], [4, 4], [b, 9.6], [4.2, 13.4], [2.6, 16.4]]), 2, { line: 0 }); p.flat('hose', R([[-3.8, 6], [-5.2, 0.8], [-4.6, -3.4], [0, -4.4], [4.4, -3.2], [4.4, 1], [4, 6]]), 3, { line: 0 }); p.flat('hose', R([[-3.4, -3.2], [3.4, -3.2], [3, -6], [-3.2, -6]]), 3);
    C.seite?.(z); kopf(); if (!C.armVorKopf) arm(near); C.davor?.(z); return p;
  }
  C.hinter?.(z); const A = [1, -1].filter((k) => q.arm[k].hand.z * X < -1.5); A.forEach((k) => arm(k)); [1, -1].sort((a, b) => (q.bein[a].fuss.z - q.bein[b].fuss.z) * X).forEach(bein);
  p.flat(C.top, B([[-3, 17], [-U1, 14.6], [-U2, 11.4], [-U3, 5], [U3, 5], [U2, 11.4], [U1, 14.6], [3, 17]]), 2, { line: 0 }); p.flat(C.top, B([[-U1 + 1, 13.6], [-3, 14.6], [-3.6, 7], [-U3 + 0.6, 7]]), 3);
  p.flat('hose', B([[-U3, 6.4], [0, 6], [U3, 6.4], [U4, 0.4], [U4 - 0.4, -3.6], [1.4, -4.8], [-1.4, -4.8], [-U4 + 0.4, -3.6], [-U4, 0.4]]), 3, { line: 0 }); p.flat('hose', B([[-U4 + 1.4, -3, c], [-1, -3.8, c], [-1, -7, c], [-U4 + 1.6, -7, c]]), 3); p.flat('hose', B([[1, -3.8, c], [U4 - 1.4, -3, c], [U4 - 1.6, -7, c], [1, -7, c]]), 2); p.line('hose', B([[0, -2.6], [0, -8.6]]), 0);
  (up ? C.hinten : C.vorn)?.(z); [1, -1].filter((k) => !A.includes(k)).forEach((k) => arm(k)); kopf(); C.davor?.(z); return p;
}
/** Offener Mantel. saum = Höhe unter der Hüfte, weite = Schwung nach außen */
export function mantel(z, m, saum, o = {}) {
  const { p, q, B, R, up, side, lag1 } = z, [U1, U2, U3, U4] = z.C.umriss ?? [6.6, 7.4, 6, 7.8], w = o.weite ?? 1, l = lag1(0.5) * 0.9, a = o.offen ?? 2.6;
  if (side) { const K = [q.bein[1].knee.z, q.bein[-1].knee.z], v = q.go ? Math.max(...K) + 1.4 : 3.8, h = q.go ? Math.min(...K) - 3.4 - Math.abs(l) : -5.6; p.flat(m, R([[-2.8, 16], [-5, 13], [-4.8, 7], [-5.6, 1], [h, saum + 0.6], [(h + v) / 2, saum - 0.6], [v, saum], [3.8, 2], [3, 8], [2.8, 13], [2, 16]]), 3, { line: 0 }); p.flat(m, R([[-4.4, 6], [-4.8, 1], [h + 0.6, saum + 1.4], [h + 2.6, saum + 1], [-2.6, 2]]), z.dir === 'left' ? 2 : 4); p.line(m, R([[0, 3], [(h + v) / 2, saum + 1.6]]), 2); if (z.dir === 'left') p.line(m, R([[2.4, 7], [2.8, 1], [v - 1, saum + 1.4]]), 4); return; }
  if (up) { p.flat(m, B([[-3, 16.4], [-U1, 14.8], [-U2 - 0.2, 11], [-U3 - 0.6, 5.5], [-U4 - w + l, saum], [0, saum - 0.6], [U4 + w + l, saum], [U3 + 0.6, 5.5], [U2 + 0.2, 11], [U1, 14.8], [3, 16.4]]), 3, { line: 0 }); p.flat(m, B([[3.4, 14], [U2 - 0.8, 11], [U3 - 0.2, 5.5], [U4 + w - 1 + l, saum + 1], [3.4 + l, saum + 1], [3, 6]]), 2); p.line(m, B([[-U3 + 0.4, 5], [-U4 - w + 1.6 + l, saum + 1.6]]), 4); p.line(m, B([[0, 4], [l * 0.6, saum + 0.6]]), 1); p.line(m, B([[-U3, 5.6], [U3, 5.6]]), 1); return; }
  for (const s of [-1, 1]) { const g = s < 0 ? 3 : 2; p.flat(m, B([[s * a, 15.8], [s * U1, 14.8], [s * (U2 + 0.2), 11], [s * (U3 + 0.8), 5], [s * (U4 + w) + l, saum], [s * (a + 0.6) + l, saum - 0.4], [s * (a + 0.2), 5], [s * (a - 0.2), 10]]), g, { line: 0 }); p.line(m, B([[s * (U3 - 0.6), 4], [s * (U4 + w - 2) + l, saum + 1.6]]), g - 1); if (s < 0) p.line(m, B([[-U3 - 0.2, 4], [-U4 - w + 1.2 + l, saum + 1.6]]), 4); p.flat(m, B([[s * (a - 0.6), 15.6], [s * (a + 2.4), 13.4], [s * (a + 1.4), 10.6], [s * (a - 0.4), 9]]), g + 1, { line: 1 }); }
}
/** Rock. saum = Höhe unter der Hüfte, weite = Schwung nach außen, falten = Zahl der Falten */
export function rock(z, m, saum, o = {}) {
  const { p, q, B, R, up, side, lag1, dir } = z, [, , U3, U4] = z.C.umriss ?? [6.6, 7.4, 6, 7.8], w = o.weite ?? 1.6, l = lag1(0.5) * 0.9;
  if (side) { const K = [q.bein[1].knee.z, q.bein[-1].knee.z], v = (q.go ? Math.max(...K) * 0.75 : 0) + (o.tiefe ?? 5), h = (q.go ? Math.min(...K) * 0.75 : 0) - (o.tiefe ?? 5) - 0.6 - Math.abs(l); p.flat(m, R([[-4, 6], [4.2, 6], [5, 1], [v, saum], [(v + h) / 2, saum - 0.6], [h, saum], [-5.4, 1]]), 3, { line: 0 }); p.flat(m, R([[-3.4, 5], [-4.6, 0], [h + 1.2, saum + 1], [h + 3.4, saum + 0.8], [-1.6, 2]]), dir === 'left' ? 2 : 4); p.line(m, R([[1, 3], [(v + h) / 2 + 1.4, saum + 1]]), 2); return; }
  p.flat(m, B([[-U3, 6], [0, 5.6], [U3, 6], [U4 + 0.4, 0.6], [U4 + w + l, saum], [l, saum - 0.8], [-U4 - w + l, saum], [-U4 - 0.4, 0.6]]), 3, { line: 0 }); p.flat(m, B([[2.4, 4.6], [U3 - 0.6, 4.6], [U4 - 0.6, 0], [U4 + w - 1 + l, saum + 0.9], [3.4 + l, saum + 0.4]]), 2); p.line(m, B([[-U3 + 0.6, 4], [-U4 - w + 1.8 + l, saum + 1.4]]), 4); for (const x of o.falten ?? [-2.6, 1]) p.line(m, B([[x, 0], [x * 1.35 + l, saum + 0.6]]), x < 0 ? 2 : 1);
}
/** Kopfform und Gesicht von vorn. kiefer = breiter oder schmaler, kinn = länger oder kürzer */
export function gesichtVorn(z, o = {}) {
  const { p, blink } = z, H = 'haar', j = o.kiefer ?? 0, k = o.kinn ?? 0, hw = o.hals ?? 3; p.flat('haut', [[24 - hw, 25, c], [24 + hw, 25, c], [24.4 + hw, 32, c], [23.6 - hw, 32, c]], 2);
  if (o.ohren !== false) for (const x of [14.6, 33.4]) p.flat('haut', [[x - 1.5, 19], [x + 1.5, 19], [x + 1.4, 23.4], [x - 1.4, 23.4]], x < 24 ? 4 : 3, { line: 1 });
  p.flat('haut', [[15.6, 12, c], [32.4, 12, c], [32.8, 20], [31 + j, 25], [27 + j, 28.4 + k], [24, 29.2 + k], [21 - j, 28.4 + k], [17 - j, 25], [15.2, 20]], 4, { line: 1 }); p.flat('haut', [[32, 19], [30 + j, 25], [25, 28.4 + k], [31 + j, 26]], 3); p.line('haut', [[20.4 - j, 28 + k], [24, 29 + k], [27.6 + j, 28 + k], [30.6 + j, 25]], 2); p.flat('haut', [[16, 13, c], [32, 13, c], [32, 17], [24, 16], [16, 18]], 3); o.bart?.();
  if (blink) { p.line('auge', [[18, 22], [21, 22]], 0); p.line('auge', [[27, 22], [30, 22]], 0); } else { const [a, b] = o.augen ?? [['.lLL', 'lWDD', '.WIi', '..KK'], ['LLl.', 'DDWl', 'iIW.', 'KK..']]; p.stamp(18, 19, a, KEY); p.stamp(27, 19, b, KEY); }
  const [a, b, d] = o.brauen ?? [17, 17, 1]; p.line(H, [[18, a], [21, b]], 1, 1, { h: d }); p.line(H, [[27, b], [30, a]], 1, 1, { h: d }); p.set(24, 23, 'haut', 3); p.set(25, 23, 'haut', 2); if (o.nase) { p.set(24, 22, 'haut', 5); p.set(23, 23, 'haut', 2); }
  if (o.mund) o.mund(); else { p.line('lippe', [[23, 26], [25, 26]], 0); p.set(26, 25, 'lippe', 1); } if (o.wangen !== false) for (const x of [18, 19, 29, 30]) p.set(x, 24, 'wange', 0);
}
/** Kopfform und Gesicht von der Seite, gezeichnet nach links */
export function gesichtSeite(z, o = {}) {
  const { p, M, px, st, blink } = z, H = 'haar', k = o.kinn ?? 0, n = o.nase ?? 0, hw = o.hals ?? 3; p.flat('haut', M([[24.4 - hw, 25, c], [24.4 + hw, 25, c], [25 + hw, 32, c], [24 - hw, 32, c]]), 2);
  p.flat('haut', M([[15.4, 12, c], [28, 11, c], [29, 20], [27, 25.6], [22, 29.2 + k], [18, 29.4 + k], [16, 28 + k, c], [15.8, 25.4, c], [15.2, 24.4, c], [14 - n, 23.4, c], [14.8 - n * 0.4, 21.6, c], [15.4, 19.5, c]]), 4, { line: 1 }); p.flat('haut', M([[28, 19], [26, 25], [20, 29 + k], [26, 27]]), 3); p.line('haut', M([[17.4, 29 + k], [21.6, 29 + k], [26, 25.6]]), 2); p.flat('haut', M([[16, 13, c], [27, 13, c], [27, 17], [16, 17]]), 3); o.bart?.();
  if (blink) p.line('auge', M([[17, 22], [20, 22]]), 0); else st(17, 19, o.auge ?? ['LLl.', 'DDWl', 'iIW.', 'KK..']); for (const x of [17, 18, 19, 20]) { px(x, (o.braue ?? 16) + (x < 19 ? 0 : 1), H, 1); if (o.brauenDick) px(x, (o.braue ?? 16) + (x < 19 ? 1 : 2), H, 1); }
  px(16, 26, 'lippe', 1); px(17, 26, 'lippe', 0); px(18, 26, 'lippe', 0); px(19, 25, 'lippe', 1); if (o.wangen !== false) { px(21, 24, 'wange', 0); px(22, 24, 'wange', 0); } px(16, 22, 'haut', 5);
  if (o.ohr !== false) { p.flat('haut', M([[25, 19.4], [27.6, 19], [28, 22], [26.4, 24], [25, 23]]), 4, { line: 1 }); }
}
export const bilder = (C) => (dir, f, b) => figur(C, dir, f, b).fertig({ clean: 2, outline: false });
