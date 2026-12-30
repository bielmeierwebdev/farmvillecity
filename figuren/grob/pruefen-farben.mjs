/** Prüft das Umfärben der Spielfigur: Grundfarben eindeutig, und getauschte Grundfarben ergeben dasselbe Bild wie direkt gezeichnet. */
import fs from 'node:fs';
import { FRISUREN, SCHNITTE, START, spieler, stufen } from './spieler.mjs';
const q = fs.readFileSync(new URL('../../packages/content/src/rooms.ts', import.meta.url), 'utf8'), liste = (n) => [...q.match(new RegExp(`\\b${n}: \\[('#[^\\]]*)\\]`))[1].matchAll(/#[0-9a-f]{6}/g)].map((m) => m[0]), F = Object.fromEntries(['skin', 'hairColor', 'top', 'pants'].map((n) => [n, liste(n)]));
const zahl = (h) => parseInt(h.slice(1), 16), flach = (l) => Object.values(stufen(l)).flat(), G = flach(START), FEST = ['#2b1018', '#24102c', '#fff8f0', '#2c6cac', '#ffd44c', '#b06434', '#6c3424', '#c87840', '#984c2c', '#602c28']; let fehler = 0, n = 0;
if (new Set([...G, ...FEST]).size !== G.length + FEST.length) { fehler++; console.log('Grundfarben nicht eindeutig'); }
const looks = Object.entries(F).flatMap(([k, l]) => l.map((c) => ({ ...START, [k]: c })));
for (const l of looks) { const Z = flach(l), m = new Map(G.map((g, i) => [zahl(g), zahl(Z[i])])); for (const o of ['haut', 'haar', 'hemd', 'hose']) if (new Set(stufen(l)[o]).size !== stufen(l)[o].length) { fehler++; console.log('Stufen gleich', o, l); }
  for (const f of FRISUREN) for (const s of SCHNITTE) { const a0 = spieler(f, s), b0 = spieler(f, s, l); for (const a of ['vorn', 'hinten', 'links', 'rechts']) for (const i of [-1, 0]) { const a1 = a0(a, i).px, b1 = b0(a, i).px; n++; for (let p = 0; p < a1.length; p += 4) if (a1[p + 3]) { const v = a1.readUIntBE(p, 3), w = m.get(v) ?? v; if (w !== b1.readUIntBE(p, 3)) { fehler++; console.log(f, s, a, i, 'weicht ab', v.toString(16)); break; } } } } }
console.log(`${looks.length} Farben, ${n} Bilder verglichen, ${fehler} Fehler`); process.exitCode = fehler ? 1 : 0;
