import type { Paintwork } from './paint';
import type { Season } from './time';
import type { ItemId } from './goods';

export type ObjectCategory = 'building' | 'path' | 'fence' | 'plant' | 'decor' | 'yard' | 'home' | /** Wildwuchs zum Wegräumen */ 'wild' | /** Bodenschicht: Wasser und Beläge, darauf darf etwas stehen */ 'ground' | /** Steht nur im Wasser */ 'wet';
export interface ObjectDef {
  name: string; w: number; h: number; category: ObjectCategory;
  /** blockiert das Laufen */ solid: boolean;
  price?: number; /** Baustoffe für Hofgebäude */ needs?: Partial<Record<ItemId, number>>; gems?: number; /** Preis in Festmarken, nur während des Festes dieser Jahreszeit */ marks?: number; fest?: Season; /** Anzahl Drehungen */ rots?: number;
  use?: 'cook' | 'tv' | /** Tresen in einem Dorfhaus */ 'serve' | /** Vitrine im Museum */ 'exhibit' | /** fahrender Händler */ 'trader' | 'cradle' | 'wardrobe' | 'storage' | 'shop' | 'sit' | 'tasks' | 'door' | 'stable' | 'work' | 'gather' | 'sign' | 'fest' | 'boat' | 'house' | 'mail' | 'sleep' | 'bath' | 'lamp' | 'curios' | 'story' | 'gnomes' | 'wild' | 'chest' | /** Obst vom eigenen Baum */ 'fruit' | 'tower' | /** In der Mine: abbauen */ 'dig' | /** Leiter, Förderkorb, Truhe und Eingang der Mine */ 'mine'; /** höchstens so viele je Farm */ max?: number; /** Baut nur Oskar in der Schmiede */ made?: boolean; /** Andenken eines Wesens, nicht zu kaufen */ spirit?: string;
  /** Möbel: Reiter im Katalog, Ebene (sonst Boden) und Sitzhöhe in Pixeln */ tab?: HomeTab; layer?: 'rug' | 'wall'; lift?: number;
}
const d = (name: string, category: ObjectCategory, price: number, extra: Partial<ObjectDef> = {}): ObjectDef =>
  ({ name, w: 1, h: 1, category, solid: category !== 'path', price, ...extra });

export const HOME_TABS = [['seat', 'Sitzen & Schlafen'], ['table', 'Tische & Schränke'], ['kitchen', 'Küche & Bad'], ['light', 'Licht & Musik'], ['fun', 'Spiel & Grün'], ['rug', 'Teppiche'], ['wall', 'Wand']] as const;
export type HomeTab = (typeof HOME_TABS)[number][0];
const h = (name: string, tab: HomeTab, price: number, extra: Partial<ObjectDef> = {}): ObjectDef => ({ name, w: 1, h: 1, category: 'home', solid: tab !== 'rug' && tab !== 'wall', price, tab, ...(tab === 'rug' || tab === 'wall' ? { layer: tab } : {}), ...extra });

/** Selbst gezogene Bäume, wachsen aus Samen und Setzlingen */
const sprig = (name: string, big = false): ObjectDef => ({ name, w: 1, h: 1, category: 'plant', solid: big, made: true, ...(big ? { use: 'fruit' as const } : {}) });
/** Einrichtung der Dorfhäuser, nicht zu kaufen */
const fit = (name: string, extra: Partial<ObjectDef> = {}): ObjectDef => ({ name, w: 2, h: 1, category: 'home', solid: true, rots: 2, ...extra });
const site = (name: string, w = 1, h = 1, use?: ObjectDef['use']): ObjectDef => ({ name, w, h, category: 'building', solid: true, use });
const wild = (name: string, extra: Partial<ObjectDef> = {}): ObjectDef => ({ name, w: 1, h: 1, category: 'wild', solid: true, use: 'wild', ...extra });
const fest = (name: string, marks: number, season: Season): ObjectDef => ({ name, w: 1, h: 1, category: 'decor', solid: true, marks, fest: season });

