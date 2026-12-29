import Phaser from 'phaser';
import { isHome, stallFrame, sownToday, EXHIBITS, gallops, newsText, farmGround, NEWS, isPrize, energyOf, type Critter, CRITTERS, type Patch, gaitOf, isLegend, type PlaceId, heartsOf, shut, outside, INNER, innerOf, placeIn, isInner, gradeOf, baseOf, LIFTS, FEAST_FINDS, feastAt, feastPart, parcelSpot, potOf, article, caveOf, digDef, liftStops, mineObjects, mineOcc, introScene, bridal, freeNear, indoors, mateOf, openScenes, type Scene, type TreeSeed, canFurnish, CURIOS, homeMask, HOUSE_EXIT, houseOcc, layerOf, lookOf, planOf, playOf, roomNear, seatOn, SEAT_REACH, SEATS, type Home, type Played, type PlayFx, seasonHint, FRUIT_TREES, hasFruit, seedlingOf, isTreeSeed, sceneNow, ANIMALS, applyAction, ITEM_IDS, isWork, jobsAt, moodOf, recipe, BORDER, AREAS, areaName, BIG_LAKE, duneY, SHORE, shoreY, exitAt, EXITS, gate, GATHER, isNode, itemName, LAG as FISH_LAG, landSize, leaving, nodeDef, nodeState, SIZE, festAt, isPlace, met, NPC_IDS, npcAt, NPCS, outAgain, PLACES, canPlace, connections, CROPS, findPath, footprint, gameTime, hash, isBlocked, isPath, isRipe, isWet, key, LAKE_DY, MAP_SIZE, objectDef, Occupancy, occupancy, RuleError, SPAWN, stageOf, terrainAt, weatherOf, isDead, nightsLeft, groundAt, lookSig, type Paintwork, isFlat, isGround, gnomeDef, type GnomeId, spiritDef, type SpiritId, type Hideout, areaCells, type Design, designFits, lineCells, MAX_DESIGN, NO_DESIGN, pickArea, planCells, shift, areaObjects, isSprinkler, sprayCells, sprayOn, chopDef, dayIndexOf, regrowIn, isFixed, isWild, wildDef, TWIN, reachCells, sizeOf, tierOf, TIER_LABEL, TOOLS, type ToolId, type Action, type Animal, type Area, type PublicArea, type Job as WorkJob, type Entered, type Face, type FarmObject, type Goto, type Move, type Peer, type NpcId, type NpcPose, type FarmState, type Gain, type ObjectKind, type Exit, type Plot, type Pt, type Season, type Weather, BRINGS, CHAPTERS, chapterDone, glassLook, storyOf } from '@fl/shared';
import { avatarPos, on, peers } from '../bus';
import { act, enterWorld, help, send, sendMood, sendMove } from '../net/session';
import { MAX_ZOOM, atHome, inMyHouse, outdoors, get, farmNow, now, set, setSettings, setTool, toast, useStore, type Panel } from '../store';
import { duration, hhmm } from '../ui/format';
import { repaint, type Atlas, type Tones } from './assets';
import type { AnimName } from '@fl/shared/pixel';
import { AvatarSprite } from './Avatar';
import { design, forget, undo } from '../net/design';
import { Gnomes } from './Gnomes';
import { Critters } from './Critters';
import { Kin } from './Kin';
import { Spirits } from './Spirits';
import { FeastView } from './Feast';
import { Herd } from './Herd';
import { ART, DEPTH, isoX, isoY, toTile } from './iso';
import { music } from './music';
import { BAR_MS, sfx, waltz, type Sound } from './sfx';

type Img = Phaser.GameObjects.Image;
interface View { sig: string; obj: FarmObject; imgs: Img[]; shadow?: Img; glows: Img[]; sway?: string; seed: number; tall: boolean; /** Mühlenflügel */ sails?: Img; /** Zeichen für Fertiges */ mark?: Img; markY: number; busy: boolean; /** Bilder für flackerndes Licht */ flick?: [string[], string[]]; wobble?: boolean }
interface PlotView { sig: string; soil: Img; crop?: Img; shadow?: Img; base: string; sway: boolean }
interface Job { goals: Pt[]; face?: Pt; run: () => Promise<boolean | void> | void; mark?: Pt }
/** Dorfbewohner in der Szene. `chase` holt nach einem Gespräch den Tagesablauf wieder ein. */
interface Folk { id: NpcId; me: AvatarSprite; pose: NpcPose; on: boolean; chase: Pt[]; mark: Img; icon: string }
/** Mitspieler. `trail` sammelt gemeldete Stellen, gezeigt wird mit kurzem Abstand und dadurch ruhig. */
interface Mate { id: string; name: string; me: AvatarSprite; trail: (Move & { t: number })[] }
interface Bubble { who: AvatarSprite; box: Phaser.GameObjects.Container; h: number; until: number }
const LAG = 200, FRIEND = '#ffd7e6', OTHER = '#d9f0ff';
const TEMPO: Partial<Record<string, number>> = { use: 4.5, harvest: 3.2, water: 2.2, hammer: 1.25, wave: 1.5, fish: 1.3 };
const NO_PLOTS: Record<string, Plot> = {}, NO_ANIMALS: Record<string, Animal> = {}, NO_JOBS: Record<string, WorkJob> = {};
const SWAY = new Set<ObjectKind>(['oak', 'apple', 'birch', 'pine']);
/** Sammelstellen mit eigenem Bild je Jahreszeit */
const BY_SEASON = new Set<ObjectKind>(['berrybush', 'cherry_tree', 'apple_tree', 'plum_tree', 'hive']);
const SEASONAL = new Set<ObjectKind>(['bush', 'hydrangea', 'planter', 'flowers_red', 'flowers_yellow', 'flowers_blue', 'sunflowers', 'lavender', 'roses', 'rose_arch']);
/** Fundstücke am Strand sehen in jeder Jahreszeit gleich aus */
const PLAIN = new Set<ObjectKind>(['shells', 'driftwood']);
const WATERS: Partial<Record<Area, string>> = { farm: 'Farmteich', village: 'Dorfsee', lake: 'Spiegelsee', beach: 'Muschelbucht', sea: 'Offenes Meer' };
/** Tempo des Kutters in Kacheln je Sekunde. Gezeigt wird es, indem das Wasser vorbeizieht. */
const FLUTTER = [0xfff3b0, 0xf7b3cf, 0xa9d8f5, 0xffffff, 0xffc987];
/** Was man beim Ausprobieren sieht und hört: Bild, Farben, Anzahl und Flugart */
const FX: Record<PlayFx, { tex: string; tint: number[]; n: number; way: 'burst' | 'rise' | 'fall'; sound: Sound }> = {
  coin: { tex: 'i_coin', tint: [0xffffff], n: 1, way: 'burst', sound: 'coin' }, leaves: { tex: 'leaf', tint: [0x6cab47, 0x8fc95a, 0xc8d86a], n: 14, way: 'fall', sound: 'rustle' }, petals: { tex: 'leaf', tint: [0xf7b3cf, 0xfff0a8, 0xffffff], n: 9, way: 'rise', sound: 'talk' },
  dust: { tex: 'dot', tint: [0xe6d3ae, 0xc9b08a, 0xf3e6cc], n: 13, way: 'burst', sound: 'hoe' }, sparks: { tex: 'dot', tint: [0xffe59a, 0xff9d3c, 0xffffff], n: 12, way: 'burst', sound: 'clang' }, notes: { tex: 'note', tint: [0xffe59a, 0xf7b3cf, 0xa9d8f5], n: 7, way: 'rise', sound: 'sing' }, tune: { tex: 'note', tint: [0xffffff, 0xffe59a, 0xa9d8f5], n: 9, way: 'rise', sound: 'tune' },
  splash: { tex: 'drop', tint: [0xffffff], n: 14, way: 'burst', sound: 'water' }, steam: { tex: 'puff', tint: [0xffffff], n: 6, way: 'rise', sound: 'bubble' }, zzz: { tex: 'zed', tint: [0xffffff, 0xd9f0ff], n: 4, way: 'rise', sound: 'snore' }, hearts: { tex: 'i_heart', tint: [0xffffff], n: 3, way: 'rise', sound: 'heart' },
  shake: { tex: 'dot', tint: [0xffffff], n: 0, way: 'burst', sound: 'rustle' }, echo: { tex: 'puff', tint: [0xffffff], n: 3, way: 'rise', sound: 'echo' }, horn: { tex: 'puff', tint: [0xffffff], n: 6, way: 'rise', sound: 'horn' }, bubbles: { tex: 'bubble', tint: [0xffffff, 0xd9f0ff], n: 10, way: 'rise', sound: 'bubble' }, paint: { tex: 'dot', tint: [0xe0534a, 0xf6c945, 0x6f9fcf, 0x6cab47], n: 11, way: 'burst', sound: 'plant' },
};
const WALL_PX = 90, INDOORS = 0x2b1f3a;
const CRUISE = 0.7, SEA_TILE = 8, SHORE_TOP = 8, SHORE_END = 24;
const SPEED = 3.3, RADIUS = 0.2;

/** Ziehen im Gestaltungsmodus */ type Drag = 'brush' | 'frame' | 'carry';
const VITRINES = Object.values(INNER.museum.furniture).filter((o) => o.kind === 'vitrine').map((o) => o.id);
export class FarmScene extends Phaser.Scene {
  private atlas!: Atlas; private me!: AvatarSprite; private occ = new Occupancy();
  private views = new Map<string, View>(); private plotViews = new Map<string, PlotView>();
  private forest: { img: Img; name: string; seed: number }[] = []; private forestShadows: Img[] = [];
  private grass!: Phaser.GameObjects.TileSprite; private pond!: Img; private grid!: Phaser.GameObjects.Graphics; private mark!: Phaser.GameObjects.Graphics; private queueMark!: Phaser.GameObjects.Graphics;
  private ghost: Img[] = []; private ghostAt: Pt | null = null;
  private night!: Phaser.GameObjects.Rectangle; private drops: { i: Img; x: number; y: number; v: number }[] = [];
  /** Meer und Brandung, mit der Lage in Kacheln */ private waves: { i: Img; kind: 'sea' | 'shore'; x: number; y: number }[] = []; private drift = 0;
  private critters: { i: Img; x: number; y: number; a: number; night: boolean }[] = [];
  private season!: Season; private weather: Weather | '' = ''; private dark = 0;
  private path: Pt[] = []; private jobs: Job[] = []; private running = false; private seat: Pt | null = null;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>; private following = true;
  /** Folgt die Kamera der Figur? Wer sie verschiebt, behält die Ansicht, bis er zurück zur Figur will. */
  private get follow() { return this.following; } private set follow(v: boolean) { if (v !== this.following) { this.following = v; set({ panned: !v }); } }
  private press: { x: number; y: number; sx: number; sy: number; mode: 'tap' | 'pan' | 'paint' | Drag; type?: Action['type']; /** Kachel beim Drücken und zuletzt */ from: Pt; to: Pt; /** Bemalte Kacheln */ cells: Pt[]; /** Ding unter dem Zeiger, das beim Ziehen mitkommt */ grab?: string } | null = null; private pinch = 0;
  private last: { objects: unknown; plots: unknown; animals: unknown; season: Season | null } = { objects: null, plots: null, animals: null, season: null }; private herd!: Herd; private gnomes!: Gnomes; private spirits!: Spirits; private pests!: Critters; private foe: string | null = null; private feast!: FeastView; private waltzer: NpcId | null = null; private teased = ''; private land = 0; private nodes = ''; private exit: Exit = EXITS.farm[0];
  /** Ausgeworfene Angel */ private line: { /** Bis dahin zappelt der Schwimmer, null solange nichts beißt */ until: number | null; busy: boolean } | null = null; private rings!: Phaser.GameObjects.Graphics;
  private area: Area = 'farm'; private moving = false; private scenery: Img[] = []; private folk = new Map<NpcId, Folk>(); private seek: NpcId | null = null; private seekAt: Pt | null = null;
  private mates = new Map<string, Mate>(); private bubbles: Bubble[] = []; private sent: Move | null = null; private sendTimer = 0; private wardrobe: Promise<unknown> = Promise.resolve();
  private frameTimer = 0; private slowTimer = 0; private smokeTimer = 0; private sprayTick = 0; private off: (() => void)[] = [];

