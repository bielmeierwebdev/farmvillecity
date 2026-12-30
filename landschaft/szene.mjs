/** Setzt eine Karte aus Kacheln zusammen. Jede Bodenart ist ein Feld von Ecken: (W+1) breit und (H+1) hoch. */
import { ARTEN, gras, kachel, krumen, T, wasser } from './boden.mjs';
import { Blatt, hash } from './leinwand.mjs';
export function karte(W, H, ebenen, bild = 0) {
  const b = new Blatt(W * T, H * T), g = gras(), w = wasser(bild), cache = new Map(), k = krumen(), frei = new Map(); for (let y = 0; y < H * T; y += 64) for (let x = 0; x < W * T; x += 64) b.blit(g, x, y);
  for (const [art, drin] of ebenen) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const mask = [[0, 0], [1, 0], [0, 1], [1, 1]].reduce((m, [i, j], n) => m | (drin(x + i, y + j) ? 1 << n : 0), 0); if (!mask) continue; if (art !== 'tief') frei.set(`${x},${y}`, art === 'erde' && mask === 15);
    if (art === 'ufer') { const q = w.teil((x % 4) * T, (y % 4) * T, T, T); if (mask === 15) { b.blit(q, x * T, y * T); continue; } for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) if (ARTEN.ufer.innen(mask, i, j, (x % 4) * T + i, (y % 4) * T + j)) { const o = (j * T + i) * 4; b.px.set(q.px.subarray(o, o + 4), ((y * T + j) * b.w + x * T + i) * 4); } }
    const id = `${art}${mask}${x % 4}${y % 4}`; if (!cache.has(id)) cache.set(id, kachel(art, mask, x % 4, y % 4, bild)); b.blit(cache.get(id), x * T, y * T);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (frei.get(`${x},${y}`)) b.blit(k[Math.floor(hash(x, y, 80) * k.length)], x * T, y * T); return b;
}
