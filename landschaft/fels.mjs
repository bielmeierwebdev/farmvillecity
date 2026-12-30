/**
 * Felskanten zwischen Hof und Wald. Eine Wand ist zwei Kacheln hoch und wird spaltenweise gesetzt (16 breit, 48 hoch):
 * oben die Graskante im Licht, darunter runde Brocken, unten Geröll. Dazu schmale Seitenkanten und eine Holztreppe.
 */
import { FELS, GRAS, HOLZ, SCHATTEN } from './farben.mjs';
import { Blatt, hash } from './leinwand.mjs';
export const FELSWAND = { w: 16, h: 48, hoch: 40 }, TREPPE = { w: 32, h: 48 };
const mod = (a, b) => ((a % b) + b) % b;
let bild; function wand64() {
  if (bild) return bild; const b = new Blatt(64, 48); b.rect(0, 0, 64, 37, FELS[1]);
  const brocken = (cx, cy, rx, ry, l, s) => { for (let j = -Math.ceil(ry) - 1; j <= ry + 1; j++) for (let i = -Math.ceil(rx) - 1; i <= rx + 1; i++) { const q = (Math.abs(i) / (rx + 0.5)) ** 2.4 + (Math.abs(j) / (ry + 0.5)) ** 2.4; if (q > 1.35 || cy + j < 0 || cy + j > 40) continue; const k = (-i / rx - (j / ry) * 1.5) * 0.9 + (hash(mod(cx + i, 64) >> 1, cy + j, s) - 0.5) * 0.7; b.set(mod(cx + i, 64), cy + j, q > 1 ? FELS[0] : FELS[Math.max(1, Math.min(6, Math.round(l + k)))]); } };
  // Von oben nach unten: vorn liegende Brocken verdecken die hinteren und werden dunkler
  [[8, 6, 7, 3.9], [15, 6, 6.4, 3.4], [22, 6, 6, 2.9], [29, 5.4, 5, 2.4], [35, 5, 4.4, 2]].forEach(([y, rx, ry, l], r) => { const n = [6, 6, 6, 7, 8][r]; for (let i = 0; i < n; i++) brocken(Math.round((i + (r % 2) / 2 + (hash(i, r, 600) - 0.5) * 0.3) * (64 / n)), y + Math.floor(hash(i, r, 601) * 3) - 1, rx + hash(i, r, 602) * 1.4, ry, l + (hash(i, r, 603) - 0.5) * 0.7, 604 + r); });
  // Goldene Oberkante mit Halmen, die über den Rand hängen
  for (let x = 0; x < 64; x++) { const n = 2 + Math.floor(hash(x >> 1, 1, 610) * 3), h = [0, 1, 2, 1][x % 4]; for (let j = 0; j < 3 + h; j++) b.set(x, j, j < h ? GRAS[3] : j < h + 1 ? GRAS[4] : FELS[6]); for (let j = 3 + h; j < 3 + h + n; j++) b.set(x, j, FELS[j === 3 + h ? 5 : 4]); }
  for (const [x, y] of [[9, 14], [39, 11], [52, 24]]) b.stamp(x, y, ['g..g.g', '.gGg.h', 'g.GGg.', '..o.o.'], { g: GRAS[3], G: GRAS[2], h: GRAS[4], o: FELS[0] });
  for (let i = 0; i < 11; i++) { const x = Math.floor(i * 5.8 + hash(i, 0, 620) * 3), y = 41 + Math.floor(hash(i, 1, 620) * 2); b.stamp(x, y, hash(i, 2, 620) > 0.4 ? ['ab', 'cc'] : ['aba', 'bbc', '.cc'], { a: FELS[4], b: FELS[3], c: FELS[0] }); } return (bild = b);
}
/** Eine Spalte Wand an Musterstelle `px`. `l` und `r` = hier endet die Wand links oder rechts. */
export function felswand(px, l, r) {
  const b = wand64().teil(mod(px, 4) * 16, 0, 16, 48), weg = (x, y) => { b.px[(y * 16 + x) * 4 + 3] = 0; };
  for (const [an, X] of [[l, (i) => i], [r, (i) => 15 - i]]) if (an) for (let y = 0; y < 48; y++) { const n = y < 34 ? 1 + Math.round(Math.sin(y * 0.8) * 0.8) : 2 + ((y - 34) >> 1); for (let i = 0; i < n; i++) weg(X(i), y); if (y < 40) b.set(X(n), y, y < 6 ? FELS[6] : FELS[0]); } return b;
}
export const felsschatten = () => { const b = new Blatt(16, 24); b.rect(0, 0, 16, 16, SCHATTEN, 105); for (let x = 0; x < 16; x++) b.set(x, 16, x % 4 < 2 ? SCHATTEN : null, 105); return b; };
/** Schmale Kante, wo das Gelände seitlich abfällt. `seite`: 'l' = Wald links vom Hof, 'r' = Wald rechts, 'u' = Wald unterhalb */
export function felssaum(seite, p) {
  const b = new Blatt(16, 16); for (let t = 0; t < 16; t++) { const w = p * 16 + t, n = 1 + Math.floor(hash(mod(w >> 1, 32), 3, 630) * 3), F = [GRAS[3], GRAS[4], FELS[6], FELS[5], FELS[3], FELS[1]]; if (seite === 'u') { for (let j = 0; j < 5; j++) b.set(t, 6 - n + j, [FELS[3], FELS[6], GRAS[4], GRAS[4], GRAS[3]][j]); continue; } const k = seite === 'l' ? (i) => 5 + n + i : (i) => 10 - n - i; F.forEach((c, i) => b.set(k(i), t, i > 3 && hash(mod(w >> 2, 16), 4, 630) < 0.3 ? FELS[4] : c)); } return b;
}
/** Breite Holztreppe durch die Wand */
export function treppe() {
  const b = new Blatt(32, 48); b.rect(1, 2, 30, 43, HOLZ[0]); for (let s = 0; s < 8; s++) { const y = 3 + s * 5; b.rect(3, y, 26, 5, (x, Y, i, j) => (j === 4 ? HOLZ[0] : j === 0 ? HOLZ[4] : j === 3 ? HOLZ[1] : hash(x >> 2, s, 640) > 0.75 ? HOLZ[2] : HOLZ[3])); for (const x of [5, 26]) b.set(x, y + 1, HOLZ[0]); const f = 9 + Math.floor(hash(s, 1, 641) * 14); b.rect(f, y, 1, 4, HOLZ[1]); }
  for (const x of [0, 28]) { b.rect(x, 0, 4, 46, (X, y, i) => (i === 0 || i === 3 ? HOLZ[0] : y % 9 === 0 ? HOLZ[1] : i === 1 ? HOLZ[4] : HOLZ[2])); b.rect(x, 0, 4, 1, HOLZ[0]).rect(x + 1, 1, 2, 2, HOLZ[5]); } return b;
}