  constructor() { super('farm'); }
  private get objects(): Record<string, FarmObject> { return this.area === 'farm' ? this.farmObjects : this.area === 'house' ? (get().visit?.house?.furniture ?? get().state!.furniture) : this.area === 'mine' ? this.shaft() : this.around(this.area); }
  private dug: { of: unknown; all: Record<string, FarmObject> } | null = null;
  /** Ebene der Mine. Bleibt dasselbe Objekt, solange nichts abgebaut wird. */
  private shaft() { const m = get().state!.player.life.mine; if (this.dug?.of !== m) this.dug = { of: m, all: mineObjects(m) }; return this.dug.all; }
  /** Unter einem Dach: im Haus oder in der Mine */ private get covered() { return this.roomy || this.area === 'mine'; }
  /** In einem Haus, dem eigenen oder einem im Dorf */ private get roomy() { return this.area === 'house' || isInner(this.area); }
  /** Höhlenart nach Tiefe */ private get vein() { return Math.min(3, Math.floor((get().state!.player.life.mine.floor - 1) / 5)); }
  private seen: { sig: string; all: Record<string, FarmObject> } | null = null;
  /** Gebiet mit dem, was heute herumliegt. Bleibt dasselbe Objekt, solange sich nichts ändert. */
  private around(area: Exclude<Area, 'farm' | 'house' | 'mine'>) {
    const cut = get().state!.player.life.cut, t = now(), sig = `${area}:${dayIndexOf(t)}:${Object.keys(cut).join()}`; if (this.seen?.sig !== sig) this.seen = { sig, all: areaObjects(area, cut, t) }; return this.seen.all;
  }
  /** Licht der eigenen Laterne in der Mine */ private torch!: Img;
  private dawning = false;
  /** Jeden Morgen wächst in den wilden Ecken der eigenen Farm etwas nach */
  private dawn() { if (this.dawning || !this.home || !get().online || get().state!.player.life.grown >= dayIndexOf(now())) return; this.dawning = true; void act({ type: 'dawn' }).then((ok) => { const n = get().state!.player.life.news; if (ok && n.day === dayIndexOf(now())) for (const k of n.what) toast(newsText(k, mateOf(get().state!.player) && NPCS[mateOf(get().state!.player)!].name), { icon: NEWS[k].icon }); }).finally(() => { this.time.delayedCall(4000, () => { this.dawning = false; }); }); }
  /** Tage, bis hier wieder ein Baum oder Findling steht */
  private regrow(o: { id?: string; kind: ObjectKind }) { return this.area !== 'farm' && o.id && chopDef(o.kind) ? regrowIn(o.id, get().state!.player.life.cut, now()) : 0; }
  /** Mit Axt und Spitzhacke geht alles andere weiter wie mit der Hand. */
  private get bare() { const { tool } = get(); return tool === 'hand' || tool === 'axe' || tool === 'pick' || (tool === 'sickle' && this.area !== 'farm'); }
  /** Zimmer und Tapeten des Hauses, in dem man gerade steht */ private get rooms(): Pick<Home, 'rooms' | 'look'> { return isInner(this.area) ? INNER[placeIn(this.area)].home : get().visit?.house?.home ?? get().state!.player.life.home; }
  private occOf(o: Record<string, FarmObject>) { return this.roomy ? houseOcc(o, homeMask(this.rooms)) : this.area === 'mine' ? mineOcc(get().state!.player.life.mine, o) : occupancy(o); }
  /** Auf diesem Bildblatt liegt das Bild */ private sheet(name: string) { return this.sheets.get(name) ?? 'world'; }
  private sheets = new Map<string, string>(); /** Wasserkacheln der Farm, um eine halbe Kachel versetzt */ private water: { i: Img; n: string }[] = []; private waterSig = ''; private houseSig = ''; private seatId: string | null = null; private bar = 0; private barAt = 0;
  /** Breite des Gebiets in Kacheln, mit gekauftem Land */ private get wide() { return this.area === 'farm' ? landSize(this.land).w : SIZE; } private get tall() { return this.area === 'farm' ? landSize(this.land).h : SIZE; }
  /** Eigene Farm oder die, auf der man zu Besuch ist */ private get farmObjects() { const v = get().visit; return v && !v.house ? v.objects : get().state!.objects; }
  private get home() { return this.area === 'farm' && atHome(get()); }
  private get plots(): Record<string, Plot> { return this.area === 'farm' ? (get().visit?.plots ?? get().state!.plots) : NO_PLOTS; }
  private get animals(): Record<string, Animal> { return this.area === 'farm' ? (get().visit?.animals ?? get().state!.animals) : NO_ANIMALS; }
  private get works(): Record<string, WorkJob> { return this.area === 'farm' ? (get().visit?.jobs ?? get().state!.jobs) : NO_JOBS; }
  private blocked(x: number, y: number) { return isBlocked(this.occ, x, y, this.area); }
  preload() {
    this.load.image('world', '/assets/world.png'); this.load.json('world', '/assets/world.json'); this.load.image('house', '/assets/house.png'); this.load.json('house', '/assets/house.json'); this.load.image('land', '/assets/land.png'); this.load.json('land', '/assets/land.json'); this.load.image('cave', '/assets/cave.png'); this.load.json('cave', '/assets/cave.json'); this.load.image('spirits', '/assets/spirits.png'); this.load.json('spirits', '/assets/spirits.json'); this.load.image('feast', '/assets/feast.png'); this.load.json('feast', '/assets/feast.json'); this.load.image('extra', '/assets/extra.png'); this.load.json('extra', '/assets/extra.json');
    for (const s of ['spring', 'summer', 'autumn', 'winter']) this.load.image(`grass_${s}`, `/assets/grass_${s}.png`);
    for (let i = 0; i < 4; i++) for (const k of ['sea', 'shore']) this.load.image(`${k}_${i}`, `/assets/${k}_${i}.png`);
    for (const i of [...ITEM_IDS, 'coin', 'gem', 'marks', 'heart', 'talk', 'favor', 'favor_ready', 'story', 'gnome', 'spirit', 'parcel', 'grade_1', 'grade_2']) this.load.image(`i_${i}`, `/assets/icons/${i}.png`);
  }
  create() {
    this.atlas = this.cache.json.get('world') as Atlas;
    const t = this.textures.get('world');
    for (const [n, [x, y, w, h]] of Object.entries(this.atlas.frames)) t.add(n, 0, x, y, w, h);
    for (const k of ['house', 'land', 'cave', 'spirits', 'feast', 'extra']) {
      const more = this.cache.json.get(k) as Atlas, tex = this.textures.get(k);
      for (const [n, [x, y, w, h]] of Object.entries(more.frames)) { tex.add(n, 0, x, y, w, h); this.sheets.set(n, k); }
      this.atlas = { size: this.atlas.size, frames: { ...this.atlas.frames, ...more.frames }, meta: { ...this.atlas.meta, ...more.meta } };
    }
    this.makeTextures();
    this.season = gameTime(now()).season;
    this.occ = occupancy(this.objects); const M = 26, W = (MAP_SIZE + 2 * M) * 64, H = (MAP_SIZE + 2 * M) * 32;
    this.grass = this.add.tileSprite(-W / 2, -M * 32, W, H, `grass_${this.season}`).setOrigin(0).setDepth(DEPTH.grass);
    this.pond = this.sprite('pond.0', 0, 0).setDepth(DEPTH.pond); this.area = 'farm'; this.moving = true; set({ area: 'farm', talk: null, scene: null, visit: null });
    this.grid = this.add.graphics().setDepth(DEPTH.mark - 1); this.queueMark = this.add.graphics().setDepth(DEPTH.mark); this.mark = this.add.graphics().setDepth(DEPTH.mark + 1); this.rings = this.add.graphics().setDepth(DEPTH.pond + 2);
    this.night = this.add.rectangle(-W / 2, -M * 32, W, H, 0xffffff).setOrigin(0).setDepth(DEPTH.night).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.torch = this.add.image(0, 0, 'glow').setScale(4.4).setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.42).setVisible(false);
    this.buildForest();
    const s = get().state!;
    this.me = new AvatarSprite(this, s.player.name);
    this.me.x = SPAWN.x; this.me.y = SPAWN.y;
    void this.me.dress(s.player.avatar, this.tones(s));
    const cam = this.cameras.main; cam.setBackgroundColor(INDOORS);
    cam.setZoom(get().settings.zoom).setRoundPixels(true).centerOn(isoX(this.me.x, this.me.y), isoY(this.me.x, this.me.y) - 24);
    this.me.setScaleFor(cam.zoom);
    for (let i = 0; i < 9; i++) this.critters.push({ i: this.add.image(0, 0, i < 5 ? 'butterfly0' : 'firefly').setDepth(i < 5 ? 900 : DEPTH.glow).setTint(i < 5 ? FLUTTER[i] : 0xffffff), x: 6 + hash(i, 1) * 20, y: 6 + hash(i, 2) * 20, a: hash(i, 3) * 6, night: i >= 5 });
    this.herd = new Herd(this, (i, n) => this.reframe(i, n)); this.gnomes = new Gnomes(this, (i, n) => this.reframe(i, n)); this.spirits = new Spirits(this, (i, n) => this.reframe(i, n)); this.kin = new Kin(this, (i, n) => this.reframe(i, n), (x, y) => this.solid(x, y), (x, y) => this.freeNear(x, y)); this.pests = new Critters(this, (i, n) => this.reframe(i, n), (x, y) => this.solid(x, y), (c, p) => void this.ouch(c, p)); this.feast = new FeastView(this, (n, x, y) => this.sprite(n, x, y), (n) => this.atlas.meta[n]?.lights ?? []);
    this.sync(true);
    for (const id of NPC_IDS) { const n = NPCS[id], me = new AvatarSprite(this, n.name); me.setShown(false); me.setScaleFor(cam.zoom); this.folk.set(id, { id, me, pose: npcAt(id, now(), this.farmObjects), on: false, chase: [], mark: this.add.image(0, 0, 'i_talk').setDepth(DEPTH.ui).setOrigin(0.5, 1).setVisible(false), icon: '' }); }
    this.setupInput();
    this.off.push(
      useStore.subscribe((a, b) => {
        if (a.social !== b.social) for (const m of this.mates.values()) m.me.tint(this.isFriend(m.id) ? FRIEND : OTHER);
        if (a.visit !== b.visit && a.state === b.state) this.sync();
        if (a.state !== b.state) { if (a.state && b.state && (a.state.player.avatar !== b.state.player.avatar || a.state.player.life !== b.state.player.life)) void this.me.dress(a.scene?.id === 'wedding' ? bridal(a.state.player.avatar) : a.state.player.avatar, this.tones(a.state)); this.sync(); }
        if (b.scene && !a.scene) this.endScene(b.scene);
        if (a.tool !== b.tool || a.deco !== b.deco || a.breadth !== b.breadth) { this.ghostAt = null; this.jobs = []; this.drawHover(); }
        if (a.selected !== b.selected || a.picked !== b.picked) this.drawHover();
        if ((a.tool === 'deco') !== (b.tool === 'deco')) this.drawGrid();
        if (a.settings.grid !== b.settings.grid) this.drawGrid();
        if (a.settings.zoom !== b.settings.zoom) this.applyZoom();
      }),
      on('gains', (g) => this.showGains(g)), on('center', () => { this.follow = true; }), on('wave', () => this.wave()), on('mood', (m) => { if (this.me.dir > 3 && !get().talk) this.me.dir = 1; this.feel(m.face, m.ms); }),
      on('travel', (a) => void this.travel(a)), on('rejoin', () => void this.rejoin()), on('flush', () => this.report(true)),
      on('join', (p) => { if (!this.moving) this.addMate(p); }), on('leave', (id) => this.dropMate(id)), on('fix', (p) => this.putBack(p)),
      on('moves', (l) => { const t = performance.now(); for (const [id, x, y, dir, anim] of l) this.trace(id, { x, y, dir, anim }, t); }),
      on('look', (m) => { const e = this.mates.get(m.id); if (e) this.wardrobe = this.wardrobe.then(() => e.me.dress(m.avatar)); }), on('peerMood', (m) => this.mates.get(m.id)?.me.feel(m.face, m.ms)),
      on('say', (m) => { const who = m.id === get().state!.player.id ? this.me : this.mates.get(m.id)?.me; if (who) this.say(who, m.text); }),
      on('visit', (id) => this.approach(id, true)), on('site', () => void this.toSite()), on('reel', () => void this.reel()), on('land', (e) => void this.landFish(e)), on('dance', (n) => { this.waltzer = n; this.me.hop = 0; if (n) this.pairUp(n); else for (const f of this.folk.values()) f.me.hop = 0; }), on('kinHearts', (w) => this.kinHearts(w)), on('uproot', (t) => { if (this.check(this.actionAt(t.x, t.y)) !== null) return; this.jobs = this.running ? this.jobs.slice(0, 1) : []; this.path = []; this.enqueue(t.x, t.y); }), on('putDown', () => void this.putDown()), on('tend', (e) => this.tended(e.id, e.how)), on('parcel', () => void (async () => { if (!this.home) await this.travel({ to: 'home' }); if (this.home) this.openParcel(); })()), on('bite', (b) => this.bite(b.ms)), on('play', (p) => { const m = this.mates.get(p.by); if (m) this.showPlay(p, m.me); }), on('act', (m) => { if (m.npc) this.gesture = m.npc; if (m.me && !this.me.busy) void this.me.perform(m.me, 3); }), on('hearts', () => this.hearts()), on('npcMood', (m) => this.folk.get(m.npc)?.me.feel(m.face, m.ms)),
      on('delve', (f) => void this.delve(f)), on('walkTo', (p) => { this.jobs = []; this.seek = null; this.follow = true; this.walkTo(p); }),
      on('shoot', (o) => { const k = this.scale.width / this.game.canvas.clientWidth; this.game.renderer.snapshotArea(o.x * k, o.y * k, o.w * k, o.h * k, (im) => {
        const c = document.createElement('canvas'); c.width = 480; c.height = 360; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(im as HTMLImageElement, 0, 0, 480, 360);
        o.done(c.toDataURL('image/jpeg', 0.86));
      }); }),
    );
    this.events.once('shutdown', () => this.off.forEach((f) => f()));
    this.events.once('destroy', () => this.off.forEach((f) => f()));
    this.drawGrid(); void this.rejoin();
  }

  // ---------- Aufbau ----------
  private makeTextures() {
    const make = (n: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { if (this.textures.exists(n)) return; const c = this.textures.createCanvas(n, w, h)!; f(c.getContext()); c.refresh(); };
    make('blob', 26, 13, (g) => { g.fillStyle = 'rgba(38,32,74,0.35)'; for (let y = 0; y < 13; y++) { const w = Math.round(Math.sqrt(1 - ((y - 6) / 6.5) ** 2) * 13); g.fillRect(13 - w, y, w * 2, 1); } });
    make('glow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,205,120,0.75)'); r.addColorStop(0.4, 'rgba(255,175,90,0.28)'); r.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    make('rain', 2, 9, (g) => { g.fillStyle = 'rgba(190,225,255,0.75)'; g.fillRect(1, 0, 1, 5); g.fillRect(0, 4, 1, 5); });
    make('snow', 3, 3, (g) => { g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(0, 0, 3, 3); g.clearRect(0, 0, 1, 1); g.clearRect(2, 2, 1, 1); });
    make('puff', 9, 9, (g) => { g.fillStyle = '#ece8ee'; g.beginPath(); for (let y = 0; y < 9; y++) { const w = Math.round(Math.sqrt(1 - ((y - 4) / 4.6) ** 2) * 4.5); g.fillRect(4 - w, y, w * 2 + 1, 1); } });
    make('drop', 2, 3, (g) => { g.fillStyle = '#8fd0ee'; g.fillRect(0, 0, 2, 3); });
    make('butterfly0', 7, 5, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 3, 3); g.fillRect(4, 0, 3, 3); g.fillRect(1, 3, 2, 2); g.fillRect(4, 3, 2, 2); g.fillStyle = '#4a3340'; g.fillRect(3, 0, 1, 5); });
    make('butterfly1', 7, 5, (g) => { g.fillStyle = '#fff'; g.fillRect(2, 0, 1, 4); g.fillRect(4, 0, 1, 4); g.fillStyle = '#4a3340'; g.fillRect(3, 0, 1, 5); });
    for (const f of [0, 1]) make(`gull${f}`, 17, 9, (g) => { const px = (c: string, l: number[][]) => { g.fillStyle = c; for (const [x, y, w, h] of l) g.fillRect(x, y, w, h); }; px('#ffffff', f ? [[0, 5, 3, 1], [2, 4, 3, 1], [4, 3, 3, 2], [10, 3, 3, 2], [12, 4, 3, 1], [14, 5, 3, 1], [6, 3, 5, 3]] : [[1, 1, 3, 1], [3, 2, 3, 1], [5, 3, 2, 2], [10, 3, 2, 2], [11, 2, 3, 1], [13, 1, 3, 1], [6, 3, 5, 3]]); px('#8d97a6', f ? [[0, 6, 2, 1], [15, 6, 2, 1]] : [[0, 0, 2, 1], [15, 0, 2, 1]]); px('#f0a03c', [[8, 6, 1, 2]]); });
    make('dot', 3, 3, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 3, 3); }); make('leaf', 5, 4, (g) => { g.fillStyle = '#fff'; g.fillRect(1, 0, 4, 2); g.fillRect(0, 1, 4, 2); g.fillRect(0, 3, 1, 1); });
    make('note', 8, 11, (g) => { for (const [c, d] of [['#4a2c2a', 1], ['#fff', 0]] as const) { g.fillStyle = c; g.fillRect(3 + d, d, 2, 8); g.fillRect(5 + d, 1 + d, 2, 3); g.fillRect(0 + d, 7 + d, 5, 3); } });
    make('zed', 8, 8, (g) => { for (const [c, d] of [['#4a2c2a', 1], ['#fff', 0]] as const) { g.fillStyle = c; g.fillRect(d, d, 7, 2); g.fillRect(4 + d, 2 + d, 2, 1); g.fillRect(2 + d, 3 + d, 2, 1); g.fillRect(1 + d, 4 + d, 2, 1); g.fillRect(d, 5 + d, 7, 2); } });
    make('bubble', 7, 7, (g) => { g.fillStyle = 'rgba(200,235,255,0.9)'; g.fillRect(2, 0, 3, 1); g.fillRect(2, 6, 3, 1); g.fillRect(0, 2, 1, 3); g.fillRect(6, 2, 1, 3); g.fillRect(1, 1, 1, 1); g.fillRect(5, 1, 1, 1); g.fillRect(1, 5, 1, 1); g.fillRect(5, 5, 1, 1); g.fillStyle = 'rgba(230,246,255,0.4)'; g.fillRect(1, 2, 5, 3); g.fillStyle = '#fff'; g.fillRect(2, 2, 1, 1); });
    make('firefly', 5, 5, (g) => { g.fillStyle = 'rgba(230,255,140,0.35)'; g.fillRect(1, 0, 3, 5); g.fillRect(0, 1, 5, 3); g.fillStyle = '#f6ffb8'; g.fillRect(2, 2, 1, 1); });
  }
  private sprite(name: string, x: number, y: number): Img {
    const f = this.atlas.frames[name];
    return this.add.image(x, y, this.sheet(name), name).setOrigin(f[4] / f[2], f[5] / f[3]).setScale(ART);
  }
  /** Maße eines Bildes in Weltpixeln: Breite, Höhe, Ursprung */
  private box(name: string) { const f = this.atlas.frames[name]; return { w: f[2] * ART, h: f[3] * ART, ox: f[4] * ART, oy: f[5] * ART }; }
  private reframe(i: Img, name: string) { const f = this.atlas.frames[name]; i.setFrame(name, true, false).setOrigin(f[4] / f[2], f[5] / f[3]).setScale(ART); }
  /** Gibt die Sammelstelle gerade etwas her? */
  private full(id: string) { return !GATHER.has(id) || nodeState(id, get().state!.player.life.gathered, now()).ready; }
  /** Bildname eines Objekts samt Jahreszeit, Verbindung und Drehung. */
  private frameOf(o: Pick<FarmObject, 'kind' | 'x' | 'y' | 'rot' | 'on' | 'look'>, occ = this.occ): string { return this.painted(this.plainFrame(o, occ), o); }
  /** Gestrichenes bekommt ein eigenes Bild mit getauschten Farben, einmal je Anstrich. */
  private painted(base: string, o: Pick<FarmObject, 'kind' | 'look'>): string {
    const sig = lookSig(o.kind, o.look), f = this.atlas.frames[base]; if (!sig || !f) return base;
    const n = `${base}~${sig}`; if (this.atlas.frames[n]) return n;
    const c = document.createElement('canvas'), [x, y, w, h, ox, oy] = f; c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(this.textures.get(this.sheet(base)).getSourceImage() as HTMLImageElement, x, y, w, h, 0, 0, w, h); repaint(g, w, h, o.kind, o.look);
    this.textures.addCanvas(`paint~${n}`, c)!.add(n, 0, 0, 0, w, h); this.sheets.set(n, `paint~${n}`); this.atlas.frames[n] = [0, 0, w, h, ox, oy]; if (this.atlas.meta[base]) this.atlas.meta[n] = this.atlas.meta[base];
    const sh = this.atlas.frames[`${base}#s`]; if (sh) { const k = this.sheet(`${base}#s`); this.textures.get(k).add(`${n}#s`, 0, sh[0], sh[1], sh[2], sh[3]); this.sheets.set(`${n}#s`, k); this.atlas.frames[`${n}#s`] = sh; }
    return n;
  }
  private plainFrame(o: Pick<FarmObject, 'kind' | 'x' | 'y' | 'rot' | 'on'>, occ = this.occ): string {
    const k = TWIN[o.kind] ?? o.kind, s = this.season, def = objectDef(k);
    if (isPrize(k) || k === 'trader_cart' || k === 'museum') return k; if (k === 'glowcap') return `${k}.${hash(o.x, o.y, 6) > 0.5 ? 1 : 0}`; if (k === 'mine_rock') return `${k}.${this.vein}.${hash(o.x, o.y, 6) > 0.5 ? 1 : 0}`; if (['mine_ore', 'mine_silver', 'mine_crystal', 'mine_star', 'mine_spike'].includes(k)) return `${k}.${this.vein}`; if (k === 'mine_chest') return o.on ? `${k}.open` : k;
    if (k === 'tallgrass') return `${k}.${s}.${hash(o.x, o.y, 6) > 0.5 ? 1 : 0}${this.regrow(o as FarmObject) ? '.cut' : ''}`;
    if (k === 'kettle') return feastAt(now())?.def.kind === 'pot' ? 'kettle.on' : k;
    if (this.regrow(o as FarmObject)) return k === 'rock' ? `boulder.${s === 'winter' ? 'winter' : 'spring'}.empty` : `old_stump.${s === 'winter' ? 'winter' : 'spring'}.${hash(o.x, o.y, 6) > 0.5 ? 1 : 0}`;
    if (def.category === 'home') return `${k}.${o.rot % (def.rots ?? 1)}${o.on ? '.on0' : ''}`;
    if (k === 'pine') return `pine.${s === 'winter' ? 'winter' : 'spring'}.0`;
    const own = this.home ? get().state!.player.life : null, id = (o as FarmObject).id;
    if (own && id && id in own.sites && (def.needs || k === 'observatory')) { const [a, b] = footprint(k, o.rot); return `site.${a}x${b}`; }
    if (k === 'observatory') return `observatory.${o.rot}`; if (isHome(k)) return stallFrame(o);
    const sprout = seedlingOf(k); if (sprout) { const day = own?.trees[id]; return `${k}.${day !== undefined && dayIndexOf(now()) - day >= sprout.days / 2 ? 1 : 0}`; }
    const fruit = FRUIT_TREES[k]; if (fruit) return `${fruit.look}.${s}${own ? (hasFruit(get().state!, o as FarmObject, now()) ? '' : '.empty') : s === fruit.season ? '' : '.empty'}`;
    if (SWAY.has(k)) return `${k}.${s}.0`;
    if (SEASONAL.has(k)) return `${k}.${s}`;
    const cold = s === 'winter' ? 'winter' : 'spring';
    if (k === 'cliff' || k === 'mine') return `${k}.${cold}`;
    if (k === 'fest_stall') return `${k}.${s}`;
    if (k === 'glasshouse') return `${k}.${glassLook(get().state!.player)}`;
    if (k === 'fest_center') return `${k}.${s}${festAt(now()) ? '' : '.empty'}`;
    if (PLAIN.has(k)) return `${k}${this.full((o as FarmObject).id) ? '' : '.empty'}`;
    if (isNode(k)) { const id = (o as FarmObject).id, full = this.full(id); return k === 'find' ? `find.${s}` : `${k}.${BY_SEASON.has(k) ? s : cold}${full ? '' : '.empty'}`; }
    if (isWild(k)) return `${k}.${k === 'weeds' || k === 'bramble' ? s : cold}.${hash(o.x, o.y, 6) > 0.5 ? 1 : 0}`;
    if (k === 'rock') return s === 'winter' ? 'rock.winter' : 'rock.spring';
    if (k === 'water' || k === 'lawn') return k;
    if (k === 'lily') return s === 'winter' ? 'lily.winter' : `lily.${hash(o.x, o.y, 5) > 0.5 ? 1 : 0}`;
    if (k === 'hedge') return `hedge.${s === 'summer' ? 'spring' : s}.${connections(occ, o)}`;
    if (k === 'flower_cart') return `${k}.${s}.${o.rot % 2}`;
    if (k === 'soil_earth') return `${k}.${s === 'winter' ? 'winter.' : ''}${connections(occ, o)}`;
    if (isFlat(k) || k === 'fence' || k === 'wall_stone') return `${k}.${connections(occ, o) | (k.startsWith('path_') ? this.roads(o) : 0)}`;
    if (k === 'gate') return connections(occ, o) & 5 ? 'gate.y' : 'gate.x';
    return ['bench', 'swing', 'picnic'].includes(k) ? `${k}.${o.rot % 2}` : k;
  }
  /** Zerlegt große Objekte in 8 Bildpunkte breite Streifen mit eigener Tiefe. So stimmt die Verdeckung an jeder Hauskante. */
  private strips(name: string, o: { x: number; y: number }, w: number, h: number): Img[] {
    const cx = o.x + w / 2, cy = o.y + h / 2, sx = isoX(cx, cy), sy = isoY(cx, cy);
    if (w === 1 && h === 1) return [this.sprite(name, sx, sy).setDepth(cx + cy)];
    const [fx, fy, fw, fh, ox, oy] = this.atlas.frames[name], sheet = this.sheet(name), t = this.textures.get(sheet), out: Img[] = [];
    for (let a = -Math.ceil(ox / 8) * 8; a < fw - ox; a += 8) {
      const l = Math.max(0, a + ox), r = Math.min(fw, a + 8 + ox);
      if (r <= l) continue;
      const n = `${name}|${a}`;
      if (!t.has(n)) t.add(n, 0, fx + l, fy, r - l, fh);
      const c = Math.max(-h + 0.05, Math.min(w - 0.05, (a + 4) / 16 + (w - h) / 2)), back = Math.abs(c), front = 2 * Math.min(w, h + c) - c;
      out.push(this.add.image(sx + (l - ox) * ART, sy - oy * ART, sheet, n).setOrigin(0).setScale(ART).setDepth(o.x + o.y + (front + back) / 2));
    }
    return out;
  }
  private buildForest() {
    for (const i of [...this.scenery, ...this.forestShadows, ...this.forest.map((f) => f.img)]) i.destroy();
    this.scenery = []; this.forest = []; this.forestShadows = []; this.waves = [];
    const { area } = this, dy = area === 'village' ? LAKE_DY : 0, still = (i: Img) => { this.scenery.push(i); }, lake = area === 'lake', inside = this.roomy; this.land = this.occ.land;
    this.grass.setVisible(!this.covered); this.cameras.main?.setBackgroundColor(area === 'mine' ? 0x14101f : INDOORS); if (area === 'mine') { this.pond.setVisible(false); this.buildCave(still); return; } if (inside) { this.pond.setVisible(false); this.buildRooms(still); return; }
    const gulls = area === 'sea' || area === 'beach'; this.critters.slice(0, 5).forEach((c, k) => c.i.setTint(gulls ? 0xffffff : FLUTTER[k]));
    if (gulls) {
      const wave = (kind: 'sea' | 'shore', x: number, y: number, ox: number) => { const i = this.add.image(isoX(x, y), isoY(x, y), `${kind}_0`).setDepth(DEPTH.grass + 1); i.setOrigin(ox / i.width, 0); this.waves.push({ i, kind, x, y }); this.scenery.push(i); };
      for (let x = -32; x < 64; x += SEA_TILE) for (let y = area === 'sea' ? -32 : SHORE_END; y < 64; y += SEA_TILE) wave('sea', x, y, SEA_TILE * 32);
      if (area === 'beach') for (let x = -2 * SHORE; x < 4 * SHORE; x += SHORE) wave('shore', x, SHORE_TOP, (SHORE_END - SHORE_TOP) * 32);
    }
    this.pond.setVisible(lake || area === 'village').setPosition(lake ? isoX(16.5, 17.5) : isoX(24, 22 + dy), lake ? isoY(16.5, 17.5) : isoY(24, 22 + dy)); this.paintWater(0);
    if (area === 'sea') return;
    const R = 12, W = this.wide, T = this.tall, farm = area === 'farm', wood = (x: number, y: number) => terrainAt(x, y, area, this.land) !== 'grass', lo = -R, seed = { farm: 21, village: 22, forest: 23, lake: 24, quarry: 25, fair: 26, orchard: 27, beach: 28 }[area as 'farm' | PublicArea];
    const woods: ObjectKind[] = { forest: ['pine', 'oak', 'pine', 'oak', 'birch', 'pine', 'bush'], lake: ['birch', 'pine', 'birch', 'oak', 'bush', 'birch'], quarry: ['pine', 'pine', 'rock', 'birch', 'pine', 'rock'], orchard: ['birch', 'oak', 'bush', 'birch', 'hydrangea', 'oak'] }[area as string] as ObjectKind[] ?? ['oak', 'pine', 'birch', 'pine', 'oak', 'apple', 'bush'];
    for (let x = lo; x < W + R; x++) for (let y = lo; y < T + R; y++) {
      if ((farm ? !wood(x, y) : x >= BORDER && x < W - BORDER && y >= BORDER && y < SIZE - BORDER) || exitAt(x, y, area, 1) || this.occ.has(key(x, y))) continue;
      const h = hash(x, y, seed), near = farm ? !wood(x - 1, y) || !wood(x, y - 1) || !wood(x - 1, y - 1) : (x === W - BORDER && y >= BORDER - 1 && y < SIZE - 2) || (y === SIZE - BORDER && x >= BORDER - 1 && x < W - 2) || /* freier Blick aufs Glashaus */ (area === 'village' && x >= SIZE - BORDER && y > 9 && y < 18), px = x + 0.3 + hash(x, y, 1) * 0.4, py = y + 0.3 + hash(x, y, 2) * 0.4;
      const sand = area === 'beach' && py > duneY(px) - 0.5;
      if (h > (sand ? 0.3 : near ? 0.75 : 0.5) || (area === 'beach' && py > shoreY(px) - 1.2)) continue;
      const kinds: ObjectKind[] = sand ? ['palm', 'palm', 'rock', 'palm', 'bush'] : near ? ['bush', 'bush', 'hydrangea', 'flowers_yellow', 'rock'] : woods;
      const kind = kinds[Math.floor(hash(x, y, 3) * kinds.length)], name = this.frameOf({ kind, x, y, rot: 0 });
      this.forestShadows.push(this.sprite(`${name}#s`, isoX(px, py), isoY(px, py)).setDepth(DEPTH.shadow));
      this.forest.push({ img: this.sprite(name, isoX(px, py), isoY(px, py)).setDepth(px + py), name: kind, seed: Math.floor(h * 1000) });
    }
    for (const e of EXITS[area]) for (let i = -18; i < BORDER; i++) { const v = e.side === 'n' || e.side === 'w' ? i : SIZE - 1 - i, up = e.side === 'n' || e.side === 's', x = up ? e.at : v, y = up ? v : e.at; still(this.sprite(up ? 'path_dirt.5' : 'path_dirt.10', isoX(x, y), isoY(x, y)).setDepth(DEPTH.path)); }
    if (lake) {
      BIG_LAKE.forEach(([cx, cy, rx, ry], k) => { for (let i = 0; i < 22; i++) { const a = i * 0.2856 + hash(i, k, 4) * 0.2, x = cx + Math.cos(a) * rx * 0.97, y = cy + Math.sin(a) * ry * 0.97, [ox, oy, px, py] = BIG_LAKE[1 - k]; if (hash(i, k, 5) > 0.62 || ((x - ox) / px) ** 2 + ((y - oy) / py) ** 2 < 1.1 || (Math.abs(y - 17.5) < 1.6 && x < 15) || (Math.abs(x - 18.5) < 1.6 && y < 12)) continue; still(this.sprite('reeds', isoX(x, y), isoY(x, y)).setDepth(x + y)); } });
      if (this.season !== 'winter') for (const [x, y, n] of [[20.5, 11.5, 'lily.1'], [22, 12.6, 'lily.0'], [23.6, 19.5, 'lily.1'], [10.8, 22.6, 'lily.0'], [12.2, 23.8, 'lily.1'], [14.2, 12.4, 'lily.0'], [19.6, 21.4, 'lily.1']] as const) still(this.sprite(n, isoX(x, y), isoY(x, y)).setDepth(DEPTH.pond + 1));
    }
    if (area !== 'village') return;
    if (this.season !== 'winter') for (const [x, y, n] of [[23.2, 20.4, 'lily.1'], [25.6, 21.9, 'lily.0'], [22.1, 23.9, 'lily.1'], [24.8, 19.2, 'lily.0']] as const) still(this.sprite(n, isoX(x, y + dy), isoY(x, y + dy)).setDepth(DEPTH.pond + 1));
    for (const [x, y] of [[21.0, 21.2], [26.9, 19.2], [23.4, 17.75], [20.2, 24.6], [27.3, 22.6]]) still(this.sprite('reeds', isoX(x, y + dy), isoY(x, y + dy)).setDepth(x + y + dy));
  }

  /** Fußboden, Tapeten und Zwischenwände des Hauses. */
  private buildRooms(still: (i: Img) => void) {
    const plan = planOf(this.occ.land), h = this.rooms, at = (x: number, y: number) => `${x},${y}`, tall = new Set(plan.walls.filter((w) => !w.low).map((w) => `${w.x},${w.y},${w.side}`)), any = new Set(plan.walls.map((w) => `${w.x},${w.y},${w.side}`));
    this.houseSig = this.roomSig();
    const edge = this.add.graphics().setDepth(DEPTH.path - 1), side = (a: Pt, b: Pt, c: number) => { const p = [a, b].map((q) => ({ x: isoX(q.x, q.y), y: isoY(q.x, q.y) })); edge.fillStyle(c).fillPoints([p[0], p[1], { x: p[1].x, y: p[1].y + 7 }, { x: p[0].x, y: p[0].y + 7 }].map((q) => new Phaser.Math.Vector2(q.x, q.y)), true); };
    this.scenery.push(edge as unknown as Img);
    for (const k of plan.floor) {
      const [x, y] = k.split(',').map(Number); still(this.sprite(`floor.${lookOf(h, roomNear(x, y)).floor}.${(x & 1) + (y & 1) * 2}`, isoX(x, y), isoY(x, y)).setDepth(DEPTH.path));
      if (!plan.floor.has(at(x, y + 1))) side({ x, y: y + 1 }, { x: x + 1, y: y + 1 }, 0x8a5f42);
      if (!plan.floor.has(at(x + 1, y))) side({ x: x + 1, y }, { x: x + 1, y: y + 1 }, 0x6b4630);
    }
    for (const w of plan.walls) {
      const sx = isoX(w.x + 0.5, w.y + 0.5), sy = isoY(w.x + 0.5, w.y + 0.5), n = `wall.${lookOf(h, roomNear(w.x, w.y)).wall}.${w.side}${w.low ? '.low' : ''}`, next = `${w.x + (w.side ? 0 : 1)},${w.y + (w.side ? 1 : 0)},${w.side}`;
      still(this.sprite(n, sx, sy).setDepth(w.x + w.y - 1)); if (!(w.low ? any : tall).has(next)) still(this.sprite(`${n}.end`, sx, sy).setDepth(w.x + w.y - 1));
    }
    for (const [k, m] of plan.inner) { const [x, y] = k.split(',').map(Number); still(this.sprite(`inner.${m || 5}`, isoX(x + 0.5, y + 0.5), isoY(x + 0.5, y + 0.5)).setDepth(x + y + 1)); }
    const { x, y } = HOUSE_EXIT; still(this.sprite('doormat', isoX(x + 0.5, y - 0.5), isoY(x + 0.5, y - 0.5)).setDepth(DEPTH.soil)); still(this.sprite('doorstep', isoX(x + 0.5, y + 0.5), isoY(x + 0.5, y + 0.5)).setDepth(DEPTH.soil));
  }
  /** Boden und Felswände der Mine. Vorn bleibt der Fels niedrig, damit man alles sieht. */
  private buildCave(still: (i: Img) => void) {
    const { floor } = caveOf(this.occ.land), t = this.vein, on = (x: number, y: number) => floor.has(key(x, y)), seen = new Set<string>();
    for (const k of floor) {
      const [x, y] = k.split(',').map(Number); still(this.sprite(`cave.${t}.floor.${Math.floor(hash(x, y, 31) * 4)}`, isoX(x + 0.5, y + 0.5), isoY(x + 0.5, y + 0.5)).setDepth(DEPTH.path));
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) seen.add(key(x + i, y + j));
    }
    for (const k of seen) {
      if (floor.has(k)) continue; const [x, y] = k.split(',').map(Number), front = [[-1, 0], [0, -1], [-1, -1], [-2, 0], [0, -2], [-2, -1], [-1, -2], [-2, -2]].some(([a, b]) => on(x + a, y + b));
      still(this.sprite(`cave.${t}.${front ? 'low' : 'wall'}.${Math.floor(hash(x, y, 32) * 4)}`, isoX(x + 0.5, y + 0.5), isoY(x + 0.5, y + 0.5)).setDepth(x + y + 1));
    }
  }
  private roomSig() { const h = this.rooms; return JSON.stringify([h.rooms, h.look]); }

  private paintWater(f: number) { for (const w of this.waves) w.i.setTexture(`${w.kind}_${f % 4}`); this.reframe(this.pond, `${this.area === 'lake' ? 'lake' : 'pond'}.${this.season === 'winter' ? 'ice' : f % 4}`); for (const w of this.water) this.reframe(w.i, `${w.n}.${this.season === 'winter' ? 4 : f % 4}`); }
  /** Setzt das Wasser der Farm neu, sobald sich seine Form ändert. */
  private fillWater() {
    const wet = new Set<string>(); if (this.area === 'farm') for (const [k, o] of this.occ.ground) if (o.kind === 'water') wet.add(k);
    const sig = [...wet].sort().join(' '); if (sig === this.waterSig) return; this.waterSig = sig; this.water.forEach((w) => w.i.destroy()); this.water = [];
    const spots = new Set<string>(); for (const k of wet) { const [x, y] = k.split(',').map(Number); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) spots.add(key(x + a, y + b)); }
    for (const k of spots) {
      const [x, y] = k.split(',').map(Number), on = (a: number, b: number, bit: number) => (wet.has(key(x + a, y + b)) ? bit : 0), n = `w.${on(-1, -1, 1) | on(0, -1, 2) | on(0, 0, 4) | on(-1, 0, 8)}.${(x & 3) + (y & 3) * 4}`;
      // Hintere Kacheln liegen oben, damit ihre Uferkante sichtbar bleibt
      this.water.push({ n, i: this.sprite(`${n}.${this.season === 'winter' ? 4 : 0}`, isoX(x - 0.5, y - 0.5), isoY(x - 0.5, y - 0.5)).setDepth(DEPTH.pond - (x + y) / 1000) });
    }
  }

  // ---------- Zustand -> Bild ----------
  private sync(all = false) {
    const s = get().state;
    if (!s || (this.sinking && !all && this.area === 'mine')) return;
    const fresh = all || this.last.season !== this.season;
    const { objects, plots, animals } = this, moved = fresh || objects !== this.last.objects || Object.keys(plots).length !== Object.keys((this.last.plots ?? {}) as object).length;
    if (this.roomy && this.roomSig() !== this.houseSig) { this.occ = this.occOf(objects); this.buildForest(); this.drawGrid(); }
    // Sammelstellen und Festschmuck ändern sich auch ohne neue Objekte
    const nodes = this.nodeSig(), stale = nodes !== this.nodes; this.nodes = nodes;
    if (fresh || stale || objects !== this.last.objects) this.syncObjects(objects);
    if (fresh || plots !== this.last.plots) this.syncPlots(plots);
    if (moved || animals !== this.last.animals) this.herd.sync(animals, objects, this.occ, plots);
    if (moved) this.gnomes.sync(objects, this.occ, plots, this.home);
    this.last = { objects, plots, animals, season: this.season }; this.markWorks();
    this.drawHover();
  }
  private nodeSig() { const l = get().state!.player.life; return this.area === 'farm' ? `${dayIndexOf(now())}${Object.keys(l.sites).join()}:${Object.values(l.trees).join()}` : this.area === 'in_museum' ? get().state!.player.life.museum.join() : this.covered ? '' : `${glassLook(get().state!.player)}${!!festAt(now())}${feastAt(now())?.key ?? ''}${Object.values(this.objects).filter((o) => isNode(o.kind) && this.full(o.id)).map((o) => o.id).join()}${dayIndexOf(now())}${Object.keys(get().state!.player.life.cut).join()}`; }
  private syncObjects(objects: Record<string, FarmObject>) {
    this.occ = this.occOf(objects);
    if (this.occ.land !== this.land) { this.buildForest(); this.drawGrid(); }
    this.fillWater();
    const kill = (v: View) => [...v.imgs, ...v.glows, ...(v.shadow ? [v.shadow] : []), ...(v.mark ? [v.mark] : [])].forEach((i) => i.destroy());
    for (const [id, v] of this.views) if (!objects[id]) { kill(v); this.views.delete(id); }
    for (const o of Object.values(objects)) {
      if (o.kind === 'water') continue;
      const name = this.frameOf(o), hidden = o.kind === 'find' && !this.full(o.id), shown = this.area === 'in_museum' && o.kind === 'vitrine' ? EXHIBITS[VITRINES.indexOf(o.id)]?.items.map((i) => get().state!.player.life.museum.includes(i) ? i : null) ?? [] : [], sig = `${name}:${o.x}:${o.y}:${hidden}${shown.join()}`, old = this.views.get(o.id);
      if (old?.sig === sig) { old.obj = o; continue; }
      if (old) kill(old);
      const [w, h] = footprint(o.kind, o.rot), sx = isoX(o.x + w / 2, o.y + h / 2), sy = isoY(o.x + w / 2, o.y + h / 2);
      const v: View = { sig, obj: o, imgs: [], glows: [], seed: Math.floor(hash(o.x, o.y) * 100), tall: o.kind !== 'ship' && layerOf(o.kind) === 'floor' && this.box(name).oy > 55, markY: sy - this.box(name).oy - 2, busy: false };
      if (layerOf(o.kind) !== 'floor') v.imgs = [this.sprite(name, sx, sy).setDepth(layerOf(o.kind) === 'rug' ? DEPTH.soil + 1 : o.x + o.y + 0.02)];
      else if (isFlat(o.kind)) v.imgs = [this.sprite(name, isoX(o.x, o.y), isoY(o.x, o.y)).setDepth(o.kind === 'bridge' ? DEPTH.path + (o.x + o.y) / 1000 : isGround(o.kind) ? DEPTH.path - 1 : DEPTH.path)];
      else {
        v.imgs = this.strips(name, o, w, h);
        if (o.on && this.atlas.frames[name.replace('.on0', '.on1')]) { const other = name.replace('.on0', '.on1'); this.strips(other, o, w, h).forEach((i) => i.destroy()); const own = v.imgs.map((i) => i.frame.name); v.flick = [own, own.map((n) => n.replace('.on0', '.on1'))]; }
        if (o.kind === 'mill') { v.sails = this.sprite('sails.0', sx, sy).setDepth(o.x + o.y + 2.05); v.imgs.push(v.sails); }
        if (isWork(o.kind)) v.mark = this.add.image(sx, v.markY, 'i_flour').setOrigin(0.5, 1).setDepth(DEPTH.ui).setVisible(false);
        shown.forEach((i, n) => { if (!i) return; const d = (n - 1) * 0.52, [a, b] = o.rot % 2 ? [0, d] : [d, 0]; v.imgs.push(this.add.image(isoX(o.x + w / 2 + a, o.y + h / 2 + b), isoY(o.x + w / 2 + a, o.y + h / 2 + b) - 15, `i_${i}`).setOrigin(0.5, 1).setScale(0.42).setDepth(o.x + o.y + 2 + n / 100)); });
        if (o.kind === 'ship') v.imgs.forEach((i) => i.setDepth(DEPTH.path));
        if (o.kind === 'lily') v.imgs[0].setDepth(DEPTH.path);
        if (o.kind === 'jetty') v.imgs[0].setDepth(DEPTH.path + 1);
        if (this.atlas.frames[`${name}#s`]) v.shadow = this.sprite(`${name}#s`, sx, sy).setDepth(DEPTH.shadow);
        const tree = TWIN[o.kind] ?? o.kind; if (SWAY.has(tree) && name.startsWith(tree) && (this.season !== 'winter' || tree === 'pine')) v.sway = name.slice(0, -1);
        for (const [lx, ly, r] of this.atlas.meta[name]?.lights ?? []) v.glows.push(this.add.image(sx + lx, sy + ly, 'glow').setScale(r / 64).setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD).setAlpha(this.dark));
      }
      if (hidden) [...v.imgs, ...v.glows, ...(v.shadow ? [v.shadow] : [])].forEach((i) => i.setAlpha(0).setVisible(false));
      this.views.set(o.id, v);
      // Am Bauplatz hat sich gerade etwas getan
      if (old && o.kind === 'glasshouse' && !this.moving) { this.burst('dust', v, 26); this.burst(name.endsWith('done') ? 'hearts' : 'sparks', v, 12); }
    }
    if (this.me && !this.seat && !this.moving) this.unstick();
  }
  /** Läuft die Arbeit, raucht der Schornstein und dreht sich die Mühle. Über Fertigem steht die Ware. */
  private markWorks() {
    const t = farmNow(), works = this.works, own = this.home;
    for (const [id, v] of this.views) {
      if (!v.mark) continue;
      const l = jobsAt(works, id), done = own && l.find((j) => j.end <= t); v.busy = l.some((j) => j.start <= t && j.end > t);
      v.mark.setVisible(!!done); if (done) v.mark.setTexture(`i_${recipe(done.recipe).makes}`);
    }
  }
  private syncPlots(plots: Record<string, Plot>) {
    const t = farmNow();
    for (const [k, v] of this.plotViews) if (!plots[k]) { v.soil.destroy(); v.crop?.destroy(); v.shadow?.destroy(); this.plotViews.delete(k); }
    for (const [k, p] of Object.entries(plots)) {
      const wet = isWet(p, t), stage = p.crop ? stageOf(p, t) : -1, dead = isDead(p, t), sig = `${wet}:${p.crop}:${stage}:${dead}`, sx = isoX(p.x + 0.5, p.y + 0.5), sy = isoY(p.x + 0.5, p.y + 0.5);
      let v = this.plotViews.get(k);
      if (v?.sig === sig) continue;
      if (!v) { v = { sig: '', soil: this.sprite('soil.dry', sx, sy).setDepth(DEPTH.soil + (p.x + p.y) / 100), base: '', sway: false }; this.plotViews.set(k, v); }
      this.reframe(v.soil, wet ? 'soil.wet' : 'soil.dry');
      const base = p.crop ? `${p.crop}.${stage}.` : '';
      if (base !== v.base) {
        const grew = !!v.base && !!base; v.crop?.destroy(); v.shadow?.destroy(); v.crop = v.shadow = undefined;
        if (base) {
          v.crop = this.sprite(`${base}0`, sx, sy).setDepth(p.x + p.y + 1); v.shadow = this.sprite(`${base}0#s`, sx, sy).setDepth(DEPTH.shadow);
          if (grew) this.tweens.add({ targets: v.crop, scaleY: { from: 0.7 * ART, to: ART }, duration: 260, ease: 'Back.out' });
        }
        v.base = base; v.sway = stage > 1 && !dead;
      }
      if (v.crop) { if (dead) v.crop.setTint(0xa5825a); else v.crop.clearTint(); }
      v.sig = sig;
    }
  }
  private setSeason(s: Season) {
    this.season = s; this.grass.setTexture(`grass_${s}`);
    this.forest.forEach((f, i) => { const n = this.frameOf({ kind: f.name as ObjectKind, x: 0, y: 0, rot: 0 }); this.reframe(f.img, n); this.reframe(this.forestShadows[i], `${n}#s`); });
    this.sync();
  }

  // ---------- Schleife ----------
  update(_t: number, dms: number) {
    const dt = Math.min(dms, 60) / 1000, cam = this.cameras.main;
    if (!this.moving) { this.move(dt); this.work(); this.checkGate(); } this.fishing(); this.me.update(dms); this.moveFolk(dms, dt); this.moveMates(dms); if (!this.moving) { this.seekNpc(); this.seekScene(); this.lure(); if (get().intro === 'farm' && !this.greeting) void this.greet(); }
    this.herd.update(dms, farmNow(), this.home, cam.zoom); this.gnomes.update(dms, now(), this.area, this.home, this.me); this.pests.update(dms, this.area, this.me, this.moving || !!get().panel || !!get().phone || !!get().talk || !!get().sleep); this.hunt(); this.kin.update(dms, { area: this.area, key: `${this.area}:${get().visit?.id ?? ''}`, home: this.home, inside: inMyHouse(get()), me: this.me, seated: !!this.seat, still: !!this.line || !!get().scene, objects: this.objects, door: this.area === 'farm' ? farmGround(this.objects).door : null }); this.spirits.update(dms, now(), this.area, this.me, cam.zoom); this.feast.update(dms, now(), this.area, this.home, this.dark, cam.zoom); this.band();
    for (const v of this.views.values()) { if (v.sails && v.busy) this.reframe(v.sails, `sails.${Math.floor(this.time.now / 95) % 6}`); if (v.mark?.visible) v.mark.setScale(cam.zoom > 2 ? 2 / cam.zoom : 1).setY(v.markY - Math.abs(Math.sin(this.time.now / 380 + v.seed)) * 4); }
    if ((this.sendTimer += dms) >= 100) { this.sendTimer = 0; this.report(); }
    avatarPos.x = this.me.x; avatarPos.y = this.me.y; this.showHeld(); if (get().beast && this.path.length) set({ beast: null }); if (get().kin && this.path.length) set({ kin: null });
    const bed = !!this.seat && this.objects[this.seatId!]?.kind !== undefined && objectDef(this.objects[this.seatId!].kind).use === 'sleep';
    if (bed !== get().bed) set({ bed, sleep: null });
    if (this.follow) {
      const v = cam.midPoint, tx = isoX(this.me.x, this.me.y), ty = isoY(this.me.x, this.me.y) - 24 + ((get().talk || get().scene ? (get().scene ? 0.09 : 0.16) : this.area === 'house' && get().tool !== 'hand' ? 0.11 : 0) * cam.height) / cam.zoom, k = 1 - Math.exp(-dt * 7);
      cam.centerOn(v.x + (tx - v.x) * k, v.y + (ty - v.y) * k);
    }
    if ((this.frameTimer += dms) > 420) {
      this.frameTimer = 0; const f = Math.floor(this.time.now / 420);
      const still = this.season === 'winter';
      for (const e of this.forest) if (SWAY.has(e.name as ObjectKind) && (!still || e.name === 'pine')) this.reframe(e.img, `${e.name}.${e.name === 'pine' && !still ? 'spring' : this.season}.${(f + e.seed) % 4}`);
      for (const v of this.views.values()) if (v.sway) this.reframe(v.imgs[0], `${v.sway}${(f + v.seed) % 4}`);
      for (const [, v] of this.plotViews) if (v.sway && v.crop) this.reframe(v.crop, `${v.base}${f % 2}`);
      for (const v of this.views.values()) if (v.flick) v.imgs.forEach((i, n) => i.setFrame(v.flick![f % 2][n], true, false));
      if (!this.covered) this.paintWater(f);
    }
    // Wer schläft oder badet, träumt und blubbert weiter
    if (this.roomy && Math.floor(this.time.now / 420) % 5 === 0) for (const w of [this.me, ...[...this.mates.values()].map((m) => m.me)]) if (w.half) { const o = this.occ.get(key(Math.floor(w.x), Math.floor(w.y))), v = o && this.views.get(o.id); if (v) this.burst(objectDef(o.kind).use === 'bath' ? 'bubbles' : 'zzz', v, 1); }
    // Das Grammofon spielt für alle im Zimmer
    if (this.roomy && this.time.now > this.barAt && Object.values(this.objects).some((o) => o.kind === 'gramophone' && o.on)) { this.barAt = this.time.now + BAR_MS; waltz(this.bar++); for (const v of this.views.values()) if (v.obj.kind === 'gramophone' && v.obj.on) this.burst('notes', v, 1); }
    if ((this.slowTimer += dms) > 500) { this.slowTimer = 0; this.slow(); }
    for (const v of this.views.values()) if (v.tall) {
      const f = this.box(v.sig.split(':')[0]), [w, h] = footprint(v.obj.kind, v.obj.rot), dx = isoX(this.me.x, this.me.y) - isoX(v.obj.x + w / 2, v.obj.y + h / 2) + f.ox, dy = isoY(this.me.x, this.me.y) - 20 - isoY(v.obj.x + w / 2, v.obj.y + h / 2) + f.oy;
      const hide = this.seatId !== v.obj.id && this.me.x + this.me.y < v.obj.x + v.obj.y + (w + h) / 2 && dx > 4 && dx < f.w - 4 && dy > 0 && dy < f.h, a = hide ? 0.45 : 1;
      if (Math.abs(v.imgs[0].alpha - a) > 0.01) v.imgs.forEach((i) => i.setAlpha(i.alpha + (a - i.alpha) * Math.min(1, dt * 9)));
    }
    // Beim Angeln treibt der Kutter nur
    if (this.area === 'sea') { this.drift = (this.drift + dt * CRUISE * (this.line ? 0.15 : 1)) % SEA_TILE; const d = Math.round(this.drift * 16); for (const w of this.waves) w.i.setPosition(isoX(w.x, w.y) - d * 2, isoY(w.x, w.y) - d); }
    music(this.area, now(), this.time.now < this.barAt + 1500 || !!this.waltzer || !!get().sleep || get().panel === 'pot'); this.ambience(dms, dt); if (this.torch.visible) this.torch.setPosition(isoX(this.me.x, this.me.y), isoY(this.me.x, this.me.y) - 24).setScale(4.4 + Math.sin(this.time.now / 260) * 0.08);
    this.queueMark.clear();
    for (const j of this.jobs) if (j.mark) this.diamond(this.queueMark, j.mark.x, j.mark.y, 1, 1, 0xfff0a8, 0.8, 0.12);
  }
  /** Alles, was sich nur langsam ändert: Reife, Tageszeit, Wetter, Jahreszeit. */
  private slow() {
    const s = get().state, t = now(), g = gameTime(t);
    if (!s) return;
    if (g.season !== this.season) this.setSeason(g.season);
    this.dawn(); this.syncPlots(this.plots); if (this.nodeSig() !== this.nodes) this.sync(); this.setStage(s, t); this.markFolk(s); this.markWorks();
    const w = weatherOf(g.dayIndex);
    if (w !== this.weather) this.setWeather(w);
    const c = g.clock, day = [255, 255, 255], ev = [255, 206, 168], ni = [104, 116, 196], mo = [255, 226, 214], stops: [number, number[]][] = [[0, ni], [4.5, ni], [6, mo], [8, day], [17, day], [19.5, ev], [21.5, ni], [24, ni]];
    let i = 1; while (stops[i][0] < c) i++;
    const [a, A] = stops[i - 1], [b, B] = stops[i], k = (c - a) / (b - a), inside = this.roomy, dim = inside ? 1 : w === 'sun' ? 1 : w === 'rain' ? 0.84 : 0.93, col = A.map((v, j) => Math.round((v + (B[j] - v) * k) * (j === 2 ? Math.min(1, dim * 1.06) : dim))).map((v, j) => (inside ? Math.round(v + ([255, 246, 232][j] - v) * 0.5) : v));
    const pit = this.area === 'mine'; if (pit) col.splice(0, 3, ...[[150, 132, 150], [142, 132, 190], [120, 150, 158], [128, 126, 196]][this.vein]);
    this.night.setFillStyle(Phaser.Display.Color.GetColor(col[0], col[1], col[2])); this.torch.setVisible(pit);
    this.dark = Math.max(0, Math.min(1, (225 - (A[0] + (B[0] - A[0]) * k)) / 90));
    for (const v of this.views.values()) if (v.obj.kind !== 'find' || this.full(v.obj.id)) for (const l of v.glows) l.setAlpha(pit ? 0.42 : inside ? 0.25 + this.dark * 0.6 : this.dark).setVisible(inside || pit || this.dark > 0.02);
    this.updateTip();
  }
  private setWeather(w: Weather) {
    this.weather = w; this.drops.forEach((d) => d.i.destroy()); this.drops = [];
    if (w === 'rain' || w === 'snow') for (let i = 0; i < (w === 'rain' ? 170 : 130); i++) this.drops.push({ i: this.add.image(0, 0, w).setDepth(DEPTH.weather), x: Math.random(), y: Math.random(), v: 0.7 + Math.random() * 0.6 });
  }
  private ambience(dms: number, dt: number) {
    const v = this.cameras.main.worldView, rain = this.weather === 'rain', inside = this.covered;
    for (const d of this.drops) {
      d.i.setVisible(!inside); if (inside) continue;
      d.y += (dt * d.v * (rain ? 620 : 42)) / v.height; d.x += (dt * (rain ? -130 : Math.sin(this.time.now / 900 + d.v * 40) * 22)) / v.width;
      d.x -= Math.floor(d.x); d.y -= Math.floor(d.y);
      d.i.setPosition(Math.round(v.x + d.x * v.width), Math.round(v.y + d.y * v.height));
    }
    const gulls = this.area === 'sea' || this.area === 'beach', flutter = !inside && (gulls || this.season !== 'winter') && !rain;
    for (const c of this.critters) {
      c.a += (Math.random() - 0.5) * 5 * dt; const sp = c.night ? 0.35 : gulls ? 2.4 : 0.9;
      c.x += Math.cos(c.a) * sp * dt; c.y += Math.sin(c.a) * sp * dt;
      if (c.x < 5 || c.y < 5 || c.x > 27 || c.y > 27) c.a = Math.atan2(16 - c.y, 16 - c.x);
      c.i.setPosition(isoX(c.x, c.y), isoY(c.x, c.y) - (gulls && !c.night ? 120 : 20) - Math.sin(this.time.now / 300 + c.x) * 5).setVisible(flutter && !(c.night && gulls) && (c.night ? this.dark > 0.5 : this.dark < 0.2));
      if (c.night) c.i.setAlpha(0.4 + 0.6 * Math.abs(Math.sin(this.time.now / 700 + c.y * 3))); else if (gulls) c.i.setTexture(Math.floor(this.time.now / 260 + c.y) % 5 < 2 ? 'gull0' : 'gull1'); else c.i.setTexture(Math.floor(this.time.now / 110 + c.x) % 2 ? 'butterfly0' : 'butterfly1');
    }
    if ((this.smokeTimer += dms) > 620) {
      this.smokeTimer = 0; this.spray();
      for (const w of this.views.values()) {
        const sm = this.atlas.meta[w.sig.split(':')[0]]?.smoke; if (!sm || (isWork(w.obj.kind) && !w.busy)) continue;
        const [fw, fh] = footprint(w.obj.kind, w.obj.rot), p = this.add.image(isoX(w.obj.x + fw / 2, w.obj.y + fh / 2) + sm[0], isoY(w.obj.x + fw / 2, w.obj.y + fh / 2) + sm[1], 'puff').setName('puff').setDepth(890).setAlpha(0.8).setScale(0.6);
        this.tweens.add({ targets: p, y: p.y - 46, x: p.x + 14 + Math.random() * 10, alpha: 0, scale: 1.7, duration: 3200, onComplete: () => p.destroy() });
      }
    }
  }

  // ---------- Dorfbewohner ----------
  /** Szene, die in diesem Gebiet gerade wartet oder läuft */ private stage: Scene | null = null; private sceneGoal: string | null = null; private gesture: AnimName | null = null;
  private setStage(s: FarmState, t: number) {
    if (get().scene || get().intro) return;
    const next = get().visit ? null : openScenes(s, t).find((e) => e.area === this.area) ?? null; if (next?.id === this.stage?.id) return;
    this.stage = next; this.adorn(next?.id === 'wedding'); if (next) toast(next.id === 'wedding' ? 'Heute ist eure Hochzeit! Alle warten am Brunnen.' : `${NPCS[next.npc].name} scheint auf dich zu warten.`, { icon: 'heart' });
  }
  /** Blütenbogen und Lichterketten auf dem Dorfplatz, nur am Hochzeitstag */ private decor: Img[] = [];
  private adorn(on: boolean) {
    if (on === this.decor.length > 0) return; this.decor.forEach((i) => i.destroy()); this.decor = [];
    if (on) this.decor = ([['blossom_arch', 14, 15], ['garland', 10, 15], ['garland', 18, 15], ['garland', 10, 20], ['garland', 18, 20]] as const).map(([n, x, y]) => this.sprite(n, isoX(x + 0.5, y + 0.5), isoY(x + 0.5, y + 0.5)).setDepth(x + y + 1));
  }
  /** Wo jemand zu sehen ist: im Tagesablauf, in einer Szene oder zu Hause bei dir. */
  private poseOf(id: NpcId, t: number): NpcPose {
    const sc = this.stage, stand = sc && this.area === sc.area ? (id === sc.npc ? sc.at : sc.cast?.[id]) : undefined;
    if (stand) return { area: this.area, x: stand.x + 0.5, y: stand.y + 0.5, dir: stand.dir, anim: (id === sc!.npc && get().scene && this.gesture) || stand.anim || 'idle', moving: false, text: 'wartet auf dich', seated: false, inside: false };
    const mate = mateOf(get().state!.player) === id, p = npcAt(id, t, this.farmObjects, mate), v = get().visit; if (!mate) return p;
    if (v) return p.area === 'farm' ? { ...p, inside: true } : p;
    if (!indoors(p) || this.area !== 'house') return p;
    const f = freeNear(this.occ, 'house', 14, 14); return f ? { ...p, area: 'house', inside: false, moving: false, anim: 'idle', dir: 1, x: f.x + 0.5, y: f.y + 0.5, face: 'smile' } : p;
  }
  private async toScene(sc: Scene) {
    this.jobs = []; this.path = []; this.seek = null; this.follow = true; if (this.area !== sc.area) await this.travel({ to: sc.area as PublicArea }); if (this.area !== sc.area) return;
    this.setStage(get().state!, now()); if (this.stage?.id !== sc.id) return;
    this.standUp(); if (this.walkTo(sc.me)) this.sceneGoal = sc.id; else toast('Dorthin komme ich gerade nicht.', { bad: true });
  }
  /** Wer in die Nähe kommt, wird in die Szene hineingezogen, ganz ohne Knopf. */ private drawn: string | null = null;
  private lure() {
    const sc = this.stage, g = get(); if (!sc || sc.id === 'intro' || this.sceneGoal || g.scene || g.talk || g.intro || g.panel || g.phone || this.moving || this.running || this.line) return;
    const d = Math.hypot(this.me.x - sc.at.x - 0.5, this.me.y - sc.at.y - 0.5); if (d > 9) this.drawn = null; if (d > 4.5 || this.drawn === sc.id) return;
    this.drawn = sc.id; if (sc.id !== 'wedding' && !sceneNow(sc, now())) return; void this.toScene(sc);
  }
  /** Beginnt die Szene, sobald die Figur an ihrem Platz steht. */
  private seekScene() {
    const sc = this.stage; if (!this.sceneGoal || this.path.length || get().scene) return; this.sceneGoal = null;
    if (!sc || Math.hypot(this.me.x - sc.me.x - 0.5, this.me.y - sc.me.y - 0.5) > 1) return;
    this.me.face(sc.at.x - sc.me.x, sc.at.y - sc.me.y); this.me.play('idle'); this.gesture = null; this.report(true); sfx('talk');
    if (sc.id === 'wedding') { void this.me.dress(bridal(get().state!.player.avatar), this.tones(get().state!)); void this.folk.get(sc.npc)!.me.dress(bridal(NPCS[sc.npc].look)); }
    set({ scene: sc, hover: null, card: null });
  }
  /** Anfang des Spiels: Clara und Finn kommen über den Hof gelaufen und begrüßen einen vor dem Haus. */ private greeting = false;
  private async greet() {
    this.greeting = true; if (!this.home) await this.travel({ to: 'home', door: true });
    if (!this.home) { this.greeting = false; set({ intro: null }); return; }
    this.standUp(); this.path = []; this.jobs = []; this.follow = true; const m = { x: Math.floor(this.me.x), y: Math.floor(this.me.y) }, used = new Set<string>();
    const spot = (l: number[][]): Pt => { const p = l.map(([i, j]) => ({ x: m.x + i, y: m.y + j })).find((q) => !this.blocked(q.x, q.y) && !used.has(`${q.x},${q.y}`)) ?? freeNear(this.occ, 'farm', m.x + l[0][0], m.y + l[0][1]) ?? m; used.add(`${p.x},${p.y}`); return p; };
    const dir = (p: Pt) => (Math.round((Math.atan2(m.y - p.y, m.x - p.x) / Math.PI) * 4) + 8) % 8, c = spot([[1, -1], [2, -1], [2, -2], [2, 0], [2, 1]]), f = spot([[-1, 1], [-1, 2], [-2, 1], [-2, 2], [0, 2]]);
    this.stage = introScene({ ...c, dir: dir(c) }, { ...f, dir: dir(f) }, m); this.me.dir = 1; this.me.play('idle');
    const run = (id: NpcId, to: Pt, from: number[][]) => {
      const e = this.folk.get(id)!, a = from.map(([i, j]) => ({ x: m.x + i, y: m.y + j })).find((q) => { if (this.blocked(q.x, q.y)) return false; const r = findPath(MAP_SIZE, (x, y) => this.blocked(x, y), () => 1, q, [to]); return !!r && r.length < 16; }) ?? to;
      e.on = true; e.chase = []; e.me.x = a.x + 0.5; e.me.y = a.y + 0.5; e.me.setShown(true); void e.me.dress(NPCS[id].look); return e;
    };
    const l = [run('clara', c, [[5, 5], [6, 3], [4, 6], [3, 5], [6, 1], [4, 2]]), run('finn', f, [[3, 7], [4, 5], [1, 7], [2, 5], [-3, 5], [0, 5]])], goal = [c, f], t0 = this.time.now;
    while (this.time.now - t0 < 6000 && this.home && l.some((e, i) => Math.hypot(e.me.x - goal[i].x - 0.5, e.me.y - goal[i].y - 0.5) > 0.6)) await new Promise<void>((r) => { this.time.delayedCall(100, () => r()); });
    if (get().intro !== 'farm' || !this.stage) { this.greeting = false; return; }
    l.forEach((e, i) => { e.chase = []; e.me.x = goal[i].x + 0.5; e.me.y = goal[i].y + 0.5; });
    this.me.face(c.x - m.x, c.y - m.y); sfx('talk'); set({ scene: this.stage, hover: null, card: null });
  }
  private endScene(sc: Scene) {
    if (sc.id === 'intro') {
      this.gesture = null; const cam = this.cameras.main;
      cam.once('camerafadeoutcomplete', () => { this.stage = null; for (const id of ['clara', 'finn'] as const) { const f = this.folk.get(id)!; f.on = false; f.chase = []; f.me.setShown(false); } this.greeting = false; set({ intro: null }); cam.fadeIn(400, 43, 31, 58); this.me.dir = 1; this.slow(); });
      cam.fadeOut(400, 43, 31, 58); return;
    }
    this.gesture = null; this.stage = null; if (sc.id === 'wedding') { const s = get().state!; void this.me.dress(s.player.avatar, this.tones(s)); void this.folk.get(sc.npc)!.me.dress(NPCS[sc.npc].look); }
    // Wer eine Szene abbricht, wird nicht sofort wieder gerufen
    this.time.delayedCall(400, () => this.slow());
  }
  private hearts() {
    const sc = get().scene, f = sc && this.folk.get(sc.npc); if (!f) return; const x = (isoX(f.me.x, f.me.y) + isoX(this.me.x, this.me.y)) / 2, y = (isoY(f.me.x, f.me.y) + isoY(this.me.x, this.me.y)) / 2, many = sc.id === 'wedding' ? 34 : 9;
    for (let i = 0; i < many; i++) { const h = this.add.image(x + (Math.random() - 0.5) * (many > 9 ? 150 : 56), y - 30, 'i_heart').setDepth(DEPTH.ui).setScale(0).setAlpha(1); this.tweens.chain({ targets: h, tweens: [{ scale: 0.6 + Math.random() * 0.5, y: h.y - 20, duration: 220, delay: i * (many > 9 ? 90 : 60) }, { y: h.y - 80 - Math.random() * 40, x: h.x + (Math.random() - 0.5) * 30, alpha: 0, duration: 1500 }], onComplete: () => h.destroy() }); }
  }
  private moveFolk(dms: number, dt: number) {
    const s = get().state;
    if (!s) return;
    const t = now(), talk = get().talk;
    for (const f of this.folk.values()) {
      const was = f.pose, p = (f.pose = this.poseOf(f.id, t)), held = talk === f.id || (this.seek === f.id && f.on && Math.hypot(f.me.x - this.me.x, f.me.y - this.me.y) < 3), on = held || (p.area === this.area && !p.inside);
      if (p.area === 'farm' && was.area !== 'farm' && (BRINGS[f.id] || mateOf(s.player) === f.id) && met(s.bonds[f.id]) && !get().visit) toast(mateOf(s.player) === f.id ? `${NPCS[f.id].name} kommt nach Hause.` : this.home ? `${NPCS[f.id].name} kommt zu Besuch!` : `${NPCS[f.id].name} ist unterwegs zu deiner Farm.`, { icon: 'home' });
      if (on !== f.on) { f.on = on; f.chase = []; f.me.setShown(on); if (on) { f.me.x = p.x; f.me.y = p.y; void f.me.dress(NPCS[f.id].look); } }
      if (!on) { f.mark.setVisible(false); continue; }
      const gap = Math.hypot(p.x - f.me.x, p.y - f.me.y);
      if (held) { f.chase = []; if (this.waltzer === f.id) this.turn(f.me, 0); else if (!f.me.bias) { f.me.hop = 0; f.me.face(this.me.x - f.me.x, this.me.y - f.me.y); f.me.play('idle'); } }
      else if (gap > 0.4 && !(p.seated && gap < 1.3) && !(f.me.bias && gap < 1.3)) {
        // Nach einem Gespräch zügig zurück in den Tagesablauf, auf echten Wegen
        f.me.bias = 0; f.me.lift = 0;
        if (!f.chase.length) {
          const at = { x: Math.floor(f.me.x), y: Math.floor(f.me.y) }, to = { x: Math.floor(p.x), y: Math.floor(p.y) }, r = gap > 1.2 && findPath(MAP_SIZE, (x, y) => this.blocked(x, y), () => 1, at, [to]);
          f.chase = r && r.length ? r.map((e) => ({ x: e.x + 0.5, y: e.y + 0.5 })) : [{ x: p.x, y: p.y }];
        }
        let left = 3.4 * dt;
        while (left > 0 && f.chase.length) { const q = f.chase[0], dx = q.x - f.me.x, dy = q.y - f.me.y, l = Math.hypot(dx, dy); if (l > 0.02) f.me.face(dx, dy); if (l <= left) { f.me.x = q.x; f.me.y = q.y; left -= l; f.chase.shift(); } else { f.me.x += (dx / l) * left; f.me.y += (dy / l) * left; left = 0; } }
        f.me.tempo = 1; f.me.play('walk');
      } else {
        f.chase = []; f.me.x = p.x; f.me.y = p.y; if (!p.dance) { f.me.dir = p.dir; f.me.hop = 0; } f.me.bias = p.seated ? 0.9 : 0; f.me.lift = p.seated ? 1 : 0;
        f.me.tempo = TEMPO[p.anim] ?? 1; f.me.play(p.anim); if (p.dance && !held) this.turn(f.me, NPC_IDS.indexOf(f.id));
      }
      f.me.rest(held ? undefined : p.face); f.me.update(dms);
      const z = this.cameras.main.zoom, k = z > 2 ? 2 / z : 1;
      f.mark.setVisible(!!f.icon && !held && !get().scene && !get().intro).setPosition(Math.round(isoX(f.me.x, f.me.y)), Math.round(isoY(f.me.x, f.me.y) - 84 - Math.abs(Math.sin(this.time.now / 380)) * 4)).setScale(k);
    }
  }
  /** Zeichen über den Köpfen: Herzszene, Geschichte, unbekannt. */
  private markFolk(s: FarmState) {
    const tale = storyOf(s.player);
    for (const f of this.folk.values()) {
      const b = s.bonds[f.id];
      f.icon = this.stage?.npc === f.id ? 'heart' : tale?.step.npc === f.id ? 'story' : !met(b) ? 'talk' : '';
      if (f.icon) f.mark.setTexture(`i_${f.icon}`);
    }
  }
  private folkAt(wx: number, wy: number): Folk | null {
    let best: Folk | null = null;
    for (const f of this.folk.values()) { if (!f.on) continue; const dx = wx - isoX(f.me.x, f.me.y), dy = wy - isoY(f.me.x, f.me.y); if (Math.abs(dx) < 17 && dy > -66 && dy < 5 && (!best || f.me.x + f.me.y > best.me.x + best.me.y)) best = f; }
    return best;
  }
  private approach(id: NpcId, travel = false) {
    const sc = this.stage && (this.stage.npc === id || this.stage.cast?.[id]) ? this.stage : travel ? openScenes(get().state!, now()).find((e) => e.npc === id || e.id === 'wedding') : null; if (sc && !get().visit) { void this.toScene(sc); return; }
    const p = this.poseOf(id, now()), mine = mateOf(get().state!.player) === id && indoors(p) && travel && !get().visit;
    if (mine) { void this.travel({ to: 'house' }).then(() => { if (this.area === 'house') this.approach(id); }); return; }
    if (p.inside) { toast(`${NPCS[id].name} ${p.text}.`); return; }
    this.jobs = this.running ? this.jobs.slice(0, 1) : []; this.path = []; if (travel) this.follow = true; this.seek = id; this.seekAt = null;
    if (p.area !== this.area && travel) void this.travel({ to: p.area === 'farm' ? 'home' : p.area });
  }
  /** Zum Bauplatz der Geschichte, egal wo man gerade ist. */
  private async toSite() {
    this.follow = true; if (this.area !== 'village') await this.travel({ to: 'village' }); if (this.area !== 'village') return;
    const o = Object.values(this.objects).find((e) => e.kind === 'glasshouse'); if (o) this.useObject(o);
  }
  /** Geht der gesuchten Person nach, bis man voreinander steht. */
  private seekNpc() {
    const id = this.seek;
    if (!id || this.me.busy || this.running) return;
    const f = this.folk.get(id)!, name = NPCS[id].name;
    if (!f.on) { this.seek = null; this.path = []; toast(f.pose.inside ? `${name} ist gerade ins Haus gegangen.` : `${name} ist nicht mehr hier.`); return; }
    const x = Math.floor(f.me.x), y = Math.floor(f.me.y), far = Math.hypot(f.me.x - this.me.x, f.me.y - this.me.y), counter = this.blocked(x, y + 1) && !this.blocked(x, y + 2) && this.occ.get(key(x, y + 1))?.kind !== 'bench';
    const start = () => { this.path = []; this.seek = null; this.me.face(f.me.x - this.me.x, f.me.y - this.me.y); this.me.play('idle'); sfx('talk'); set({ talk: id, hover: null }); };
    if (far < 1.35 && !counter) { start(); return; }
    if (this.seekAt && Math.abs(this.seekAt.x - x) + Math.abs(this.seekAt.y - y) < 1) { if (!this.path.length) start(); return; }
    this.standUp(); this.seekAt = { x, y };
    let goals: Pt[] = [];
    if (counter) { for (let i = -1; i < 2; i++) if (!this.blocked(x + i, y + 2)) goals.push({ x: x + i, y: y + 2 }); }
    else for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && !this.blocked(x + i, y + j)) goals.push({ x: x + i, y: y + j });
    // Nicht dorthin stellen, wo schon jemand steht
    const free = goals.filter((g) => ![...this.folk.values()].some((o) => o.on && o.id !== id && Math.hypot(o.me.x - g.x - 0.5, o.me.y - g.y - 0.5) < 0.7));
    if (free.length) goals = free;
    const at = { x: Math.floor(this.me.x), y: Math.floor(this.me.y) }, r = goals.some((g) => g.x === at.x && g.y === at.y) ? [] : findPath(MAP_SIZE, (a, b) => this.blocked(a, b), () => 1, at, goals);
    if (!r) { this.seek = null; toast(`Zu ${name} komme ich gerade nicht hin.`, { bad: true }); return; }
    this.path = r.map((e) => ({ x: e.x + 0.5, y: e.y + 0.5 }));
  }
  /** Hinein, wenn offen ist. Sonst hängt ein Schild an der Tür. */
  private async enterPlace(p: PlaceId) {
    const no = shut(p, heartsOf(get().state!.bonds[PLACES[p].npc]?.points ?? 0), now()); if (no) { toast(no); this.knock(p); return; }
    await this.travel({ to: innerOf(p) }); if (!isInner(this.area)) return;
    const wares = Object.values(this.objects).some((o) => o.kind === 'shop_counter'), { npc } = PLACES[p], here = this.poseOf(npc, now()).area === this.area;
    if (wares && !here) this.time.delayedCall(1600, () => { if (this.area === innerOf(p)) toast(`${NPCS[npc].name} ist gerade unterwegs. Auf dem Tresen steht eine Kasse des Vertrauens.`); });
  }
  /** Wer hier wohnt und gerade schläft */
  private knock(kind: PlaceId) {
    const { npc, door, name } = PLACES[kind], p = npcAt(npc, now(), this.farmObjects), n = NPCS[npc].name, wed = mateOf(get().state!.player) === npc, here = !wed && p.inside && p.area === this.area && Math.hypot(p.x - door.x - 0.5, p.y - door.y - 0.5) < 0.5;
    if (here) toast(here ? `${name}: ${n} ${p.text} und kommt gegen ${hhmm(outAgain(npc, now()))} Uhr heraus.` : `${name}: Niemand macht auf. ${n} ${p.text}.`);
  }

  // ---------- Gebiete ----------
  private checkGate() {
    if (this.roomy) { if (this.me.y > HOUSE_EXIT.y + 0.2) this.goOut(); return; }
    const e = leaving(this.me.x, this.me.y, this.area); if (!e) return;
    this.exit = e;
    void this.travel({ to: e.to === 'farm' ? 'home' : e.to });
  }
  /** Durch die Haustür hinaus auf die Farm */
  private goOut() { if (isInner(this.area)) { void this.travel({ to: outside(this.area) }); return; } const v = get().visit; void this.travel(v ? { to: 'visit', id: v.id, door: true } : { to: 'home', door: true }); }
  private async travel(to: Goto) {
    const v = get().visit, my = get().state!.player.id;
    if (this.moving || (to.to === 'visit' ? this.area === 'farm' && v?.id === to.id : to.to === 'home' ? this.home : to.to === 'house' ? this.area === 'house' && (to.id ?? my) === (v?.id ?? my) : this.area === to.to && to.to !== 'mine')) return;
    this.moving = true; this.dropLine(); this.standUp(); this.path = []; this.jobs = []; this.hoverPointer = null; set({ card: null });
    const cam = this.cameras.main, dark = new Promise<void>((r) => { cam.once('camerafadeoutcomplete', () => r()); cam.fadeOut(240, 43, 31, 58); });
    const [e] = await Promise.all([enterWorld(to), dark]);
    if (!this.scene.isActive()) return;
    if (e) this.arrive(e);
    else { this.seek = null; if (leaving(this.me.x, this.me.y, this.area)) { const { arrive } = gate(this.exit); this.me.x = arrive.x; this.me.y = arrive.y; } if (this.roomy && this.me.y > HOUSE_EXIT.y) this.me.y = HOUSE_EXIT.y - 0.5; this.unstick(); this.moving = false; }
    cam.fadeIn(260, 43, 31, 58);
  }
  /** Betritt das aktuelle Gebiet auf dem Server neu: beim Start und nach einer Unterbrechung. */
  private async rejoin() {
    const v = get().visit, to: Goto = this.area === 'house' ? { to: 'house', id: v?.id, back: true } : v ? { to: 'visit', id: v.id, back: true } : { to: this.area === 'farm' ? 'home' : this.area as Exclude<Area, 'farm' | 'house'>, back: true };
    this.moving = true; this.dropLine(); this.path = []; this.jobs = [];
    const e = (await enterWorld(to)) ?? (v || this.area === 'house' ? await enterWorld({ to: 'home' }) : this.area === 'sea' ? await enterWorld({ to: 'beach' }) : this.area === 'mine' ? await enterWorld({ to: 'quarry' }) : isInner(this.area) ? await enterWorld({ to: outside(this.area) }) : undefined);
    if (!this.scene.isActive()) return;
    if (e) this.arrive(e, true); else if (get().online) this.time.delayedCall(2500, () => { if (get().online && this.moving) void this.rejoin(); });
  }
  private arrive(e: Entered, quiet = false) {
    const farm = e.area === 'farm', same = quiet && e.area === this.area && e.area !== 'mine' && e.visit?.id === get().visit?.id, cam = this.cameras.main;
    for (const id of [...this.mates.keys()]) this.dropMate(id);
    this.standUp(); this.stage = null; this.adorn(false); this.sceneGoal = null; if (get().scene) set({ scene: null }); this.area = e.area; set({ area: e.area, visit: e.visit, hover: null, ...(same ? {} : { tool: 'hand' as const, deco: null, selected: null, picked: null, framing: false }) });
    if (!same) {
      for (const p of this.children.getAll('name', 'puff')) (p as Img).setVisible(false);
      for (const f of this.folk.values()) { f.on = false; f.chase = []; f.me.setShown(false); f.mark.setVisible(false); }
      this.occ = this.occOf(this.objects); this.buildForest(); this.sync(true); this.drawGrid(); this.slow();
    }
    if (!same || Math.hypot(e.x - this.me.x, e.y - this.me.y) > 0.3) { this.me.x = e.x; this.me.y = e.y; this.follow = true; cam.centerOn(isoX(e.x, e.y), isoY(e.x, e.y) - 24); }
    this.unstick(); this.sent = null; this.moving = false;
    for (const p of peers.values()) this.addMate(p);
    this.gnomes.seek(this.area, now()); this.spirits.seek(this.area, now()); this.feast.refresh(); this.tease();
    if (quiet) return;
    // Ein paar Schritte hinein, auf ein Fleckchen, auf dem noch niemand steht
    const hello = () => toast(e.area === 'house' ? (e.visit ? `Im Haus von ${e.visit.name}` : 'Dein Haus') : e.visit ? `Zu Besuch bei ${e.visit.name}` : farm ? 'Deine Farm' : e.area === 'mine' ? `Alter Stollen, Ebene ${get().state!.player.life.mine.floor}` : areaName(e.area), { icon: e.area === 'farm' || e.area === 'house' || isInner(e.area) ? 'home' : AREAS[e.area === 'mine' ? 'quarry' : e.area].icon });
    if (e.area === 'mine') { if (get().tool === 'hand') setTool('pick'); hello(); return; }
    if (isInner(e.area)) { hello(); return; }
    // Vom Boot oder an Bord: ein freies Plätzchen gleich daneben
    if (!EXITS[e.area].some((x) => { const { arrive } = gate(x); return Math.hypot(arrive.x - e.x, arrive.y - e.y) < 5; })) {
      const free = [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [1, 1]].map(([a, b]) => ({ x: e.x + a, y: e.y + b })).filter((p) => !this.solid(p.x, p.y) && ![...peers.values()].some((o) => Math.hypot(o.x - p.x, o.y - p.y) < 0.8));
      // Zufällig, weil beim Anlegen alle im selben Moment aussteigen
      if (free.length) this.path = [free[Math.floor(Math.random() * free.length)]]; hello(); return;
    }
    const near = EXITS[e.area].map((x) => ({ g: gate(x), side: x.side })).sort((p, q) => Math.hypot(p.g.arrive.x - e.x, p.g.arrive.y - e.y) - Math.hypot(q.g.arrive.x - e.x, q.g.arrive.y - e.y))[0], { inner } = near.g, taken = (p: Pt) => [...peers.values()].some((o) => Math.hypot(o.x - p.x, o.y - p.y) < 0.8), up = near.side === 'n' || near.side === 's', s = near.side === 'n' || near.side === 'w' ? 1 : -1;
    const spots = [2, 1, 3].flatMap((d) => [0, -1, 1].map((i) => ({ x: inner.x + 0.5 + (up ? i : s * (d - 1)), y: inner.y + 0.5 + (up ? s * (d - 1) : i) }))).filter((p) => !this.solid(p.x, p.y));
    if (!this.blocked(inner.x, inner.y) && spots.length) this.path = [spots.find((p) => !taken(p)) ?? spots[0]];
    hello();
  }

  /** Einmal je Spieltag und Gebiet verrät ein Kichern, dass sich hier jemand versteckt. */
  private tease() { const e = this.spirits.here; if (e && this.teased !== `${e.id}${gameTime(now()).dayIndex}`) { this.teased = `${e.id}${gameTime(now()).dayIndex}`; this.time.delayedCall(3200, () => { if (this.spirits.here?.id === e.id) { sfx('heart'); toast(get().state!.player.life.spirits[e.id] ? `${spiritDef(e.id).name} ist hier.` : spiritDef(e.id).omen, { icon: 'spirit' }); } }); return; } const g = this.gnomes.hidden, k = g && `${g.id}${gameTime(now()).dayIndex}`; if (!k || this.teased === k) return; this.teased = k; this.time.delayedCall(3800, () => { if (this.gnomes.hidden?.id === g.id) { sfx('giggle'); toast('Hihihi! Hier versteckt sich doch jemand …', { icon: 'gnome' }); } }); }

  // ---------- Mitspieler ----------
  private isFriend(id: string) { return !!get().social?.friends.some((f) => f.id === id); }
  /** Mimik zeigen, auch bei den anderen. */
  private feel(face: Face, ms: number) { this.me.feel(face, ms); sendMood(face, ms); }
  /** Meldet die eigene Stelle, wenn sich etwas geändert hat. */
  private report(force = false) {
    if (this.moving) return;
    const { x, y, dir } = this.me, m: Move = { x, y, dir, anim: this.seat ? 'sit' : this.me.current === 'sit' ? 'idle' : this.me.current }, l = this.sent;
    if (l && l.x === x && l.y === y && (force || (l.dir === dir && l.anim === m.anim))) return;
    this.sent = m; sendMove(m);
  }
  private putBack(p: Pt) { if (this.moving) return; this.seat = this.seatId = null; this.me.half = false; this.me.bias = this.me.lift = 0; this.me.x = p.x; this.me.y = p.y; this.path = []; this.jobs = []; this.seek = null; this.sent = null; this.unstick(); }
  private unstick() { if (!this.solid(this.me.x, this.me.y)) return; const p = this.freeNear(this.me.x, this.me.y); if (p) { this.me.x = p.x + 0.5; this.me.y = p.y + 0.5; this.path = []; } }
  private addMate(p: Peer) {
    if (this.mates.has(p.id)) return;
    const me = new AvatarSprite(this, p.name, true), { x, y, dir, anim } = p;
    me.x = x; me.y = y; me.dir = dir; me.setScaleFor(this.cameras.main.zoom); me.tint(this.isFriend(p.id) ? FRIEND : OTHER);
    this.mates.set(p.id, { id: p.id, name: p.name, me, trail: [{ x, y, dir, anim, t: 0 }] });
    // Nacheinander anziehen, damit ein volles Dorf nicht ruckelt
    this.wardrobe = this.wardrobe.then(() => (this.mates.get(p.id)?.me === me ? me.dress(p.avatar) : undefined)).catch(() => undefined);
  }
  private dropMate(id: string) { const m = this.mates.get(id); if (!m) return; this.bubbles = this.bubbles.filter((b) => b.who !== m.me || (b.box.destroy(), false)); m.me.destroy(); this.mates.delete(id); }
  private trace(id: string, p: Move, t: number) {
    const m = this.mates.get(id); if (!m) return;
    const l = m.trail[m.trail.length - 1];
    if (t - l.t > 160) m.trail.push({ ...l, t: t - 100 }); // stand eine Weile still
    m.trail.push({ ...p, t }); if (m.trail.length > 40) m.trail.shift();
  }
  private moveMates(dms: number) {
    const t = performance.now() - LAG;
    for (const { me, trail } of this.mates.values()) {
      while (trail.length > 1 && trail[1].t <= t) trail.shift();
      const a = trail[0], b = trail[1], k = b ? Math.max(0, Math.min(1, (t - a.t) / Math.max(1, b.t - a.t))) : 0, far = b && Math.hypot(b.x - a.x, b.y - a.y) > 4, s = b && k > 0 ? b : a;
      me.x = b && !far ? a.x + (b.x - a.x) * k : a.x; me.y = b && !far ? a.y + (b.y - a.y) * k : a.y; me.dir = s.dir;
      const on = s.anim === 'sit' ? this.occ.get(key(Math.floor(me.x), Math.floor(me.y))) : undefined, sit = on && SEATS.has(objectDef(on.kind).use ?? '') ? seatOn(on, me.x, me.y) : null; me.bias = sit?.bias ?? 0; me.lift = sit?.lift ?? 0; me.half = !!sit?.half; me.play(s.anim); me.update(dms);
    }
    for (const b of this.bubbles) { const k = 1 / this.cameras.main.zoom; b.box.setPosition(Math.round(isoX(b.who.x, b.who.y)), Math.round(isoY(b.who.x, b.who.y) - 72 - b.who.lift - 24 * k)).setScale(k); }
    this.bubbles = this.bubbles.filter((b) => b.until > this.time.now || (b.box.destroy(), false));
  }
  private mateAt(wx: number, wy: number): Mate | null {
    let best: Mate | null = null;
    for (const m of this.mates.values()) { const dx = wx - isoX(m.me.x, m.me.y), dy = wy - isoY(m.me.x, m.me.y); if (Math.abs(dx) < 15 && dy > -66 && dy < 5 && (!best || m.me.x + m.me.y > best.me.x + best.me.y)) best = m; }
    return best;
  }
  /** Sprechblase über einer Figur. */
  private say(who: AvatarSprite, text: string) {
    this.bubbles = this.bubbles.filter((b) => b.who !== who || (b.box.destroy(), false));
    const t = this.add.text(0, 0, text, { fontFamily: '"Jersey 10"', fontSize: '44px', color: '#4a2c2a', wordWrap: { width: 460, useAdvancedWrap: true }, align: 'center' }).setScale(0.5).setOrigin(0.5, 1), w = Math.ceil(t.displayWidth / 2) + 10, h = Math.ceil(t.displayHeight) + 8, g = this.add.graphics();
    g.fillStyle(0x4a2c2a).fillRect(-w - 3, -h - 8, w * 2 + 6, h).fillRect(-w, -h - 11, w * 2, h + 6).fillRect(-6, -6, 12, 6).fillRect(-3, 0, 6, 3);
    g.fillStyle(0xfffaf0).fillRect(-w, -h - 8, w * 2, h).fillRect(-3, -8, 6, 6);
    this.bubbles.push({ who, box: this.add.container(0, 0, [g, t.setY(-12)]).setDepth(DEPTH.ui + 2), h, until: this.time.now + 3500 + text.length * 55 });
  }
  /** Bei Freunden darf man trockene Felder gießen. */
  private canHelp(x: number, y: number) { const v = get().visit, p = this.plots[key(x, y)]; return !!v && this.area === 'farm' && !!p?.crop && !isRipe(p, farmNow()) && !isWet(p, farmNow()) && this.isFriend(v.id); }
  private helpAt(x: number, y: number) {
    const goals: Pt[] = [];
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && !this.blocked(x + i, y + j)) goals.push({ x: x + i, y: y + j });

    this.jobs.push({ goals: goals.length ? goals : [{ x, y }], face: { x, y }, mark: { x, y }, run: async () => {
      if (!this.canHelp(x, y)) return;
      const anim = this.me.perform('water'); this.time.delayedCall(250, () => { sfx('water'); this.splash(x, y); });
      const [ok] = await Promise.all([help(x, y), anim]); if (ok) this.feel('laugh', 2000); return ok;
    } });
  }

  // ---------- Bewegung ----------
  private solid(x: number, y: number) { return this.blocked(Math.floor(x), Math.floor(y)); }
  private freeNear(x: number, y: number): Pt | null {
    let best: Pt | null = null, bd = 1e9;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const a = Math.floor(x) + i, b = Math.floor(y) + j, d = i * i + j * j; if (d < bd && !this.blocked(a, b)) { bd = d; best = { x: a, y: b }; } }
    return best;
  }
  private standUp() { if (!this.seat) return; this.me.x = this.seat.x; this.me.y = this.seat.y; this.me.bias = 0; this.me.lift = 0; this.me.half = false; this.seat = this.seatId = null; this.me.play('idle'); }
  private walkTo(p: Pt): boolean {
    this.standUp();
    const at = { x: Math.floor(this.me.x), y: Math.floor(this.me.y) }, plots = this.plots;
    const r = findPath(MAP_SIZE, (x, y) => this.blocked(x, y), (x, y) => (plots[key(x, y)] ? 2.2 : isPath(this.occ.get(key(x, y))?.kind ?? 'house') ? 0.85 : 1), at, [p]);
    if (!r) return false;
    this.path = r.map((e) => ({ x: e.x + 0.5, y: e.y + 0.5 }));
    if (!r.length) this.path = [{ x: p.x + 0.5, y: p.y + 0.5 }];
    return true;
  }
  private gait() { return gaitOf(get().state!.player.life, now(), this.area); }
  private move(dt: number) {
    if (this.me.busy) return;
    const typing = document.activeElement instanceof HTMLInputElement, k = this.keys, d = (...n: string[]) => (!typing && n.some((e) => k[e].isDown) ? 1 : 0);
    const h = d('D', 'RIGHT') - d('A', 'LEFT'), v = d('S', 'DOWN') - d('W', 'UP');
    if ((h || v) && !get().panel && !get().phone && !get().talk && !get().scene && !get().intro) {
      this.sceneGoal = null;
      this.dropLine(); this.standUp(); this.seek = null; this.path = []; this.jobs = []; this.follow = true;
      let dx = v + h, dy = v - h; const l = Math.hypot(dx, dy); dx /= l; dy /= l;
      const sp = SPEED * this.gait() * dt, R = RADIUS, free = (x: number, y: number) => ![[-R, -R], [R, -R], [-R, R], [R, R]].some(([a, b]) => this.solid(x + a, y + b));
      if (free(this.me.x + dx * sp, this.me.y)) this.me.x += dx * sp;
      if (free(this.me.x, this.me.y + dy * sp)) this.me.y += dy * sp;
      this.me.face(dx, dy); this.me.play('walk'); return;
    }
    if (this.path.length) {
      this.dropLine(); let left = SPEED * this.gait() * dt;
      while (left > 0 && this.path.length) {
        const p = this.path[0], dx = p.x - this.me.x, dy = p.y - this.me.y, l = Math.hypot(dx, dy);
        if (l > 0.02) this.me.face(dx, dy);
        if (l <= left) { this.me.x = p.x; this.me.y = p.y; left -= l; this.path.shift(); } else { this.me.x += (dx / l) * left; this.me.y += (dy / l) * left; left = 0; }
      }
      this.me.play('walk');
    } else this.me.play(this.seat ? 'sit' : this.line ? 'fish' : 'idle');
  }
  /** Arbeitet die Warteschlange ab: hingehen, hinschauen, handeln. */
  private work() {
    if (this.running || this.path.length || this.me.busy || !this.jobs.length) return;
    const j = this.jobs[0], at = { x: Math.floor(this.me.x), y: Math.floor(this.me.y) };
    if (!this.seat && j.goals.some((g) => g.x === at.x && g.y === at.y)) {
      this.running = true;
      if (j.face) this.me.face(j.face.x + 0.5 - this.me.x, j.face.y + 0.5 - this.me.y);
      if (get().beast) set({ beast: null });
      void Promise.resolve(j.run()).then((ok) => { this.running = false; if (this.jobs[0] === j) this.jobs.shift(); if (ok === false) this.jobs = []; });
      return;
    }
    this.standUp();
    let best: Pt[] | null = null;
    const r = findPath(MAP_SIZE, (x, y) => this.blocked(x, y), (x, y) => (this.plots[key(x, y)] ? 1.6 : 1), { x: Math.floor(this.me.x), y: Math.floor(this.me.y) }, j.goals);
    if (r) best = r;
    if (!best) { this.jobs.shift(); toast(this.area === 'mine' ? 'Da sind noch Steine im Weg.' : 'Da komme ich nicht hin.', { bad: true }); return; }
    this.path = (best.length ? best : [at]).map((e) => ({ x: e.x + 0.5, y: e.y + 0.5 }));
  }
  private wave() { if (this.me.busy) return; this.standUp(); this.path = []; this.jobs = []; if (this.me.dir > 3) this.me.dir = 1; this.feel('laugh', 2000); void this.me.perform('wave', 3); }

  // ---------- Angeln ----------
  private isWater(t: Pt) { return !!WATERS[this.area] && (this.area !== 'farm' || this.bare) && groundAt(this.occ, t.x, t.y, this.area) === 'water' && !['jetty', 'cutter', 'ship', 'bridge'].includes(this.occ.get(key(t.x, t.y))?.kind ?? ''); }
  /** Sucht die nächste Stelle am Ufer oder Steg und wirft dort aus. */
  private fishAt(t: Pt) {
    if (!met(get().state!.bonds.ben)) { toast('Dafür brauchst du eine Angel. Ben im Dorf leiht dir eine.', { icon: 'fish' }); return; }
    let best: { w: Pt; goals: Pt[] } | null = null, bd = 1e9;
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
      const w = { x: t.x + i, y: t.y + j }, d = i * i + j * j; if (d >= bd || !this.isWater(w) || this.occ.has(key(w.x, w.y))) continue;
      const goals: Pt[] = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && !this.blocked(w.x + a, w.y + b)) goals.push({ x: w.x + a, y: w.y + b });
      if (goals.length) { best = { w, goals }; bd = d; }
    }
    if (!best) return;
    const { w, goals } = best; this.path = [];
    this.jobs = [{ goals, face: w, mark: w, run: async () => {
      await this.me.perform('use'); sfx('water');
      if (await send({ type: 'cast', area: this.area as 'farm' | PublicArea | 'sea', ...w }) && !this.moving) { this.line = { until: null, busy: false }; set({ fishing: 'wait' }); }
    } }];
  }
  private dropLine() { if (!this.line) return; this.line = null; this.rings.clear(); set({ fishing: null, fight: null }); }
  /** Den Biss meldet der Server erst, wenn es so weit ist. */
  private bite(ms: number) { const l = this.line; if (!l || l.until !== null) return; const a = (this.me.dir * Math.PI) / 4; l.until = performance.now() + ms; set({ fishing: 'bite' }); sfx('bite'); this.feel('surprised', 1500); this.splash(this.me.x + Math.cos(a) * 0.8 - 0.5, this.me.y + Math.sin(a) * 0.8 - 0.5); }
  private fishing() {
    const l = this.line; if (!l) return;
    const hit = l.until !== null, a = (this.me.dir * Math.PI) / 4, x = this.me.x + Math.cos(a) * 0.8, y = this.me.y + Math.sin(a) * 0.8, sx = isoX(x, y), sy = isoY(x, y), p = (this.time.now % (hit ? 420 : 1700)) / (hit ? 420 : 1700);
    this.rings.clear();
    // Im Winter wird durch ein Eisloch geangelt
    if (this.season === 'winter' && this.area !== 'beach' && this.area !== 'sea') this.rings.fillStyle(0xe8f4fa).fillEllipse(sx, sy, 34, 17).fillStyle(0x2f5f8a).fillEllipse(sx, sy + 1, 28, 13);
    this.rings.lineStyle(1, 0xffffff, (1 - p) * (hit ? 0.95 : 0.55)).strokeEllipse(sx, sy, 6 + p * (hit ? 34 : 18), 3 + p * (hit ? 17 : 9));
    if (l.until !== null && performance.now() > l.until + FISH_LAG + 100) void this.reel();
  }
  private async reel() {
    const l = this.line; if (!l || l.busy) return;
    l.busy = true; const p = await send({ type: 'reel' }), r = p?.caught, foe = p?.player?.life.cast?.fight;
    if (r?.why === 'hooked' && foe && this.line === l) { sfx('water'); this.feel('surprised', 1500); set({ fight: { fish: foe.fish, seed: Math.floor(foe.at % 1e6) } }); return; }
    this.dropLine(); if (r) this.landed(r);
  }
  /** Der Kampf ist vorbei, so oder so. */
  private async landFish(e: { won: boolean; perfect: boolean; why: 'won' | 'snap' | 'away' }) {
    if (!this.line) return; if (!e.won) sfx(e.why === 'snap' ? 'snap' : 'water');
    const r = (await send({ type: 'land', won: e.won, perfect: e.perfect }))?.caught; this.dropLine();
    if (r) this.landed(r, e);
  }
  private landed(r: NonNullable<Patch['caught']>, e?: { perfect: boolean; why: 'won' | 'snap' | 'away' }) {
    void this.me.perform('use'); if (r.fish) sfx(isLegend(r.fish) ? 'level' : 'harvest'); else if (!e) sfx('water'); this.feel(r.fish ? 'laugh' : 'sad', 2500); if (r.fish && this.me.dir > 2) this.me.dir = 1;
    toast(r.fish ? `${e?.perfect ? 'Perfekt! ' : ''}${itemName(r.item ?? r.fish)} gefangen!${isLegend(r.fish) ? ' Davon wird Ben noch lange erzählen.' : r.first ? ' Das ist deine erste Begegnung mit dieser Art.' : ''}` : { early: 'Zu früh gezogen. Warte, bis der Schwimmer taucht.', late: 'Zu spät, der Fisch ist weg.', full: 'Dein Lager ist voll. Der Fisch darf wieder schwimmen.', ok: '', hooked: '', lost: e?.why === 'snap' ? 'Die Schnur ist gerissen. Lass los, sobald er zieht.' : 'Er ist dir entwischt. Hol ihn ein, solange er ruhig ist.' }[r.why], { icon: r.item ?? r.fish ?? 'fish' });
  }

  // ---------- Werkzeuge ----------
  private tones(s: FarmState): Tones { const t = (k: ToolId) => tierOf(s.player, k); return { hoe: t('hoe'), can: t('can'), sickle: t('sickle'), heavy: Math.max(t('axe'), t('pick')) }; }
  /** Seitenlänge der Fläche, die Hacke, Gießkanne oder Sichel gerade bearbeiten */
  private reach(t: 'hoe' | 'can' | 'sickle') { const { state, breadth } = get(), max = sizeOf(state!.player, t); return Math.min(max, breadth[t] ?? max); }
  private get broad() { const t = get().tool; return t === 'basket' ? 3 : t === 'hoe' || t === 'can' || t === 'sickle' ? this.reach(t) : 1; }
  /** Wildwuchs wegräumen: hingehen, ein paar Schläge, fertig. */
  private cutting(o: FarmObject, a: Action, mark: Pt): Job {
    const [w, h] = footprint(o.kind, o.rot), goals: Pt[] = [], def = chopDef(o.kind) ?? wildDef(o.kind as Parameters<typeof wildDef>[0]), soft = def.tool === 'sickle';
    for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) if ((i === -1 || j === -1 || i === w || j === h) && !this.blocked(o.x + i, o.y + j)) goals.push({ x: o.x + i, y: o.y + j });
    return { goals, face: { x: o.x + w / 2 - 0.5, y: o.y + h / 2 - 0.5 }, mark, run: async () => {
      if (this.check(a)) return; await this.stowHands();
      const tier = tierOf(get().state!.player, def.tool), hits = tier > 3 ? 1 : Math.max(1, def.hits + def.tier - tier);
      for (let i = 0; i < hits; i++) {
        const hit = this.me.perform(soft ? 'harvest' : 'hammer'); this.time.delayedCall(260, () => { const v = this.views.get(o.id); sfx(soft ? 'rustle' : def.tool === 'pick' ? 'clang' : 'hoe'); if (v) { this.burst(soft ? 'leaves' : 'dust', v, 8); if (SWAY.has(TWIN[o.kind] ?? o.kind)) this.burst('leaves', v, i === hits - 1 ? 16 : 5); this.jiggle(v); } }); await hit;
      }
      const ok = await act(a); if (ok && a.type === 'chop' && a.area === 'farm') forget(o.id); if (!ok) this.feel('sad', 2500); else if (def.tool && def.hits > 2) { this.feel('laugh', 2200); if (this.jobs.length <= 1 && this.me.dir > 2) this.me.dir = 1; } return ok;
    } };
  }
  /** Was Axt und Spitzhacke angeht: Bäume, Findlinge, Wildwuchs, Totholz und Brocken */
  private hewable(o: FarmObject) { return (this.area !== 'farm' || this.home) && !this.roomy && (digDef(o.kind)?.tool === 'pick' || !!chopDef(o.kind) || isWild(o.kind) || (isNode(o.kind) && (o.kind === 'driftwood' || nodeDef(o.kind).anim === 'hammer'))); }
  private hewTip(o: FarmObject): string { if (digDef(o.kind)) return this.digTip(o); const n = this.regrow(o), d = chopDef(o.kind); return n ? `Wächst nach, noch ${n} ${n === 1 ? 'Tag' : 'Tage'}` : d ? (d.tool === get().tool ? d.verb : `Dafür nimmst du die ${TOOLS[d.tool].name}`) : isWild(o.kind) ? this.wildTip(o) : this.nodeTip(o); }
  private hew(o: FarmObject) {
    if (digDef(o.kind)) { this.useObject(o); return; }
    const d = chopDef(o.kind); if (!d) { this.useObject(o); return; }
    if (d.tool !== get().tool || this.regrow(o)) { toast(`${this.hewTip(o)}.`, { bad: true }); return; }
    const a: Action = { type: 'chop', id: o.id, area: this.area as PublicArea }, why = this.check(a); if (why) { toast(why, { bad: true }); sfx('bad'); return; }
    this.seek = null; this.path = []; this.jobs = [this.cutting(o, a, { x: o.x, y: o.y })];
  }
  /** Ziel für Axt oder Spitzhacke unter dem Zeiger */
  private target(w: Pt) { const { tool } = get(); return tool === 'axe' || tool === 'pick' || (tool === 'sickle' && this.area !== 'farm') ? this.objectAt(w.x, w.y, (e) => this.hewable(e)) : null; }
  private actionAt(x: number, y: number): Action | null {
    if (!this.home) return null;
    const { tool, seed } = get(), p = this.plots[key(x, y)];
    switch (tool) {
      case 'hoe': return p?.crop ? this.pull(x, y) : { type: 'till', x, y, size: this.reach('hoe') };
      case 'seeds': return { type: 'plant', x, y, crop: seed };
      case 'can': return { type: 'water', x, y, size: this.reach('can') };
      case 'sickle': {
        const size = this.reach('sickle'), o = this.occ.get(key(x, y)); if (o && isWild(o.kind) && wildDef(o.kind).tool === 'sickle') return { type: 'cut', id: o.id, size };
        const ripe = reachCells(x, y, size).some((c) => { const e = this.plots[key(c.x, c.y)]; return e?.crop && isRipe(e, now()); });
        return p?.crop || ripe ? { type: 'harvest', x, y, size } : { type: 'clear', x, y };
      }
      case 'basket': return { type: 'harvest', x, y, area: true };
      case 'hand': return p?.crop ? { type: 'harvest', x, y } : null;
      default: return null;
    }
  }
  /** Pflanze aushacken. `sure` heißt: Die Saat ist verloren, vorher wird gefragt. */
  private pull(x: number, y: number): Action {
    const l = get().state!.player.life, p = this.plots[key(x, y)];
    return sownToday(l, x, y, now()) || isDead(p, now()) ? { type: 'uproot', x, y } : { type: 'uproot', x, y, sure: true };
  }
  /** Fragt nach, wenn beim Aushacken Saat verloren geht. */
  private asks(a: Action | null) { if (a?.type !== 'uproot' || !a.sure) return false; sfx('click'); set({ panel: 'uproot', uproot: { x: a.x, y: a.y } }); return true; }
  /** Prüft mit denselben Regeln wie der Server, ob eine Aktion möglich ist. */
  private check(a: Action | null): string | null {
    if (!a) return '';
    try { applyAction(get().state!, a, now(), () => 'x'); return null; } catch (e) { return e instanceof RuleError ? e.message : 'Das geht gerade nicht.'; }
  }
  private enqueue(x: number, y: number) {
    const a = this.actionAt(x, y), n = a?.type === 'clear' || a?.type === 'uproot' ? 1 : this.broad;
    // Beim Ziehen mit einem breiten Werkzeug liegen die Flächen nebeneinander statt übereinander
    if (!a || this.jobs.length > 60 || this.jobs.some((j) => j.mark && Math.abs(j.mark.x - x) < n && Math.abs(j.mark.y - y) < n)) return;
    if (a.type === 'cut') { this.jobs.push(this.cutting(this.objects[a.id], a, { x, y })); return; }
    const goals: Pt[] = [];
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && !this.blocked(x + i, y + j)) goals.push({ x: x + i, y: y + j });
    this.jobs.push({
      goals: goals.length ? goals : [{ x, y }], face: { x, y }, mark: { x, y },
      run: async () => {
        if (this.check(a)) return; await this.stowHands();
        const [anim, s] = ({ till: ['hoe', 'hoe'], water: ['water', 'water'], harvest: ['harvest', 'harvest'], clear: ['harvest', 'hoe'], uproot: ['hoe', 'hoe'], plant: ['use', 'plant'] } as const)[a.type as 'till' | 'water' | 'harvest' | 'clear' | 'uproot' | 'plant'];
        const done = this.me.perform(anim), wet = a.type === 'water' ? reachCells(x, y, a.size ?? 1).filter((c) => this.plots[key(c.x, c.y)]) : [];
        this.time.delayedCall(anim === 'use' ? 90 : 250, () => { sfx(s); if (a.type === 'water') for (const c of wet) this.splash(c.x, c.y, wet.length > 4 ? 5 : 12); });
        const [ok] = await Promise.all([act(a), done]);
        if (!ok) this.feel('sad', 2500); else if (a.type === 'harvest') this.feel('laugh', 2200);
        // Nach dem letzten Auftrag zur Kamera drehen, damit man die Mimik sieht.
        if ((!ok || a.type === 'harvest') && this.jobs.length <= 1 && this.me.dir > 2) this.me.dir = 1;
        return ok;
      },
    });
  }
  /** Bei anderen darf man sich hinsetzen, ins Haus gehen und Kleinigkeiten ausprobieren. */
  private usable(o: FarmObject) {
    if (this.regrow(o)) return false;
    const u = objectDef(o.kind).use; if (!u) return !!playOf(o.kind);
    if (SEATS.has(u) || u === 'house') return true;
    return (o.kind !== 'find' || this.full(o.id)) && (this.area === 'farm' ? this.home : this.area !== 'house' || inMyHouse(get())) && !(isInner(this.area) && ['cook', 'wardrobe', 'sleep', 'bath'].includes(u));
  }
  /** Hingehen und ausprobieren. Was passiert, entscheidet der Server. */
  private tryOut(o: FarmObject, goals: Pt[], face: Pt) {
    const def = playOf(o.kind)!, a: Action = { type: 'play', id: o.id, kind: o.kind, area: this.area as Exclude<Area, 'mine'> };
    this.path = [];
    this.jobs = [{ goals, face, run: async () => {
      if (def.cost && get().state!.player.coins < def.cost) { toast('Du hast keine Münze übrig.', { bad: true }); return false; }
      const anim = def.anim === 'dance' ? this.dance() : this.me.perform(def.anim, def.anim === 'hammer' ? 2 : 1), r = await send(a); if (r?.played) this.showPlay(r.played, this.me);
      await anim; if (!r) return false;
      if (this.me.dir > 2) this.me.dir = 1; this.feel(o.kind === 'cactus' ? 'surprised' : r.played?.curio || this.time.now % 3 < 1.5 ? 'laugh' : 'smile', 2500);
      const c = r.played?.curio; if (c) { toast(r.played!.set ? `${CURIOS[c].name}! Damit ist die Sammlung für dieses Gebiet vollständig.` : r.played!.first ? `Neues Fundstück: ${CURIOS[c].name}` : `${CURIOS[c].name}. Hast du schon, Clara kauft es dir ab.`, { icon: c }); sfx(r.played!.first ? 'level' : 'coin'); }
    } }];
  }
  /** Dreht sich im Dreivierteltakt, zwei Takte links herum und zwei rechts herum. */
  private turn(a: AvatarSprite, n: number) { const t = this.time.now + n * 130, s = Math.floor(t / (BAR_MS / 3)), k = s % 12; a.play('idle'); a.dir = (n + (k < 6 ? k : 12 - k)) % 8; a.hop = Math.round(Math.abs(Math.sin((t / (BAR_MS / 3)) * Math.PI)) * 4); }
  /** Zum Tanzen nebeneinander stellen, damit keiner den anderen verdeckt */
  private pairUp(n: NpcId) {
    const f = this.folk.get(n)!.me; if (Math.abs(isoX(this.me.x, this.me.y) - isoX(f.x, f.y)) > 40) return;
    const spot = [[0.7, -0.7], [-0.7, 0.7]].map(([i, j]) => ({ x: f.x + i, y: f.y + j })).find((p) => !this.blocked(Math.floor(p.x), Math.floor(p.y))); if (spot) this.tweens.add({ targets: this.me, x: spot.x, y: spot.y, duration: 800 });
  }
  /** Musik beim Tanzfest. Im Tanzspiel spielt sie dort im Takt. */
  private band() {
    if (this.waltzer) this.turn(this.me, 4); if (get().visit || this.waltzer || get().scene || this.time.now < this.barAt) return;
    const e = feastAt(now()); if (e?.def.kind !== 'dance' || e.def.area !== this.area) return; this.barAt = this.time.now + BAR_MS; waltz(this.bar++);
  }
  /** Etwas Verstecktes aufheben */
  private pickFind(f: { n: number; at: Pt }) {
    const { x, y } = f.at, goals: Pt[] = []; for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1], [0, 0]]) if (!this.blocked(x + i, y + j)) goals.push({ x: x + i, y: y + j });
    this.seek = null; this.path = []; this.jobs = [{ goals, face: { x, y }, run: async () => {
      await this.me.perform('harvest'); if (!(await act({ type: 'feastFind', n: f.n }))) return false;
      this.feast.refresh(); const e = feastAt(now()), n = e ? feastPart(get().state!.player, e.key).got.length : 0; sfx(n >= FEAST_FINDS ? 'level' : 'heart'); this.feel('laugh', 2500);
      if (e) toast(n >= FEAST_FINDS ? `Alle ${FEAST_FINDS} ${e.def.find![1]} gefunden! Das ganze Dorf klatscht.` : `${e.def.find![0]} gefunden, ${n} von ${FEAST_FINDS}.`, { icon: `find_${e.season}` });
    } }];
  }
  /** Eichel, Zapfen oder Setzling in die Wiese stecken */
  private sowTree(seed: TreeSeed, t: Pt) {
    const a: Action = { type: 'sow', seed, x: t.x, y: t.y }, why = this.check(a); if (why) { toast(why, { bad: true }); sfx('bad'); return; }
    const goals: Pt[] = []; for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!this.blocked(t.x + i, t.y + j)) goals.push({ x: t.x + i, y: t.y + j });
    this.path = []; this.jobs = [{ goals, face: t, mark: t, run: async () => { await this.me.perform('hoe'); sfx('plant'); const ok = await act(a); if (ok) { this.feel('smile', 1500); if (!(get().state!.inventory[seed] > 0)) set({ hand: null }); } return ok; } }];
  }
  /** Kompost auf ein Feld streuen */
  private dung(item: 'compost' | 'star_compost', t: Pt) {
    const a: Action = { type: 'fertilize', x: t.x, y: t.y, item }, why = this.check(a); if (why) { toast(why, { bad: true }); sfx('bad'); return; }
    const goals: Pt[] = []; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) if (!this.blocked(t.x + i, t.y + j)) goals.push({ x: t.x + i, y: t.y + j });
    this.jobs = [...this.jobs.slice(0, this.running ? 1 : 0), { goals, face: t, mark: t, run: async () => { await this.me.perform('harvest'); sfx('plant'); const ok = await act(a); if (ok && !(get().state!.inventory[item] > 0)) set({ hand: null }); return ok; } }];
  }
  /** Ast oder Stein aufheben und über den Kopf halten */
  private pickUp(o: FarmObject, goals: Pt[]) {
    const here = { x: o.x, y: o.y }; this.path = [];
    this.jobs = [{ goals: this.blocked(o.x, o.y) ? goals : [...goals, here], face: here, mark: here, run: async () => {
      if (get().state!.player.life.held) await this.stowHands(); await this.me.perform('harvest');
      if (!(await act({ type: 'lift', id: o.id, area: this.area as PublicArea }))) return false; sfx('harvest'); if (this.me.dir > 2) this.me.dir = 1;
    } }];
  }
  /** Hände frei machen: Kleinkram kommt in den Rucksack, ein Tier wird abgesetzt. */
  private async stowHands() { const h = get().state!.player.life.held; if (!h) return; if ('kind' in h && (await act({ type: 'pocket' }))) { sfx('harvest'); return; } await act({ type: 'letgo' }); }
  /** Vor sich ablegen. Auf der Farm bleibt es dort liegen. */
  private async putDown() {
    const h = get().state!.player.life.held; if (!h) return; void this.me.perform('use');
    if ('animal' in h || !this.home) { if (await act({ type: 'letgo' })) sfx('place'); return; }
    const a = (this.me.dir * Math.PI) / 4, spots = [[Math.cos(a), Math.sin(a)], [1, 0], [0, 1], [-1, 0], [0, -1], [0, 0]].map(([i, j]) => ({ x: Math.floor(this.me.x + i), y: Math.floor(this.me.y + j) })).find((c) => canPlace(get().state!, h.kind, c.x, c.y, 0));
    if (await act({ type: 'letgo', ...(spots ?? {}) })) sfx('place');
  }
  /** Zu einem Tier gehen und sich darum kümmern */
  private kin!: Kin;
  /** Zu Haustier, Kind oder Pferd hingehen */
  private greetKin(who: 'buddy' | 'horse' | 'kid') {
    const p = this.kin.where(who); if (!p) return; const at = { x: Math.floor(p.x), y: Math.floor(p.y) }, goals: Pt[] = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && !this.blocked(at.x + i, at.y + j)) goals.push({ x: at.x + i, y: at.y + j });
    sfx('click'); this.seek = null; this.path = []; if (Math.hypot(p.x - this.me.x, p.y - this.me.y) < 1.7) goals.unshift({ x: Math.floor(this.me.x), y: Math.floor(this.me.y) });
    this.jobs = [{ goals: goals.length ? goals : [at], face: at, run: async () => { if (who !== 'horse') { set({ kin: who, hover: null }); return; } if (await act({ type: 'mount', on: true })) sfx('place'); } }];
  }
  private kinHearts(who: 'buddy' | 'kid') {
    const p = this.kin.where(who); if (!p) return; void this.me.perform('harvest'); this.feel('laugh', 2200);
    for (let i = 0; i < 6; i++) { const x = isoX(p.x, p.y) + (Math.random() - 0.5) * 30, y = isoY(p.x, p.y) - 26, h = this.add.image(x, y, 'i_heart').setScale(0.6).setDepth(DEPTH.ui); this.tweens.add({ targets: h, y: y - 34 - Math.random() * 14, alpha: { from: 1, to: 0 }, delay: i * 110, duration: 900, onComplete: () => h.destroy() }); }
  }
  private tend(id: string) {
    const b = this.herd.beasts.get(id); if (!b) return; const at = { x: Math.floor(b.x), y: Math.floor(b.y) }, goals: Pt[] = []; for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!this.blocked(at.x + i, at.y + j)) goals.push({ x: at.x + i, y: at.y + j });
    this.seek = null; this.path = []; this.jobs = [{ goals: goals.length ? goals : [at], face: at, run: () => { this.me.face(b.x - this.me.x, b.y - this.me.y); set({ beast: id, hover: null }); } }];
  }
  /** Kleine Reaktion von Mensch und Tier */
  private tended(id: string, how: 'pet' | 'brush' | 'collect' | 'feed' | 'carry') {
    const b = this.herd.beasts.get(id); if (!b) return; void this.me.perform(how === 'feed' ? 'use' : 'harvest'); this.feel('laugh', 2000); if (how === 'carry') return;
    for (let i = 0; i < 5; i++) { const x = isoX(b.x, b.y) + (Math.random() - 0.5) * 30, y = isoY(b.x, b.y) - 26, p = this.add.image(x, y, how === 'feed' ? 'i_feed' : 'i_heart').setScale(0.6).setDepth(DEPTH.ui); this.tweens.add({ targets: p, y: y - 30 - Math.random() * 14, alpha: { from: 1, to: 0 }, delay: i * 110, duration: 900, onComplete: () => p.destroy() }); }
  }
  private heldImg: Img | null = null;
  /** Zeigt über dem Kopf, was man in den Händen hält. */
  private showHeld() {
    const s = get(), h = s.state?.player.life.held, bag = s.hand && (s.state!.inventory[s.hand] ?? 0) > 0 ? s.hand : null, pet = h && 'animal' in h ? s.state!.animals[h.animal] : undefined, what = h && 'kind' in h ? (h.kind === 'twigs' ? 'i_wood' : 'i_stone') : pet ? 'pet' : bag ? `i_${baseOf(bag)}` : '';
    this.herd.carried = pet?.id ?? null; if (!what || this.seat) { this.heldImg?.setVisible(false); return; }
    this.heldImg ??= this.add.image(0, 0, 'blob'); const i = this.heldImg.setVisible(true);
    if (pet) this.reframe(i.setTexture('world'), `chicken.stand.${this.me.dir}`); else i.setTexture(what).setOrigin(0.5, 1).setScale(0.75);
    const bob = this.me.current === 'walk' ? Math.abs(Math.sin(this.time.now / 110)) * 2 : 0; i.setPosition(Math.round(isoX(this.me.x, this.me.y)), Math.round(isoY(this.me.x, this.me.y) - (pet ? 26 : 66) - bob)).setDepth(this.me.x + this.me.y + 0.05);
  }
  /** Zum Paket laufen und auspacken */
  private openParcel() {
    const { x, y } = parcelSpot(get().state!.objects), goals: Pt[] = []; for (const [i, j] of [[0, 1], [1, 0], [1, 1], [-1, 1], [1, -1], [-1, 0], [0, -1]]) if (!this.blocked(x + i, y + j)) goals.push({ x: x + i, y: y + j });
    this.seek = null; this.path = []; this.jobs = [{ goals, face: { x, y }, run: async () => {
      const old = get().state!.player.life.orders; await this.me.perform('harvest'); if (!(await act({ type: 'unpack' }))) return false;
      const left = new Set(get().state!.player.life.orders.map((o) => o.id)), got = old.filter((o) => !left.has(o.id)).flatMap((o) => o.lines); this.feast.refresh(); sfx('level'); this.feel('laugh', 3000);
      toast(`Ausgepackt: ${got.slice(0, 4).map(([i, q]) => `${q}x ${article(i)?.name ?? ''}${article(i)?.crop ? ' (Saat)' : ''}`).join(', ')}${got.length > 4 ? ` und ${got.length - 4} weitere` : ''}`, { icon: 'parcel' });
    } }];
  }
  private async dance() { const from = this.me.dir; void this.me.perform('wave', 2); for (let i = 1; i <= 8; i++) { await new Promise<void>((r) => this.time.delayedCall(125, () => r())); this.me.dir = (from + i) % 8; } }
  /** Sprechblase, Klang und Effekt, für die eigene Figur und für andere. */
  private showPlay(p: Played, who: AvatarSprite) {
    const def = playOf(p.kind), v = this.views.get(p.id); if (!def) return;
    this.say(who, def.lines[p.line] ?? def.lines[0]); sfx(FX[def.fx].sound); if (!v) return;
    this.burst(def.fx, v); if (def.shake) this.jiggle(v);
  }
  private jiggle(v: View) {
    if (v.wobble) return; v.wobble = true; const at = v.imgs.map((i) => i.x), k = { d: 0 };
    this.tweens.add({ targets: k, d: Math.PI * 6, duration: 620, onUpdate: () => v.imgs.forEach((i, n) => { if (i.active) i.x = at[n] + Math.round(Math.sin(k.d) * 2); }), onComplete: () => { v.wobble = false; v.imgs.forEach((i, n) => { if (i.active) i.x = at[n]; }); } });
  }
  private burst(fx: PlayFx, v: View, count = FX[fx].n) {
    const { tex, tint, way } = FX[fx], [w, h] = footprint(v.obj.kind, v.obj.rot), sx = isoX(v.obj.x + w / 2, v.obj.y + h / 2), sy = isoY(v.obj.x + w / 2, v.obj.y + h / 2), f = this.box(v.sig.split(':')[0]), top = Math.min(70, f.oy), icon = tex.startsWith('i_');
    for (let i = 0; i < count; i++) {
      const r = () => Math.random() - 0.5, x = sx + r() * Math.min(60, f.w * 0.7), y = way === 'fall' ? sy - top * (0.6 + Math.random() * 0.4) : sy - top * (way === 'rise' ? 0.75 : 0.45), p = this.add.image(x, y, tex).setTint(tint[i % tint.length]).setDepth(DEPTH.weather - 1).setScale(icon ? 0.6 : 1).setAlpha(way === 'rise' ? 0 : 1), wait = way === 'rise' ? i * 130 : Math.random() * 90, end = () => p.destroy();
      if (way === 'fall') this.tweens.add({ targets: p, y: sy + r() * 14, x: x + r() * 34, angle: r() * 300, alpha: { from: 1, to: 0.2 }, delay: wait * 3, duration: 700 + Math.random() * 500, onComplete: end });
      else if (way === 'rise') this.tweens.chain({ targets: p, tweens: [{ alpha: 1, y: y - 8, delay: wait, duration: 160 }, { alpha: 0, y: y - 34 - Math.random() * 16, x: x + r() * 26, duration: 1000 }], onComplete: end });
      else this.tweens.add({ targets: p, x: x + r() * 58, y: { value: y - 12 - Math.random() * 22, ease: 'Quad.out' }, alpha: { from: 1, to: 0 }, delay: wait, duration: 420 + Math.random() * 260, onComplete: end });
    }
  }
  private useObject(o: FarmObject) {
    const def = objectDef(o.kind), use = def.use, [w, h] = footprint(o.kind, o.rot), goals: Pt[] = [], turn = (def.rots ?? 1) > 1 ? o.rot % 4 : 0;
    this.seek = null;
    if (use === 'door') { if (isPlace(o.kind)) { const { door } = PLACES[o.kind]; this.path = []; this.jobs = [{ goals: [door], face: { x: door.x, y: door.y - 1 }, run: async () => { await this.me.perform('use'); sfx('click'); if (isPlace(o.kind)) void this.enterPlace(o.kind); } }]; } return; }
    for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) if ((i === -1 || j === -1 || i === w || j === h) && !this.blocked(o.x + i, o.y + j)) goals.push({ x: o.x + i, y: o.y + j });
    if (this.home && o.id in get().state!.player.life.sites && use !== 'house') { const n = get().state!.player.life.sites[o.id] - dayIndexOf(now()); toast(`Hier wird gebaut. ${n > 1 ? `Noch ${n} Nächte` : 'Morgen früh'}, dann ist es fertig.`, { icon: 'build' }); return; }
    const pot = feastAt(now()); if (pot?.def.kind === 'pot' && pot.def.area === this.area && potOf(pot.def)?.id === o.id) { this.path = []; this.jobs = [{ goals, face: { x: o.x, y: o.y }, run: async () => { await this.me.perform('use'); sfx('bubble'); set({ panel: 'pot', hover: null }); } }]; return; }
    if (use === 'gather') { this.gather(o, goals); return; }
    if (use === 'fruit') { const a: Action = { type: 'pick', id: o.id }, why = this.check(a); if (why) { toast(why, { bad: true }); return; } this.path = []; this.jobs = [{ goals, face: { x: o.x, y: o.y }, run: async () => { await this.me.perform('harvest'); const ok = await act(a); if (ok) { sfx('harvest'); this.feel('laugh', 2000); } return ok; } }]; return; }
    if (LIFTS[o.kind] && get().tool === 'hand' && (this.area !== 'farm' || this.home)) { this.pickUp(o, goals); return; }
    if (use === 'wild') { const a: Action = this.area !== 'farm' ? { type: 'chop', id: o.id, area: this.area as PublicArea } as Action : { type: 'cut', id: o.id, size: this.reach('sickle') }, why = this.check(a); if (why) { toast(why, { bad: true }); sfx('bad'); return; } this.path = []; this.jobs = [this.cutting(o, a, { x: o.x, y: o.y })]; return; }
    if (use === 'dig') { const a: Action = { type: 'dig', floor: get().state!.player.life.mine.floor, id: o.id }, why = this.check(a); if (why) { toast(why, { bad: true }); sfx('bad'); return; } this.path = []; this.jobs = [this.digging(o, a, goals)]; return; }
    if (o.kind === 'mine_chest' && o.on) { toast('Die Truhe hast du schon geleert.'); return; }
    let face: Pt = { x: o.x + w / 2 - 0.5, y: o.y + h / 2 - 0.5 };
    // An der Wand hängt es über der eigenen Kachel
    if (def.layer === 'wall') { if (!this.blocked(o.x, o.y)) goals.splice(0, goals.length, { x: o.x, y: o.y }); face = turn % 2 ? { x: o.x - 1, y: o.y } : { x: o.x, y: o.y - 1 }; }
    const indoors = def.category === 'home', ahead = goals.filter((g) => [g.y === o.y + h, g.x === o.x + w, g.y === o.y - 1, g.x === o.x - 1][turn]);
    const front = this.area === 'mine' ? [] : def.layer === 'wall' || use === 'sleep' || use === 'bath' ? goals.filter((g) => { const s = seatOn(o, g.x + 0.5, g.y + 0.5); return Math.hypot(s.x - g.x - 0.5, s.y - g.y - 0.5) < SEAT_REACH - 0.4; }) : indoors || use === 'sit' ? ahead.filter((g) => (g.x >= o.x && g.x < o.x + w) || (g.y >= o.y && g.y < o.y + h)) : goals.filter((g) => g.y === o.y + h && Math.abs(g.x + 0.5 - o.x - w / 2) < 1.6);
    if (!use) { this.tryOut(o, front.length ? front : goals, face); return; }
    this.path = [];
    this.jobs = [{
      goals: front.length ? front : goals, face,
      run: async () => {
        if (use && SEATS.has(use)) {
          const s = seatOn(o, this.me.x, this.me.y); if ([...this.mates.values()].some((m) => Math.hypot(m.me.x - s.x, m.me.y - s.y) < 0.6)) { toast('Der Platz ist gerade besetzt.', { bad: true }); return; }
          this.seat = { x: this.me.x, y: this.me.y }; this.seatId = o.id; Object.assign(this.me, s);
          const v = this.views.get(o.id); if (v && use !== 'sit') { this.burst(use === 'sleep' ? 'zzz' : 'bubbles', v); sfx(use === 'sleep' ? 'snore' : 'bubble'); }
          if (use === 'sleep' && inMyHouse(get()) && get().state!.player.life.home.rest !== dayIndexOf(now()) && await act({ type: 'rest', id: o.id })) toast('Gut geschlafen! Je gemütlicher dein Haus, desto mehr Münzen findest du jeden Tag unter dem Kissen.', { icon: 'moon' });
          return;
        }
        if (use === 'mine') { await this.descend(o); return; }
        if (use === 'house') { await this.me.perform('use'); sfx('click'); const v = get().visit; void this.travel({ to: 'house', ...(v ? { id: v.id } : {}) }); return; }
        if (use === 'lamp') { await this.me.perform('use'); if (await act({ type: 'toggle', id: o.id })) sfx('lamp'); return; }
        await this.me.perform('use');
        sfx('click');
        if (use === 'mail') set({ phone: 'messages', thread: null }); else if (use === 'curios') set({ phone: 'curios' }); else if (use === 'gnomes') set({ panel: 'elves' }); else if (use === 'tasks') set({ phone: 'calendar' }); else if (use === 'sign') set({ phone: 'map' }); else set({ panel: use as Panel, building: use === 'stable' || use === 'work' || use === 'chest' || use === 'cook' || use === 'tv' || use === 'exhibit' || use === 'cradle' ? o.id : null, ...(use === 'shop' ? { shopTab: 'sell' as const } : {}) });
      },
    }];
  }
  /** Stein für Stein. Kommt eine Leiter zum Vorschein, funkelt es. */
  /** Einem angeklickten Höhlenwesen nachlaufen und zuschlagen, sobald es nah genug ist */
  private hunt() {
    if (!this.foe || this.me.busy || this.running || this.moving) return; const p = this.pests.where(this.foe); if (!p) { this.foe = null; return; }
    if (Math.hypot(p.x - this.me.x, p.y - this.me.y) < 1.5) { this.path = []; void this.swing({ id: this.foe }); return; }
    if (this.time.now > this.chaseAt) { this.chaseAt = this.time.now + 350; if (!this.walkTo({ x: Math.floor(p.x), y: Math.floor(p.y) }) && !this.path.length) this.foe = null; }
  }
  private chaseAt = 0;
  private async swing(c: { id: string }) {
    const p = this.pests.where(c.id); if (!p) return; this.running = true; this.me.face(p.x - this.me.x, p.y - this.me.y); const move = this.me.perform('hammer');
    await new Promise<void>((r) => this.time.delayedCall(230, () => r())); const q = this.pests.where(c.id);
    if (q && Math.hypot(q.x - this.me.x, q.y - this.me.y) < 2) {
      sfx('place'); this.pop(q, 5); const m = get().state!.player.life.mine;
      if (this.pests.hit(c.id, tierOf(get().state!.player, 'pick'))) { this.foe = null; if (await act({ type: 'shoo', floor: m.floor, id: c.id })) { sfx('bubble'); this.pop(q, 14); this.feel('laugh', 1800); } }
    }
    await move; this.running = false;
  }
  private pop(p: Pt, n: number) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = this.add.image(isoX(p.x, p.y), isoY(p.x, p.y) - 14, 'dot').setTint([0xfff0a8, 0xb8f0a0, 0xffffff][i % 3]).setDepth(DEPTH.glow); this.tweens.add({ targets: d, x: d.x + Math.cos(a) * 26, y: d.y + Math.sin(a) * 18, alpha: 0, duration: 420, onComplete: () => d.destroy() }); } }
  /** Angerempelt: ein Schreck, etwas Kraft weg und ein kleiner Schubs */
  private async ouch(c: Critter, from: Pt) {
    sfx('bad'); this.feel('surprised', 1200); this.cameras.main.shake(120, 0.004); this.foe = null; this.path = []; if (!this.running) this.jobs = [];
    const dx = this.me.x - from.x, dy = this.me.y - from.y, l = Math.hypot(dx, dy) || 1; for (let i = 0; i < 5; i++) { const x = this.me.x + (dx / l) * 0.1, y = this.me.y + (dy / l) * 0.1; if (this.solid(x, y)) break; this.me.x = x; this.me.y = y; }
    const { name, bite } = CRITTERS[c.kind], m = get().state!.player.life.mine; if (!(await act({ type: 'ouch', floor: m.floor, id: c.id }))) return;
    if (energyOf(get().state!.player) > 0) { if (this.met !== c.kind) { this.met = c.kind; toast(`Autsch! Ein ${name} hat dich erwischt (${bite} Kraft). Tipp es an oder lauf weg.`, { icon: 'goo' }); } return; }
    toast('Deine Kraft ist alle. Oskar hat dich gehört und aus dem Stollen geholt. Iss etwas oder schlaf dich aus.', { icon: 'goo' }); this.feel('sad', 4000); void this.travel({ to: 'quarry' });
  }
  private met = '';
  private digging(o: FarmObject, a: Action, goals: Pt[]) {
    const d = digDef(o.kind)!, soft = !d.tool;
    return { goals, face: { x: o.x, y: o.y }, mark: { x: o.x, y: o.y }, run: async () => {
      if (this.check(a)) return; const tier = soft ? 1 : tierOf(get().state!.player, 'pick'), hits = tier > 3 ? 1 : Math.max(1, d.hits + d.tier - tier);
      for (let i = 0; i < hits; i++) { const hit = this.me.perform(soft ? 'harvest' : 'hammer'); this.time.delayedCall(260, () => { const v = this.views.get(o.id); sfx(soft ? 'plant' : 'clang'); if (v) { this.burst(soft ? 'leaves' : 'dust', v, 7); if (o.kind !== 'mine_rock' && !soft) this.burst('sparks', v, 4); this.jiggle(v); } }); await hit; }
      const ok = await act(a); if (!ok) { this.feel('sad', 2500); return false; }
      const way = Object.values(this.objects).find((e) => e.kind === 'mine_down' && e.x === o.x && e.y === o.y), v = way && this.views.get(way.id);
      if (v) { this.burst('sparks', v, 16); sfx('level'); this.feel('laugh', 2500); toast(`Eine Leiter! Hier geht es hinab zu Ebene ${get().state!.player.life.mine.floor + 1}.`, { icon: 'stone' }); } else if (['mine_silver', 'mine_crystal', 'mine_star', 'mine_ore'].includes(o.kind)) { sfx('coin'); this.feel('laugh', 2200); }
      return ok;
    } };
  }
  /** Eingang, Leitern, Förderkorb und Schatztruhe */
  private async descend(o: FarmObject) {
    const m = get().state!.player.life.mine;
    if (o.kind === 'mine_chest') { await this.me.perform('harvest'); if (await act({ type: 'dig', floor: m.floor, id: o.id })) { const v = this.views.get(o.id); if (v) this.burst('sparks', v, 20); sfx('level'); this.feel('laugh', 3000); } return; }
    if (o.kind === 'mine_lift' || (o.kind === 'mine' && liftStops(m).length > 1)) { sfx('click'); set({ panel: 'lift', hover: null }); return; }
    if (o.kind === 'mine_up' && m.floor === 1) { sfx('place'); void this.travel({ to: 'quarry' }); return; }
    await this.delve(o.kind === 'mine' ? 1 : o.kind === 'mine_up' ? m.floor - 1 : m.floor + 1);
  }
  private async delve(floor: number) {
    if (this.moving) return;
    // Erst zieht die Figur um, dann wird die neue Ebene gezeichnet
    this.sinking = true; const ok = await act({ type: 'delve', floor, top: this.area !== 'mine' }); if (ok) { sfx('place'); await this.travel({ to: 'mine' }); } this.sinking = false; if (this.area === 'mine') this.sync();
  }
  private sinking = false;
  /** Hinter das Versteck schauen. Gefundene Elfen spricht man einfach an. */
  private meetGnome(id: GnomeId, spot: Hideout | null) {
    if (!spot) { sfx('giggle'); set({ panel: 'gnome', gnome: { id, fresh: false }, hover: null }); return; }
    const { x, y } = spot.at, goals: Pt[] = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && !this.blocked(x + i, y + j)) goals.push({ x: x + i, y: y + j });
    this.seek = null; this.path = [];
    this.jobs = [{ goals, face: { x, y }, run: async () => {
      if (this.gnomes.hidden?.id !== id) { toast('Husch, da ist niemand mehr.'); return; }
      await this.me.perform('harvest'); if (!(await act({ type: 'gnome', id }))) return false;
      this.gnomes.cheer(id); sfx('giggle'); this.time.delayedCall(420, () => sfx('level')); this.feel('laugh', 3500); if (this.me.dir > 2) this.me.dir = 1;
      this.time.delayedCall(900, () => set({ panel: 'gnome', gnome: { id, fresh: true }, hover: null }));
    } }];
  }
  /** Zu einem geheimnisvollen Wesen hingehen und reden */
  private meetSpirit(id: SpiritId) {
    const p = this.spirits.here; if (p?.id !== id) return; const { x, y } = p.at, beside = (l: number[][]) => l.map(([i, j]) => ({ x: x + i, y: y + j })).filter((g) => !this.blocked(g.x, g.y) && (Math.floor(this.me.x) === g.x && Math.floor(this.me.y) === g.y || findPath(MAP_SIZE, (u, v) => this.blocked(u, v), () => 1, { x: Math.floor(this.me.x), y: Math.floor(this.me.y) }, [g])));
    // Seitlich stehen bleiben, damit man das Wesen gut sieht
    const side = beside([[1, -1], [-1, 1]]), goals = side.length ? side : beside([[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]);
    this.seek = null; this.path = []; this.jobs = [{ goals, face: { x, y }, run: async () => { if (this.spirits.here?.id !== id) { toast('Hier ist niemand mehr. Nur ein leises Schimmern.'); return; } sfx('heart'); if (!get().state!.player.life.spirits[id]) this.feel('surprised', 2500); set({ panel: 'spirit', spirit: id, hover: null }); } }];
  }
  private gather(o: FarmObject, goals: Pt[]) {
    if (!isNode(o.kind)) return;
    const a: Action = { type: 'gather', node: o.id }, def = nodeDef(o.kind), why = this.check(a);
    if (why) { toast(this.nodeTip(o) || why, { bad: true }); return; }
    this.path = [];
    this.jobs = [{ goals, face: { x: o.x, y: o.y }, mark: { x: o.x, y: o.y }, run: async () => {
      const anim = this.me.perform(def.anim, def.anim === 'hammer' ? 2 : 1); this.time.delayedCall(260, () => sfx(def.anim === 'hammer' ? 'hoe' : 'harvest'));
      await anim; const ok = await act(a); this.feel(ok ? 'laugh' : 'sad', 1800); if (this.me.dir > 2) this.me.dir = 1; return ok;
    } }];
  }
  /** Was es an einer Sammelstelle zu holen gibt oder wann wieder. */
  private nodeTip(o: FarmObject) {
    if (!isNode(o.kind)) return '';
    const s = nodeState(o.id, get().state!.player.life.gathered, now());
    return s.ready ? nodeDef(o.kind).verb : s.why === 'season' ? seasonHint(o.kind) : `Wieder da in ${duration(s.at - now())}`;
  }
  /** Oberstes Objekt unter dem Zeiger, pixelgenau. */
  private objectAt(wx: number, wy: number, pick: (o: FarmObject) => boolean): FarmObject | null {
    let best: FarmObject | null = null, bd = -1e9;
    for (const v of this.views.values()) {
      if (isGround(v.obj.kind) || !pick(v.obj) || !v.imgs[0].visible) continue;
      const n = v.sig.split(':')[0], f = this.atlas.frames[n], [w, h] = footprint(v.obj.kind, v.obj.rot), path = isFlat(v.obj.kind), layer = layerOf(v.obj.kind), cx = path ? v.obj.x : v.obj.x + w / 2, cy = path ? v.obj.y : v.obj.y + h / 2;
      const px = Math.floor((wx - isoX(cx, cy)) / ART + f[4]), py = Math.floor((wy - isoY(cx, cy)) / ART + f[5]), d = path || layer === 'rug' ? -500 : layer === 'wall' ? v.obj.x + v.obj.y + 0.02 : v.obj.x + v.obj.y + (w + h) / 2;
      if (px < 0 || py < 0 || px >= f[2] || py >= f[3] || d < bd || !this.textures.getPixelAlpha(px, py, this.sheet(n), n)) continue;
      best = v.obj; bd = d;
    }
    // Halme und Zweige sind dünn: daneben zählt auch
    if (!best) for (const v of this.views.values()) {
      if (!isWild(v.obj.kind) || !pick(v.obj) || !v.imgs[0].visible) continue;
      const [w, h] = footprint(v.obj.kind, v.obj.rot), f = this.box(v.sig.split(':')[0]), x = wx - isoX(v.obj.x + w / 2, v.obj.y + h / 2) + f.ox, y = wy - isoY(v.obj.x + w / 2, v.obj.y + h / 2) + f.oy, d = v.obj.x + v.obj.y;
      if (x >= 0 && y >= 0 && x < f.w && y < f.h && d > bd) { best = v.obj; bd = d; }
    }
    return best;
  }

  // ---------- Eingabe ----------
  private setupInput() {
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as typeof this.keys;
    this.input.addPointer(1);
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      (document.activeElement as HTMLElement | null)?.blur?.();
      if (this.input.pointer1.isDown && this.input.pointer2.isDown) { this.press = null; this.pinch = this.pinchDist(); this.drawHover(); return; }
      if (p.rightButtonDown()) { if (get().deco || get().picked || get().framing) set({ deco: null, picked: null, framing: false }); this.press = null; this.drawHover(); return; }
      const t = this.tileAt(p), a = this.actionAt(t.x, t.y), paint = a?.type !== 'uproot' && get().tool !== 'hand' && get().tool !== 'deco' && a && this.check(a) === null;
      this.press = { x: p.x, y: p.y, sx: this.cameras.main.scrollX, sy: this.cameras.main.scrollY, mode: paint ? 'paint' : 'tap', type: a?.type, from: t, to: t, cells: [t], ...this.dragFrom(p, t) };
      if (this.dragging) { this.drawHover(); return; }
      if (paint) { if (!this.running && this.jobs.length === 0) this.path = []; this.enqueue(t.x, t.y); }
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.pinch && this.input.pointer1.isDown && this.input.pointer2.isDown) { const d = this.pinchDist(); if (d / this.pinch > 1.35) { this.zoomBy(1); this.pinch = d; } else if (d / this.pinch < 0.74) { this.zoomBy(-1); this.pinch = d; } return; }
      const q = this.press;
      if (q && p.isDown) {
        if (q.mode === 'paint') {
          // Zwischen zwei Mausmeldungen können mehrere Kacheln liegen: den Strich lückenlos abgehen.
          const n = Math.max(1, Math.ceil(Phaser.Math.Distance.Between(q.x, q.y, p.x, p.y) / 12)), from = { x: q.x, y: q.y };
          for (let i = 1; i <= n; i++) { const t = this.tileAt({ x: from.x + (p.x - from.x) * i / n, y: from.y + (p.y - from.y) * i / n }), a = this.actionAt(t.x, t.y); if (a?.type === q.type && a && this.check(a) === null) this.enqueue(t.x, t.y); }
          q.x = p.x; q.y = p.y;
        }
        else if (this.dragging || (q.grab && Math.hypot(p.x - q.x, p.y - q.y) > 9)) { this.dragTo(this.tileAt(p)); return; }
        else if (q.mode === 'pan' || Math.hypot(p.x - q.x, p.y - q.y) > 9) { q.mode = 'pan'; this.follow = false; const c = this.cameras.main; c.setScroll(q.sx - (p.x - q.x) / c.zoom, q.sy - (p.y - q.y) / c.zoom); this.clampCam(); }
      }
      if (!p.wasTouch || q?.mode === 'paint') this.hoverPointer = p;
      this.drawHover();
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => { if (!this.input.pointer2.isDown) this.pinch = 0; const q = this.press, drag = this.dragging; this.press = null; if (drag) this.drop(q!); else if (q?.mode === 'tap') this.tap(p); });
    this.input.on('gameout', () => { this.hoverPointer = null; if (!this.press) this.drawHover(); });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => { if (this.time.now - this.wheelAt > 180) { this.wheelAt = this.time.now; this.zoomBy(dy < 0 ? 1 : -1); } });
    const kb = this.input.keyboard!, tools = ['hand', 'hoe', 'seeds', 'can', 'sickle', 'basket', 'deco', 'axe', 'pick'] as const;
    kb.on('keydown', (e: KeyboardEvent) => {
      if (document.activeElement instanceof HTMLInputElement || get().panel || get().phone || get().talk || get().scene || get().intro || e.repeat) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { if (get().tool === 'deco' && this.home) { e.preventDefault(); void undo(); } return; }
      const n = Number(e.key);
      if (n >= 1 && n <= 3 && inMyHouse(get())) set({ tool: (['hand', 'deco', 'paint'] as const)[n - 1], deco: null, selected: null });
      else if (n >= 1 && n <= 9 && this.home) setTool(tools[n - 1]);
      else if (n >= 1 && n <= 4 && outdoors(get())) { const l = this.area === 'mine' ? (['hand', 'pick'] as const) : (['hand', 'sickle', 'axe', 'pick'] as const); if (l[n - 1]) setTool(l[n - 1]); }
      else if (e.key === 'q' || e.key === 'Q') this.wave();
      else if ((e.key === 'f' || e.key === 'F') && gallops(this.area) && get().state!.player.life.horse) void act({ type: 'mount', on: !get().state!.player.life.horse!.on });
      else if (e.key === 'r' || e.key === 'R') { const d = get().deco, r = d && (objectDef(d.kind).rots ?? 1); if (d && r! > 1) set({ deco: { ...d, rot: (d.rot + 1) % r! } }); }
      else if (e.key === ' ' || e.key === 'e' || e.key === 'E') this.useFront();
    });
  }
  private hoverPointer: Phaser.Input.Pointer | null = null; private wheelAt = 0;
  private pinchDist() { const a = this.input.pointer1, b = this.input.pointer2; return Math.hypot(a.x - b.x, a.y - b.y); }
  private zoomBy(d: number) { setSettings({ zoom: Math.max(1, Math.min(MAX_ZOOM, get().settings.zoom + d / 2)) }); }
  private applyZoom() { const c = this.cameras.main, m = { x: c.midPoint.x, y: c.midPoint.y }; c.setZoom(get().settings.zoom); c.centerOn(m.x, m.y); this.me.setScaleFor(c.zoom); for (const f of this.folk.values()) f.me.setScaleFor(c.zoom); for (const m of this.mates.values()) m.me.setScaleFor(c.zoom); }
  private clampCam() { const c = this.cameras.main, m = { x: c.scrollX + c.width / 2, y: c.scrollY + c.height / 2 }, t = toTile(m.x, m.y), k = (v: number, max: number) => Math.max(BORDER, Math.min(max - BORDER, v)), x = k(t.x, this.wide), y = k(t.y, this.tall); if (x !== t.x || y !== t.y) c.centerOn(isoX(x, y), isoY(x, y)); }
  private tileAt(p: Pt): Pt { const w = this.cameras.main.getWorldPoint(p.x, p.y), t = toTile(w.x, w.y); return { x: Math.floor(t.x), y: Math.floor(t.y) }; }
  /** Werkzeug auf die Kachel vor der Figur anwenden (Tastatur). */
  private useFront() {
    if (this.line) { void this.reel(); return; }
    if (this.me.busy || this.running) return;
    const pest = this.pests.near(this.me, 1.9); if (pest) { void this.swing(pest); return; }
    const near = [...this.folk.values()].filter((f) => f.on).map((f) => ({ f, d: Math.hypot(f.me.x - this.me.x, f.me.y - this.me.y) })).filter((e) => e.d < 2.3).sort((p, q) => p.d - q.d)[0];
    if (near && this.bare) { this.approach(near.f.id); return; }
    const a = (this.me.dir * Math.PI) / 4, x = Math.floor(this.me.x + Math.cos(a) * 0.95), y = Math.floor(this.me.y + Math.sin(a) * 0.95), o = this.occ.get(key(x, y));
    if (this.roomy && x === HOUSE_EXIT.x && y === HOUSE_EXIT.y) { this.walkTo({ x, y }); return; }
    if ((get().tool === 'axe' || get().tool === 'pick' || (get().tool === 'sickle' && this.area !== 'farm')) && o && this.hewable(o)) { this.hew(o); return; }
    if (this.bare && o && this.usable(o)) { this.useObject(o); return; }
    if (this.canHelp(x, y)) { this.helpAt(x, y); return; }
    if (this.isWater({ x, y })) { this.fishAt({ x, y }); return; }
    const c = this.actionAt(x, y), why = this.check(c);
    if (why === null && this.asks(c)) return;
    if (why === null) this.enqueue(x, y); else if (why) toast(why, { bad: true });
  }
  private tap(p: Phaser.Input.Pointer) {
    const s = get(), w = this.cameras.main.getWorldPoint(p.x, p.y), t = this.tileAt(p);
    if (s.talk || s.scene || s.intro || this.moving) return; this.sceneGoal = null;
    if (this.line) { void this.reel(); return; }
    const who = this.bare ? this.folkAt(w.x, w.y) : null, mate = this.bare ? this.mateAt(w.x, w.y) : null;
    if (mate && !(who && who.me.x + who.me.y > mate.me.x + mate.me.y)) { sfx('click'); set({ card: mate.id, hover: null }); return; }
    if (who) { this.approach(who.id); return; }
    const pest = this.pests.at(w.x, w.y); if (pest) { this.jobs = []; this.path = []; this.foe = pest.id; return; } this.foe = null;
    const fae = this.spirits.at(w.x, w.y); if (fae) { this.meetSpirit(fae); return; }
    const find = this.feast.at(w.x, w.y); if (find) { this.pickFind(find); return; }
    if (this.home && s.tool !== 'deco' && this.feast.parcelAt(w.x, w.y)) { this.openParcel(); return; }
    const imp = this.bare ? this.gnomes.at(w.x, w.y) : null; if (imp) { this.meetGnome(imp.id, imp.spot); return; }
    const fam = this.bare ? this.kin.at(w.x, w.y) : null; if (fam) { this.greetKin(fam); return; }
    const pet = this.bare && this.home ? this.herd.at(w.x, w.y) : null, stable = pet && this.objects[pet.a.home];
    if (stable) { sfx('click'); this.tend(pet.a.id); return; }
    this.seek = null;
    const road = this.onRoad(t); if (road) { this.jobs = []; this.walkTo(gate(road).edge); return; }
    if (this.roomy && !s.deco && t.x === HOUSE_EXIT.x && t.y >= HOUSE_EXIT.y && t.y < HOUSE_EXIT.y + 2) { this.jobs = []; this.walkTo(HOUSE_EXIT); return; }
    if (s.tool === 'deco') {
      if (s.deco) { this.placeDeco(t, p.wasTouch, w); return; }
      const hit = this.objectAt(w.x, w.y, (e) => e.kind !== 'marker'), o = hit && isWild(hit.kind) ? null : hit;
      if (s.picked) { set({ picked: null }); return; }
      if (hit && !o) toast('Das räumst du mit der Hand weg, nicht beim Gestalten.');
      set({ selected: o?.id ?? null }); if (o) sfx('click');
      return;
    }
    if (this.home && s.tool === 'hand' && (s.hand === 'compost' || s.hand === 'star_compost') && this.plots[key(t.x, t.y)]) { this.dung(s.hand, t); return; }
    const seed = this.home && s.tool === 'hand' && s.hand && isTreeSeed(s.hand) && !this.objectAt(w.x, w.y, (e) => this.usable(e)) ? s.hand : null;
    if (seed && !this.isWater(t) && !this.plots[key(t.x, t.y)]) { this.sowTree(seed, t); return; }
    const wood = this.target(w); if (wood) { this.hew(wood); return; }
    if (this.canHelp(t.x, t.y)) { this.jobs = this.running ? this.jobs.slice(0, 1) : []; this.path = []; this.helpAt(t.x, t.y); return; }
    const o = this.objectAt(w.x, w.y, (e) => this.usable(e));
    if (o && this.bare) { this.useObject(o); return; }
    if (this.isWater(t)) { this.fishAt(t); return; }
    const a = this.actionAt(t.x, t.y), why = this.check(a);
    if (why === null && this.asks(a)) return;
    if (why === null) { this.jobs = this.running ? this.jobs.slice(0, 1) : []; this.path = []; this.enqueue(t.x, t.y); return; }
    if (this.plots[key(t.x, t.y)] && !this.bare) { toast(why, { bad: true }); return; }
    if (o) { this.useObject(o); return; }
    this.jobs = this.running ? this.jobs.slice(0, 1) : [];
    if (!this.blocked(t.x, t.y)) this.walkTo(t);
  }
  /** Landstraße am Kartenrand: führt in ein anderes Gebiet. */
  /** Wege am Rand gehen ohne Naht in die Straße hinaus über */
  private roads(o: Pt) { return [[0, -1], [1, 0], [0, 1], [-1, 0]].reduce((m, [a, b], i) => m | (terrainAt(o.x + a, o.y + b, this.area, this.land) === 'road' ? 1 << i : 0), 0); }
  private onRoad(t: Pt) { return exitAt(t.x, t.y, this.area, 1); }
  /** Hohe Wand unter dem Zeiger: Kachel und Seite. */
  private wallAt(w: Pt): { x: number; y: number; rot: number } | null {
    for (const e of planOf(this.occ.land).walls) {
      if (e.low) continue; const dx = w.x - isoX(e.x + 0.5, e.y + 0.5), base = isoY(e.x + 0.5, e.y + 0.5) - 16 + Math.abs(dx) / 2;
      if ((e.side ? dx < 0 && dx >= -32 : dx >= 0 && dx < 32) && w.y <= base + 4 && w.y > base - WALL_PX) return { x: e.x, y: e.y, rot: e.side };
    }
    return null;
  }
  private furnishAt(w: Pt, touch: boolean) {
    const d = get().deco!, hang = objectDef(d.kind).layer === 'wall', spot = hang ? this.wallAt(w) : null; if (hang && !spot) { toast('Tippe auf eine freie Stelle an der Wand.', { bad: true }); return; }
    const rot = spot?.rot ?? d.rot, [fw, fh] = footprint(d.kind, rot), t = toTile(w.x, w.y), here = spot ?? { x: Math.floor(t.x) - Math.floor((fw - 1) / 2), y: Math.floor(t.y) - Math.floor((fh - 1) / 2) }, g = this.ghostAt, again = !!g && (hang ? g.x === here.x && g.y === here.y && d.rot === rot : t.x >= g.x && t.y >= g.y && t.x < g.x + fw && t.y < g.y + fh);
    if (touch && !again) { if (d.rot !== rot) set({ deco: { ...d, rot } }); this.ghostAt = { x: here.x, y: here.y }; this.drawHover(); toast('Tippe noch einmal, um es hier aufzustellen.'); return; }
    const at = touch ? g! : { x: here.x, y: here.y }, a: Action = d.moveId ? { type: 'arrange', id: d.moveId, x: at.x, y: at.y, rot } : { type: 'furnish', kind: d.kind, x: at.x, y: at.y, rot }, why = this.check(a);
    if (why) { toast(why, { bad: true }); sfx('bad'); return; }
    this.ghostAt = null; void act(a).then((ok) => { if (!ok) return; sfx('place'); if (d.moveId) set({ deco: null }); });
  }
  // ---------- Gestalten ----------
  private get dragging() { const m = this.press?.mode; return m === 'brush' || m === 'frame' || m === 'carry'; }
  /** Was beim Ziehen passiert: malen, Rahmen aufziehen oder etwas mitnehmen. Sonst bewegt sich die Kamera. */
  private dragFrom(p: Phaser.Input.Pointer, t: Pt): { mode?: Drag; grab?: string } {
    const s = get(); if (s.tool !== 'deco' || !this.home || s.panel) return {};
    if (s.deco) { const [w, h] = footprint(s.deco.kind, s.deco.rot); return !s.deco.moveId && s.brush !== 'one' && w * h === 1 ? { mode: 'brush' } : {}; }
    if (s.framing) return { mode: 'frame' };
    const w = this.cameras.main.getWorldPoint(p.x, p.y), o = this.objectAt(w.x, w.y, (e) => !isFixed(e.kind)), under = this.occ.get(key(t.x, t.y)), soil = this.occ.ground.get(key(t.x, t.y));
    if (s.picked) return s.picked.plots.includes(key(t.x, t.y)) || [o, under, soil].some((e) => e && s.picked!.ids.includes(e.id)) ? { mode: 'carry' } : {};
    return o ? { grab: o.id } : {};
  }
  private dragTo(t: Pt) {
    const q = this.press!; if (q.mode === 'tap') { q.mode = 'carry'; set({ selected: null, picked: { ids: [q.grab!], plots: [] } }); }
    if (t.x === q.to.x && t.y === q.to.y) return;
    if (q.mode === 'brush' && get().brush === 'row') q.cells.push(...lineCells(q.to, t)); q.to = t; this.drawHover();
  }
  /** Kacheln, die der Pinsel gerade belegt */
  private brushed(q: NonNullable<typeof this.press>) { const d = get().deco!; return get().brush === 'area' ? areaCells(q.from, q.to, objectDef(d.kind).category === 'fence') : q.cells; }
  /** Neue Teile bekommen den gewählten Anstrich. */
  private dyed(d: Design): Design { const look = get().deco?.look; return look ? { ...d, add: d.add.map((a) => ({ ...a, look })) } : d; }
  private drop(q: NonNullable<typeof this.press>) {
    const s = get(), st = s.state!;
    if (q.mode === 'brush' && s.deco) {
      const plan = planCells(st, s.deco.kind, s.deco.rot, this.brushed(q), now()); this.drawHover();
      if (!plan.design.add.length && !plan.design.stow.length) { if (plan.why) { toast(plan.why, { bad: true }); sfx('bad'); } return; }
      void design(this.dyed(plan.design)).then((ok) => { if (ok && plan.why && plan.why !== 'Hier ist kein Platz.') toast(plan.why, { bad: true }); });
    } else if (q.mode === 'frame') {
      const l = pickArea(st, q.from, q.to), any = l.ids.length + l.plots.length; if (!any) toast('Im Rahmen steht nichts.'); else sfx('click'); set({ framing: !any, picked: any ? l : null }); this.drawHover();
    } else if (q.mode === 'carry' && s.picked) {
      const dx = q.to.x - q.from.x, dy = q.to.y - q.from.y, d = shift(st, s.picked, dx, dy), one = !!q.grab, n = d.move.length + d.plots.length;
      if ((!dx && !dy) || !n) { if (one) set({ picked: null }); this.drawHover(); return; }
      if (n > MAX_DESIGN || !designFits(st, d)) { toast(n > MAX_DESIGN ? 'Das ist zu viel auf einmal.' : 'Hier ist kein Platz.', { bad: true }); sfx('bad'); if (one) set({ picked: null }); this.drawHover(); return; }
      const plots = d.plots.map((p) => key(p.tx, p.ty)); void design(d).then((ok) => { set({ picked: one || !ok ? null : { ids: d.move.map((m) => m.id), plots } }); });
    }
  }
  private ghostOf(kind: ObjectKind, x: number, y: number, rot: number, ok: boolean, look?: Paintwork | null): Img[] {
    const [w, h] = footprint(kind, rot), path = isFlat(kind), cx = x + (path ? 0 : w / 2), cy = y + (path ? 0 : h / 2), make = (n: string, d: number) => this.sprite(n, isoX(cx, cy), isoY(cx, cy)).setDepth(d).setAlpha(0.75).setTint(ok ? 0xffffff : 0xff9a8a);
    return [...(kind === 'mill' ? [make('sails.0', 951 + (x + y) / 100)] : []), make(this.frameOf({ kind, rot, x, y, look }), path ? DEPTH.mark : 950 + (x + y) / 100)];
  }
  /** Vorschau beim Ziehen: neue Teile, Rahmen oder die mitgenommene Auswahl. */
  private drawDrag(q: NonNullable<typeof this.press>) {
    const s = get(), st = s.state!; this.game.canvas.style.cursor = q.mode === 'carry' ? 'grabbing' : 'crosshair'; if (s.hover) set({ hover: null });
    if (q.mode === 'frame') { const [x, y] = [Math.min(q.from.x, q.to.x), Math.min(q.from.y, q.to.y)]; this.diamond(this.mark, x, y, Math.abs(q.to.x - q.from.x) + 1, Math.abs(q.to.y - q.from.y) + 1, 0xfff0a8, 1, 0.25); return; }
    if (q.mode === 'brush' && s.deco) {
      const cells = this.brushed(q), { design: d, stock, coins, gems, marks } = planCells(st, s.deco.kind, s.deco.rot, cells, now()), lawn = s.deco.kind === 'lawn', cut = lawn ? d.stow.map((id) => st.objects[id]) : [], on = new Set([...d.add, ...cut].map((a) => key(a.x, a.y)));
      for (const c of cells) this.diamond(this.mark, c.x, c.y, 1, 1, on.has(key(c.x, c.y)) ? 0xc8ff9a : 0xff7a6a, on.has(key(c.x, c.y)) ? 0.8 : 0.4, on.has(key(c.x, c.y)) ? 0.3 : 0.12);
      this.ghost = [...d.add, ...cut.map((o) => ({ kind: 'lawn' as const, x: o.x, y: o.y, rot: 0 }))].flatMap((a) => this.ghostOf(a.kind, a.x, a.y, a.rot, true, s.deco!.look));
      const p = this.input.activePointer, k = this.game.canvas.clientWidth / this.scale.width, price = [coins && `${coins} Münzen`, gems && `${gems} Sonnentaler`, marks && `${marks} Festmarken`, stock && `${stock} aus dem Lager`].filter(Boolean).join(', ');
      set({ hover: { x: p.x * k, y: p.y * k, title: lawn ? 'Boden wegnehmen' : `${d.add.length}x ${objectDef(s.deco.kind).name}`, text: lawn ? (cut.length ? `${cut.length} ins Lager` : 'Hier ist schon Wiese.') : price || 'Hier ist kein Platz.' } }); return;
    }
    if (q.mode === 'carry' && s.picked) {
      const d = shift(st, s.picked, q.to.x - q.from.x, q.to.y - q.from.y), ok = designFits(st, d);
      for (const p of d.plots) this.diamond(this.mark, p.tx, p.ty, 1, 1, ok ? 0xb98656 : 0xff7a6a, 1, 0.6);
      for (const m of d.move) { const o = st.objects[m.id], [w, h] = footprint(o.kind, m.rot); this.diamond(this.mark, m.x, m.y, w, h, ok ? 0xc8ff9a : 0xff7a6a, 1, 0.3); this.views.get(m.id)?.imgs.forEach((i) => i.setTint(0x8f86a8)); }
      this.ghost = d.move.flatMap((m) => this.ghostOf(st.objects[m.id].kind, m.x, m.y, m.rot, ok, st.objects[m.id].look));
    }
  }
  private placeDeco(t: Pt, touch: boolean, world: Pt) {
    if (this.area === 'house') { this.furnishAt(world, touch); return; }
    const { deco: d } = get(), [w, h] = footprint(d!.kind, d!.rot), x = t.x - Math.floor((w - 1) / 2), y = t.y - Math.floor((h - 1) / 2);
    // Auf dem Touchscreen zeigt der erste Tipp die Vorschau, der zweite bestätigt
    if (touch && !(this.ghostAt && t.x >= this.ghostAt.x && t.y >= this.ghostAt.y && t.x < this.ghostAt.x + w && t.y < this.ghostAt.y + h)) { this.ghostAt = { x, y }; this.drawHover(); toast('Tippe noch einmal, um es hier aufzustellen.'); return; }
    const at = touch ? this.ghostAt! : { x, y }, plan = !d!.moveId && w * h === 1 ? planCells(get().state!, d!.kind, d!.rot, [at], now()) : null, part = plan?.design ?? { ...NO_DESIGN, ...(d!.moveId ? { move: [{ id: d!.moveId, ...at, rot: d!.rot }] } : { add: [{ kind: d!.kind, ...at, rot: d!.rot }] }) };
    const why = plan && !part.add.length && !part.stow.length ? plan.why ?? (d!.kind === 'lawn' ? 'Hier ist schon Wiese.' : 'Das liegt hier schon.') : this.check({ type: 'design', ...part });
    if (why) { toast(why, { bad: true }); sfx('bad'); return; }
    this.ghostAt = null; void design(this.dyed(part)).then((ok) => { if (ok && d!.moveId) set({ deco: null, selected: null }); });
  }

  // ---------- Anzeige ----------
  private diamond(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, line: number, fill: number) {
    const q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => new Phaser.Math.Vector2(isoX(a, b), isoY(a, b)));
    if (fill) g.fillStyle(color, fill).fillPoints(q, true);
    if (line) g.lineStyle(1, color, line).strokePoints(q, true, true);
  }
  /** Zeigt, welche Kacheln ein Sprenger erreicht */
  private sprayMark(o: { kind: ObjectKind; x: number; y: number }) { if (this.area === 'farm') for (const c of sprayCells(o)) this.diamond(this.mark, c.x, c.y, 1, 1, 0x7fd0ff, 0.8, 0.22); }
  /** Wasserbogen von jedem Sprenger: am frühen Morgen dicht, danach ab und zu */
  private spray() {
    if (this.area !== 'farm' || this.weather === 'rain' || !sprayOn(now())) return; const early = gameTime(now()).clock < 8; this.sprayTick++;
    for (const v of this.views.values()) if (isSprinkler(v.obj.kind) && (early || (this.sprayTick + v.obj.x + v.obj.y) % 8 === 0)) {
      const { x, y } = v.obj, sx = isoX(x + 0.5, y + 0.5), sy = isoY(x + 0.5, y + 0.5) - 20; if (!this.cameras.main.worldView.contains(sx, sy)) continue;
      const cells = sprayCells(v.obj); for (const c of cells.length > 8 ? cells : [...cells, ...cells]) { const tx = isoX(c.x + 0.5, c.y + 0.5) + (Math.random() - 0.5) * 36, ty = isoY(c.x + 0.5, c.y + 0.5) + (Math.random() - 0.5) * 16, d = this.add.image(sx, sy, 'drop').setDepth(890).setScale(2).setTint(Math.random() < 0.6 ? 0x4fa8e8 : 0xa8e0ff), top = Math.min(sy, ty) - 14, duration = 420 + Math.random() * 200;
        this.tweens.add({ targets: d, x: tx, duration, delay: Math.random() * 380 }).on('start', () => this.tweens.chain({ targets: d, tweens: [{ y: top, duration: duration * 0.4, ease: 'Quad.out' }, { y: ty, duration: duration * 0.6, ease: 'Quad.in' }], onComplete: () => d.destroy() })); }
    }
  }
  private drawGrid() {
    this.grid.clear(); if (!get().settings.grid && !(get().tool === 'deco' && this.home)) return;
    for (let x = BORDER; x < this.wide - BORDER; x++) for (let y = BORDER; y < this.tall - BORDER; y++) if (terrainAt(x, y, this.area, this.land) === (this.roomy ? 'floor' : 'grass')) this.diamond(this.grid, x, y, 1, 1, 0xffffff, 0.16, 0);
  }
  private drawHover() {
    if (!this.mark || !this.me) return;
    this.mark.clear(); this.ghost.forEach((g) => g.destroy()); this.ghost = [];
    const s = get(), p = this.hoverPointer;
    if (!s.state) return;
    const sel = s.selected ? this.objects[s.selected] : null;
    if (s.picked && !this.dragging) { for (const id of s.picked.ids) { const o = this.objects[id]; if (o) { const [w, h] = footprint(o.kind, o.rot); this.diamond(this.mark, o.x, o.y, w, h, 0xfff0a8, 1, 0.3); } } for (const k of s.picked.plots) { const e = this.plots[k]; if (e) this.diamond(this.mark, e.x, e.y, 1, 1, 0xfff0a8, 1, 0.3); } }
    if (sel && !s.deco) { const [w, h] = footprint(sel.kind, sel.rot); if (layerOf(sel.kind) !== 'wall') this.diamond(this.mark, sel.x, sel.y, w, h, 0xfff0a8, 1, 0.3); }
    for (const v of this.views.values()) if (v.imgs[0].isTinted) v.imgs.forEach((i) => i.clearTint());
    if (this.dragging) { this.drawDrag(this.press!); return; }
    if (s.deco && s.hover) set({ hover: null });
    if (s.deco && this.area === 'house') {
      const { deco: d } = s, hang = objectDef(d.kind).layer === 'wall', wp = p ? this.cameras.main.getWorldPoint(p.x, p.y) : null, spot = hang && wp && !this.ghostAt ? this.wallAt(wp) : null, rot = spot?.rot ?? d.rot, [w, h] = footprint(d.kind, rot), t = p ? this.tileAt(p) : null, at = this.ghostAt ?? (hang ? spot : t && { x: t.x - Math.floor((w - 1) / 2), y: t.y - Math.floor((h - 1) / 2) });
      if (!at) return;
      const ok = canFurnish(this.objects, this.occ.land, d.kind, at.x, at.y, rot, d.moveId), old = d.moveId ? this.views.get(d.moveId) : undefined; old?.imgs.forEach((i) => i.setTint(0x8f86a8));
      if (!hang) this.diamond(this.mark, at.x, at.y, w, h, ok ? 0xc8ff9a : 0xff7a6a, 1, 0.35);
      this.ghost = [this.sprite(this.frameOf({ kind: d.kind, rot, ...at }), isoX(at.x + w / 2, at.y + h / 2), isoY(at.x + w / 2, at.y + h / 2)).setDepth(layerOf(d.kind) === 'rug' ? DEPTH.mark : 950).setAlpha(0.75).setTint(ok ? 0xffffff : 0xff9a8a)];
      return;
    }
    if (s.deco) {
      const [w, h] = footprint(s.deco.kind, s.deco.rot), t = p ? this.tileAt(p) : null, at = this.ghostAt ?? (t && { x: t.x - Math.floor((w - 1) / 2), y: t.y - Math.floor((h - 1) / 2) });
      if (!at) return;
      const swap = !s.deco.moveId && w * h === 1 ? planCells(s.state, s.deco.kind, s.deco.rot, [at], now()).design : null, ok = swap ? swap.add.length + swap.stow.length > 0 : canPlace(s.state, s.deco.kind, at.x, at.y, s.deco.rot, s.deco.moveId);
      this.diamond(this.mark, at.x, at.y, w, h, ok ? 0xc8ff9a : 0xff7a6a, 1, 0.35);
      this.sprayMark({ kind: s.deco.kind, ...at });
      const n = this.frameOf({ ...s.deco, ...at }), path = isFlat(s.deco.kind);
      const gx = isoX(at.x + w / 2, at.y + h / 2), gy = isoY(at.x + w / 2, at.y + h / 2);
      this.ghost = [...(s.deco.kind === 'mill' ? [this.sprite('sails.0', gx, gy).setDepth(951).setAlpha(0.75)] : []), this.sprite(n, isoX(at.x + (path ? 0 : w / 2), at.y + (path ? 0 : h / 2)), isoY(at.x + (path ? 0 : w / 2), at.y + (path ? 0 : h / 2))).setDepth(path ? DEPTH.mark : 950).setAlpha(0.75).setTint(ok ? 0xffffff : 0xff9a8a)];
      return;
    }
    if (!p) { if (s.hover) set({ hover: null }); return; }
    const t = this.tileAt(p), w = this.cameras.main.getWorldPoint(p.x, p.y);
    const who = this.bare ? this.folkAt(w.x, w.y) : null;
    if (who || this.pests.at(w.x, w.y) || this.spirits.at(w.x, w.y) || this.feast.at(w.x, w.y) || (s.tool !== 'deco' && this.feast.parcelAt(w.x, w.y)) || (this.bare && (this.mateAt(w.x, w.y) || this.canHelp(t.x, t.y) || (this.isWater(t) && !this.objectAt(w.x, w.y, (e) => this.usable(e))) || this.herd.at(w.x, w.y) || this.gnomes.at(w.x, w.y))) || (s.tool !== 'deco' && this.onRoad(t))) { this.game.canvas.style.cursor = 'pointer'; this.updateTip(null); return; }
    const o = s.tool === 'deco' ? this.objectAt(w.x, w.y, (e) => !isFixed(e.kind)) : this.bare ? this.target(w) ?? this.objectAt(w.x, w.y, (e) => this.usable(e)) : null;
    if (o) { this.sprayMark(o); this.views.get(o.id)?.imgs.forEach((i) => i.setTint(0xfff0b8)); }
    else if (this.roomy && t.x === HOUSE_EXIT.x && t.y >= HOUSE_EXIT.y && t.y < HOUSE_EXIT.y + 2) { this.game.canvas.style.cursor = 'pointer'; this.diamond(this.mark, HOUSE_EXIT.x, HOUSE_EXIT.y, 1, 1, 0xfff0a8, 1, 0.25); this.updateTip(null); return; }
    else if (s.tool !== 'deco') {
      const why = this.check(this.actionAt(t.x, t.y)), plot = this.plots[key(t.x, t.y)];
      if (why === null) { const a = this.actionAt(t.x, t.y), n = a?.type === 'clear' ? 1 : this.broad, lo = Math.floor((n - 1) / 2); if (n > 1) this.diamond(this.mark, t.x - lo, t.y - lo, n, n, 0xc8ff9a, 0.6, 0.12); this.diamond(this.mark, t.x, t.y, 1, 1, 0xc8ff9a, 1, 0.3); }
      else if (!this.bare && plot) this.diamond(this.mark, t.x, t.y, 1, 1, 0xff9a8a, 0.9, 0.15);
      else if (!this.blocked(t.x, t.y)) this.diamond(this.mark, t.x, t.y, 1, 1, 0xffffff, 0.55, 0.08);
    }
    this.game.canvas.style.cursor = o || (this.plots[key(t.x, t.y)] && this.bare) ? 'pointer' : 'default';
    this.updateTip(o);
  }
  private updateTip(o?: FarmObject | null) {
    const p = this.hoverPointer, s = get();
    if (!p || !s.state || s.deco || this.press?.mode === 'pan') { if (s.hover) set({ hover: null }); return; }
    const t = this.tileAt(p), plot = this.plots[key(t.x, t.y)], k = this.game.canvas.clientWidth / this.scale.width;
    let title = '', text = '';
    const w = this.cameras.main.getWorldPoint(p.x, p.y), who = this.bare ? this.folkAt(w.x, w.y) : null, mate = this.bare ? this.mateAt(w.x, w.y) : null;
    if (mate) { title = mate.name; text = this.isFriend(mate.id) ? 'befreundet' : 'spielt gerade mit'; }
    else if (who) { title = met(s.state.bonds[who.id]) ? `${NPCS[who.id].name}, ${NPCS[who.id].job}` : 'Unbekanntes Gesicht'; text = who.pose.text; }
    else if (this.pests.at(w.x, w.y)) { const c = CRITTERS[this.pests.at(w.x, w.y)!.kind]; title = c.name; text = c.text; }
    else if (this.spirits.at(w.x, w.y)) { const e = this.spirits.at(w.x, w.y)!, known = !!get().state!.player.life.spirits[e]; title = known ? spiritDef(e).name : 'Wer ist das?'; text = known ? spiritDef(e).title : 'Vorsichtig näher kommen'; }
    else if (this.feast.at(w.x, w.y)) { title = feastAt(now())?.def.find?.[0] ?? ''; text = 'Schnell aufheben!'; }
    else if (this.home && s.tool !== 'deco' && this.feast.parcelAt(w.x, w.y)) { title = 'Paket vom Talversand'; text = 'Auspacken'; }
    else if (this.bare && this.gnomes.at(w.x, w.y)) { const e = this.gnomes.at(w.x, w.y)!; title = e.spot ? 'Nanu?' : gnomeDef(e.id).name; text = e.spot ? 'Da glitzert ein Flügel' : gnomeDef(e.id).skill ?? 'Fühlt sich bei dir wohl'; }
    else if (this.bare && this.herd.at(w.x, w.y)) { const { a } = this.herd.at(w.x, w.y)!, m = moodOf(a, now()), d = ANIMALS[a.kind]; title = `${a.name}, ${d.name}`; text = m.ready ? 'Hat etwas für dich' : m.food <= 0 ? 'Hat Hunger' : m.readyAt ? `Fertig in ${duration(m.readyAt - now())}` : 'Wird bald hungrig'; }
    else if (!o && this.roomy && t.x === HOUSE_EXIT.x && t.y >= HOUSE_EXIT.y && t.y < HOUSE_EXIT.y + 2) title = 'Hinausgehen';
    else if (s.tool !== 'deco' && this.onRoad(t)) { const { to } = this.onRoad(t)!; title = to === 'farm' ? 'Zu deiner Farm' : `Nach: ${areaName(to)}`; }
    else if (!o && this.bare && this.isWater(t)) { title = WATERS[this.area]!; text = met(s.state.bonds.ben) ? (this.season === 'winter' && this.area !== 'beach' && this.area !== 'sea' ? 'Eisloch schlagen und angeln' : 'Angel auswerfen') : 'Ben im Dorf leiht dir eine Angel'; }
    else if (o) { const HINT = { serve: 'An den Tresen', exhibit: 'Ansehen', trader: 'Stöbern', cradle: 'Hineinschauen', cook: 'Kochen', tv: 'Einschalten', fruit: this.home && !this.check({ type: 'pick', id: o.id }) ? 'Pflücken' : 'Noch hängt nichts dran', tower: 'Genauer ansehen', wardrobe: 'Kleidung wechseln', storage: 'Rucksack öffnen', chest: 'Truhe öffnen', shop: 'Kaufen und verkaufen', sit: 'Hinsetzen', tasks: 'Kalender ansehen', door: 'Anklopfen', stable: 'Tiere versorgen', work: this.workTip(o.id), gather: this.nodeTip(o), sign: 'Karte ansehen', fest: 'Spenden und Belohnungen', boat: 'Aufs Meer hinausfahren', house: 'Hineingehen', mail: 'Nachrichten lesen', sleep: 'Hinlegen', bath: 'Ein Bad nehmen', lamp: o.on ? 'Ausschalten' : 'Einschalten', curios: 'Fundstücke ansehen', story: chapterDone(s.state.player, CHAPTERS[0]) ? 'Hineinschauen' : 'Genauer ansehen', gnomes: 'Anklopfen', wild: this.wildTip(o), dig: this.digTip(o), mine: this.pitTip(o) }, d = objectDef(o.kind); title = d.name; text = !this.bare ? '' : (s.tool === 'axe' || s.tool === 'pick') && this.hewable(o) ? this.hewTip(o) : o.kind === 'smithy' ? 'Werkzeuge verbessern' : d.use ? HINT[d.use] : playOf(o.kind)?.verb ?? ''; }
    else if (o === undefined && s.hover && !plot) return;
    else if (plot) [title, text] = this.plotTip(plot);
    if (!title) { if (s.hover) set({ hover: null }); return; }
    if (s.hover?.title !== title || s.hover.text !== text || s.hover.x !== p.x * k || s.hover.y !== p.y * k) set({ hover: { x: p.x * k, y: p.y * k, title, text } });
  }
  private digTip(o: FarmObject) { const d = digDef(o.kind); return !d ? '' : !d.tool || tierOf(get().state!.player, d.tool) >= d.tier ? d.verb : `Dafür brauchst du eine Spitzhacke aus ${TIER_LABEL[d.tier - 1]}`; }
  private pitTip(o: FarmObject) { const { floor } = get().state!.player.life.mine; return o.kind === 'mine' ? 'In die Mine hinabsteigen' : o.kind === 'mine_up' ? (floor > 1 ? `Hinauf zu Ebene ${floor - 1}` : 'Hinaus ans Tageslicht') : o.kind === 'mine_down' ? `Hinab zu Ebene ${floor + 1}` : o.kind === 'mine_lift' ? 'Mit dem Förderkorb fahren' : o.on ? 'Leer geräumt' : 'Öffnen'; }
  private wildTip(o: FarmObject) { if (!isWild(o.kind)) return ''; const d = wildDef(o.kind); return tierOf(get().state!.player, d.tool) >= d.tier ? d.verb : `Dafür brauchst du eine ${TOOLS[d.tool].name} aus ${TIER_LABEL[d.tier - 1]}`; }
  private workTip(id: string) { const l = jobsAt(this.works, id), t = now(), last = l[l.length - 1]; return !last ? 'Etwas herstellen' : last.end <= t ? 'Fertig zum Abholen' : `Arbeitet noch ${duration(last.end - t)}`; }
  private plotTip(p: Plot): [string, string] {
    const t = farmNow(), wet = isWet(p, t);
    if (isDead(p, t)) return [`${CROPS[p.crop!].name}, verwelkt`, 'Falsche Jahreszeit. Räum das Feld mit der Sichel.'];
    if (!p.crop) return ['Acker', wet ? 'Nass. Bereit zum Säen.' : 'Bereit zum Säen.'];
    return [CROPS[p.crop].name, isRipe(p, t) ? 'Reif zum Ernten!' : `Noch ${nightsLeft(p, t)} ${nightsLeft(p, t) === 1 ? 'Nacht' : 'Nächte'}${wet ? (p.spray ? ', der Sprenger gießt' : '') : this.canHelp(p.x, p.y) ? '. Antippen und gießen helfen' : ' – gießen hilft'}`];
  }
  private splash(x: number, y: number, drops = 12) {
    for (let i = 0; i < drops; i++) {
      const tx = isoX(x + 0.5, y + 0.5) + (Math.random() - 0.5) * 40, ty = isoY(x + 0.5, y + 0.5) + (Math.random() - 0.5) * 18, d = this.add.image(tx + (isoX(this.me.x, this.me.y) - tx) * 0.4, ty - 26, 'drop').setDepth(x + y + 1.5);
      this.tweens.add({ targets: d, x: tx, y: ty, duration: 220 + Math.random() * 160, ease: 'Quad.in', onComplete: () => d.destroy() });
    }
  }
  private showGains(gains: Gain[]) {
    gains.forEach((g, n) => {
      const f = g.npc && this.folk.get(g.npc);
      if (g.npc && !f?.on) return;
      const who = f ? f.me : this.me, bx = g.x === undefined ? isoX(who.x, who.y) : isoX(g.x + 0.5, g.y! + 0.5), by = g.x === undefined ? isoY(who.x, who.y) - 70 : isoY(g.x + 0.5, g.y! + 0.5) - 24;
      ([[g.item, g.qty], ['coin', g.coins], ['gem', g.gems], ['marks', g.marks], ['heart', g.points]] as [string | undefined, number | undefined][]).filter(([i, q]) => i && q).forEach(([i, q], r) => {
        const icon = this.add.image(-10, 0, `i_${baseOf(i!)}`), txt = this.add.text(4, 0, q! < 0 ? `${q}` : `+${q}`, { fontFamily: '"Jersey 10"', fontSize: '32px', color: '#fff7d6', stroke: '#4a2c2a', strokeThickness: 8 }).setOrigin(0, 0.5).setScale(0.5);
        const c = this.add.container(bx, by - r * 18, gradeOf(i!) ? [icon, this.add.image(-3, 7, `i_grade_${gradeOf(i!)}`).setScale(0.5), txt] : [icon, txt]).setDepth(DEPTH.ui + 1).setAlpha(0).setScale(this.cameras.main.zoom > 2 ? 0.7 : 1);
        this.tweens.chain({ targets: c, tweens: [{ alpha: 1, y: c.y - 10, duration: 160, delay: n * 60 + r * 90 }, { y: c.y - 34, duration: 800 }, { alpha: 0, y: c.y - 42, duration: 220 }], onComplete: () => c.destroy() });
      });
    });
  }
}
