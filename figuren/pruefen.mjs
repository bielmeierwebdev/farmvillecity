/** Prüft die Laufbilder: Rand frei, Fuß am Boden, alle Bilder verschieden, nur Palettenfarben, Arme gegengleich. */
import { PAL, bild } from './levke.mjs';
import { portrait } from './levke-portraets.mjs';
import { pose } from './skelett.mjs';
let ok = true; const T = (n, c, d = '') => { if (!c) ok = false; console.log(c ? 'ok    ' : 'FEHLER', n, d); }, farben = new Set(Object.values(PAL).flat());
for (const d of ['down', 'left', 'right', 'up']) {
  const B = [...Array(8).keys()].map((f) => bild(d, f)).concat(bild(d, -1), bild(d, -1, true)), box = B.map((b) => { let t = 99, u = 0, l = 99, r = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.px[(y * b.w + x) * 4 + 3]) { t = Math.min(t, y); u = Math.max(u, y); l = Math.min(l, x); r = Math.max(r, x); } return [t, u, l, r]; });
  T(`${d}: Rand frei`, box.every(([t, u, l, r]) => t > 0 && u < 71 && l > 0 && r < 47), JSON.stringify(box.map((b) => b.join('/')))); T(`${d}: Boden ruhig`, Math.max(...box.map((b) => b[1])) - Math.min(...box.map((b) => b[1])) <= 2);
  const diff = []; for (let i = 0; i < 8; i++) { let n = 0, g = 0; const a = B[i].px, b = B[(i + 1) % 8].px; for (let k = 0; k < a.length; k += 4) { if (a[k + 3]) g++; if (a.readUInt32LE(k) !== b.readUInt32LE(k)) n++; } diff.push(Math.round((n / g) * 100)); } T(`${d}: Bilder deutlich verschieden`, Math.min(...diff) >= 12, diff.join(' ') + ' % geändert');
  if (d !== 'up') T(`${d}: Blinzeln`, !B[8].px.equals(B[9].px)); const c = new Set(); for (const b of B) for (let k = 0; k < b.px.length; k += 4) if (b.px[k + 3]) c.add('#' + b.px.subarray(k, k + 3).toString('hex')); T(`${d}: nur Palettenfarben`, [...c].every((x) => farben.has(x)), c.size + ' Farben');
}
T('Arme gegengleich', [...Array(8).keys()].every((f) => { const q = pose(f), l = q.bein[1].fuss.z - q.bein[-1].fuss.z, a = q.arm[1].hand.z - q.arm[-1].hand.z; return Math.abs(l) < 4 || l * a < 0; })); const P = portrait().fertig(), pc = new Set(); for (let k = 0; k < P.px.length; k += 4) if (P.px[k + 3]) pc.add(P.px.readUInt32LE(k)); console.log('Porträt', P.w, 'x', P.h, pc.size, 'Farben'); process.exit(ok ? 0 : 1);
