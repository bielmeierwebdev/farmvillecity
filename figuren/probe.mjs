/** Vergrößerte Kontrollbilder: node figuren/probe.mjs <zielordner> */
import fs from 'node:fs';
import { png, gross } from './pinsel.mjs';
import { bild, neben, unter } from './levke.mjs';
import { portrait } from './levke-portraets.mjs';
const D = ['down', 'left', 'right', 'up'], z = process.argv[2], w = (n, i) => fs.writeFileSync(`${z}/${n}.png`, png(i));
w('p1', gross(portrait().fertig(), 8, '#dba468')); w('p2', gross(neben(D.map((d) => bild(d))), 7, '#8fbf68')); w('p3', gross(unter(D.slice(0, 2).map((d) => neben([...Array(8).keys()].map((f) => bild(d, f))))), 4, '#8fbf68')); w('p4', gross(unter(D.slice(2).map((d) => neben([...Array(8).keys()].map((f) => bild(d, f))))), 4, '#8fbf68'));
