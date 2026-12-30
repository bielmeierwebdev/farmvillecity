/** Setzt eine Karte aus Kacheln zusammen. Jede Bodenart ist ein Feld von Ecken: (T+1) breit und hoch. */
import { ARTEN, bueschel, gras, kachel, kiesel, streu, T, wasser } from './boden.mjs';
import { Blatt, hash } from '../leinwand.mjs';
export function karte(W, H, ebenen, o = {}) {
  const b = new Blatt(W * T, H * T), g = gras(), w = wasser(o.bild ?? 0), s = streu(), cache = new Map(), halme = bueschel(), decke = (q) => { for (let y = 0; y < H * T; y += 128) for (let x = 0; x < W * T; x += 128) b.blit(q, x, y); };
  decke(g);
  const belegt = new Set(), weg = new Map(), stein = kiesel(); let bewachsen = false;
  for (const [art, drin] of ebenen) { if (art !== 'wiese' && !bewachsen) { decke(halme); bewachsen = true; } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const mask = [[0, 0], [1, 0], [0, 1], [1, 1]].reduce((m, [i, j], k) => m | (drin(x + i, y + j) ? 1 << k : 0), 0); if (!mask) continue; if (art !== 'wiese') { belegt.add(`${x},${y}`); weg.set(`${x},${y}`, art === 'erdweg' && mask === 15); }
    if (art === 'ufer') { const q = w.teil((x % 4) * T, (y % 4) * T, T, T); if (mask === 15) { b.blit(q, x * T, y * T); continue; } wasserUnter(b, q, x, y, mask); }
    const id = `${art}${mask}${x % 4}${y % 4}`; if (!cache.has(id)) cache.set(id, kachel(art, mask, x % 4, y % 4, o.bild ?? 0)); b.blit(cache.get(id), x * T, y * T);
  } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!belegt.has(`${x},${y}`) && hash(x, y, 77) < 0.2 && !(o.frei?.(x, y))) b.blit(s[Math.floor(hash(x, y, 78) * s.length)], x * T, y * T);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (weg.get(`${x},${y}`) && hash(x, y, 79) < 0.42) b.blit(stein[Math.floor(hash(x, y, 80) * stein.length)], x * T, y * T);
  return b;
}
/** Wasser nur dort, wo die Uferkachel offen ist: überall innerhalb der Uferlinie */
function wasserUnter(b, q, x, y, mask) { for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) if (ARTEN.ufer.innen(mask, i, j, (x % 4) * T + i, (y % 4) * T + j)) { const o = (j * T + i) * 4; b.px.set(q.px.subarray(o, o + 4), ((y * T + j) * b.w + x * T + i) * 4); } }
