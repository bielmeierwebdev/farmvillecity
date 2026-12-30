/** Packt Bilder in Sammelblätter: Zeilenweise nach Höhe sortiert, ein Pixel Abstand. */
import { Blatt } from '../../landschaft/leinwand.mjs';
export function packen(bilder, breite = 1024) {
  const L = Object.entries(bilder).sort((a, b) => b[1].h - a[1].h || b[1].w - a[1].w), P = {}; let x = 1, y = 1, hoch = 0;
  for (const [k, b] of L) { if (b.w > breite - 2) throw new Error(`${k} ist breiter als das Blatt`); if (x + b.w + 1 > breite) { x = 1; y += hoch + 1; hoch = 0; } P[k] = [x, y, b.w, b.h]; x += b.w + 1; hoch = Math.max(hoch, b.h); }
  const H = y + hoch + 1; if (H > 4096) throw new Error(`Sammelblatt zu hoch: ${H}`); const blatt = new Blatt(breite, H); for (const [k, b] of L) { const [X, Y] = P[k]; for (let j = 0; j < b.h; j++) b.px.copy(blatt.px, ((Y + j) * breite + X) * 4, j * b.w * 4, (j + 1) * b.w * 4); } return { blatt, plaetze: P };
}
