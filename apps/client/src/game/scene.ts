import { animalById, ELVES, floorOf, furnKind, HOUSES, isHome, isLaid, isPath, item as goods, LOOKS, monsterById, NPCS, PROPS, RESIDENTS, zoneOf, furnOfPlaced, furnSize, type Furn, type Placed, type Room, type Season, type Tool } from '@fc/content';
import { canLay, dateOf, doorstep, elfHere, gateOpen, homeFurn, homeKey, homeSpots, wakeSpot, introHidden, introStep, done, gone, grown, houseStands, inHome, isRain, isRipe, kidArrived, kidStage, mineLayout, stageOf, unwelcomed, type Kid, type Look, type SaveState } from '@fc/rules';
import Phaser from 'phaser';
import { act, isBusy, onEvents } from '../state/act';
import { clock, DAY_END } from '../state/clock';
import { useGame } from '../state/store';
import { openPanel, toast, useUi } from '../state/ui';
import { leaveRoom, touch, useHand, enter, type Stage } from './actions';
import { CHUNK, drawField, drawGround, hasWater, PX, type GroundSheet } from './ground';
import { spritesIn, type Sprite } from './objects';
import { ElfFolk } from './elves';
import { findPath, type Cell } from './path';
import { newFrame, standOf, type Dir, type Stand } from './people';
import { Furnisher, numbered } from './furnish';
import { cribs, furnAt, furnOf, inGreenhouse, placeOf, roomIdOf, type Place } from './places';
import symbols from './symbole.json';
import { COLS, column, FIGURE, PEOPLE_COLS, handAt, kidLook, kidSheet, sheet, sheetKey, type KidArt } from './tint';
import { sfx, stepOn, thunder, type Sound } from './sound';
import { guests, guestStands } from './feast';
import { bend, drift, still, WINDY } from './wind';
import { Wildlife } from './wild';
import { daylight, isNight, Light, nightness, roomlight, type Lamp, type Rgb } from './light';
import { Sky } from './weather';

/** Eine Kachel misst 32 Einheiten. Landschaft und Figuren haben 16 Pixel je Kachel und werden verdoppelt. */
export const U = 32;
const ROW: Record<Dir, number> = { down: 0, up: 1, left: 2, right: 3 }, STEP: Record<Dir, [number, number]> = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const WALK = 5.5, FAR = 3e6;
/** Sitz auf dem Pferd: Versatz zur Seite, Höhe, davor (1) oder dahinter (-1) */
const SEAT: Record<Dir, readonly [number, number, number]> = { down: [0, 35, -1], up: [0, 34, -1], right: [-4, 22, 1], left: [4, 22, 1] };
/** Bild im Figurenbogen: 4 Laufbilder, Stand, Blinzeln. `pace` ist die Dauer eines Laufbilds in Millisekunden. */
const pose = (dir: Dir, step: number, moving: boolean, blink: boolean, pace = 130) => ROW[dir] * FIGURE.cols + (moving ? Math.floor(step / pace) % 4 : blink ? 5 : 4);
/** So viele Bildpunkte höher sitzt eine Figur, als sie steht */
const SIT = 6;
/** Bild eines Bewohners, auch im Sitzen */
const folkPose = (dir: Dir, step: number, moving: boolean, blink: boolean, sits: boolean) => ROW[dir] * PEOPLE_COLS + (moving ? Math.floor(step / 150) % 4 : (sits ? 6 : 4) + (blink ? 1 : 0));
/** Bild der Spielfigur in einer benannten Haltung */
const frameOf = (dir: Dir, name: string) => ROW[dir] * COLS + column(name);
/** Wohin ein Werkzeug je Phase des Schlags zeigt, in Grad: 0 rechts, 90 unten. Nach links gespiegelt. */
const POINT: Record<'hol' | 'mitte' | 'schlag', Record<'side' | 'down' | 'up', number>> = { hol: { side: -115, down: -90, up: -90 }, mitte: { side: -25, down: 60, up: -80 }, schlag: { side: 35, down: 90, up: -75 } };
interface Chunk { cx: number; cy: number; ground: Phaser.GameObjects.Image; frames: string[]; field: Phaser.GameObjects.Image | null; fieldSig: string; sig: string; items: Item[]; used: number }
interface Item { o: Phaser.GameObjects.Image; s: Phaser.GameObjects.Image | null; b: Phaser.GameObjects.Image | null; /** hängt am Bild, dx ist der Ort ohne Wind */ d: { o: Phaser.GameObjects.Image; x: number; h: number }[]; /** Bild ohne Wind und jetzige Biegung */ wind: string | null; bent: number; tall: boolean; lamps: Lamp[]; x: number; y: number }
/** Ein Kind unterwegs, x und y in Kacheln */
interface Child { body: Phaser.GameObjects.Sprite; shade: Phaser.GameObjects.Image; key: string; x: number; y: number; tx: number; ty: number; wait: number; dir: Dir; lies: boolean }
interface Person { body: Phaser.GameObjects.Sprite; shade: Phaser.GameObjects.Image; food?: Phaser.GameObjects.Image }
interface Beast { id: number | 'pet' | 'horse' | string; kind: string; x: number; y: number; tx: number; ty: number; wait: number; flip: boolean; row: number; o: Phaser.GameObjects.Image; foe?: number; push: number; cool: number; /** Splitterigel: Richtung beim Rollen. Pilzling: wach */ vx?: number; vy?: number; awake?: boolean }

/** Wohin der Zettel mit den ersten Schritten gerade zeigt, in Kacheln */
function goalOf(s: SaveState, p: Place): [number, number] | null {
  if (introHidden(s) || unwelcomed(s)) return null; const step = introStep(s), tile = (ok: (t: SaveState['farm']['tiles'][string]) => boolean): [number, number] | null => { const k = Object.entries(s.farm.tiles).find(([q, t]) => !q.startsWith('g:') && ok(t))?.[0]; return k ? (k.split(',').map(Number) as [number, number]) : null; };
  if (step === 'schlafen' && p.kind === 'raum' && p.id === roomIdOf(s, 'haus')) { const b = homeFurn(s, p.id).find((f) => f.use === 'bett')!; return [b.x + (b.w - 1) / 2, b.y - 1]; }
  if (p.kind !== 'welt') return null; if (step === 'saeen') return tile((t) => !t.crop); if (step === 'giessen') return tile((t) => !!t.crop && !t.w); if (step === 'ernten') return tile(isRipe);
  if (step === 'schlafen') { const h = HOUSES.find((q) => q.id === 'haus')!; return [h.x + h.door, h.y + h.h - 2]; } if (step === 'verkaufen') { const q = PROPS.find((x) => x.use === 'versand')!; return [q.x - 0.5, q.y - 0.6]; } return null;
}

/** Grundlicht unter Tage je Abschnitt der Mine */
const CAVE: Record<string, Rgb> = { stollen: [124, 114, 126], tropfstein: [106, 114, 142], kristall: [82, 74, 122], wurzel: [70, 80, 92] };
/** Wie hell ein Möbel leuchtet, up = Höhe der Lichtquelle in Bildpunkten */
const LIGHTS: [RegExp, number, number, boolean][] = [[/^kamin/, 10, 92, true], [/^esse/, 30, 110, true], [/^backofen/, 26, 96, true], [/^kachelofen|^kanonenofen/, 12, 66, true], [/^herd/, 6, 40, true], [/^linse/, 34, 112, false], [/^stehlampe/, 38, 84, false], [/^wandlampe/, 12, 72, false], [/^scheinwerfer/, 34, 80, false], [/^leuchtpilz/, 16, 56, false], [/\/lampe/, 26, 66, false], [/\/laterne/, 24, 66, false], [/\/kerze/, 26, 48, false]];
const lightOf = (f: Furn) => { const l = LIGHTS.find(([k]) => k.test(f.art)); return l ? { up: l[1], size: l[2], fire: l[3] } : null; }, paneOf = (f: Furn) => (f.art.startsWith('fenster-breit') ? { w: 34, round: false } : f.art.startsWith('fenster') ? { w: 18, round: false } : f.art === 'bullauge' ? { w: 13, round: true } : null);

export class WorldScene extends Phaser.Scene implements Stage {
  place!: Place; dir: Dir = 'down';
  px = 131; py = 63; moving = false; busy = false;
  private season!: Season; private chunks = new Map<string, Chunk>(); private groundSig = ''; private sheet!: GroundSheet; private tick = 0;
  private me!: Phaser.GameObjects.Sprite; private meShade!: Phaser.GameObjects.Image; private look = ''; private people = new Map<string, Person>(); private stands = new Map<string, Stand>(); private beasts: Beast[] = []; private beastSig = ''; private elves = new ElfFolk(this);
  private inner: Phaser.GameObjects.GameObject[] = []; private innerSig = ''; private light!: Light; private sky!: Sky; private wild!: Wildlife; private arrow!: Phaser.GameObjects.Image; private skyG!: Phaser.GameObjects.Graphics; private mark!: Phaser.GameObjects.Graphics;
  private keys!: Record<'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd', Phaser.Input.Keyboard.Key>; private route: Cell[] = []; private aim: { x: number; y: number } | null = null; private stick: { x: number; y: number } | null = null; private lastCam = { x: 0, y: 0 }; private saved = 0; private off: (() => void)[] = []; private ready = false; private hurtUntil = 0; private step = 0;
  /** Haltung während einer Handlung, getragener Gegenstand, geplante Mahlzeit, Ende des Tanzes */
  /** Kachel des Möbels, auf dem die Spielfigur sitzt */
  private seat: Cell | null = null;
  private doing: string | null = null; private load2!: Phaser.GameObjects.Image; private meal: string | null = null; private danceUntil = 0; private over = false;
  /** Meldet der Oberfläche, dass alles geladen ist */
  onReady: () => void = () => {};
  constructor() { super('welt'); }
  private get s(): SaveState { return useGame.getState().state!; }
  get save() { return this.s; }
  furnisher!: Furnisher;

