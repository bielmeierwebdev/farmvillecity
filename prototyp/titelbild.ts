/** Titelbild: Probeszene mit den bestätigten Figuren. Aufruf aus prototyp/: npx tsx titelbild.ts */
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { Model, paint, paintShadow, render, twice, type Sprite } from './assets/render';
import { barn, house } from './assets/models/buildings';
import * as V from './assets/models/village';
import * as N from './assets/models/nature';
import * as Pr from './assets/models/props';
import { crop } from './assets/models/crops';
import { animal } from './assets/models/animals';
import { grass } from './assets/ground';
import { ramp } from './shared/pixel';
const T = 32, W = 26, H = 17, w = W * T, h = H * T, px = new Uint8Array(w * h * 4);
const blit = (s: Sprite, x: number, y: number) => { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const X = x - s.ox + i, Y = y - s.oy + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const o = (j * s.w + i) * 4, q = (Y * w + X) * 4, a = s.px[o + 3] / 255; if (!a) continue; for (let c = 0; c < 3; c++) px[q + c] = Math.round(s.px[o + c] * a + px[q + c] * (1 - a)); px[q + 3] = 255; } };
const g = grass('spring'); for (let y = 0; y < h; y += g.h) for (let x = 0; x < w; x += g.w) blit({ ...g, ox: 0, oy: 0 }, x, y);
const rnd = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const area = (test: (x: number, y: number) => boolean, hex: string, rag = 0.16) => { const R = ramp(hex), jag = (x: number, y: number) => (rnd(Math.floor(x * 5), Math.floor(y * 5)) - 0.5) * rag; const at = (i: number, j: number) => { const x = i / T, y = j / T; return test(x + jag(x, y), y + jag(y + 9, x)); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!at(i, j)) continue; const n = rnd(i >> 1, j >> 1), edge = !at(i, j - 1) || !at(i - 1, j) || !at(i + 1, j) || !at(i, j + 1), c = R[edge ? 2 : n > 0.93 ? 3 : n < 0.05 ? 5 : 4]; px.set(c, (j * w + i) * 4); } };
const inR = (a: number, b: number, c: number, d: number) => (x: number, y: number) => x > a && y > b && x < c && y < d;
const road = [inR(0, 8, 26, 9.6), inR(5.4, 5.8, 6.7, 8.5), inR(13.1, 5.5, 14.3, 8.5), inR(20.6, 5.6, 21.9, 8.5), inR(12.2, 9, 13.7, 17)];
area((x, y) => road.some((f) => f(x, y)), '#d9b072');
const field = inR(1.5, 11, 8.5, 15); area(field, '#8a5a3c', 0.1);
{ const R = ramp('#8a5a3c'); for (let y = 11; y < 15; y++) for (let i = 1.6 * T; i < 8.4 * T; i++) { px.set(R[2], ((y * T + 1) * w + Math.floor(i)) * 4); px.set(R[5], ((y * T + 3) * w + Math.floor(i)) * 4); } }
const pond = (x: number, y: number) => ((x - 21.5) / 3.3) ** 2 + ((y - 13.4) / 2.1) ** 2 < 1, bank = (x: number, y: number) => ((x - 21.5) / 3.55) ** 2 + ((y - 13.35) / 2.4) ** 2 < 1;
area(bank, '#c79a5e', 0.08); area(pond, '#4a9bd9', 0.04);
for (let k = 0; k < 60; k++) { const x = 18.4 + rnd(k, 1) * 6, y = 11.5 + rnd(k, 2) * 3.8; if (pond(x - 0.3, y) && pond(x + 0.4, y)) for (let i = 0; i < 6; i++) px.set([190, 228, 250], (Math.floor(y * T) * w + Math.floor(x * T) + i) * 4); }
interface It { y: number; x: number; s: Sprite; sh?: Sprite } const items: It[] = [];
const put = (m: Model, x: number, y: number, k = 1) => { const b = render(m, { scale: T * k, top: true }); items.push({ x: x * T, y: y * T, s: paint(m, b, 0.14), sh: b.shadow && paintShadow(b) }); };
put(house(1), 6, 4.4); put(V.bakery(), 13.7, 4.4); put(V.smithy(), 21.2, 4.4);
([['oak', 1.6, 4.5], ['birch', 10, 3.6], ['apple', 17.4, 3.8], ['oak', 25, 3.5], ['oak', 16, 13.2], ['birch', 25.3, 11.3], ['apple', 10.5, 16.2]] as const).forEach(([k, x, y]) => put(N.tree(k, 'spring', 0), x, y));
put(N.pine('spring', 0), 0.7, 7.6); put(N.bush('spring'), 9.2, 7.3); put(Pr.lantern(), 11.2, 7.7); put(Pr.lantern(), 18.6, 7.7); put(Pr.well(), 16.4, 7); put(Pr.barrel(), 9.4, 5.8); put(Pr.mailbox(), 7.6, 7.4); put(Pr.scarecrow(), 9.2, 12.6); put(N.flowers('#e8504a', 'poppy', 'spring'), 15.2, 10.6); put(N.flowers('#f9d54a', 'daffodil', 'spring'), 18, 10.7); put(N.rock(false), 24.4, 16);
const rows = ['strawberry', 'cauliflower', 'tomato', 'sunflower'] as const; rows.forEach((c, r) => { for (let i = 0; i < 7; i++) put(crop(c, Math.min(4, 1 + ((i + r) % 4) + (i > 3 ? 1 : 0)), 0), 2 + i, 11.55 + r); });
const beast = (k: 'cow' | 'chicken' | 'sheep', x: number, y: number, d: number, f: 'stand' | 'eat' = 'stand') => { const m = animal(k, f); items.push({ x: x * T, y: y * T, s: paint(m, render(m, { shadow: false, ao: false, flat: 0.42, rot: d, scale: 27 }), 0.14) }); };
beast('cow', 15.5, 15.3, 0.2); beast('sheep', 17.4, 15.9, Math.PI - 0.3, 'eat'); beast('chicken', 10.3, 11.2, 0.4); beast('chicken', 11.1, 12, Math.PI / 2);
/** Figuren aus den fertigen Spielgrafiken: Blickrichtung, Bild (-1 = stehend), Standpunkt in Kacheln */
const sheet = (file: string) => PNG.sync.read(fs.readFileSync(`../figuren/assets/${file}.png`));
const figure = (id: string, dir: string, frame: number): Sprite => {
  const src = sheet(`${id}-${frame < 0 ? 'stehen' : 'laufen'}`), row = ['down', 'up', 'left', 'right'].indexOf(dir), col = Math.max(0, frame), px = new Uint8Array(48 * 72 * 4);
  for (let y = 0; y < 72; y++) for (let x = 0; x < 48; x++) { const o = ((row * 72 + y) * src.width + col * 48 + x) * 4; px.set(src.data.subarray(o, o + 4), (y * 48 + x) * 4); }
  return { w: 48, h: 72, ox: 24, oy: 69, px };
};
([['levke', 'down', -1, 6.1, 8.1], ['adele', 'right', 0, 2.6, 9.1], ['gundula', 'down', -1, 8.6, 8.4], ['gustav', 'down', -1, 14.8, 6.5], ['ines', 'down', -1, 23.3, 6.6], ['egon', 'down', -1, 21.3, 7.6], ['noor', 'down', -1, 19.6, 8.7],
  ['rosalie', 'left', 0, 17.7, 9.2], ['jaro', 'left', 4, 23.9, 9.3], ['traudl', 'right', 4, 10.6, 9.3], ['kofi', 'right', 0, 4.4, 10.5], ['nela', 'right', 4, 6.4, 10.6], ['amara', 'down', 1, 13, 12.6], ['henk', 'down', -1, 21.6, 10.8], ['tarek', 'left', -1, 18.6, 16.3]] as [string, string, number, number, number][])
  .forEach(([id, dir, frame, x, y]) => items.push({ x: x * T, y: y * T, s: figure(id, dir, frame) }));
items.sort((a, b) => a.y - b.y); for (const i of items) if (i.sh) blit(i.sh, Math.round(i.x), Math.round(i.y)); for (const i of items) blit(i.s, Math.round(i.x), Math.round(i.y));
const o = twice({ w, h, ox: 0, oy: 0, px }), png = new PNG({ width: o.w, height: o.h }); png.data = Buffer.from(o.px.buffer); fs.writeFileSync('../docs/bilder/titelbild.png', PNG.sync.write(png));
