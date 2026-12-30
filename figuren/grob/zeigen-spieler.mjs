/** Zeigt die grobe Spielfigur: node figuren/grob/zeigen-spieler.mjs → docs/bilder/grob-spieler-auswahl.png (6 Frisuren × 3 Schnitte), -farben.png, -vergleich.png. Mit Ordner als Argument zusätzlich Nahaufnahmen. */
import fs from 'node:fs';
import { png } from '../pinsel.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { spieler as alteFigur } from '../spieler.mjs';
import { FRISUREN, SCHNITTE, START, spieler } from './spieler.mjs';
const A = ['vorn', 'hinten', 'links', 'rechts'], GRAS = '#66be2a', ziel = (n) => new URL(`../../docs/bilder/grob-spieler-${n}.png`, import.meta.url);
const mal = (b, k) => { const o = new Blatt(b.w * k, b.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4; b.px.copy(o.px, (y * o.w + x) * 4, i, i + 4); } return o; };
const neu = (w, h) => { const q = new Blatt(w, h); q.rect(0, 0, w, h, GRAS); return q; };
// Auswahl: je Schnitt eine Zeile, je Frisur vorn, hinten, links
const w = neu(FRISUREN.length * 78, 3 * 38); SCHNITTE.forEach((s, j) => FRISUREN.forEach((f, i) => ['vorn', 'hinten', 'links'].forEach((a, k) => w.blit(spieler(f, s)(a), i * 78 + k * 25 + 1, j * 38 + 1)))); fs.writeFileSync(ziel('auswahl'), png(mal(w, 4)));
// Farben: jede Farbe der Garderobe einmal, Haut, Haare, Oberteil, Hose untereinander
const quelle = fs.readFileSync(new URL('../../packages/content/src/rooms.ts', import.meta.url), 'utf8'), liste = (n) => [...quelle.match(new RegExp(`\\b${n}: \\[('#[^\\]]*)\\]`))[1].matchAll(/#[0-9a-f]{6}/g)].map((m) => m[0]);
export const FARBEN = Object.fromEntries(['skin', 'hairColor', 'top', 'pants'].map((n) => [n, liste(n)])); const z = Object.entries(FARBEN), q = neu(10 * 26 + 2, 4 * 38);
z.forEach(([n, l], j) => l.forEach((c, i) => q.blit(spieler(FRISUREN[(i + j) % 6], SCHNITTE[(i + j) % 3], { ...START, [n]: c })('vorn'), i * 26 + 1, j * 38 + 1))); fs.writeFileSync(ziel('farben'), png(mal(q, 5)));
// Vergleich: oben die feine Figur, darunter die grobe
const v = neu(48 * 4 * 2 + 24, 152 * 3); FRISUREN.forEach((f, j) => { const s = SCHNITTE[j % 3], fein = alteFigur(f, s), X = (j % 2) * 216, Y = (j >> 1) * 152; A.forEach((a, i) => v.blit(Object.assign(new Blatt(48, 72), { px: fein(['down', 'up', 'left', 'right'][i], -1).px }), X + i * 48, Y + 2).blit(mal(spieler(f, s)(a), 2), X + i * 48, Y + 78)); }); fs.writeFileSync(ziel('vergleich'), png(mal(v, 4)));
if (process.argv[2]) FRISUREN.forEach((f, j) => { const s = spieler(f, SCHNITTE[j % 3]), n = neu(192, 72); [...A.map((a) => s(a)), ...[0, 1, 2, 3].map((i) => s('vorn', i)), ...[0, 1, 2, 3].map((i) => s('links', i)), s('hinten', 0), s('hinten', 2), s('rechts', 0), s('rechts', 2)].forEach((b, i) => n.blit(b, (i % 8) * 24, (i >> 3) * 36)); fs.writeFileSync(`${process.argv[2]}/nah-${f}.png`, png(mal(n, 8))); });
