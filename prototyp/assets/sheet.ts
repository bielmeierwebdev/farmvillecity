/** Kontaktbogen zur Sichtprüfung: tsx src/sheet.ts <ausgabe.png> <zoom> <suchmuster> [world|preview] */
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { avatarColors, avatarLayers, DEFAULT_AVATAR, FACES, NPC_IDS, NPCS, type Avatar } from '@fl/shared';
import { AVATAR_FRAME as AF, composeLayers, PORTRAIT as PF } from '@fl/shared/pixel';
const A = new URL('../../../apps/client/public/assets/', import.meta.url);
const [out, zs, pat, sheet = 'world'] = process.argv.slice(2), Z = Number(zs), re = new RegExp(pat);
const items: { w: number; h: number; get: (x: number, y: number) => number[] }[] = [];
const load = (f: string) => PNG.sync.read(fs.readFileSync(new URL(f, A)));
if (pat === 'portrait') {
  for (const [face] of FACES) for (const n of NPC_IDS) { const a = NPCS[n].look, ls = avatarLayers(a, face).map((l) => load(`avatar/p_${l}.png`)), px = new Uint8Array(ls[0].data.length), w = ls[0].width; composeLayers(w, ls[0].height, ls.map((l) => l.data), avatarColors(a), px, 11); items.push({ w: PF.w, h: PF.h, get: (x, y) => { const o = (y * w + x) * 4; return [...px.subarray(o, o + 4)]; } }); }
} else if (pat.startsWith('avatar')) {
  // avatar:richtungen:bilder, z. B. avatar:1,0:0-32
  const [, ds, fs2] = pat.split(':'), [f0, f1] = fs2.split('-').map(Number);
  const looks: Avatar[] = ds === 'looks' ? [DEFAULT_AVATAR,
    { ...DEFAULT_AVATAR, hair: 'long', hairColor: 4, hat: 'none', top: 'sweater', topColor: 4, bottom: 'skirt', bottomColor: 7, shoes: 'sneaker', acc: 'scarf' },
    { ...DEFAULT_AVATAR, skin: 4, hair: 'curly', hairColor: 0, hat: 'none', top: 'shirt', topColor: 0, bottomColor: 10, acc: 'glasses', accColor: 10 },
    { ...DEFAULT_AVATAR, skin: 0, hair: 'buns', hairColor: 6, hat: 'flowers', hatColor: 7, top: 'tee', topColor: 6, bottom: 'longskirt', bottomColor: 6, acc: 'backpack' },
    { ...DEFAULT_AVATAR, skin: 3, hair: 'short', hairColor: 1, hat: 'cap', hatColor: 5, top: 'tee', topColor: 3, bottom: 'shorts', bottomColor: 9, shoes: 'sneaker', shoesColor: 0 },
    { ...DEFAULT_AVATAR, skin: 2, hair: 'pony', hairColor: 3, hat: 'beanie', hatColor: 6, top: 'sweater', topColor: 1 }] : ds === 'faces' ? FACES.flatMap(([face]) => [{ ...DEFAULT_AVATAR, face }, { ...DEFAULT_AVATAR, face, hat: 'none' as const, hair: 'long' as const, skin: 3 }]) : [DEFAULT_AVATAR];
  for (const a of looks) {
    const ls = avatarLayers(a).map((n) => load(`avatar/${n}.png`)), px = new Uint8Array(ls[0].data.length), w = ls[0].width;
    composeLayers(w, ls[0].height, ls.map((l) => l.data), avatarColors(a), px);
    for (const d of ds === 'faces' ? [1, 0] : ds === 'looks' ? [1, 0, 2, 3] : ds.split(',').map(Number)) for (let f = f0; f <= f1; f++) items.push({ w: AF.w, h: AF.h, get: (x, y) => { const o = ((d * AF.h + y) * w + f * AF.w + x) * 4; return [...px.subarray(o, o + 4)]; } });
  }
} else if (pat.startsWith('icons')) for (const f of fs.readdirSync(new URL('icons/', A))) { const p = load(`icons/${f}`); items.push({ w: 24, h: 24, get: (x, y) => [...p.data.subarray((y * 24 + x) * 4, (y * 24 + x) * 4 + 4)] }); }
else {
  const j = JSON.parse(fs.readFileSync(new URL(`${sheet}.json`, A), 'utf8')), p = load(`${sheet}.png`);
  for (const [n, [x0, y0, w, h]] of Object.entries(j.frames as Record<string, number[]>)) if (re.test(n)) items.push({ w, h, get: (x, y) => { const o = ((y0 + y) * p.width + x0 + x) * 4; return [...p.data.subarray(o, o + 4)]; } });
}
const W = Math.floor(1500 / Z); let x = 2, y = 2, row = 0;
const pos = items.map((i) => { if (x + i.w + 4 > W) { x = 2; y += row + 4; row = 0; } const r = [x, y]; x += i.w + 4; row = Math.max(row, i.h); return r; });
const H = y + row + 4, img = new PNG({ width: W * Z, height: H * Z });
for (let i = 0; i < img.data.length; i += 4) img.data.set([143, 201, 90, 255], i);
items.forEach((it, i) => { for (let b = 0; b < it.h * Z; b++) for (let a = 0; a < it.w * Z; a++) { const c = it.get(Math.floor(a / Z), Math.floor(b / Z)), al = c[3] / 255; if (!al) continue; const o = ((pos[i][1] * Z + b) * W * Z + pos[i][0] * Z + a) * 4; for (let k = 0; k < 3; k++) img.data[o + k] = c[k] * al + img.data[o + k] * (1 - al); } });
fs.writeFileSync(out, PNG.sync.write(img));
