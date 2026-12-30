/**
 * Setzt einen Innenraum zu einem Bild zusammen: Boden, Wände, Holzrahmen, Teppiche, Wandstücke und Schatten.
 * Möbel, vor oder hinter denen man stehen kann, zeichnet das Spiel einzeln. Rand: 16 links und rechts, 64 oben, 16 unten.
 */
import { misch } from './farben.mjs';
import { Blatt, hash } from './leinwand.mjs';
import { moebel } from './moebel.mjs';
import { ALLE } from './einrichtung.mjs';
import { boden, HOELZER, RAHMEN, zimmerwand } from './zimmer.mjs';
import { GREENHOUSE } from '../packages/content/src/rooms.ts';
export const RAND = { x: 16, y: 64, u: 16 };
const B = new Map(), aus = (k, f) => { if (!B.has(k)) B.set(k, f()); return B.get(k); };
export const stueck = (art) => aus(`m:${art}`, () => moebel(art, ALLE));
const SCHATTEN = [44, 8, 48], tupf = (b, x, y, a) => { if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.px.set([...SCHATTEN, Math.round(a * 255)], (y * b.w + x) * 4); };
/** Schatten am Fuß eines Möbels als eigenes Bild, mit Ankerpunkt: Mitte des Möbels, Unterkante */
export function fuss(art) { const q = stueck(art), b = new Blatt(q.w + 4, 7); let l = q.w, R = 0; for (let j = Math.max(0, q.h - 8); j < q.h; j++) for (let i = 0; i < q.w; i++) if (q.voll(i, j)) { l = Math.min(l, i); R = Math.max(R, i); } for (let j = -5; j < 2; j++) for (let i = l - 3; i <= R - (j > 0 ? 2 : 0); i++) tupf(b, i + 3, j + 5, i < l - 2 ? 0.14 : 0.3); return [b, 3 + q.w / 2, 5]; }
/** Wandstück samt Schatten an der Wand, Ankerpunkt: Mitte, Unterkante */
export function wandstueck(art) { const q = stueck(art), b = new Blatt(q.w + 1, q.h + 1); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) if (q.voll(i, j) && !q.voll(i - 1, j + 1)) tupf(b, i, j + 1, 0.3); b.blit(q, 1, 0); return [b, 1 + q.w / 2, q.h]; }
export function raumbild(r) {
  const W = r.w * 16 + 32, Q = r.h * 16 + RAND.y + RAND.u, b = new Blatt(W, Q), ist = (x, y) => (r.plan[y]?.[x] ?? '.') !== '.', in_ = new Uint8Array(W * Q), tuer = (x, y) => x === r.door && y === r.h;
  // Innenfläche: Boden, Wand darüber und der Türausschnitt
  for (let y = 0; y <= r.h; y++) for (let x = 0; x < r.w; x++) {
    const T = tuer(x, y); if (!T && !ist(x, y)) continue; const [f, w] = r.zones[r.plan[T ? y - 1 : y][x]], X = x * 16 + RAND.x, Y = y * 16 + RAND.y, F = aus(`b:${f}`, () => boden(f));
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { b.px.set(F.px.subarray((((y * 16 + j) % 64) * 64 + ((x * 16 + i) % 64)) * 4, (((y * 16 + j) % 64) * 64 + ((x * 16 + i) % 64)) * 4 + 4), ((Y + j) * W + X + i) * 4); in_[(Y + j) * W + X + i] = 1; }
    if (!T && !ist(x, y - 1)) { const w2 = aus(`w:${w}`, () => zimmerwand(w)); for (let j = 0; j < 48; j++) for (let i = 0; i < 16; i++) { const q = (j * 64 + ((x * 16 + i) % 64)) * 4, t = ((Y - 48 + j) * W + X + i) * 4; b.px.set(w2.px.subarray(q, q + 4), t); in_[(Y - 48 + j) * W + X + i] = 1; } }
  }
  const dunkel = (x, y, a, c = [44, 8, 48]) => { if (x < 0 || y < 0 || x >= W || y >= Q || !in_[y * W + x]) return; const o = (y * W + x) * 4; for (let k = 0; k < 3; k++) b.px[o + k] = Math.round(b.px[o + k] * (1 - a) + c[k] * a); };
  // Schatten unter der Wand und an den Seiten
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (ist(x, y)) { const X = x * 16 + RAND.x, Y = y * 16 + RAND.y; if (!ist(x, y - 1)) for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) dunkel(X + i, Y + j, j < 2 ? 0.34 : j < 4 ? 0.18 : 0.08); if (!ist(x - 1, y)) for (let j = 0; j < 16; j++) { dunkel(X, Y + j, 0.3); dunkel(X + 1, Y + j, 0.14); dunkel(X + 2, Y + j, 0.14); } if (!ist(x + 1, y)) for (let j = 0; j < 16; j++) dunkel(X + 15, Y + j, 0.16);
    // Kante zwischen zwei Bodenbelägen
    const z = r.plan[y][x]; if (ist(x + 1, y) && r.plan[y][x + 1] !== z && r.zones[z][0] !== r.zones[r.plan[y][x + 1]][0]) for (let j = 0; j < 16; j++) { b.set(X + 14, Y + j, '#641c1c').set(X + 15, Y + j, '#d08038').set(X + 16, Y + j, '#a85424').set(X + 17, Y + j, '#641c1c'); }
    if (ist(x, y + 1) && r.plan[y + 1][x] !== z && r.zones[z][0] !== r.zones[r.plan[y + 1][x]][0]) for (let i = 0; i < 16; i++) { b.set(X + i, Y + 13, '#641c1c').set(X + i, Y + 14, '#f0a440').set(X + i, Y + 15, '#a85424').set(X + i, Y + 16, '#641c1c'); } }
  for (let y = 0; y < r.h; y++) for (let x = 1; x < r.w; x++) { if (!ist(x, y) || ist(x, y - 1) || !ist(x - 1, y) || ist(x - 1, y - 1)) continue; if (r.zones[r.plan[y][x]][1] !== r.zones[r.plan[y][x - 1]][1]) for (let j = 0; j < 48; j++) for (let i = -2; i < 2; i++) b.set(x * 16 + RAND.x + i, y * 16 + RAND.y - 48 + j, ['#641c1c', '#f0a440', '#d87c2c', '#641c1c'][i + 2]); }
  // Holzkante um das Beet im Gewächshaus
  if (r.id === 'gewaechshaus') { const { x, y, w, h } = GREENHOUSE, X = x * 16 + RAND.x - 4, Y = y * 16 + RAND.y - 4, H = HOELZER.kiefer; for (let j = 0; j < h * 16 + 10; j++) for (let i = 0; i < w * 16 + 8; i++) { const e = Math.min(i, j, w * 16 + 7 - i, h * 16 + 9 - j); if (e < 4 || j > h * 16 + 3) b.set(X + i, Y + j, e === 0 ? H[0] : j > h * 16 + 4 ? H[(i + 4) % 32 === 0 ? 0 : 1 + (j === h * 16 + 5 ? 1 : 0)] : e === 1 ? H[4] : e === 2 ? H[3] : H[1]); } }
  // Teppiche und Wandstücke, dann Fußschatten der Möbel
  for (const f of r.furn) if (f.flat && f.wall === undefined) { const q = stueck(f.art), mitte = f.art.startsWith('matte') || f.art.startsWith('spaene'); b.blit(q, f.x * 16 + RAND.x + (mitte ? (Math.ceil(q.w / 16) * 16 - q.w) >> 1 : 0), f.y * 16 + RAND.y); }
  for (const f of r.furn) if (f.wall !== undefined) { const q = stueck(f.art), X = Math.round(f.x * 16 + RAND.x - q.w / 2), Y = (f.y + 1) * 16 + RAND.y - f.wall - q.h + 8; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) if (q.voll(i, j) && !q.voll(i - 1, j + 1)) dunkel(X + i - 1, Y + j + 1, 0.3); b.blit(q, X, Y); }
  for (const f of r.furn) if (!f.flat) { const q = stueck(f.art), X = Math.round((f.x + f.w / 2) * 16 + RAND.x - q.w / 2), Y = (f.y + 1) * 16 + RAND.y - 2; let l = q.w, R = 0; for (let j = Math.max(0, q.h - 8); j < q.h; j++) for (let i = 0; i < q.w; i++) if (q.voll(i, j)) { l = Math.min(l, i); R = Math.max(R, i); } for (let j = -5; j < 2; j++) for (let i = l - 3; i <= R - (j > 0 ? 2 : 0); i++) dunkel(X + i, Y + j, i < l - 2 ? 0.14 : 0.3); }
  // Holzrahmen: Abstand zur Innenfläche, an schmalen Zwischenwänden als Balken
  const D = 10, nah = (x, y) => { let m = 99; for (let j = -D; j <= D; j++) for (let i = -D; i <= D; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= Q || !in_[Y * W + X]) continue; const a = Math.abs(i), c = Math.abs(j), d = Math.max(a, c, Math.round((a + c) * 0.72)); if (d < m) m = d; } return m; };
  const balken = (x, y) => { let l = 0, R = 0, o = 0, u = 0; for (let k = 1; k < 17; k++) { if (!l && in_[y * W + x - k]) l = k; if (!R && in_[y * W + x + k]) R = k; if (!o && y - k >= 0 && in_[(y - k) * W + x]) o = k; if (!u && y + k < Q && in_[(y + k) * W + x]) u = k; } return (l && R && l + R < 18) || (o && u && o + u < 18); };
  for (let y = 0; y < Q; y++) for (let x = 0; x < W; x++) { if (in_[y * W + x]) continue; const d = nah(x, y); if (d >= RAHMEN.length + 1) continue; if (y >= r.h * 16 + RAND.y + 9 && x > r.door * 16 + 14 && x < r.door * 16 + 34 && 0) continue; const s = Math.min(d, balken(x, y) ? 5 : 9) - 1; let c = RAHMEN[s]; if (s > 1 && s < 5) { const k = hash(x >> 2, y, 201), l = hash(x, y >> 2, 202); if (k > 0.86 || l > 0.88) c = misch(c, '#c85820', 0.55); else if (k < 0.06) c = misch(c, '#ffc468', 0.5); } b.set(x, y, c); }
  // Türausschnitt: Matte und Licht von draußen
  { const X = r.door * 16 + RAND.x, Y = r.h * 16 + RAND.y; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const o = ((Y + j) * W + X + i) * 4, a = 0.1 + (j / 15) * 0.6; for (let k = 0; k < 3; k++) b.px[o + k] = Math.round(b.px[o + k] * (1 - a) + [255, 240, 190][k] * a); } }
  return b;
}
