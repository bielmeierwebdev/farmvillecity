/**
 * Gemeinsames Skelett aller Figuren. Gelenke liegen im Raum: x = zur eigenen linken Seite, z = nach vorn, h = Höhe über dem Boden.
 * Alle vier Ansichten sind Projektionen derselben Pose, deshalb passen Proportionen und Schritte immer zusammen.
 */
export const BILDER = 8, BODEN = 68.5;
/** Ein Bein über acht Bilder: Oberschenkel, Knie, Fuß (Grad). Bild 0 = Ferse setzt vorn auf. Das andere Bein läuft vier Bilder versetzt. */
const BEIN = { th: [25, 18, 5, -9, -23, -15, 9, 26], kn: [4, 17, 8, 5, 14, 52, 60, 27], fu: [16, 0, 0, -4, -28, -42, -10, 12] };
const rad = (g) => (g * Math.PI) / 180, geh = (p, a, l, x = 0) => ({ x: p.x + x, z: p.z + Math.sin(rad(a)) * l, h: p.h - Math.cos(rad(a)) * l });
export const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: a.h + (b.h - a.h) * t });
export function pose(f = -1, m = {}) {
  const M = { thigh: 10, shin: 9.5, hip: 3.7, shoulder: 6.7, rumpf: 13.2, arm: 7, unter: 6.4, ...m }, go = f >= 0, w = go ? (f / BILDER) * 2 * Math.PI : 0, bein = {}, arm = {};
  const mk = (H) => { for (const k of [1, -1]) { const i = (f + (k > 0 ? 0 : 4)) % 8, th = go ? BEIN.th[i] : k * 2, kn = go ? BEIN.kn[i] : 3, fu = go ? BEIN.fu[i] : 0; const hip = { x: k * M.hip, z: 0, h: H }, knee = geh(hip, th, M.thigh, go ? 0 : k * 0.3), fuss = geh(knee, th - kn, M.shin, go ? -k * 0.5 : k * 0.3), c = Math.cos(rad(fu)), s = Math.sin(rad(fu)), at = (z, h) => ({ x: fuss.x, z: fuss.z + z * c - h * s, h: fuss.h + z * s + h * c }); bein[k] = { hip, knee, fuss, ferse: at(-1.6, -2.6), spitze: at(4.4, -2.6), pitch: fu }; } return Math.min(...[1, -1].flatMap((k) => [bein[k].ferse.h, bein[k].spitze.h])); };
  const hh = 22 - mk(22); mk(hh); const twist = go ? Math.cos(w) : 0;
  for (const k of [1, -1]) { const c = go ? -Math.cos(w + (k > 0 ? 0 : Math.PI)) : 0, sh = { x: k * M.shoulder, z: c * 1.3, h: hh + M.rumpf }, a = go ? c * 28 : 4, el = geh(sh, a, M.arm, k * 1.3), hand = geh(el, a + (go ? 20 + c * 10 : 16), M.unter, -k * 0.3); arm[k] = { sh, el, hand, c }; }
  if (!go && M.stemm) { arm[-1].el = { x: -11.2, z: -1.8, h: hh + 7.6 }; arm[-1].hand = { x: -7, z: 1.6, h: hh + 4 }; }
  return { go, f, w, hh, twist, bein, arm, bob: Math.round(22.05 - hh), wiege: go ? Math.sin(w) * 0.6 : 0 };
}
/** Projektion: von schräg oben, daher liegt Vorderes tiefer im Bild */
export const sicht = { down: (p) => [24 + p.x, BODEN - 0.7 - p.h + p.z * 0.22], up: (p) => [24 - p.x, BODEN - p.h - p.z * 0.28], left: (p) => [24 - p.z, BODEN - p.h + p.x * 0.12], right: (p) => [24 + p.z, BODEN - p.h - p.x * 0.12] };
