/** Vergrößerte Kontrollbilder der Gruppe: node figuren/probe-gruppe.mjs <zielordner> <gruppe> */
import fs from 'node:fs';
import { png, gross } from './pinsel.mjs';
import { neben, unter } from './levke.mjs';
import { GRUPPEN } from './namen.mjs';
const z = process.argv[2], w = (n, i) => fs.writeFileSync(`${z}/${n}.png`, png(i)), L = []; for (const n of GRUPPEN[process.argv[3] ?? 1]) L.push(await import(`./${n}.mjs`)); const F = [...Array(8).keys()];
for (let i = 0; i < L.length; i += 2) { const Q = L.slice(i, i + 2), k = i / 2 + 1; w('g-p' + k, gross(neben(Q.map((m) => m.portrait().fertig()), 4), 8, '#dba468')); w('g-s' + k, gross(unter(Q.map((m) => neben(['down', 'up', 'left', 'right'].map((d) => m.bild(d, -1))))), 6, '#8fbf68')); }
L.forEach((m) => w('g-w-' + m.FIGUR.kurz, gross(unter(['down', 'up', 'left', 'right'].map((d) => neben(F.map((f) => m.bild(d, f))))), 3, '#8fbf68')));
