/** Prüft alle Figuren der Gruppe mit denselben Regeln wie Levke. Aufruf: node figuren/pruefen-gruppe.mjs [-v] */
import { pose } from './skelett.mjs';
import { NAMEN } from './namen.mjs';
let fehler = 0, gut = 0; const v = process.argv.includes('-v'), T = (n, c, d = '') => { c ? gut++ : fehler++; if (!c || v) console.log(c ? 'ok    ' : 'FEHLER', n, d); };
for (const n of NAMEN) {
  const { FIGUR, bild } = await import(`./${n}.mjs`), farben = new Set(Object.values(FIGUR.pal).flat());
  for (const d of ['down', 'up', 'left', 'right']) {
    const B = [...Array(8).keys()].map((f) => bild(d, f)).concat(bild(d, -1), bild(d, -1, true)), box = B.map((b) => { let t = 99, u = 0, l = 99, r = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.px[(y * b.w + x) * 4 + 3]) { t = Math.min(t, y); u = Math.max(u, y); l = Math.min(l, x); r = Math.max(r, x); } return [t, u, l, r]; });
    T(`${n} ${d}: Rand frei`, box.every(([t, u, l, r]) => t > 0 && u < 71 && l > 0 && r < 47), box.map((b) => b.join('/')).join(' ')); T(`${n} ${d}: Boden ruhig`, Math.max(...box.map((b) => b[1])) - Math.min(...box.map((b) => b[1])) <= 2, box.map((b) => b[1]).join(' '));
    const diff = B.slice(0, 8).map((b, i) => { let k = 0, g = 0; const a = b.px, c = B[(i + 1) % 8].px; for (let j = 0; j < a.length; j += 4) { if (a[j + 3]) g++; if (a.readUInt32LE(j) !== c.readUInt32LE(j)) k++; } return Math.round((k / g) * 100); }); T(`${n} ${d}: Bilder verschieden`, Math.min(...diff) >= 12, diff.join(' ') + ' %');
    if (d !== 'up') T(`${n} ${d}: Blinzeln`, !B[8].px.equals(B[9].px)); const c = new Set(); for (const b of B) for (let k = 0; k < b.px.length; k += 4) if (b.px[k + 3]) c.add('#' + b.px.subarray(k, k + 3).toString('hex')); T(`${n} ${d}: nur Palettenfarben`, [...c].every((x) => farben.has(x)));
  }
  const fest = n === 'noor' ? 1 : FIGUR.fest ?? 0; // dieser Arm hält etwas, geprüft wird dann nur der andere
  T(`${n}: Arme gegengleich`, [...Array(8).keys()].every((f) => { const q = pose(f, FIGUR.mass); FIGUR.haltung?.(q, q.hh); const b = q.bein[1].fuss.z - q.bein[-1].fuss.z; return Math.abs(b) < 4 || (fest ? Math.sign(q.arm[-fest].c) === Math.sign(b) * fest : b * (q.arm[1].hand.z - q.arm[-1].hand.z) < 0); }));
  const P = FIGUR.portrait().fertig(), rand = []; for (let y = 0; y < 72; y++) for (const x of [0, 95]) if (P.px[(y * 96 + x) * 4 + 3]) rand.push([x, y]); for (let x = 0; x < 96; x++) if (P.px[x * 4 + 3]) rand.push([x, 0]); T(`${n}: Porträt 96 × 96, Kopf nicht angeschnitten`, P.w === 96 && P.h === 96 && !rand.length, rand.slice(0, 4).join(' '));
}
console.log(gut, 'ok,', fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
