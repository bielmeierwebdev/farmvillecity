/** Baut alle Spielgrafiken. Aufruf: tsx src/build.ts [world] [avatar] [ui] */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { deserialize, serialize } from 'node:v8';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { ANIMAL_IDS, ELF_LOOKS, CROP_IDS, FLOOR_IDS, objectDef, SEASONS, STAGES, WALL_IDS, type ObjectKind } from '@fl/shared';
import * as G from './ground';
import { LAYER_NAMES, layerSheet, portraitSheet } from './models/avatar';
import { barn, board, house, stall } from './models/buildings';
import * as V from './models/village';
import * as F from './models/folk';
import { animal, ANIMAL_FRAMES } from './models/animals';
import { gnome, GNOME_FRAMES, gnomeHome } from './models/gnomes';
import * as Y from './models/yard';
import { crop } from './models/crops';
import { icons } from './models/icons';
import * as N from './models/nature';
import * as P from './models/props';
import * as L from './models/lands';
import * as M from './models/sea';
import * as H from './models/house';
import * as B from './models/garden';
import * as W from './models/wild';
import * as C from './models/mine';
import * as X from './models/extras';
import { feastSprites } from './models/feast';
import { SPIRIT_FACES, SPIRIT_NAMES, spiritFrame, spiritPortrait } from './models/spirits';
import { icon, Model, paint, paintShadow, project, render, trim, twice, type Sprite } from './render';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../apps/client/public/assets');
function save(file: string, w: number, h: number, px: Uint8Array) {
  const p = new PNG({ width: w, height: h }), f = path.join(OUT, file);
  p.data = Buffer.from(px.buffer, px.byteOffset, px.byteLength);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, PNG.sync.write(p, { deflateLevel: 7 }));
}
const save2 = (file: string, s: Sprite) => { const g = twice(s); save(file, g.w, g.h, g.px); };
/** Richtung im Feld -> Drehung im Bild: Richtung 1 kommt auf uns zu. */
const heading = (d: number) => ((d + 1) * Math.PI) / 4;
/** Tiere und Elfen sehen wir flacher als den Boden, damit man die Gesichter erkennt. */
const CREATURE = { shadow: false, flat: 0.42, ao: false } as const;
type Meta = Record<string, { lights?: number[][]; smoke?: number[] }>;
interface Part { sprites: Record<string, Sprite>; meta: Meta }
/** Zeichnet jeden `parts`-ten Eintrag. `only` beschränkt auf passende Namen, für die Sichtprüfung. */
function draw(part: number, parts: number, only?: RegExp): Part {
  const sprites: Record<string, Sprite> = {}, meta: Meta = {};
  let n = 0; const mine = (name: string) => n++ % parts === part && (!only || only.test(name));
  const add = (name: string, m: Model, shadow = true, edge = 0.16) => {
    if (!mine(name)) return;
    const b = render(m, { shadow });
    sprites[name] = paint(m, b, edge);
    if (b.shadow) sprites[`${name}#s`] = paintShadow(b);
    if (m.lights.length) meta[name] = { ...meta[name], lights: m.lights.map(([x, y, z, r]) => [...project(x, y, z).map(Math.round), r]) };
    if (m.smoke) meta[name] = { ...meta[name], smoke: project(...m.smoke).map(Math.round) };
  };
  add('house', house()); add('barn', barn()); add('stall', stall()); add('board', board());
  add('townhall', V.townhall()); add('bakery', V.bakery()); add('smithy', V.smithy()); add('post', V.post()); add('cottage', V.cottage()); add('fisher_hut', V.fisherHut()); add('vet', V.vet()); for (const l of ['ruin', 'clear', 'frame', 'done'] as const) add(`glasshouse.${l}`, V.glasshouse(l)); add('crate', L.crate()); add('press', L.press());
  add('inn', F.inn()); add('workshop', F.workshop()); add('lab', F.lab()); add('nursery', F.nursery()); add('beach_hut', F.beachHut()); add('store_chest', F.storeChest());
  for (let i = 0; i < 5; i++) add(`observatory.${i}`, F.observatory(i)); for (const [w, h] of [[2, 2], [3, 2], [4, 3], [3, 3]]) add(`site.${w}x${h}`, F.site(w, h));
  for (const k of ['oak', 'pine', 'birch', 'apple', 'cherry', 'plum'] as const) for (const b of [0, 1]) add(`seedling_${k}.${b}`, F.seedling(k, !!b));
  add('bread_stand', V.breadStand()); add('anvil', V.anvil()); add('forge', V.forge()); add('jetty', V.jetty());
  add('coop', Y.coop()); add('shed', Y.shed()); add('mill', Y.mill()); add('oven', Y.oven()); add('dairy', Y.dairy()); add('jam_kitchen', Y.jamKitchen()); add('loom', Y.loom());
  for (let i = 0; i < 6; i++) add(`sails.${i}`, Y.sails(i), false);
  // Tiere in acht Richtungen: 0 zeigt nach +x, dann weiter im Uhrzeigersinn auf dem Bildschirm
  for (const k of ANIMAL_IDS) for (const f of ANIMAL_FRAMES) { if (!mine(k)) continue; const m = animal(k, f); for (let d = 0; d < 8; d++) sprites[`${k}.${f}.${d}`] = paint(m, render(m, { ...CREATURE, rot: heading(d) }), 0.14); }
  for (const s of SEASONS) {
    for (let p = 0; p < 4; p++) {
      for (const k of ['oak', 'apple', 'birch'] as const) if (s !== 'winter' || !p) add(`${k}.${s}.${p}`, N.tree(k, s, p), !p);
      if (s === 'winter' || s === 'spring') add(`pine.${s}.${p}`, N.pine(s, p), !p);
    }
    add(`bush.${s}`, N.bush(s)); add(`hydrangea.${s}`, N.hydrangea(s)); add(`planter.${s}`, P.planter(s));
    add(`flowers_red.${s}`, N.flowers('#e8504a', 'poppy', s)); add(`flowers_yellow.${s}`, N.flowers('#f9d54a', 'daffodil', s)); add(`flowers_blue.${s}`, N.flowers('#5d7fe0', 'corn', s));
  }
  add('rock.spring', N.rock(false)); add('rock.winter', N.rock(true)); add('stump', N.stump()); add('reeds', N.reeds()); add('lily.0', N.lily(false)); add('lily.1', N.lily(true));
  add('hay', P.hay()); add('barrel', P.barrel()); add('bench.0', P.bench(0)); add('bench.1', P.bench(1)); add('lantern', P.lantern()); add('scarecrow', P.scarecrow());
  for (const k of ELF_LOOKS.keys()) for (const f of GNOME_FRAMES) { if (!mine(`gnome.${k}`)) continue; const m = gnome(k, f); for (let d = 0; d < 8; d++) if (f !== 'sleep' || d === 1) sprites[`gnome.${k}.${f}.${d}`] = paint(m, render(m, { ...CREATURE, rot: heading(d) }), 0.14); }
  add('gnome_home', gnomeHome()); add('well', P.well()); add('mailbox', P.mailbox()); add('golden_sunflower', P.goldenSunflower()); add('fountain', P.fountain());
  for (let i = 0; i < 16; i++) add(`fence.${i}`, P.fence(i));
  add('gate.x', P.gate('x')); add('gate.y', P.gate('y'));
  add('soil.dry', P.soil(false)); add('soil.wet', P.soil(true));
  for (const c of CROP_IDS) for (let s = 0; s < STAGES; s++) for (let p = 0; p < (s > 1 ? 2 : 1); p++) add(`${c}.${s}.${p}`, crop(c, s, p), !p, 0.1);
  for (const k of ['dirt', 'stone', 'brick'] as const) for (let i = 0; i < 16; i++) if (mine(`path_${k}`)) sprites[`path_${k}.${i}`] = G.path(k, i);
  for (const [k, f] of [['pond', G.pond], ['lake', G.lake]] as const) for (let i = 0; i < 5; i++) if (mine(k)) sprites[`${k}.${i < 4 ? i : 'ice'}`] = f(i % 4, i < 4 ? 'summer' : 'winter');
  if (!only) for (const s of SEASONS) if (mine('grass')) { save2(`grass_${s}.png`, G.grass(s)); }
  if (!only) for (let i = 0; i < 4; i++) for (const [k, f] of [['sea', G.sea], ['shore', G.shore]] as const) if (mine(k)) { save2(`${k}_${i}.png`, f(i)); }
  // Gebiete, Feste und Ausbau
  add('house2', house(2)); add('house3', house(3)); add('marker', L.marker());
  for (const w of [false, true]) {
    const s = w ? 'winter' : 'spring';
    for (const e of [false, true]) { const x = e ? '.empty' : ''; add(`log.${s}${x}`, L.log(e, w)); add(`boulder.${s}${x}`, L.boulder('stone', e, w)); add(`ore.${s}${x}`, L.boulder('ore', e, w)); if (e || !w) add(`mushrooms.${s}${x}`, L.mushrooms(e, w)); }
    add(`cliff.${s}`, L.cliff(w)); add(`mine.${s}`, L.cliff(w, true));
  }
  for (const s of SEASONS) { if (s !== 'winter') add(`berrybush.${s}`, L.berrybush(s, false)); add(`berrybush.${s}.empty`, L.berrybush(s, true)); add(`find.${s}`, L.find(s)); add(`fest_center.${s}`, L.festCenter(s, false)); add(`fest_center.${s}.empty`, L.festCenter(s, true)); add(`fest_stall.${s}`, L.festStall(s)); }
  for (const s of SEASONS) for (const e of [false, true]) { const x = `${s}${e ? '.empty' : ''}`; if (s === 'winter' && !e) continue; for (const k of ['cherry', 'apple', 'plum'] as const) add(`${k}_tree.${x}`, L.fruitTree(k, s, e)); add(`hive.${x}`, L.hive(s, e)); }
  add('signpost', L.signpost()); add('campfire', L.campfire()); add('tent', L.tent()); add('boat', L.boat()); add('cart', L.cart()); add('stage', L.stage()); add('garland', L.garland()); add('fest_table', L.festTable());
  add('palm', M.palm()); add('beach_chair', M.beachChair()); add('sandcastle', M.sandcastle()); add('buoy', M.buoy()); add('ship', M.ship()); add('wheelhouse', M.wheelhouse()); add('cutter', M.cutter());
  for (const e of [false, true]) { const x = e ? '.empty' : ''; add(`shells${x}`, M.shells(e)); add(`driftwood${x}`, M.driftwood(e)); }
  for (const [k, f] of Object.entries(L.DECO)) add(k, f());
  return { sprites, meta };
}
/** Eigenes Bildblatt fürs Haus, damit beide unter 4096 Pixeln Höhe bleiben. */
function houseSheet(): Part {
  const sprites: Record<string, Sprite> = {}, meta: Meta = {};
  const add = (name: string, m: Model, r = 0) => {
    const rot = (-r * Math.PI) / 2, b = render(m, { rot }), c = Math.cos(rot), s = Math.sin(rot); sprites[name] = paint(m, b, 0.12);
    if (b.shadow) sprites[`${name}#s`] = paintShadow(b);
    if (m.lights.length) meta[name] = { lights: m.lights.map(([x, y, z, R]) => [...project(x * c - y * s, x * s + y * c, z).map(Math.round), R]) };
  };
  for (const [k, f] of Object.entries(H.FURNITURE)) for (let r = 0; r < (objectDef(k as ObjectKind).rots ?? 1); r++) add(`${k}.${r}`, f(), r);
  for (const [k, f] of Object.entries(H.LIT)) for (let r = 0; r < (objectDef(k as ObjectKind).rots ?? 1); r++) for (const i of [0, 1]) add(`${k}.${r}.on${i}`, f(i), r);
  add('doormat', H.doormat()); add('doorstep', H.doorstep());
  for (const w of WALL_IDS) for (const side of [0, 1] as const) for (const low of [false, true]) for (const end of [false, true]) sprites[`wall.${w}.${side}${low ? '.low' : ''}${end ? '.end' : ''}`] = H.wall(w, side, low, end);
  for (let i = 1; i < 16; i++) sprites[`inner.${i}`] = H.inner(i);
  for (const f of FLOOR_IDS) for (let i = 0; i < 4; i++) sprites[`floor.${f}.${i}`] = H.floor(f, i);
  return { sprites, meta };
}
/** Gelände: Wasserkacheln, Böden, Brücken und Uferpflanzen, dazu Mauern, Hecken und Gartenschmuck. */
function landSheet(): Part {
  const sprites: Record<string, Sprite> = {}, meta: Meta = {};
  for (let m = 1; m < 16; m++) for (let v = 0; v < 16; v++) for (let f = 0; f < 5; f++) sprites[`w.${m}.${v}.${f}`] = G.waterTile(m, v, f);
  for (const k of ['earth', 'earth.winter', 'sand', 'gravel', 'slab', 'deck'] as const) for (let i = 0; i < 16; i++) sprites[`soil_${k}.${i}`] = G.soil(k, i);
  sprites.lawn = G.soil('lawn', 0); sprites.water = G.soil('water', 0);
  for (let i = 0; i < 16; i++) sprites[`bridge.${i}`] = G.bridge(i);
  const m = N.lily(false, true); sprites['lily.winter'] = paint(m, render(m, { shadow: false }), 0.12);
  const add = (name: string, md: Model, r = 0) => { const b = render(md, { rot: (-r * Math.PI) / 2 }); sprites[name] = paint(md, b, 0.12); if (b.shadow) sprites[`${name}#s`] = paintShadow(b); };
  for (let i = 0; i < 16; i++) { add(`wall_stone.${i}`, B.stoneWall(i)); for (const s of ['spring', 'autumn', 'winter'] as const) add(`hedge.${s}.${i}`, B.hedge(i, s)); }
  for (const s of SEASONS) { add(`sunflowers.${s}`, B.bed('sun', s)); add(`lavender.${s}`, B.bed('lavender', s)); add(`roses.${s}`, B.bed('rose', s)); add(`rose_arch.${s}`, B.roseArch(s)); for (const r of [0, 1]) add(`flower_cart.${s}.${r}`, B.flowerCart(s), r); }
  for (const v of [0, 1]) {
    for (const s of SEASONS) { add(`tallgrass.${s}.${v}`, W.tallgrass(s, v)); add(`tallgrass.${s}.${v}.cut`, W.tallgrass(s, v, true)); add(`weeds.${s}.${v}`, W.weeds(s, v)); add(`bramble.${s}.${v}`, W.bramble(s, v)); }
    for (const w of [false, true]) { const c = w ? 'winter' : 'spring'; add(`twigs.${c}.${v}`, W.twigs(w, v)); add(`old_stump.${c}.${v}`, W.oldStump(w, v)); add(`trunk.${c}.${v}`, W.trunk(w, v)); add(`rubble.${c}.${v}`, W.rubble(w, v)); add(`crag.${c}.${v}`, W.crag(w, v)); }
  }
  for (const [k, f] of Object.entries(B.GARDEN)) for (const r of (objectDef(k as ObjectKind).rots ?? 1) > 1 ? [0, 1] : [0]) add((objectDef(k as ObjectKind).rots ?? 1) > 1 ? `${k}.${r}` : k, f(), r);
  return { sprites, meta };
}
/** Geheimnisvolle Wesen: vier Bilder in acht Richtungen und Brustbilder je Miene */
function spiritSheet(): Part {
  const sprites: Record<string, Sprite> = {};
  for (const n of SPIRIT_NAMES) { for (let d = 0; d < 8; d++) for (let i = 0; i < 4; i++) sprites[`spirit.${n}.${i}.${d}`] = spiritFrame(n, i, d); for (const f of SPIRIT_FACES) sprites[`spirit.${n}.${f}`] = spiritPortrait(n, f); }
  return { sprites, meta: {} };
}
/** Stadtfeste und Pakete */
function feastSheet(): Part {
  const sprites: Record<string, Sprite> = {}, meta: Meta = {};
  for (const [n, m] of Object.entries(feastSprites())) { const b = render(m, { shadow: true }); sprites[n] = paint(m, b, 0.14); if (b.shadow) sprites[`${n}#s`] = paintShadow(b); meta[n] = { ...(m.lights.length ? { lights: m.lights.map(([x, y, z, r]) => [...project(x, y, z).map(Math.round), r]) } : {}), ...(m.smoke ? { smoke: project(...m.smoke).map(Math.round) } : {}) }; }
  return { sprites, meta };
}
/** Höhlen des Alten Stollens */
function caveSheet(): Part {
  const sprites: Record<string, Sprite> = {}, meta: Meta = {};
  const add = (name: string, m: Model, edge = 0.14) => { const b = render(m, { ao: m.aoScale > 0 }); sprites[name] = paint(m, b, edge); if (b.shadow) sprites[`${name}#s`] = paintShadow(b); if (m.lights.length) meta[name] = { lights: m.lights.map(([x, y, z, r]) => [...project(x, y, z).map(Math.round), r]) }; };
  C.THEMES.forEach((_, t) => {
    for (let v = 0; v < 4; v++) { { const m = C.floor(t, v), p = paint(m, render(m, { shadow: false, ao: false }), 9); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (Math.abs(x - p.ox + 0.5) / 16 + Math.abs(y - p.oy + 0.5) / 8 > 1.07) p.px[(y * p.w + x) * 4 + 3] = 0; sprites[`cave.${t}.floor.${v}`] = trim(p); } add(`cave.${t}.wall.${v}`, C.wall(t, false, v), 0.4); add(`cave.${t}.low.${v}`, C.wall(t, true, v), 0.4); }
    for (const v of [0, 1]) add(`mine_rock.${t}.${v}`, C.rock(t, v)); add(`mine_ore.${t}`, C.ore(t)); add(`mine_silver.${t}`, C.silver(t)); add(`mine_crystal.${t}`, C.crystal(t)); add(`mine_star.${t}`, C.star(t)); add(`mine_spike.${t}`, C.spike(t));
  });
  add('glowcap.0', C.glowcap(0)); add('glowcap.1', C.glowcap(1)); add('mine_up', C.up()); add('mine_down', C.down()); add('mine_lift', C.lift()); add('mine_chest', C.chest(false)); add('mine_chest.open', C.chest(true)); add('mine_lamp', C.lamp()); add('moon_lamp', C.moonLamp()); add('mist_bowl', C.mistBowl()); add('heart_crystal', C.heartCrystal()); add('star_rod', C.starRod());
  return { sprites, meta };
}
/** Ladenmöbel, Museum, Haustiere, Höhlenwesen und Nächtliches */
function extraSheet(): Part {
  const sprites: Record<string, Sprite> = {}, meta: Meta = {};
  const add = (name: string, m: Model, r = 0) => {
    const rot = (-r * Math.PI) / 2, b = render(m, { rot }), c = Math.cos(rot), s = Math.sin(rot); sprites[name] = paint(m, b, 0.13); if (b.shadow) sprites[`${name}#s`] = paintShadow(b);
    if (m.lights.length) meta[name] = { lights: m.lights.map(([x, y, z, R]) => [...project(x * c - y * s, x * s + y * c, z).map(Math.round), R]) };
  };
  for (const [k, f] of Object.entries(X.SHOPFIT)) for (let r = 0; r < (objectDef(k as ObjectKind).rots ?? 1); r++) add(`${k}.${r}`, f(), r);
  for (const [k, f] of Object.entries(X.OUTSIDE)) add(k, f());
  for (const l of [1, 2]) { add(`coop.${l}`, Y.coop(l)); add(`shed.${l}`, Y.shed(l)); }
  const turn = (name: string, m: Model) => { m.noShadow = true; for (let d = 0; d < 8; d++) sprites[`${name}.${d}`] = paint(m, render(m, { ...CREATURE, rot: heading(d) }), 0.14); };
  for (const [k, f] of Object.entries(X.CRITTERS)) for (let i = 0; i < 4; i++) turn(`${k}.${i}`, f(i));
  for (const [k, f] of Object.entries(X.PETS)) for (const i of X.PET_FRAMES) turn(`${k}.${i}`, f(i));
  for (const i of X.HORSE_FRAMES) turn(`horse.${i}`, X.horse(i));
  return { sprites, meta };
}
/** Alle Teile laufen in eigenen Prozessen, zusammengesetzt wird hier. */
async function world(only?: RegExp) {
  const N = only ? 1 : Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2))), all: Part = { sprites: {}, meta: {} }, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-assets-'));
  const files = Array.from({ length: N }, (_, i) => path.join(dir, `${i}.bin`));
  if (N === 1) fs.writeFileSync(files[0], serialize(draw(0, 1, only)));
  else await Promise.all(files.map((f, i) => new Promise<void>((ok, no) => spawn(process.execPath, [...process.execArgv, process.argv[1], `part:${i}/${N}:${f}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`Teil ${i} fehlgeschlagen`)) : ok())))));
  for (const f of files) { const p = deserialize(fs.readFileSync(f)) as Part; Object.assign(all.sprites, p.sprites); Object.assign(all.meta, p.meta); }
  fs.rmSync(dir, { recursive: true }); pack(all, only ? 'preview' : 'world');
}
function pack({ sprites, meta }: Part, file: string) {
  // Das Blatt bleibt in Zeichengröße, das Spiel zeigt es doppelt so groß. Lichter und Rauch stehen in Weltpixeln.
  for (const e of Object.values(meta)) { e.lights = e.lights?.map(([x, y, r]) => [x * 2, y * 2, r]); e.smoke = e.smoke?.map((v) => v * 2); }
  // Regalpackung, höchste zuerst
  const W = 2048, names = Object.keys(sprites).sort((a, b) => sprites[b].h - sprites[a].h || sprites[b].w - sprites[a].w);
  let x = 1, y = 1, row = 0;
  const frames: Record<string, number[]> = {};
  for (const n of names) { const s = sprites[n]; if (x + s.w + 2 > W) { x = 1; y += row + 2; row = 0; } frames[n] = [x, y, s.w, s.h, s.ox, s.oy]; x += s.w + 2; row = Math.max(row, s.h); }
  const H = y + row + 1, px = new Uint8Array(W * H * 4);
  for (const n of names) { const s = sprites[n], [fx, fy] = frames[n]; for (let r = 0; r < s.h; r++) px.set(s.px.subarray(r * s.w * 4, (r + 1) * s.w * 4), ((fy + r) * W + fx) * 4); }
  save(`${file}.png`, W, H, px);
  fs.writeFileSync(path.join(OUT, `${file}.json`), JSON.stringify({ size: [W, H], frames, meta }));
  console.log(`${file}.png ${W}x${H}, ${names.length} Sprites`);
}
function avatar(part: number, parts: number) {
  LAYER_NAMES.filter((_, i) => i % parts === part).forEach((n) => { const s = layerSheet(n); save(`avatar/${n}.png`, s.w, s.h, s.px); const p = portraitSheet(n); save(`avatar/p_${n}.png`, p.w, p.h, p.px); });
}
function ui() {
  for (const [n, m] of Object.entries(icons())) { const s = icon(m, 24); save(`icons/${n}.png`, 24, 24, s.px); }
  const O = '#4a2c2a', w: [string, string, string][] = [[O, O, O], ['#c98d5a', '#e8b67c', '#8f5b3c'], ['#b97b4b', '#c98d5a', '#a2693f'], ['#8f5b3c', '#8f5b3c', '#c98d5a'], ['#e2cba2', '#d6bb8d', '#f3e2c0']];
  const btn = (a: string, hi: string, lo: string): [string, string, string][] => [[O, O, O], [a, hi, lo], [a, a, lo]];
  const F: Record<string, Sprite> = {
    panel: G.frame(24, w, '#fbeed3', 3), card: G.frame(16, [['#c9a77a', '#c9a77a', '#b08c60'], ['#fffaf0', '#fffaf0', '#f0ddb8']], '#fff7e6', 1),
    slot: G.frame(16, [[O, O, O], ['#a2693f', '#7d4d35', '#c98d5a']], '#dcb98a', 1), slot_on: G.frame(16, [[O, O, O], ['#ffe07a', '#fff3b8', '#f0b03c'], ['#f6c945', '#f6c945', '#f6c945']], '#fff0c4', 1),
    btn_green: G.frame(16, btn('#7dbb4e', '#b4e07c', '#4f8a3c'), '#7dbb4e', 2), btn_wood: G.frame(16, btn('#d9a066', '#f3cb94', '#a2693f'), '#d9a066', 2), btn_red: G.frame(16, btn('#e0635a', '#f79a8c', '#a83f42'), '#e0635a', 2), btn_off: G.frame(16, btn('#c9bba6', '#d9cdb9', '#a89a86'), '#c9bba6', 2),
    phone: G.rounded(48, 13, [O, '#ffe4ee', '#f7bdd2', '#f2a9c4', '#dd8bac', '#4a2c2a'], '#fdf3df'),
  };
  for (const [n, s] of Object.entries(F)) save(`ui/${n}.png`, s.w, s.h, s.px);
  console.log('Symbole und Rahmen fertig');
}
const t0 = Date.now(), a = process.argv.slice(2);
const part = a.find((e) => e.startsWith('part:'));
if (part) { const [, i, n, f] = part.match(/^part:(\d+)\/(\d+):(.+)$/)!; fs.writeFileSync(f, serialize(draw(+i, +n))); process.exit(0); }
/** `only:<muster>` baut eine kleine Vorschau statt der ganzen Welt. */
const only = a.find((e) => e.startsWith('only:'));
if (only) await world(new RegExp(only.slice(5)));
if (!a.length || a.includes('world')) await world();
if (!a.length || a.includes('house')) pack(houseSheet(), 'house');
if (!a.length || a.includes('land')) pack(landSheet(), 'land');
if (!a.length || a.includes('cave')) pack(caveSheet(), 'cave');
if (!a.length || a.includes('spirits')) pack(spiritSheet(), 'spirits');
if (!a.length || a.includes('feast')) pack(feastSheet(), 'feast');
if (!a.length || a.includes('extra')) pack(extraSheet(), 'extra');
if (!a.length || a.includes('ui')) ui();
if (!a.length) avatar(0, 1);
const av = a.find((e) => e.startsWith('avatar:'));
if (av) { const [i, n] = av.slice(7).split('/').map(Number); avatar(i, n); }
console.log(`${a.join(' ') || 'alles'}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