  // ---- Laden ----
  preload() {
    this.season = dateOf(this.s.clock.dayIndex).season; this.loadSeason(this.season); this.load.atlas('fest', '/assets/welt/fest.png', '/assets/welt/fest.json'); this.load.atlas('raeume', '/assets/welt/raeume.png', '/assets/welt/raeume.json'); this.load.spritesheet('symbole', '/assets/welt/symbole.png', { frameWidth: 16, frameHeight: 16 });
    for (const n of NPCS) { this.load.spritesheet(n.id, `/assets/figuren/${n.id}.png`, { frameWidth: FIGURE.w, frameHeight: FIGURE.h }); }
  }
  private loadSeason(q: Season) { if (!this.textures.exists(`dinge-${q}`)) { this.load.atlas(`dinge-${q}`, `/assets/welt/dinge-${q}.png`, `/assets/welt/dinge-${q}.json`); this.load.image(`boden-${q}`, `/assets/welt/boden-${q}.png`); this.load.json(`plan-${q}`, `/assets/welt/dinge-${q}.json`); } }
  create() { void this.dress(this.s.profile.look).then((k) => { if (this.over || !k) return; this.look = k; this.begin(); }); this.events.once('destroy', () => { this.over = true; }); }
  private begin() {
    const kb = this.input.keyboard!, K = Phaser.Input.Keyboard.KeyCodes; this.keys = kb.addKeys({ up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT, w: K.W, a: K.A, s: K.S, d: K.D }, false) as typeof this.keys;
    this.glow(); this.useSheet();
    this.meShade = this.shade(); this.me = this.figure(this.look, true); this.load2 = this.add.image(0, 0, 'symbole', 0).setScale(2).setVisible(false); this.mark = this.add.graphics().setDepth(-5e5);
    this.light = new Light(this, FAR - 5); this.skyG = this.add.graphics().setScrollFactor(0).setDepth(FAR - 6); this.sky = new Sky(this.skyG); this.sky.onFlash = () => { if (!this.paused()) thunder(); }; this.wild = new Wildlife(this); this.arrow = this.add.image(0, 0, 'pfeil').setScale(2).setOrigin(0.5, 1).setDepth(FAR + 3).setVisible(false);
    this.furnisher = new Furnisher(this);
    // Phaser merkt sich, wo die Spielfläche liegt. Nach dem Laden stimmt das nicht mehr, deshalb vor jedem Klick neu messen.
    const where = () => this.scale.updateBounds(), cv = this.game.canvas; for (const e of ['pointerdown', 'pointerenter']) { cv.addEventListener(e, where, true); this.off.push(() => cv.removeEventListener(e, where, true)); }
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => (this.furnisher.on ? this.furnisher.down(p) : this.press(p))); this.input.on('pointermove', (p: Phaser.Input.Pointer) => { if (this.furnisher.on) this.furnisher.move(p); }); for (const e of ['pointerup', 'pointerupoutside']) this.input.on(e, () => { if (this.furnisher.on) this.furnisher.up(); }); this.scale.on('resize', () => this.fit());
    const start = this.s.clock.minute > 0 || this.s.clock.dayIndex > 0 ? roomIdOf(this.s, 'haus') : 'welt'; this.place = placeOf(this.s, start); if (start !== 'welt') this.wake(); else { this.px = 131; this.py = 63; } useUi.setState({ place: this.place.id }); if (this.s.mine.level > 0) void act('mine', { level: 0 });
    this.fit(); this.off.push(onEvents((l) => { for (const e of l) if (e.type === 'dayStarted') void this.newDay(); else if (e.type === 'fainted') void this.go('welt', 104, 19, 'down'); else if (e.type === 'ate') this.meal = e.id; else if (e.type === 'hit' && e.target !== 'du') this.struck(Number(e.target.slice(1)), e.damage, e.dead); }));
    const drop = () => { this.over = true; this.off.forEach((f) => f()); this.off = []; }; this.events.once('shutdown', drop); this.events.once('destroy', drop); this.off.push(useGame.subscribe((a, b) => { if (a.state && a.state.profile.look !== b.state?.profile.look) void this.change(); }));
    this.off.push(useUi.subscribe((a, b) => { if (a.zoom !== b.zoom) this.fit(); })); this.ready = true; this.follow(true); this.onReady();
  }
  private wake() { this.seat = null; [this.px, this.py] = wakeSpot(this.s, this.place.id); this.dir = 'down'; }
  /** Mitte und halbe Breite aller Fenster je Haus, vom Fußpunkt aus in Grafikpixeln */
  windows: Record<string, [number, number, number][]> = {};
  private useSheet() { const plan = this.cache.json.get(`plan-${this.season}`) as { meta: { block: Record<string, number>; wall?: number; wand: number } }; this.sheet = { image: this.textures.get(`boden-${this.season}`).getSourceImage() as HTMLImageElement, block: plan.meta.block, wall: plan.meta.wand }; this.windows = (plan.meta as unknown as { licht: WorldScene['windows'] }).licht; }
  /** Setzt die Figur aus ihren Schichten zusammen und legt sie als Textur ab */
  private async dress(l: Look): Promise<string | null> { const k = sheetKey(l); for (let n = 0; !this.textures.exists(k); n++) { try { const c = await sheet(l); if (this.over) return null; if (this.textures.exists(k)) break; const t = this.textures.addCanvas(k, c)!; for (let r = 0; r < 4; r++) for (let i = 0; i < COLS; i++) t.add(r * COLS + i, 0, i * FIGURE.w, r * FIGURE.h, FIGURE.w, FIGURE.h); } catch (e) { if (n > 4) throw e; await this.wait(1500); if (this.over) return null; } } return k; }
  /** Eine Figur mit dem Fußpunkt auf ihrer Position */
  private figure(key: string, own = false) { return this.add.sprite(0, 0, key, own ? frameOf('down', 'steht') : pose('down', 0, false, false)).setOrigin(0.5, FIGURE.foot / FIGURE.h).setScale(2); }
  private load1(run: () => void) { return new Promise<void>((ok) => { run(); if (!this.load.list.size) { ok(); return; } this.load.once('complete', () => ok()); this.load.start(); }); }
  private async change() { const k = await this.dress(this.s.profile.look); if (!k || k !== sheetKey(this.s.profile.look)) return; this.look = k; this.me.setTexture(k, frameOf(this.dir, 'steht')); }
  /** Schatten unter Figuren und der Zeigepfeil */
  private glow() { if (this.textures.exists('fleck')) return; const c = this.textures.createCanvas('schein', 64, 64)!, g = c.context; for (let i = 9; i > 0; i--) { g.fillStyle = `rgba(255,${206 - i * 3},${120 - i * 4},0.05)`; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (Math.hypot(x - 31.5, y - 31.5) + ((x + y) % 2 ? 0.9 : -0.9) < i * 3.5) g.fillRect(x, y, 1, 1); } c.refresh(); const s = this.textures.createCanvas('fleck', 28, 10)!; s.context.fillStyle = 'rgba(28,16,48,0.34)'; for (let y = 0; y < 10; y++) for (let x = 0; x < 28; x++) if (((x - 13.5) / 14) ** 2 + ((y - 4.5) / 5) ** 2 < 1) s.context.fillRect(x, y, 1, 1); s.refresh(); const p = this.textures.createCanvas('pfeil', 13, 13)!; ['...OOOOOOO...', '...OHYYYYO...', '...OHYYYYO...', '...OHYYYYO...', '...OHYYYYO...', 'OOOOHYYYYOOOO', 'OHHYYYYYYYYYO', '.OHYYYYYYYYO.', '..OHYYYYYYO..', '...OHYYYYO...', '....OHYYO....', '.....OYO.....', '......O......'].forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; p.context.fillStyle = c === 'O' ? '#3a1f33' : c === 'H' ? '#fff4b0' : '#ffc83c'; p.context.fillRect(x, y, 1, 1); })); p.refresh(); }
  private shade() { return this.add.image(0, 0, 'fleck').setDepth(-9e5 + 2); }
  private fit() { const dpr = window.devicePixelRatio || 1, z = Math.max(1, Math.round((56 * dpr * useUi.getState().zoom) / U)); this.cameras.main.setZoom(z).setRoundPixels(true); this.follow(true); }
  /** Bildschirmfeste Ebenen gleichen den Kamerazoom aus */
  private pin() { const c = this.cameras.main, z = c.zoom, x = (c.width - c.width / z) / 2, y = (c.height - c.height / z) / 2; this.skyG.setPosition(x, y); }

  // ---- Einrichten ----
  standUp() { this.rise(); this.route = []; this.aim = null; this.moving = false; }
  /** Die Leiste unten ist beim Einrichten höher, deshalb neu ausrichten, sobald sie steht */
  recenter() { setTimeout(() => { if (!this.over) this.follow(true); }, 60); }
  private movable = new Map<number, { p: Placed; o: Phaser.GameObjects.Image[] }>();
  hideItem(i: number) { for (const [n, m] of this.movable) for (const o of m.o) o.setVisible(n !== i); }
  /** Setzt ein Möbelbild an seinen Ort */
  fit1(o: Phaser.GameObjects.Image, p: Placed) { const k = furnKind(p.a); if (k === 'teppich') o.setPosition(p.x * U, p.y * U); else if (k === 'wand') o.setPosition(Math.round(p.x * U), (p.y + 1) * U - furnOfPlaced(p).wall! * 2 + 16); else o.setPosition((p.x + furnSize(p.a)[0] / 2) * U, (p.y + 1) * U - 4); return o; }
  /** Vorderstes Möbel an diesem Punkt. Teppiche zuletzt, weil auf ihnen etwas steht. */
  itemAt(x: number, y: number): number {
    const order = { boden: 0, wand: 1, teppich: 2 }, list = [...this.movable].sort(([, a], [, b]) => order[furnKind(a.p.a)] - order[furnKind(b.p.a)] || b.p.y - a.p.y);
    for (const [i, { o }] of list) { const q = o[0]!, b = q.getBounds(); if (x >= b.x && y >= b.y && x < b.right && y < b.bottom && (this.textures.getPixelAlpha(Math.floor((x - b.x) / 2), Math.floor((y - b.y) / 2), 'raeume', q.frame.name) ?? 0) > 0) return i; } return -1;
  }
  /** Spielfigur und Kinder, die beim Umräumen im Weg stehen könnten */
  standing() { return [{ x: this.px, y: this.py, to: (x: number, y: number) => { this.px = x; this.py = y; } }, ...[...this.kids.values()].filter((c) => !c.lies).map((c) => ({ x: c.x, y: c.y, to: (x: number, y: number) => { c.x = c.tx = x; c.y = c.ty = y; } }))]; }

  // ---- Ortswechsel ----
  async go(id: string, x: number, y: number, dir: Dir) { this.furnisher.stop();
    this.busy = true; this.route = []; this.aim = null; sfx('tuer'); useUi.setState({ fade: true, riding: false }); await this.wait(220); this.danceUntil = 0; this.seat = null; this.clearPlace(); this.place = placeOf(this.s, id); this.px = x; this.py = y; this.dir = dir; useUi.setState({ place: id }); this.follow(true); this.update(0, 0); await this.wait(60); useUi.setState({ fade: false }); this.busy = false;
  }
  private wait(ms: number) { return new Promise<void>((ok) => setTimeout(ok, ms)); }
  private clearPlace() { this.wild.clear(); for (const c of this.chunks.values()) this.dropChunk(c); this.chunks.clear(); this.inner.forEach((o) => o.destroy()); this.inner = []; this.innerSig = ''; this.beasts.forEach((b) => b.o.destroy()); this.beasts = []; this.beastSig = ''; for (const p of this.people.values()) { p.body.destroy(); p.shade.destroy(); } this.people.clear(); this.stands.clear(); for (const k of this.kids.values()) { k.body.destroy(); k.shade.destroy(); } this.kids.clear(); this.elves.clear(); }
  private async newDay() { this.furnisher.stop();
    this.busy = true; useUi.setState({ fade: true, riding: false }); await this.wait(260); const q = dateOf(this.s.clock.dayIndex).season; if (q !== this.season) { await this.load1(() => this.loadSeason(q)); this.season = q; this.useSheet(); this.groundSig = ''; }
    this.clearPlace(); this.place = placeOf(this.s, roomIdOf(this.s, 'haus')); this.wake(); useUi.setState({ place: this.place.id }); this.follow(true); await this.wait(200); useUi.setState({ fade: false }); this.busy = false;
  }

  // ---- Abfragen für Aktionen ----
  elfAt(x: number, y: number) { if (this.place.kind === 'mine') return ELVES.find((e) => e.level === this.place.level && e.x === x && e.y === y && elfHere(this.s, e))?.id ?? null; return this.place.kind === 'welt' ? this.elves.at(x, y) : null; }
  npcAt(x: number, y: number) { for (const w of this.stands.values()) if (Math.round(w.x) === x && (Math.round(w.y) === y || Math.round(w.y) === y + 1)) return w.id; return null; }
  animalAt(x: number, y: number) { const b = this.beasts.find((q) => q.foe === undefined && Math.abs(q.x - x) < 0.8 && Math.abs(q.y - y) < 0.8); return b ? (b.id as number | 'pet' | 'horse') : null; }
  foeAt(x: number, y: number) { const [dx, dy] = STEP[this.dir]; let best: Beast | null = null, d = 1.9; for (const b of this.beasts) { if (b.foe === undefined) continue; const q = Math.hypot(b.x - this.px, b.y - this.py); if (q < d && ((b.x - this.px) * dx + (b.y - this.py) * dy > -0.3 || (Math.round(b.x) === x && Math.round(b.y) === y))) { d = q; best = b; } } return best?.foe ?? null; }
  /** Punkt im Raum, an dem die Hände in dieser Haltung sind */
  private hands(name: string): [number, number] { const [x, y] = handAt(name, ROW[this.dir]); return [this.me.x + (x - 12) * 2, this.me.y + (y - FIGURE.foot) * 2]; }
  async swing(tool: Tool, x: number, y: number, n = 1) {
    if (Math.abs(x - this.px) + Math.abs(y - this.py) < 3) this.face(x, y);
    const f = symbols.ids[`${tool}-${this.s.player.tools[tool]}` as keyof typeof symbols.ids] ?? 0, left = this.dir === 'left', view = this.dir === 'down' ? 'down' : this.dir === 'up' ? 'up' : 'side', o = this.add.image(0, 0, 'symbole', f).setScale(left ? -2 : 2, 2);
    const hold = (name: string, angle: number) => { this.doing = name; this.draw(); const [a, b] = this.hands(name); o.setPosition(a, b - (view === 'up' ? 18 : 0)).setAngle(left ? -angle : angle).setDepth(this.me.depth + (view === 'up' ? -1 : 1)); };
    try {
      if (tool === 'giesskanne') { o.setOrigin(0.35, 0.45); for (let i = 0; i < n; i++) { hold('halt', 0); await this.wait(110); hold('mitte', 28); sfx(tool); this.spark(x, y, tool); await this.wait(210); } return; }
      o.setOrigin(0.14, 0.86);
      for (let i = 0; i < n; i++) { hold('hol', POINT.hol[view] + 45); await this.wait(i ? 90 : 120); hold('mitte', POINT.mitte[view] + 45); await this.wait(45); hold('schlag', (tool === 'angel' ? { side: -35, down: 70, up: -80 } : POINT.schlag)[view] + 45); sfx(tool); this.spark(x, y, tool); await this.wait(tool === 'angel' ? 260 : 130); }
    } finally { o.destroy(); this.doing = null; }
  }
  /** Isst sichtbar, sobald kein Fenster mehr offen ist */
  private async dine(id: string) {
    this.meal = null; this.busy = true; const sat = !!this.seat; if (!sat) this.dir = 'down'; this.route = []; this.aim = null; const o = this.add.image(0, 0, 'symbole', (symbols.ids as Record<string, number>)[id] ?? 0).setScale(1.5), hold = (what: string) => { const name = sat ? `sitz${what}` : what; this.doing = name; this.draw(); const [a, b] = this.hands(name); o.setPosition(a, b - 2).setDepth(this.me.depth + (this.dir === 'up' ? -1 : 1)); };
    try { for (let i = 0; i < 3; i++) { hold('halt'); await this.wait(230); if (this.over) return; hold('mund'); o.setScale(1.5 - i * 0.4); for (let k = 0; k < 3; k++) { const c = this.add.rectangle(o.x + (k - 1) * 5, o.y, 3, 3, k % 2 ? 0xf0c878 : 0xb87840).setDepth(FAR - 1); this.tweens.add({ targets: c, x: c.x + (k - 1) * 8, y: c.y + 22, alpha: 0, duration: 380, onComplete: () => c.destroy() }); } sfx('nehmen'); await this.wait(190); if (this.over) return; } } finally { this.doing = null; this.busy = false; if (!this.over) o.destroy(); }
  }
  /** Tanzt, bis die Zeit um ist oder man weiterläuft */
  dance(ms = 6000) { this.danceUntil = this.step + ms; }
  private spark(x: number, y: number, tool: Tool) { const c = { giesskanne: [0x8cd4f4, 0x4c9ed6], hacke: [0x9c5c34, 0x6c3c24], spitzhacke: [0xc8c4d4, 0x8c8898], axt: [0xd8a05c, 0x9c6434], sense: [0x84d048, 0x44a83c], angel: [0xffffff, 0xa8d8f0], schwert: [0xffffff, 0xf0e8a0] }[tool]; for (let i = 0; i < 6; i++) { const o = this.add.rectangle((x + 0.5) * U, (y + 0.6) * U, 4, 4, c[i % 2]).setDepth(FAR - 1), a = Math.random() * 6.3; this.tweens.add({ targets: o, x: o.x + Math.cos(a) * 22, y: o.y - 8 + Math.sin(a) * 14, alpha: 0, duration: 320, onComplete: () => o.destroy() }); } }
  private struck(i: number, damage: number, dead: boolean) { const b = this.beasts.find((q) => q.foe === i); if (!b) return; const t = this.add.text(b.o.x, b.o.y - 40, String(damage), { fontFamily: "'Jersey 15'", fontSize: '26px', color: '#fff4b0', stroke: '#3a1f33', strokeThickness: 5 }).setOrigin(0.5).setDepth(FAR - 1); this.tweens.add({ targets: t, y: t.y - 26, alpha: 0, duration: 700, onComplete: () => t.destroy() }); const a = Math.atan2(b.y - this.py, b.x - this.px); b.push = b.kind === 'moosgolem' ? 40 : 180; b.awake = true; b.tx = Math.cos(a); b.ty = Math.sin(a); b.o.setTintFill(0xffffff); this.time.delayedCall(90, () => b.o.active && b.o.clearTint()); if (dead) { this.beasts = this.beasts.filter((q) => q !== b); this.tweens.add({ targets: b.o, alpha: 0, scaleY: 0.4, duration: 260, onComplete: () => b.o.destroy() }); } }

  // ---- Sitzen ----
  sit(x: number, y: number, look: Dir) { if (this.seat?.[0] === x && this.seat[1] === y) { this.rise(); return; } this.seat = [x, y]; this.px = x; this.py = y; this.dir = look; this.route = []; this.aim = null; this.moving = false; }
  /** Aufstehen, möglichst in die gewünschte Richtung. Ohne freie Kachel daneben bleibt man sitzen. */
  private rise(to?: Cell) {
    if (!this.seat) return; const [x, y] = this.seat, list: Cell[] = [...(to ? [to] : []), ...([this.dir, 'down', 'left', 'right', 'up'] as const).map((d): Cell => [x + STEP[d][0], y + STEP[d][1]])], c = list.find(([a, b]) => !this.place.blocked(this.s, a, b) && b < this.place.h && !this.npcAt(a, b)) ?? list.find(([a, b]) => !this.place.blocked(this.s, a, b) && b < this.place.h);
    if (!c) return; this.seat = null; this.dir = c[0] > x ? 'right' : c[0] < x ? 'left' : c[1] < y ? 'up' : 'down'; this.px = c[0]; this.py = c[1];
  }

  // ---- Eingabe ----
  private face(x: number, y: number) { if (this.seat) return; const dx = x - this.px, dy = y - this.py; if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) return; this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
  /** Kachel, auf die sich eine Aktion bezieht */
  target(): Cell { const [a, b] = STEP[this.dir]; return [Math.round(this.px) + a, Math.round(this.py) + b]; }
  joystick(v: { x: number; y: number } | null) { this.stick = v; if (v) this.route = []; }
  touches(x: number, y: number) { return ([[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.34], [0.3, 0.34]] as const).some(([a, b]) => Math.floor(this.px + 0.5 + a) === x && Math.floor(this.py + 0.5 + b) === y); }
  /** Verlegen durch Ziehen: Mit Weg oder Zaun in der Hand legt jede überstrichene Kachel ein Stück, Axt und Spitzhacke nehmen sie wieder auf. */
  private stroke: { p: Phaser.Input.Pointer; id: string | null; i: number; last: Cell; todo: Cell[]; moved: boolean } | null = null;
  private cellOf(p: Phaser.Input.Pointer): Cell { const w = this.cameras.main.getWorldPoint(p.x, p.y); return [Math.floor(w.x / U), Math.floor(w.y / U)]; }
  private press(p: Phaser.Input.Pointer) {
    if (this.stroke) return; const { hand, riding } = useUi.getState(), c = this.cellOf(p), i = 'slot' in hand ? hand.slot : -1, id = i >= 0 ? this.s.bag.slots[i]?.id : undefined, there = this.s.farm.things[c.join()]?.k;
    if (this.paused() || this.busy || this.seat || riding || this.place.kind !== 'welt') { this.click(p); return; }
    if (id && isLaid(id) && (canLay(this.s, c[0], c[1], id) || there === id)) this.stroke = { p, id, i, last: c, todo: [c], moved: false }; else if ('tool' in hand && (hand.tool === 'axt' || hand.tool === 'spitzhacke') && there && isLaid(there)) this.stroke = { p, id: null, i, last: c, todo: [c], moved: false }; else this.click(p);
  }
  /** Läuft jedes Bild: folgt dem Zeiger Kachel für Kachel, ohne Lücken und ohne Schrägen */
  private brush() {
    const q = this.stroke; if (!q) return; if (this.paused() || this.place.kind !== 'welt') { this.stroke = null; return; } const [X, Y] = this.cellOf(q.p); let [x, y] = q.last;
    for (let n = 0; n < 60 && (x !== X || y !== Y); n++) { if (Math.abs(X - x) >= Math.abs(Y - y)) x += Math.sign(X - x); else y += Math.sign(Y - y); q.todo.push([x, y]); q.moved = true; } q.last = [x, y];
    if (q.moved && q.todo.length && !isBusy()) {
      const s = this.s, id = q.id, seen = new Set<string>(), list = q.todo.filter(([a, b]) => { const k = `${a},${b}`; if (seen.has(k)) return false; seen.add(k); return id ? canLay(s, a, b, id) && (isPath(id) || !this.touches(a, b)) : isLaid(s.farm.things[k]?.k ?? ''); }).slice(0, 15); q.todo = [];
      if (list.length) { if (!id) void act('lift', { tiles: list }).then((e) => { if (e) sfx('nehmen'); }); else if (s.bag.slots[q.i]?.id === id) void act('lay', { tiles: list, i: q.i }).then((e) => { if (!e) return; sfx('setzen'); if (!this.s.bag.slots[q.i]) { toast({ text: `${goods(id).name}: Der Stapel ist aufgebraucht.` }); if (this.stroke === q) this.stroke = null; } }); }
    }
    if (!q.p.isDown) { if (this.stroke === q) this.stroke = null; if (!q.moved) this.click(q.p); }
  }
  private click(p: Phaser.Input.Pointer) {
    if (this.paused()) return; const w = this.cameras.main.getWorldPoint(p.x, p.y), [x, y] = this.place.kind === 'welt' ? doorstep(this.s, Math.floor(w.x / U), Math.floor(w.y / U)) : [Math.floor(w.x / U), Math.floor(w.y / U)], near = Math.max(Math.abs(x - this.px), Math.abs(y - this.py)) < 1.6;
    if (near) { if (this.seat && !this.place.blocked(this.s, x, y) && !this.npcAt(x, y) && y < this.place.h) { this.rise([x, y]); return; } this.face(x, y); void this.act(x, y, true); return; }
    const from: Cell = [Math.round(this.px), Math.round(this.py)], solid = this.place.blocked(this.s, x, y) || !!this.npcAt(x, y), path = findPath((a, b) => this.place.blocked(this.s, a, b), from, [x, y], 9000); if (!path) return; if (solid) path.pop(); this.route = path; this.aim = { x, y };
  }
  /** Leertaste oder Tippen: erst anfassen, sonst Werkzeug oder Gegenstand benutzen */
  async act(x?: number, y?: number, tool = true) {
    if (this.busy || this.paused() || isBusy()) return; const [a, b] = x === undefined ? this.target() : [x, y!]; this.busy = true;
    try { if (await touch(this, a, b)) return; if (x === undefined && (await touch(this, Math.round(this.px), Math.round(this.py)))) return; if (tool && !(this.seat && 'tool' in useUi.getState().hand)) await useHand(this, a, b); } finally { this.busy = false; }
  }
  paused() { return !!useUi.getState().panel || useUi.getState().fade || document.hidden || !!this.furnisher?.on; }

  // ---- Ablauf ----
  override update(_t: number, dt: number) {
    if (!this.ready || !useGame.getState().state) return; dt = Math.min(dt, 50); this.step += dt; newFrame(); const s = this.s, stop = this.paused();
    if (!stop) { clock.tick(dt); if ((this.saved += dt) > 30_000) { this.saved = 0; if (!isBusy()) void act('wait'); } if (clock.minute >= DAY_END && !isBusy() && !this.busy) { this.busy = true; void act('sleep', { collapsed: true }).finally(() => { this.busy = false; }); } if (this.meal && !this.busy && !useUi.getState().riding) void this.dine(this.meal); if (!this.busy) this.walk(dt / 1000); } else this.moving = false; if (this.moving) { this.danceUntil = 0; this.tread(dt); } else this.trod = 200;
    const outside = this.place.kind === 'welt', night = isNight(clock.minute, this.season); if (outside) this.stream(s, night); else this.drawInner(s); this.folk(s); this.brood(s, dt, stop); this.animals(s, dt, stop); if (!stop) this.chatter(s); if (outside) { this.elves.update(s, clock.minute, this.step, this.px, this.py, stop); this.wild.update(stop ? 0 : dt, { season: this.season, weather: s.clock.weather, minute: clock.minute, night, px: this.px, py: this.py, riding: useUi.getState().riding, blocked: (x, y) => this.place.blocked(s, x, y) }); } this.draw(); this.follow(false);
    this.brush();
    if (this.furnisher.on) { const k = this.keys, v = dt / 90, on = !useUi.getState().panel; if (on) this.furnisher.pan(((k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0)) * v, ((k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0)) * v); this.furnisher.draw(this.step); }
    const cam = this.cameras.main; this.pin(); this.shine(night);
    const dx = (cam.scrollX - this.lastCam.x), dy = (cam.scrollY - this.lastCam.y); this.lastCam = { x: cam.scrollX, y: cam.scrollY }; this.sky.draw(cam.width / cam.zoom, cam.height / cam.zoom, 2, dt, s.clock.weather, this.season, outside, Math.abs(dx) > 200 ? 0 : dx, Math.abs(dy) > 200 ? 0 : dy);
  }
  private trod = 0;
  /** Ein Schrittgeräusch je aufgesetztem Fuß */
  private tread(dt: number) { const ride = useUi.getState().riding; if ((this.trod += dt) < (ride ? 300 : 260)) return; this.trod = 0; sfx(ride ? 'huf' : stepOn(this.place.id, this.px, this.py + 0.2, this.season === 'winter')); }
  /** Tiere in der Nähe melden sich ab und zu, leiser je weiter sie weg sind */
  private talkAt = 4000;
  private chatter(s: SaveState) { if (this.step < this.talkAt) return; this.talkAt = this.step + 5000 + Math.random() * 9000; const near = this.beasts.filter((b) => b.foe === undefined && (b.id !== 'horse' || !useUi.getState().riding) && Math.hypot(b.x - this.px, b.y - this.py) < 9 && !(isNight(clock.minute, this.season) || isRain(s.clock.weather))), b = near[Math.floor(Math.random() * near.length)]; if (b) this.voice(b, 1.05 - Math.hypot(b.x - this.px, b.y - this.py) / 10); }
  private voice(b: Beast, vol = 1) { const small = b.kind.startsWith('jung-'); sfx((small ? b.kind.slice(5) : b.kind) as Sound, { vol: vol * (small ? 0.75 : 1), pitch: small ? 1.55 : 1 }); }
  /** Stimme eines Tiers, das gerade angefasst wird */
  greet(id: number | 'pet' | 'horse') { const b = this.beasts.find((q) => q.id === id); if (b) this.voice(b); }
  private walk(dt: number) {
    const k = this.keys; let vx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0), vy = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0); if (vx || vy) { this.route = []; this.aim = null; } if (this.stick) { vx = this.stick.x; vy = this.stick.y; }
    if (this.seat) { const [x, y] = this.seat, n = this.route[0]; this.moving = false; if (Math.hypot(vx, vy) > 0.3) this.rise(Math.abs(vx) > Math.abs(vy) ? [x + Math.sign(vx), y] : [x, y + Math.sign(vy)]); else if (n) this.rise(n); else if (this.aim) this.arrive(); return; }
    if (!vx && !vy && this.route.length) { const [x, y] = this.route[0]!, dx = x - this.px, dy = y - this.py, d = Math.hypot(dx, dy); if (d < 0.09) { this.route.shift(); if (!this.route.length && this.aim) this.arrive(); return; } vx = dx / d; vy = dy / d; if (d < WALK * dt) { this.px = x; this.py = y; return; } } else if (!this.route.length && this.aim) this.arrive();
    const n = Math.hypot(vx, vy); this.moving = n > 0.15; if (!this.moving) return; const v = (WALK * (useUi.getState().riding ? 1.6 : 1) * dt) / Math.max(1, n); vx *= v; vy *= v;
    if (Math.abs(vx) > Math.abs(vy) * 1.05) this.dir = vx > 0 ? 'right' : 'left'; else if (Math.abs(vy) > Math.abs(vx) * 1.05) this.dir = vy > 0 ? 'down' : 'up';
    const a = this.px, b = this.py; if (!this.hit(this.px + vx, this.py)) this.px += vx; else if (!vy) this.nudge(0, Math.abs(vx)); if (!this.hit(this.px, this.py + vy)) this.py += vy; else if (!vx) this.nudge(1, Math.abs(vy)); if (a === this.px && b === this.py) { this.moving = false; if (this.route.length) { this.route = []; this.aim = null; } }
    this.door();
  }
  /** Stößt man mit der Schulter an eine Ecke, rutscht die Figur daran vorbei */
  private nudge(axis: 0 | 1, v: number) { const [dx, dy] = STEP[this.dir], c = axis ? this.px : this.py, m = Math.round(c), x = Math.round(this.px) + dx, y = Math.round(this.py) + dy; if (this.place.blocked(this.s, x, y)) return; const d = m - c; if (Math.abs(d) < 0.02) return; const t = Math.sign(d) * Math.min(Math.abs(d), v); if (axis) { if (!this.hit(this.px + t, this.py)) this.px += t; } else if (!this.hit(this.px, this.py + t)) this.py += t; }
  private hit(x: number, y: number) { for (const [a, b] of [[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.34], [0.3, 0.34]] as const) { const X = Math.floor(x + 0.5 + a), Y = Math.floor(y + 0.5 + b); if (this.place.blocked(this.s, X, Y) && !(this.place.blocked(this.s, Math.round(this.px), Math.round(this.py)) && X === Math.round(this.px) && Y === Math.round(this.py))) return true; } return false; }
  private door() {
    if (this.busy) return; const x = Math.round(this.px), y = Math.round(this.py);
    if (this.place.kind === 'raum') { if (y >= this.place.h && x === this.place.room!.door) { this.busy = true; void leaveRoom(this); } return; }
    if (this.place.kind !== 'welt' || this.dir !== 'up' || this.py > y + 0.02) return; void this.tryDoor(x, y);
  }
  private async tryDoor(x: number, y: number) { const h = HOUSES.find((q) => q.x + q.door === x && q.y + q.h === y); if (!h || this.busy || h.id === 'silo' || this.place.kind !== 'welt') return; if (!houseStands(this.s, h)) return; this.busy = true; try { await enter(this, h.id); } finally { this.busy = false; } }
  private arrive() { const g = this.aim!; this.aim = null; if (Math.max(Math.abs(g.x - this.px), Math.abs(g.y - this.py)) > 1.6 || (Math.round(this.px) === g.x && Math.round(this.py) === g.y && !this.place.blocked(this.s, g.x, g.y))) { if (Math.round(this.px) === g.x && Math.round(this.py) === g.y) void this.act(g.x, g.y, false); return; } this.face(g.x, g.y); void this.act(g.x, g.y, false); }
  /** Höhe der Leiste am unteren Bildrand: In Räumen bleibt sie unter dem Boden, damit an der Tür niemand dahinter steht */
  private barHeight = 0;
  private follow(hard: boolean) {
    if (hard) this.barHeight = ((document.querySelector<HTMLElement>('.hotbar, .furnish')?.offsetHeight ?? 0) + 10) * (window.devicePixelRatio || 1);
    const c = this.cameras.main, W = this.place.w * U, H = this.place.h * U, vw = c.width / c.zoom, vh = c.height / c.zoom, innen = this.place.kind === 'raum', rand = innen ? U : 0, top = innen ? -4 * U : 0, eye = this.furnisher?.on ? this.furnisher.focus : { x: this.px, y: this.py }, tx = (eye.x + 0.5) * U, ty = (eye.y + 0.2) * U, unten = H + rand + (innen ? this.barHeight / c.zoom : 0); const fx = W + rand * 2 <= vw ? W / 2 : Phaser.Math.Clamp(tx, vw / 2 - rand, W + rand - vw / 2), fy = unten - top <= vh ? (unten + top) / 2 : Phaser.Math.Clamp(ty, top + vh / 2, unten - vh / 2);
    const m = c.midPoint, k = hard ? 1 : 0.16, x = c.scrollX + c.width / 2, y = c.scrollY + c.height / 2; void m; const nx = Math.abs(fx - x) < 0.6 ? fx : x + (fx - x) * k, ny = Math.abs(fy - y) < 0.6 ? fy : y + (fy - y) * k; c.centerOn(nx, ny);
  }
  private draw() {
    const X = (this.px + 0.5) * U, Y = (this.py + 0.5) * U + 10, blink = this.step % 3600 < 130, ride = useUi.getState().riding;
    // Im Sattel: von vorn und hinten sitzt die Figur hinter Pferdekopf und Kruppe, von der Seite davor. Beim Traben hebt sie sich mit dem Pferd.
    const seat = ride ? SEAT[this.dir] : this.seat ? [0, SIT, this.leans(this.dir, ...this.seat) ? 0 : 4] as const : [0, 0, 0] as const, trot = ride && this.moving && Math.floor(this.step / 150) % 2 ? 2 : 0;
    const { hand } = useUi.getState(), item = 'slot' in hand && !ride && !this.seat && !this.doing && this.step >= this.danceUntil ? this.s.bag.slots[hand.slot]?.id : undefined, leg = Math.floor(this.step / 130) % 4;
    const name = ride ? 'ritt' : this.doing ?? (this.seat ? (blink ? 'sitztzu' : 'sitzt') : this.step < this.danceUntil ? `tanz${Math.floor(this.step / 260) % 4}` : item ? (this.moving ? `trag${leg}` : 'trag') : this.moving ? `lauf${leg}` : blink ? 'blinzelt' : 'steht');
    this.me.setPosition(Math.round(X) + seat[0], Math.round(Y) - seat[1] - trot).setDepth(Y + seat[2]).setFrame(frameOf(this.dir, name)).setAlpha(this.step < this.hurtUntil && Math.floor(this.step / 90) % 2 ? 0.4 : 1); this.meShade.setPosition(Math.round(X), Math.round(Y) - 2).setVisible(!this.seat);
    // Ein Gegenstand in der Hand wird über dem Kopf getragen
    this.load2.setVisible(!!item); if (item) { const [, b] = this.hands(name); this.load2.setFrame((symbols.ids as Record<string, number>)[item] ?? 0).setPosition(this.me.x, b - 12).setDepth(this.me.depth + 1).setAlpha(this.me.alpha); }
    this.point(); this.mark.clear(); if (!this.paused() && !this.busy && !this.seat) { const [x, y] = this.target(); this.mark.lineStyle(2, 0xfff4b0, 0.55).strokeRect(x * U + 1, y * U + 1, U - 2, U - 2); const h = useUi.getState().hand, id = 'slot' in h ? this.s.bag.slots[h.slot]?.id : undefined, p = this.input.activePointer; if (id && isLaid(id) && this.place.kind === 'welt' && !p.wasTouch) { const [a, b] = this.cellOf(p); if (canLay(this.s, a, b, id)) this.mark.fillStyle(0xa8f070, 0.28).fillRect(a * U, b * U, U, U).lineStyle(2, 0xd8ffa0, 0.8).strokeRect(a * U + 1, b * U + 1, U - 2, U - 2); } }
  }

  /** Hüpfender Pfeil über dem Ziel des nächsten ersten Schritts */
  private point() { const at = this.paused() ? null : goalOf(this.s, this.place); this.arrow.setVisible(!!at); if (at) this.arrow.setPosition((at[0] + 0.5) * U, at[1] * U - 6 - (still ? 0 : Math.abs(Math.sin(this.step / 260)) * 10)); }

  // ---- Außenkarte ----
  private dropChunk(c: Chunk) { c.ground.destroy(); c.field?.destroy(); for (const k of c.frames) this.textures.remove(k); if (this.textures.exists(`feld-${c.cx}-${c.cy}`)) this.textures.remove(`feld-${c.cx}-${c.cy}`); c.items.forEach((i) => this.dropItem(i)); }
  private dropItem(i: Item) { i.o.destroy(); i.s?.destroy(); i.b?.destroy(); i.d.forEach((q) => q.o.destroy()); }
  private stream(s: SaveState, night: boolean) {
    const sig = `${this.season}|${done(s, 'markt')}|${gateOpen(s, 'bruecke')}`; if (sig !== this.groundSig) { this.groundSig = sig; for (const c of this.chunks.values()) this.dropChunk(c); this.chunks.clear(); }
    const c = this.cameras.main, S = CHUNK * U, x0 = Math.max(0, Math.floor((c.worldView.x - 64) / S)), x1 = Math.min(15, Math.floor((c.worldView.right + 64) / S)), y0 = Math.max(0, Math.floor((c.worldView.y - 32) / S)), y1 = Math.min(11, Math.floor((c.worldView.bottom + 200) / S)); this.tick++; let made = 0; const f = Math.floor(this.step / 260) % 4;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const id = `${x},${y}`; let k = this.chunks.get(id); if (!k) { if (made++ > 5) continue; k = this.makeChunk(s, x, y); this.chunks.set(id, k); } k.used = this.tick; k.ground.setVisible(true);
      if (k.frames.length > 0 && hasWater(x, y)) { if (k.frames.length < 4 && made === 0) { made++; k.frames.push(this.paint(s, x, y, k.frames.length)); } if (k.frames.length === 4) k.ground.setTexture(k.frames[f]!); }
      this.dressChunk(s, k, night);
    }
    if (this.chunks.size > 26) for (const [id, k] of [...this.chunks].sort((a, b) => a[1].used - b[1].used).slice(0, this.chunks.size - 26)) if (k.used < this.tick) { this.dropChunk(k); this.chunks.delete(id); }
    const mx = (this.px + 0.5) * U, my = (this.py + 0.5) * U; for (const k of this.chunks.values()) for (const i of k.items) if (i.tall) { const b = i.o, cover = b.y > my + 14 && Math.abs(b.x - mx) < b.displayWidth * 0.42 && b.y - b.displayHeight * 0.92 < my - 8; b.setAlpha(cover ? 0.5 : 1); i.d.forEach((q) => q.o.setAlpha(b.alpha)); }
    this.blow(s);
  }
  /** Böen: Bäume und hohes Gras wechseln zwischen drei Biegungen, Blüten wandern mit */
  private blow(s: SaveState) { const v = this.cameras.main.worldView; for (const k of this.chunks.values()) if (k.used === this.tick) for (const i of k.items) { if (!i.wind || i.x < v.x - 80 || i.x > v.right + 80 || i.y < v.y - 20 || i.y > v.bottom + 200) continue; const n = bend(i.x / U, i.y / U, this.step, s.clock.weather); if (n === i.bent) continue; i.bent = n; i.o.setFrame(n ? `${i.wind}~w${n}` : i.wind); for (const q of i.d) q.o.x = q.x + drift(q.h, n) * 2; } }
  private paint(s: SaveState, x: number, y: number, frame: number) { const k = `boden-${x}-${y}-${frame}`; if (this.textures.exists(k)) this.textures.remove(k); const t = this.textures.createCanvas(k, PX, PX)!; drawGround(t.context, this.sheet, s, x, y, frame); t.refresh(); return k; }
  private makeChunk(s: SaveState, cx: number, cy: number): Chunk { const k = this.paint(s, cx, cy, 0); return { cx, cy, frames: [k], ground: this.add.image(cx * CHUNK * U, cy * CHUNK * U, k).setOrigin(0).setScale(2).setDepth(-1e6), field: null, fieldSig: '', sig: '', items: [], used: this.tick }; }
  private seen = new WeakMap<object, number>(); private nr = 0;
  private ref(o: object) { let n = this.seen.get(o); if (!n) this.seen.set(o, (n = ++this.nr)); return n; }
  private dressChunk(s: SaveState, k: Chunk, night: boolean) {
    const quick = `${this.ref(s.world)}|${this.ref(s.farm)}|${s.clock.dayIndex}|${night}|${s.mail.filter((m) => !m.read).length > 0}|${s.bag.bin.length > 0}|${guests.rev}|${Math.floor(clock.minute / 10)}`; if (k.sig === quick) return; k.sig = quick;
    const X = k.cx * CHUNK, Y = k.cy * CHUNK, field = Object.entries(s.farm.tiles).filter(([q]) => { if (q.startsWith('g:')) return false; const [x, y] = q.split(',').map(Number) as [number, number]; return x >= X - 1 && y >= Y - 1 && x <= X + CHUNK && y <= Y + CHUNK; }), fs = field.map(([q, t]) => `${q}${t.w ? 'w' : ''}${t.f ?? ''}${t.crop?.id ?? ''}${t.crop?.age === 0}`).join(';');
    if (fs !== k.fieldSig) { k.fieldSig = fs; const id = `feld-${k.cx}-${k.cy}`; if (!this.textures.exists(id)) this.textures.createCanvas(id, PX, PX); const t = this.textures.get(id) as Phaser.Textures.CanvasTexture; drawField(t.context, this.sheet, s, X, Y, CHUNK, CHUNK); t.refresh(); k.field ??= this.add.image(X * U, Y * U, id).setOrigin(0).setScale(2).setDepth(-9e5); }
    const list = spritesIn(s, k.cx, k.cy, night), text = JSON.stringify(list), was = (k as Chunk & { text?: string }).text; if (text === was) return; (k as Chunk & { text?: string }).text = text; k.items.forEach((i) => this.dropItem(i)); k.items = list.map((q) => this.item(q));
  }
  private item(q: Sprite): Item {
    const key = q.sheet === 'dinge' ? `dinge-${this.season}` : q.sheet, frame = q.sheet === 'symbole' ? symbols.ids[q.frame as keyof typeof symbols.ids] ?? 0 : q.frame, x = q.x * 2, y = q.y * 2, o = this.add.image(x, y, key, frame).setScale(2).setDepth((q.z ?? q.y) * 2); if (q.sheet === 'symbole') o.setOrigin(0.5, 0.9);
    const has = q.shadow && q.sheet !== 'symbole' && this.textures.get(key).has(`${q.frame}~s`), s = has ? this.add.image(x, y, key, `${q.frame}~s`).setScale(2).setDepth(-8e5) : null, b = q.bubble ? this.add.image(x, y - o.displayHeight - 4, 'symbole', (symbols.ids as Record<string, number>)[q.bubble] ?? 0).setScale(1.5).setDepth(FAR - 3) : null;
    if (b) this.tweens.add({ targets: b, y: b.y - 6, duration: 520, yoyo: true, repeat: -1 }); const foot = o.displayOriginY * 2, d = (q.deco ?? []).map((e) => ({ o: this.add.image(e.x * 2, e.y * 2, e.sheet, e.sheet === 'symbole' ? (symbols.ids as Record<string, number>)[e.frame] ?? 0 : e.frame).setScale(2).setDepth(o.depth + 0.5), x: e.x * 2, h: (y - e.y * 2) / foot })); if (d.length && q.deco![0]!.sheet === 'symbole') d.forEach((e, i) => e.o.setOrigin(0.5, 0.9).setDepth(o.depth + 0.5 + (i < 5 ? 0 : 0.2)));
    const lamps: Lamp[] = q.light ? [{ x, y: y - o.displayHeight * 0.84, r: q.light * 0.8, tone: 'lampe', power: 0.75, halo: 24 }, { x, y: y - 12, r: q.light * 2.4, tone: 'lampe', power: 0.66 }] : []; if (q.frame === 'leuchtturm-an') lamps.push({ x, y: y - 270, r: 330, tone: 'lampe', power: 0.6, halo: 70 });
    if (q.lit && this.textures.get(key).has(`${q.frame}~f`)) { d.push({ o: this.add.image(x, y, key, `${q.frame}~f`).setScale(2).setDepth(o.depth + 0.2), x, h: 0 }); const panes = this.windows[q.frame] ?? [], few = Math.min(1, 2.5 / panes.length); for (const [a, e, r] of panes) lamps.push({ x: x + a * 2, y: y + e * 2, r: 18 + r * 4, tone: 'fenster', power: 0.9 }, { x: x + a * 2, y: y + e * 2 + 34, r: 92 + r * 4, tone: 'fenster', power: 0.42 * few }); }
    return { o, s, b, d, wind: q.sheet === 'dinge' && WINDY.test(q.frame) ? q.frame : null, bent: 0, tall: !!q.tall, lamps, x, y };
  }
  /** Lampen, Feuer und Fenster des Raums, in dem man gerade steht */
  private glows: { x: number; y: number; size: number; fire: boolean }[] = []; private sun: Phaser.GameObjects.Image[] = []; private panes: Phaser.GameObjects.Image[] = [];
  private shine(on: boolean) {
    const { kind, level } = this.place, m = clock.minute, q = this.season, w = this.s.clock.weather, dusk = nightness(m, q), lamps: Lamp[] = [], me = { x: (this.px + 0.5) * U, y: this.py * U }; let base: Rgb = [255, 255, 255];
    if (kind === 'welt') {
      base = daylight(m, q, w); const g = this.sky.glare; if (g > 0) base = base.map((v) => v + (255 - v) * g * 0.85) as unknown as Rgb;
      if (on) { for (const c of this.chunks.values()) for (const k of c.items) for (const l of k.lamps) lamps.push({ ...l, power: l.power * Math.min(1, 0.15 + dusk) }); lamps.push({ ...me, r: 130, tone: 'nah', power: 0.2 * dusk }); }
    } else if (kind === 'raum') {
      base = this.furnisher.on ? [255, 255, 255] : roomlight(m, q, w); const dull = isRain(w) || w === 'schnee' || w === 'nebel' ? 0 : w === 'wolkig' ? 0.45 : 1; this.panes.forEach((o) => o.setVisible(dusk > 0.02).setAlpha(dusk)); this.sun.forEach((o) => o.setVisible(dull > 0).setAlpha(dull * Math.max(0, 1 - dusk * 2.5)));
      for (const l of this.glows) if (l.fire || dusk > 0.02) { const f = l.fire ? 1 + 0.05 * Math.sin(this.step / 95 + l.x) + 0.035 * Math.sin(this.step / 41) : 1; lamps.push({ x: l.x, y: l.y, r: l.size * 2.6 * f, tone: l.fire ? 'feuer' : 'lampe', power: l.fire ? 0.72 : 0.7 * dusk, halo: l.size * (l.fire ? 0.5 : 0.34) * f }); }
    } else { base = CAVE[zoneOf(level!).id] ?? CAVE.stollen!; lamps.push({ ...me, y: me.y - 8, r: 340, tone: 'grube', power: 0.8 }); }
    for (const b of this.beasts) if (b.kind === 'irrlicht') lamps.push({ x: b.o.x, y: b.o.y - 30, r: 110, tone: 'geist', power: 0.8, halo: 26 });
    const c = this.cameras.main, vw = c.width / c.zoom, vh = c.height / c.zoom; this.light.draw({ x: c.scrollX + (c.width - vw) / 2, y: c.scrollY + (c.height - vh) / 2, w: vw, h: vh }, base, lamps, kind === 'welt' ? dusk : 0);
  }

  // ---- Innenräume und Mine ----
  private drawInner(s: SaveState) {
    const p = this.place, sig = p.kind === 'mine' ? `${p.id}|${s.mine.gone.length}|${s.world.flags.length}|${this.ref(s.world)}` : `${p.id}|${p.id === 'gewaechshaus' ? this.ref(s.farm) : isHome(p.id) ? `${homeKey(s, p.id)}${cribs(s).map((f) => f.art).join()}` : ''}`; if (sig === this.innerSig) return; this.innerSig = sig; this.inner.forEach((o) => o.destroy()); this.inner = [];
    const put = (frame: string, x: number, y: number, z: number, sheet = 'fest') => { const o = this.add.image(x, y, sheet, frame).setScale(2).setDepth(z); this.inner.push(o); return o; }, paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D, tex: (frame: string, sx: number, sy: number, w: number, h: number, x: number, y: number) => void) => void, x: number, y: number) => { if (this.textures.exists('innen')) this.textures.remove('innen'); const t = this.textures.createCanvas('innen', w, h)!, src = this.textures.get('fest').getSourceImage() as HTMLImageElement; draw(t.context, (f, sx, sy, a, b, dx, dy) => { const q = this.textures.getFrame('fest', f)!; t.context.drawImage(src, q.cutX + sx, q.cutY + sy, a, b, dx, dy, a, b); }); t.refresh(); this.inner.push(this.add.image(x, y, 'innen').setOrigin(0).setScale(2).setDepth(-1e6)); };
    if (p.kind === 'raum') {
      const r = p.room!; this.glows = []; this.sun = []; this.panes = []; this.inner.push(this.add.image(-U, -4 * U, 'raeume', `r-${r.id}`).setOrigin(0).setScale(2).setDepth(-1e6)); this.movable.clear(); if (isHome(r.id)) this.interior(r);
      for (const f of furnOf(s, r)) { const x = (f.wall === undefined ? f.x + f.w / 2 : f.x) * U, y = (f.y + 1) * U; if (!f.flat && (!isHome(r.id) || f.use?.startsWith('kind'))) put(`m-${f.art}`, x, y - 4, y - 4, 'raeume'); const l = lightOf(f); if (l) this.glows.push({ x, y: y - l.up * 2 - (f.wall ?? 0) * 2, size: l.size, fire: l.fire }); const q = paneOf(f); if (q) this.window(x, y - (f.wall ?? 0) * 2, y, q.w, q.round); }
      if (r.id === 'gewaechshaus') { this.panes.push(this.add.image(0, -3 * U, this.pane(r.w * 16, 48, false)).setOrigin(0).setScale(2).setDepth(-1e6 + 1)); this.inner.push(this.panes.at(-1)!); }
      if (p.id === 'gewaechshaus') { const id = 'beet-innen'; if (this.textures.exists(id)) this.textures.remove(id); const t = this.textures.createCanvas(id, 160, 64)!; for (let y = 0; y < 4; y++) for (let x = 0; x < 10; x++) { const q = this.textures.getFrame('fest', 'b-beet')!; t.context.drawImage(this.textures.get('fest').getSourceImage() as HTMLImageElement, q.cutX + (x % 4) * 16, q.cutY + y * 16, 16, 16, x * 16, y * 16, 16, 16); } this.inner.push(this.add.image(2 * U, 3 * U, id).setOrigin(0).setScale(2).setDepth(-9e5)); const f = 'feld-innen'; if (this.textures.exists(f)) this.textures.remove(f); const u = this.textures.createCanvas(f, 160, 64)!; drawField(u.context, this.sheet, s, 2, 3, 10, 4, true); u.refresh(); t.refresh(); this.inner.push(this.add.image(2 * U, 3 * U, f).setOrigin(0).setScale(2).setDepth(-8e5)); for (const [k, q] of Object.entries(s.farm.tiles)) if (k.startsWith('g:') && q.crop && inGreenhouse(p, ...(k.slice(2).split(',').map(Number) as [number, number]))) { const [x, y] = k.slice(2).split(',').map(Number) as [number, number]; put(`p-${q.crop.id}-${stageOf(q)}`, (x + 0.5) * U, y * U + 28, y * U + 28); void isRipe; } }
      return;
    }
    const l = mineLayout(p.seed!, p.level!), z = zoneOf(p.level!), pond = new Set(l.pond.map((q) => q.join()));
    paint(l.w * 16, l.h * 16, (g, tex) => { g.fillStyle = '#120c18'; g.fillRect(0, 0, l.w * 16, l.h * 16); for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) { if (!l.open[y]![x]) continue; tex(`b-${z.id}`, (x % 4) * 16, (y % 4) * 16, 16, 16, x * 16, y * 16); if (pond.has(`${x},${y}`)) { g.fillStyle = '#2c70ae'; g.fillRect(x * 16, y * 16, 16, 16); g.fillStyle = '#8cd4f4'; g.fillRect(x * 16 + ((x * 5) % 9), y * 16 + ((y * 7) % 11), 5, 1); } if (!l.open[y - 1]?.[x]) { tex(`w-${z.id}`, (x % 4) * 16, 16, 16, 32, x * 16, y * 16 - 32); g.fillStyle = 'rgba(16,8,24,0.35)'; g.fillRect(x * 16, y * 16, 16, 3); } } }, 0, 0);
    put('leiter', (l.start[0] + 0.5) * U, (l.start[1] + 1) * U - 4, (l.start[1] + 1) * U - 6); for (const r of l.rocks) if (!gone(s, `r${r.i}`, p.level)) put(`e-${z.id}-${r.ore}-${r.v}`, (r.x + 0.5) * U, (r.y + 1) * U - 5, (r.y + 1) * U - 5);
    if (l.chest) put(s.world.flags.includes(`kiste${p.level}`) ? 'truhe-an' : 'truhe', (l.chest[0] + 0.5) * U, (l.chest[1] + 1) * U - 5, (l.chest[1] + 1) * U - 5, `dinge-${this.season}`); const h = s.mine.gone.find((k) => k.startsWith(`${p.level}:s`)); if (h) { const [x, y] = h.split(':s')[1]!.split(',').map(Number) as [number, number]; put('schacht', (x + 0.5) * U, (y + 1) * U - 4, -5e5 + 1); }
    for (const e of ELVES) if (e.level === p.level && elfHere(s, e)) put(`elfe-${e.id}-0`, (e.x + 0.5) * U, (e.y + 1) * U - 5, (e.y + 1) * U - 5);
  }

  /** Wohnhaus: Teppiche, Wandstücke, Möbel und ihre Schatten einzeln, damit man sie umräumen kann */
  private interior(r: Room) {
    for (const { f, i } of numbered(this)) { if (i < 0) continue; const p: Placed = { a: f.art, x: f.x, y: f.y }, k = furnKind(p.a), o = this.fit1(this.add.image(0, 0, 'raeume', `m-${p.a}`).setScale(2), p), all = [o]; o.setDepth(k === 'boden' ? o.y : -1e6 + (k === 'teppich' ? 0.2 : 0.4));
      if (k === 'boden') { const u = this.add.image(o.x, o.y, 'raeume', `u-${p.a}`).setScale(2).setDepth(-1e6 + 0.6), over = floorOf(r, f.x - 1, f.y) ? 0 : Math.ceil((f.x * U - (u.x - u.displayOriginX * 2)) / 2); if (over > 0) u.setCrop(over, 0, u.width - over, u.height); all.push(u); }
      this.movable.set(i, { p, o: all }); this.inner.push(...all); }
    if (this.furnisher.held) this.hideItem(this.furnisher.held.i);
  }
  /** Dunkle Scheibe für die Nacht */
  private pane(w: number, h: number, round: boolean) { const id = `scheibe-${w}-${h}`; if (!this.textures.exists(id)) { const t = this.textures.createCanvas(id, w, h)!; t.context.fillStyle = 'rgba(16,20,76,0.72)'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!round || Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2) <= w / 2) t.context.fillRect(x, y, 1, 1); t.refresh(); } return id; }
  /** Fenster: nachts dunkel, bei Sonne ein heller Fleck auf dem Boden davor */
  private window(x: number, y: number, floor: number, w: number, round: boolean) {
    const h = round ? 13 : 18, o = this.add.image(x, y + 14 - (round ? 32 : 44) + (round ? 0 : 0), this.pane(w, h, round)).setOrigin(0.5, 0).setScale(2).setDepth(-1e6 + 1); this.panes.push(o); this.inner.push(o);
    const id = `sonne-${w}`; if (!this.textures.exists(id)) { const t = this.textures.createCanvas(id, w + 14, 26)!; for (let j = 0; j < 26; j++) for (let i = 0; i < w; i++) { if (i === w >> 1 || j === 12 || i % (w - 1) === 0) continue; t.context.fillStyle = `rgba(255,236,160,${j < 20 ? 0.24 : 0.12})`; t.context.fillRect(i + 14 - (j >> 1), j, 1, 1); } t.refresh(); }
    const l = this.add.image(x - 14, floor + 8, id).setOrigin(0.5, 0).setScale(2).setDepth(-9.5e5); this.sun.push(l); this.inner.push(l);
  }

  // ---- Bewohner und Tiere ----
  private folk(s: SaveState) {
    this.stands.clear(); if (this.place.kind === 'mine') return; const v = this.cameras.main.worldView;
    this.visitors(s);
    for (const n of NPCS) {
      const w = standOf(s, n.id, clock.minute), show = !!w && w.place === this.place.id; if (show) this.stands.set(n.id, w); let p = this.people.get(n.id); const X = show ? (w.x + 0.5) * U : 0, Y = show ? (w.y + 0.5) * U + 10 : 0;
      if (!show || !v.contains(X, Y) && !(X > v.x - 60 && X < v.right + 60 && Y > v.y - 20 && Y < v.bottom + 90)) { if (p) { p.body.destroy(); p.shade.destroy(); this.people.delete(n.id); } continue; }
      if (!p) { p = { body: this.figure(n.id), shade: this.shade() }; this.people.set(n.id, p); } const d = Math.hypot(w.x - this.px, w.y - this.py), dx = this.px - w.x, dy = this.py - w.y, dir: Dir = !w.moving && !w.sits && d < 2.4 ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up') : w.dir;
      /* Kommt jemand zu seinem Stammplatz, macht die Spielfigur ihn frei */ if (w.sits && this.seat?.[0] === w.x && this.seat[1] === w.y) { this.rise(); if (!this.seat) toast({ text: `Hier sitzt sonst ${RESIDENTS.find((q) => q.id === n.id)?.name.split(' ')[0] ?? 'jemand'}. Du machst Platz.` }); }
      const behind = w.sits && this.leans(dir, w.x, w.y); p.body.setPosition(Math.round(X), Math.round(Y) - (w.sits ? SIT : 0)).setDepth(Y + (w.sits && !behind ? 4 : 0)); p.shade.setPosition(Math.round(X), Math.round(Y) - 2).setVisible(!w.sits); p.body.setFrame(folkPose(dir, this.step, w.moving && !this.paused(), (this.step + X * 37) % 3900 < 140, !!w.sits));
    }
  }
  /** Im Sitzen ist die Figur vor dem Möbel, nur eine Lehne zum Betrachter hin liegt davor */
  private leans(dir: Dir, x: number, y: number) { return dir === 'up' && !!furnAt(this.s, this.place.room!, x, y)?.art.startsWith('stuhl'); }
  private company = new Map<string, Person>(); private asked = new Set<string>();
  private visitors(s: SaveState) {
    const list = this.place.kind === 'welt' ? guestStands(s) : []; for (const [id, p] of this.company) if (!list.some((g) => g.id === id)) { p.body.destroy(); p.shade.destroy(); p.food?.destroy(); this.company.delete(id); }
    for (const [i, g] of list.entries()) {
      const k = sheetKey(g.look); if (!this.textures.exists(k)) { if (!this.asked.has(k)) { this.asked.add(k); void this.dress(g.look).catch(() => this.asked.delete(k)); } continue; }
      const X = (g.x + 0.5) * U, Y = (g.y + 0.5) * U + 10; let p = this.company.get(g.id); if (!p) { p = { body: this.figure(k, true).setPosition(X, Y).setDepth(Y), shade: this.shade(), food: this.add.image(0, 0, 'symbole', (symbols.ids as Record<string, number>)[g.snack] ?? 0).setScale(1.25).setDepth(Y + 1) }; p.shade.setPosition(X, Y - 2); this.company.set(g.id, p); }
      // Reihum tanzen, zuschauen und essen. Kommt man näher, wenden sie sich zu. Tanzt man selbst, tanzen alle mit.
      const dx = this.px - g.x, dy = this.py - g.y, near = Math.hypot(dx, dy) < 2.6, all = this.step < this.danceUntil, does = all ? 0 : near ? 1 : Math.floor(this.step / 6500 + i * 0.77) % 3, beat = Math.floor(this.step / 260 + i) % 4;
      const dir: Dir = all || !near ? (does === 0 ? (['down', 'left', 'down', 'right'] as const)[Math.floor(this.step / 1040 + i) % 4]! : 'down') : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up', bite = Math.floor(this.step / 420 + i) % 3 === 0;
      const name = does === 0 ? `tanz${beat}` : does === 2 ? (bite ? 'mund' : 'halt') : (this.step + X * 31) % 3700 < 140 ? 'blinzelt' : 'steht'; p.body.setTexture(k, frameOf(dir, name)); p.food!.setVisible(does === 2); if (does === 2) { const [a, b] = handAt(name, 0); p.food!.setPosition(X + (a - 12) * 2, Y + (b - FIGURE.foot) * 2 - 2); }
    }
  }
  // ---- Kinder ----
  private kids = new Map<number, Child>();
  /** Wo ein Kind gerade ist: Säuglinge und Schlafende liegen, Krabbelkinder bleiben im Haus, Größere spielen bei schönem Wetter auf dem Hof */
  private kidSpot(s: SaveState, k: Kid): { place: string; lies: boolean } { const g = kidStage(s, k), m = clock.minute, home = roomIdOf(s, 'haus'); if (g === 'baby' || m > 840 || m < 30) return { place: home, lies: true }; return { place: g === 'kind' && m >= 120 && m < 660 && !isRain(s.clock.weather) && s.clock.weather !== 'schnee' ? 'welt' : home, lies: false }; }
  private async kidTexture(key: string, art: KidArt, k: Kid) { try { const c = await kidSheet(art, kidLook(k)); if (this.over || this.textures.exists(key)) return; const t = this.textures.addCanvas(key, c)!; if (art === 'saeugling') { t.add(0, 0, 0, 0, 10, 7); t.add(1, 0, 10, 0, 10, 7); } else for (let i = 0; i < 24; i++) t.add(i, 0, (i % 6) * FIGURE.w, Math.floor(i / 6) * FIGURE.h, FIGURE.w, FIGURE.h); } catch { this.asked.delete(key); } }
  private brood(s: SaveState, dt: number, stop: boolean) {
    // Das Neugeborene liegt schon in der Wiege, bevor es einen Namen hat
    const all: Kid[] = kidArrived(s) ? [...s.social.kids, { id: 0, name: '', hair: 'kurz', skin: s.profile.look.skin, hairColor: s.profile.look.hairColor, top: LOOKS.top[1], born: s.clock.dayIndex, love: 0, hugged: -1 }] : s.social.kids;
    for (const [n, k] of all.entries()) {
      const at = this.kidSpot(s, k), old = this.kids.get(k.id); if (at.place !== this.place.id) { if (old) { old.body.destroy(); old.shade.destroy(); this.kids.delete(k.id); } continue; }
      const g = kidStage(s, k), art: KidArt = at.lies ? 'saeugling' : g === 'krabbelt' ? 'krabbel' : k.hair, key = `kind-${art}-${k.skin}-${k.hairColor}-${k.top}`; if (!this.textures.exists(key)) { if (!this.asked.has(key)) { this.asked.add(key); void this.kidTexture(key, art, k); } continue; }
      let c = old; if (!c || c.key !== key || c.lies !== at.lies) { c?.body.destroy(); c?.shade.destroy(); const [x, y] = at.place === 'welt' ? [130 + n * 3, 67] : homeSpots(s, this.place.id, this.place.room?.kids ?? [[5, 3], [5, 3]])[n % 2]!; c = { body: this.add.sprite(0, 0, key, at.lies ? 0 : 4).setScale(2), shade: this.shade(), key, x, y, tx: x, ty: y, wait: 800, dir: 'down', lies: at.lies }; this.kids.set(k.id, c); }
      if (at.lies) { const f = cribs(s)[n]!, X = (f.x + 1) * U, base = (f.y + 1) * U - 4, awake = clock.minute > 60 && clock.minute < 780 && Math.floor(this.step / 7000) % 3 === 0; c.x = f.x; c.y = f.y; c.shade.setVisible(false); c.body.setOrigin(0.5, 1).setPosition(X, base - (f.art === 'wiege' ? 30 : 38)).setDepth(base + 1).setFrame(awake ? 1 : 0); continue; }
      const dx = this.px - c.x, dy = this.py - c.y, near = Math.hypot(dx, dy) < 1.7; let go = false;
      if (near) { c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; c.tx = c.x; c.ty = c.y; }
      else if (!stop) go = this.toddle(c, dt, g === 'krabbelt' ? 0.9 : 2.2);
      const X = Math.round((c.x + 0.5) * U), Y = Math.round((c.y + 0.5) * U + 10); c.body.setOrigin(0.5, FIGURE.foot / FIGURE.h).setPosition(X, Y).setDepth(Y).setFrame(pose(c.dir, this.step, go, (this.step + n * 900) % 3300 < 130, g === 'krabbelt' ? 220 : 120)); c.shade.setPosition(X, Y - 2);
    }
    for (const [id, c] of this.kids) if (!all.some((k) => k.id === id)) { c.body.destroy(); c.shade.destroy(); this.kids.delete(id); }
  }
  /** Ein paar Schritte zu einem freien Feld in der Nähe, dann eine Pause */
  private toddle(c: Child, dt: number, speed: number) {
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); if (d < 0.05) { if ((c.wait -= dt) > 0) return false; c.wait = 700 + Math.random() * 3500; const far = Math.random() < 0.5 ? [Math.round((Math.random() - 0.5) * 7), 0] : [0, Math.round((Math.random() - 0.5) * 5)], x = Math.round(c.x), y = Math.round(c.y), n = Math.max(Math.abs(far[0]!), Math.abs(far[1]!)); for (let i = 1; i <= n; i++) { const X = x + Math.sign(far[0]!) * i, Y = y + Math.sign(far[1]!) * i; if (this.place.blocked(this.s, X, Y) || (this.place.kind === 'raum' && Y >= this.place.h) || (this.place.kind === 'welt' && (Math.abs(X - 131) > 11 || Math.abs(Y - 67) > 6 || this.s.farm.tiles[`${X},${Y}`]))) break; c.tx = X; c.ty = Y; } return false; }
    const v = Math.min(d, (dt / 1000) * speed); c.x += (dx / d) * v; c.y += (dy / d) * v; c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; return true;
  }
  kidAt(x: number, y: number) { for (const [id, c] of this.kids) if (!c.lies && Math.abs(c.x - x) < 0.8 && Math.abs(c.y - y) < 0.8) return id; return null; }
  guestAt(x: number, y: number) { return this.place.kind === 'welt' ? guestStands(this.s).find((g) => g.x === x && Math.abs(g.y - y) < 1) ?? null : null; }
  private animals(s: SaveState, dt: number, stop: boolean) {
    const p = this.place, fair = !isRain(s.clock.weather) && this.season !== 'winter' && clock.minute > 90 && clock.minute < 720, /** Kleine Tiere haben eigene Bilder */ look = (a: SaveState['animals']['list'][number]) => (grown(a) ? a.kind : `jung-${a.kind}`), list: { id: Beast['id']; kind: string; x: number; y: number; foe?: number }[] = [];
    if (p.kind === 'mine') mineLayout(p.seed!, p.level!).foes.forEach((f) => { if (!gone(s, `m${f.i}`, p.level)) list.push({ id: `m${f.i}`, kind: f.id, x: f.x, y: f.y, foe: f.i }); });
    else if (p.id === 'stall' || p.id === 'huehnerhaus') { if (!fair) inHome(s, p.id).forEach((a, i) => list.push({ id: a.id, kind: look(a), x: 1.5 + ((i * 2.3) % (p.w - 3)), y: 2.5 + ((i * 1.7) % (p.h - 4)) })); }
    else if (p.id === 'pferdestall') { if (s.animals.horse && !useUi.getState().riding) list.push({ id: 'horse', kind: 'pferd', x: 4, y: 3 }); }
    else if (p.kind === 'welt') { if (fair) s.animals.list.forEach((a, i) => { const st = animalById.get(a.kind)!.home === 'stall'; list.push({ id: a.id, kind: look(a), x: (st ? 143 : 113) + ((i * 2.3) % 7), y: 65 + ((i * 1.9) % 5) }); }); if (s.animals.pet) list.push({ id: 'pet', kind: s.animals.pet.kind, x: 134, y: 65 }); if (s.animals.horse && useUi.getState().riding) list.push({ id: 'horse', kind: 'pferd', x: this.px, y: this.py }); else if (s.animals.horse && s.farm.buildings.pferdestall) list.push({ id: 'horse', kind: 'pferd', x: 138, y: 73 }); }
    const sig = `${p.id}|${list.map((l) => l.id + l.kind).join()}|${useUi.getState().riding}`; if (sig !== this.beastSig) { this.beastSig = sig; const old = new Map(this.beasts.map((b) => [b.id, b])); this.beasts = list.map((l) => { const b = old.get(l.id); if (b?.kind === l.kind) { old.delete(l.id); return b; } return { ...l, tx: l.x, ty: l.y, wait: Math.random() * 3000, flip: false, row: 0, push: 0, cool: 0, o: this.add.image(0, 0, 'fest', `t-${l.kind}-0-0`).setScale(2) }; }); for (const b of old.values()) b.o.destroy(); }
    for (const b of this.beasts) { if (b.id === 'horse' && useUi.getState().riding) { b.x = this.px; b.y = this.py; b.row = this.dir === 'down' ? 3 : this.dir === 'up' ? 4 : 5; b.flip = this.dir === 'left'; this.pose(b, this.moving); continue; } if (stop) { this.pose(b, false); continue; } if (b.foe !== undefined) this.hunt(b, dt); else this.graze(b, dt); }
  }
  private pose(b: Beast, go: boolean) { const y = (b.y + 0.5) * U + 10; b.o.setFrame(`t-${b.kind}-${b.row}-${go ? Math.floor(this.step / 150) % 4 : 0}`).setFlipX(b.flip).setPosition(Math.round((b.x + 0.5) * U), Math.round(y)).setDepth(y); }
  private head(b: Beast, dx: number, dy: number) { if (Math.abs(dx) > Math.abs(dy)) { b.row = 2; b.flip = dx < 0; } else b.row = dy > 0 ? 0 : 1; }
  private graze(b: Beast, dt: number) { const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy); if (d < 0.08) { this.pose(b, false); if ((b.wait -= dt) > 0) return; b.wait = 1500 + Math.random() * 5000; const x = Math.round(b.x + (Math.random() - 0.5) * 5), y = Math.round(b.y + (Math.random() - 0.5) * 4); const ok = (q: number, r: number) => !this.place.blocked(this.s, q, r) && !(this.place.kind === 'raum' && r >= this.place.h); if (ok(x, y) && ok(x, Math.round(b.y)) && !(this.place.kind === 'welt' && this.s.farm.tiles[`${x},${y}`])) { b.tx = x; b.ty = y; } return; } const v = Math.min(d, (dt / 1000) * 1.4); const nx = b.x + (dx / d) * v, ny = b.y + (dy / d) * v; if (this.place.blocked(this.s, Math.round(nx), Math.round(ny))) { b.tx = b.x; b.ty = b.y; return; } b.x = nx; b.y = ny; this.head(b, dx, dy); this.pose(b, true); }
  private hunt(b: Beast, dt: number) {
    const m = monsterById.get(b.kind)!, fly = m.move === 'flattert', open = (x: number, y: number) => fly ? mineLayout(this.place.seed!, this.place.level!).open[Math.round(y)]?.[Math.round(x)] : !this.place.blocked(this.s, Math.round(x), Math.round(y)), t = dt / 1000;
    if (b.push > 0) { b.push -= dt; const x = b.x + b.tx * t * 6, y = b.y + b.ty * t * 6; if (open(x, y)) { b.x = x; b.y = y; } this.pose(b, true); return; }
    const dx = this.px - b.x, dy = this.py - b.y, d = Math.hypot(dx, dy); let v = 0; b.cool -= dt;
    if (m.move === 'rollt') { const q = (this.step + b.foe! * 700) % 2400; if (q < 900 || b.vx === undefined || d > 9) { b.vx = dx / (d || 1); b.vy = dy / (d || 1); this.head(b, dx, dy); this.pose(b, false); } else { const w = m.speed * 4 * t, x = b.x + b.vx * w, y = b.y + b.vy! * w; if (open(x, b.y)) b.x = x; else b.vx *= -0.6; if (open(b.x, y)) b.y = y; else b.vy! *= -0.6; this.pose(b, true); b.o.setFrame(`t-${b.kind}-${b.row}-${Math.floor(this.step / 90) % 2 ? 1 : 3}`); } }
    else if (m.move === 'lauert' && !(b.awake = b.awake ? d < 7 : d < 2.8)) this.pose(b, false);
    else { if (d < 7 && d > 0.5) { const beat = m.move === 'huepft' ? (this.step % 900 < 420 ? 1.9 : 0) : m.move === 'flattert' ? 1 + Math.sin(this.step / 180) * 0.4 : m.move === 'taucht' ? (this.step % 2600 < 1500 ? 1 : 0.2) : 1; v = m.speed * beat * t; const x = b.x + (dx / d) * v, y = b.y + (dy / d) * v; if (open(x, b.y)) b.x = x; if (open(b.x, y)) b.y = y; this.head(b, dx, dy); } this.pose(b, v > 0 || fly); b.o.setAlpha(m.move === 'taucht' && this.step % 2600 >= 1500 ? 0.35 : 1); }
    if (d < (b.kind === 'moosgolem' ? 1 : 0.75) && b.cool <= 0 && this.step > this.hurtUntil && !isBusy()) { b.cool = 1100; this.hurtUntil = this.step + 1000; const a = Math.atan2(dy, dx), x = this.px + Math.cos(a) * 0.6, y = this.py + Math.sin(a) * 0.6; if (!this.hit(x, y)) { this.px = x; this.py = y; } this.cameras.main.shake(120, 0.004); void act('hurt', { i: b.foe! }); }
  }
}
export const openMorning = openPanel;