export const OBJECTS = {
  house: { name: 'Farmhaus', w: 5, h: 4, category: 'building', solid: true, use: 'house' },
  house2: { name: 'Haus mit Veranda', w: 5, h: 4, category: 'building', solid: true, use: 'house' }, house3: { name: 'Gutshaus', w: 5, h: 4, category: 'building', solid: true, use: 'house' },
  /** Zeigt, wie weit das Grundstück reicht */ marker: { name: 'Grenzstein', w: 1, h: 1, category: 'building', solid: true },
  barn: { name: 'Scheune', w: 5, h: 5, category: 'building', solid: true, use: 'chest' },
  stall: { name: 'Hofladen', w: 3, h: 2, category: 'building', solid: true, use: 'shop' },
  board: { name: 'Dorfkalender', w: 1, h: 1, category: 'building', solid: true, use: 'tasks' },
  // Nur im Dorf
  townhall: { name: 'Rathaus', w: 6, h: 5, category: 'building', solid: true, use: 'door' },
  bakery: { name: 'Bäckerei', w: 4, h: 4, category: 'building', solid: true, use: 'door' },
  smithy: { name: 'Schmiede', w: 4, h: 4, category: 'building', solid: true, use: 'door' },
  post: { name: 'Poststelle', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  cottage: { name: 'Claras Haus', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  fisher_hut: { name: 'Fischerhütte', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  inn: { name: 'Goldener Schöpflöffel', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  workshop: { name: 'Zimmerei', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  lab: { name: 'Labor Blitz', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  nursery: { name: 'Gärtnerei', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  beach_hut: { name: 'Strandhütte', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  vet: { name: 'Tierarztpraxis', w: 4, h: 3, category: 'building', solid: true, use: 'door' },
  museum: { name: 'Talmuseum', w: 4, h: 3, category: 'building', solid: true, use: 'door' }, trader_cart: { name: 'Fahrender Händler', w: 3, h: 2, category: 'building', solid: true, use: 'trader' },
  bake_oven: fit('Steinofen'), bread_shelf: fit('Brotregal'), mail_shelf: fit('Postregal'), bar_shelf: fit('Flaschenregal'), tool_rack: fit('Werkzeugregal'), shop_counter: fit('Tresen', { use: 'serve' }), lab_machine: fit('Blitzmaschine'), exam_table: fit('Behandlungstisch'), plant_table: fit('Pflanztisch'), net_rack: fit('Netzständer', { w: 1 }), vitrine: fit('Vitrine', { use: 'exhibit' }),
  /** Sieht je nach Fortschritt der Geschichte anders aus */ glasshouse: { name: 'Glashaus', w: 3, h: 3, category: 'building', solid: true, use: 'story' },
  bread_stand: { name: 'Brottheke', w: 2, h: 1, category: 'building', solid: true },
  anvil: { name: 'Amboss', w: 1, h: 1, category: 'building', solid: true }, forge: { name: 'Esse', w: 1, h: 1, category: 'building', solid: true },
  jetty: { name: 'Steg', w: 1, h: 1, category: 'building', solid: false },
  // Wald, See, Steinbruch und Festwiese
  log: site('Totholz', 1, 1, 'gather'), mushrooms: { ...site('Waldpilze', 1, 1, 'gather'), solid: false }, berrybush: site('Beerenstrauch', 1, 1, 'gather'), boulder: site('Felsbrocken', 1, 1, 'gather'), ore: site('Erzader', 1, 1, 'gather'), find: { ...site('Festfund', 1, 1, 'gather'), solid: false },
  cherry_tree: site('Kirschbaum', 1, 1, 'gather'), apple_tree: site('Apfelbaum', 1, 1, 'gather'), plum_tree: site('Pflaumenbaum', 1, 1, 'gather'), hive: site('Bienenstock', 1, 1, 'gather'), crate: site('Obstkiste'), press: site('Alte Obstpresse', 2, 2),
  signpost: site('Wegweiser', 1, 1, 'sign'), campfire: site('Lagerfeuer'), tent: site('Zelt', 2, 2), boat: site('Ruderboot', 2, 1), cliff: site('Felswand', 3, 2), mine: site('Alter Stollen', 3, 2, 'mine'), cart: site('Lore'),
  fest_center: site('Festplatz', 2, 2), fest_stall: site('Feststand', 3, 2, 'fest'), stage: site('Bühne', 4, 3), garland: site('Lichterkette'), kettle: site('Dorfkessel'), fest_table: site('Festtafel', 2, 1),
  // Strand und Meer
  shells: { ...site('Muscheln', 1, 1, 'gather'), solid: false }, driftwood: site('Treibholz', 1, 1, 'gather'), palm: site('Palme'), beach_chair: site('Strandkorb', 2, 1, 'sit'), sandcastle: site('Sandburg'), buoy: site('Boje'),
  cutter: site('Kutter „Möwe“', 7, 3, 'boat'), ship: { ...site('Kutter „Möwe“', 8, 3), solid: false }, wheelhouse: site('Steuerhaus', 2, 1),
  // Im Alten Stollen, siehe cave.ts und mine.ts
  mine_rock: site('Stollengestein', 1, 1, 'dig'), mine_ore: site('Erzader', 1, 1, 'dig'), mine_crystal: site('Amethystdruse', 1, 1, 'dig'), mine_silver: site('Silberader', 1, 1, 'dig'), mine_star: site('Sternenstein', 1, 1, 'dig'), glowcap: { ...site('Leuchtpilze', 1, 1, 'dig'), solid: false },
  mine_up: site('Leiter nach oben', 1, 1, 'mine'), mine_down: site('Leiter nach unten', 1, 1, 'mine'), mine_lift: site('Förderkorb', 1, 1, 'mine'), mine_chest: site('Schatztruhe', 1, 1, 'mine'), mine_lamp: site('Grubenlampe'), mine_spike: site('Tropfstein'),
  // Ställe und Betriebe
  coop: d('Hühnerstall', 'yard', 120, { needs: { wood: 20, stone: 8 }, w: 3, h: 2, use: 'stable', max: 2 }), shed: d('Weidestall', 'yard', 350, { needs: { wood: 45, stone: 20 }, w: 4, h: 3, use: 'stable', max: 2 }),
  mill: d('Windmühle', 'yard', 180, { needs: { wood: 20, stone: 12 }, w: 2, h: 2, use: 'work', max: 1 }), oven: d('Backofen', 'yard', 240, { needs: { stone: 24 }, w: 2, h: 2, use: 'work', max: 1 }),
  dairy: d('Käserei', 'yard', 420, { needs: { wood: 35, stone: 15 }, w: 3, h: 2, use: 'work', max: 1 }), jam_kitchen: d('Marmeladenküche', 'yard', 380, { needs: { wood: 35, stone: 12 }, w: 3, h: 2, use: 'work', max: 1 }), loom: d('Webstube', 'yard', 560, { needs: { wood: 45, stone: 15 }, w: 3, h: 2, use: 'work', max: 1 }),
  /** Ruine auf dem Hof, siehe tower.ts */ observatory: { name: 'Alte Sternwarte', w: 3, h: 3, category: 'building', solid: true, use: 'tower' },
  seedling_oak: sprig('Junge Eiche'), seedling_pine: sprig('Junge Tanne'), seedling_birch: sprig('Junge Birke'), seedling_apple: sprig('Apfelsetzling'), seedling_cherry: sprig('Kirschsetzling'), seedling_plum: sprig('Pflaumensetzling'),
  farm_apple: sprig('Eigener Apfelbaum', true), farm_cherry: sprig('Eigener Kirschbaum', true), farm_plum: sprig('Eigener Pflaumenbaum', true),
  store_chest: d('Lagertruhe', 'yard', 0, { made: true, use: 'chest' }),
  sprinkler: d('Kupfersprenger', 'yard', 100, { made: true }), sprinkler_steel: d('Stahlsprenger', 'yard', 340, { made: true }), sprinkler_gold: d('Goldsprenger', 'yard', 1000, { made: true }),
  path_dirt: d('Erdweg', 'path', 2), path_stone: d('Steinweg', 'path', 5), path_brick: d('Ziegelweg', 'path', 6),
  fence: d('Holzzaun', 'fence', 4), wall_stone: d('Steinmauer', 'fence', 8), hedge: d('Hecke', 'fence', 7), gate: d('Gartentor', 'fence', 15, { solid: false }),
  // Gelände. `lawn` ist nur der Pinsel, der Wasser und Beläge wieder wegnimmt.
  lawn: d('Wiese', 'ground', 0, { solid: false }), water: d('Wasser', 'ground', 3), bridge: d('Holzbrücke', 'wet', 12, { solid: false }), lily: d('Seerose', 'wet', 10), reeds: d('Schilf', 'wet', 8),
  soil_earth: d('Ackerboden', 'ground', 1, { solid: false }), soil_sand: d('Sand', 'ground', 2, { solid: false }), soil_gravel: d('Kies', 'ground', 2, { solid: false }), soil_slab: d('Steinplatten', 'ground', 5, { solid: false }), soil_deck: d('Holzdielen', 'ground', 5, { solid: false }),
  oak: d('Eiche', 'plant', 40), apple: d('Apfelbaum', 'plant', 55), birch: d('Birke', 'plant', 45), pine: d('Tanne', 'plant', 40),
  bush: d('Busch', 'plant', 12), hydrangea: d('Hortensie', 'plant', 25),
  flowers_red: d('Mohnblumen', 'plant', 8, { solid: false }), flowers_yellow: d('Narzissen', 'plant', 8, { solid: false }), flowers_blue: d('Kornblumen', 'plant', 8, { solid: false }),
  sunflowers: d('Sonnenblumen', 'plant', 14), lavender: d('Lavendel', 'plant', 12, { solid: false }), roses: d('Rosen', 'plant', 16, { solid: false }),
  rock: d('Findling', 'decor', 10), stump: d('Baumstumpf', 'decor', 10, { use: 'sit', lift: 6 }), hay: d('Heuballen', 'decor', 15), barrel: d('Regentonne', 'decor', 20),
  bench: d('Gartenbank', 'decor', 45, { w: 2, h: 1, rots: 2, use: 'sit' }),
  lantern: d('Laterne', 'decor', 35), scarecrow: d('Vogelscheuche', 'decor', 60), planter: d('Blumenkübel', 'decor', 22),
  log_pile: d('Holzstapel', 'decor', 25), windwheel: d('Windrad', 'decor', 40), bird_bath: d('Vogeltränke', 'decor', 60), rose_arch: d('Rosenbogen', 'decor', 80, { solid: false }), flower_cart: d('Blumenkarren', 'decor', 95, { w: 2, rots: 2 }), picnic: d('Picknicktisch', 'decor', 110, { w: 2, h: 2, rots: 2 }), swing: d('Hollywoodschaukel', 'decor', 160, { w: 2, rots: 2, use: 'sit', lift: 7 }), rooster: d('Goldener Hahn', 'decor', 400),
  well: d('Brunnen', 'decor', 180, { w: 2, h: 2 }), mailbox: d('Briefkasten', 'decor', 30, { use: 'mail' }),
  gnome_home: d('Elfenhaus', 'decor', 150, { w: 2, h: 2, max: 1, use: 'gnomes' }),
  moon_lamp: d('Mondlaterne', 'decor', 0, { made: true, max: 1, spirit: 'Mirabel' }), mist_bowl: d('Nebelschale', 'decor', 0, { made: true, max: 1, spirit: 'Quilla' }), heart_crystal: d('Herzkristall', 'decor', 0, { made: true, max: 1, spirit: 'Glimma' }), star_rod: d('Sternenangel', 'decor', 0, { made: true, max: 1, spirit: 'Nox' }),
  golden_sunflower: { name: 'Goldene Sonnenblume', w: 1, h: 1, category: 'decor', solid: true, gems: 12 },
  fountain: { name: 'Steinbrunnen', w: 2, h: 2, category: 'decor', solid: true, gems: 20 },
  // Festschmuck, nur gegen Festmarken
  blossom_arch: { ...fest('Blütenbogen', 14, 'spring'), solid: false }, beehive: fest('Bienenkorb', 9, 'spring'), parasol: fest('Sonnenschirm', 9, 'summer'), lampion: fest('Lampionmast', 14, 'summer'),
  pumpkins: fest('Kürbisberg', 9, 'autumn'), harvest_crown: fest('Erntekrone', 14, 'autumn'), snowman: fest('Schneemann', 9, 'winter'), fairy_tree: fest('Lichterbaum', 14, 'winter'),
  // Wildwuchs, siehe wild.ts
  tallgrass: wild('Hohes Gras', { solid: false }), wild_oak: wild('Wilde Eiche'), wild_pine: wild('Wilde Tanne'), wild_birch: wild('Wilde Birke'), wild_rock: wild('Feldstein'),
  weeds: wild('Unkraut', { solid: false }), bramble: wild('Dornengestrüpp'), twigs: wild('Äste', { solid: false }), old_stump: wild('Morscher Baumstumpf'), trunk: wild('Umgestürzter Baum', { w: 2 }), rubble: wild('Geröll'), crag: wild('Großer Felsen', { w: 2, h: 2 }),
  // Kommt über Nacht, siehe night.ts
  meteorite: wild('Meteorit', { w: 2, h: 2 }), giant_pumpkin: wild('Riesenkürbis', { w: 3, h: 3 }), giant_melon: wild('Riesenmelone', { w: 3, h: 3 }), giant_kale: wild('Riesenkohl', { w: 3, h: 3 }),
  // Möbel fürs Haus. Bei Drehung 0 steht die Rückseite an der hinteren rechten Wand.
  stool: h('Hocker', 'seat', 15, { use: 'sit', lift: 7 }), chair: h('Holzstuhl', 'seat', 25, { use: 'sit', rots: 4, lift: 7 }), armchair: h('Ohrensessel', 'seat', 90, { use: 'sit', rots: 4, lift: 6 }), sofa: h('Sofa', 'seat', 160, { w: 2, use: 'sit', rots: 4, lift: 6 }),
  bed: h('Bett', 'seat', 80, { h: 2, use: 'sleep', rots: 2 }), big_bed: h('Himmelbett', 'seat', 420, { w: 2, h: 2, use: 'sleep', rots: 2 }),
  side_table: h('Beistelltisch', 'table', 20), table: h('Esstisch', 'table', 60, { w: 2, rots: 2 }), desk: h('Schreibtisch', 'table', 110, { w: 2, rots: 2 }), dresser: h('Kommode', 'table', 85, { rots: 2 }), wardrobe: h('Kleiderschrank', 'table', 120, { w: 2, use: 'wardrobe', rots: 2 }), bookshelf: h('Bücherregal', 'table', 130, { w: 2, rots: 2 }), chest: h('Vorratstruhe', 'table', 70, { use: 'storage', rots: 2 }), cabinet: h('Vitrine', 'table', 260, { use: 'curios', rots: 2 }),
  tv: h('Fernseher', 'light', 260, { use: 'tv', rots: 2 }), stove: h('Küchenherd', 'kitchen', 180, { use: 'cook', rots: 2 }), counter: h('Arbeitsplatte', 'kitchen', 45, { rots: 2 }), sink: h('Spülstein', 'kitchen', 75, { rots: 2 }), icebox: h('Eisschrank', 'kitchen', 150, { rots: 2 }), bathtub: h('Badewanne', 'kitchen', 220, { w: 2, use: 'bath', rots: 2 }),
  cradle: { ...h('Wiege', 'fun', 0, { use: 'cradle', rots: 2, max: 1 }), price: undefined, made: true }, pet_bed: h('Körbchen', 'fun', 45),
  floor_lamp: h('Stehlampe', 'light', 45, { use: 'lamp' }), candles: h('Kerzenständer', 'light', 30, { use: 'lamp' }), fireplace: h('Kamin', 'light', 320, { w: 2, use: 'lamp', rots: 2 }), gramophone: h('Grammofon', 'light', 240, { use: 'lamp' }), piano: h('Klavier', 'light', 480, { w: 2, rots: 2 }),
  house_plant: h('Zimmerpalme', 'fun', 30), fern: h('Farn', 'fun', 20), cactus: h('Kaktus', 'fun', 25), aquarium: h('Aquarium', 'fun', 280, { w: 2, rots: 2 }), globe: h('Globus', 'fun', 95), easel: h('Staffelei', 'fun', 110, { rots: 2 }), teddy: h('Teddybär', 'fun', 40, { rots: 2 }), rocking_horse: h('Schaukelpferd', 'fun', 140, { rots: 2 }),
  rug_round: h('Runder Flickenteppich', 'rug', 35, { w: 2, h: 2 }), rug_long: h('Läufer', 'rug', 40, { w: 3, rots: 2 }), rug_flower: h('Blütenteppich', 'rug', 120, { w: 3, h: 2, rots: 2 }), rug_star: h('Sternenteppich', 'rug', 0, { w: 3, h: 3, price: undefined, gems: 6 }),
  window: h('Fenster', 'wall', 40, { rots: 2 }), picture_farm: h('Bild „Mein Hof“', 'wall', 35, { rots: 2 }), picture_sea: h('Bild „Die Möwe“', 'wall', 55, { rots: 2 }), mirror: h('Spiegel', 'wall', 60, { use: 'wardrobe', rots: 2 }), wall_clock: h('Kuckucksuhr', 'wall', 90, { rots: 2 }), wall_shelf: h('Wandbord', 'wall', 45, { rots: 2 }), wreath: h('Blumenkranz', 'wall', 30, { rots: 2 }),
} satisfies Record<string, ObjectDef>;

export type ObjectKind = keyof typeof OBJECTS;
export const OBJECT_KINDS = Object.keys(OBJECTS) as [ObjectKind, ...ObjectKind[]];
/** Gebäude, die man einlagern und wieder aufstellen, aber weder kaufen noch verkaufen kann */
export const isLoose = (k: ObjectKind) => k === 'barn' || k === 'board';
export const objectDef = (k: ObjectKind): ObjectDef => OBJECTS[k];
export interface FarmObject { id: string; kind: ObjectKind; x: number; y: number; rot: number; /** Lampe, Kamin oder Grammofon ist an */ on?: boolean; /** Anstrich */ look?: Paintwork | null }
export function footprint(kind: ObjectKind, rot: number): [number, number] {
  const o = objectDef(kind);
  return rot % 2 && (o.rots ?? 1) > 1 ? [o.h, o.w] : [o.w, o.h];
}
/** Liegt flach auf dem Boden und wird von der hinteren Ecke aus gezeichnet */
export const isFlat = (k: ObjectKind) => k === 'bridge' || ['path', 'ground'].includes(objectDef(k).category);
export const isPath = (k: ObjectKind) => objectDef(k).category === 'path';
