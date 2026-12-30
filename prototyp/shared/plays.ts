import type { ItemId } from './goods';
import type { Area } from './map';
import type { ObjectKind } from './objects';

/** Kleinigkeiten zum Anklicken. Was dabei herauskommt, entscheidet der Server, und alle im Gebiet sehen es. */
export type PlayFx = 'coin' | 'leaves' | 'petals' | 'dust' | 'sparks' | 'notes' | 'splash' | 'steam' | 'zzz' | 'hearts' | 'shake' | 'echo' | 'horn' | 'tune' | 'bubbles' | 'paint';
export interface PlayDef { verb: string; /** Sprechblase, eine davon */ lines: string[]; anim: 'use' | 'harvest' | 'hammer' | 'wave' | 'water' | 'dance'; fx: PlayFx; /** Einwurf in Münzen */ cost?: number; /** Das kann dabei auftauchen */ items?: ItemId[]; /** Der Gegenstand wackelt */ shake?: boolean }
const p = (verb: string, anim: PlayDef['anim'], fx: PlayFx, lines: string[], extra: Partial<PlayDef> = {}): PlayDef => ({ verb, anim, fx, lines, ...extra });
const WISH = ['Plitsch! Meinen Wunsch verrate ich nicht.', 'Ich wünsche mir einen Goldkarpfen!', 'Bitte Sonne für morgen!', 'Ob das wirklich Glück bringt?'];
const TREE = ['Da raschelt doch was!', 'Achtung, Blätterregen!', 'Hallo? Wohnt hier jemand?', 'Huch, das kitzelt im Nacken!'], SNIFF = ['Mmh, das duftet!', 'Ha… ha… hatschi!', 'So müsste Seife riechen.', 'Oh, eine Biene! Entschuldigung!'];
const tree = (...items: ItemId[]) => p('Schütteln', 'use', 'leaves', TREE, { items, shake: true }), flower = p('Daran riechen', 'harvest', 'petals', SNIFF), look = (...lines: string[]) => p('Betrachten', 'use', 'hearts', lines);
const SPRAY = p('Aufdrehen', 'use', 'splash', ['Iih, direkt ins Gesicht!', 'Der dreht sich wie ein Karussell.', 'Tsch-tsch-tsch-tsch!']);
export const PLAYS: Partial<Record<ObjectKind, PlayDef>> = {
  // Farm und Dorf
  sprinkler: SPRAY, sprinkler_steel: SPRAY, sprinkler_gold: SPRAY,
  well: p('Münze hineinwerfen', 'use', 'coin', WISH, { cost: 1 }), fountain: p('Münze hineinwerfen', 'use', 'coin', WISH, { cost: 1 }),
  oak: tree('wood'), birch: tree('wood'), pine: tree('wood'), apple: tree('apple'), palm: p('Schütteln', 'use', 'leaves', ['Kokosnuss von oben!', 'Aloha!', 'Die Palme schüttelt zurück.'], { shake: true }),
  bush: p('Hineinfassen', 'harvest', 'leaves', ['Irgendwas hat gequiekt.', 'Autsch, Dornen!', 'Nur ein Vogelnest. Pst!'], { items: ['berry'], shake: true }),
  hydrangea: flower, planter: flower, flowers_red: flower, flowers_yellow: flower, flowers_blue: flower, sunflowers: flower, lavender: flower, roses: flower, flower_cart: flower,
  rock: p('Umdrehen', 'harvest', 'dust', ['Darunter wohnt ein Käfer. Guten Tag!', 'Uff, der ist schwer!', 'Hier hat lange niemand nachgesehen.'], { items: ['stone'], shake: true }),
  hay: p('Im Heu wühlen', 'harvest', 'dust', ['Die Nadel ist hier nicht drin.', 'Hatschi! Heu in der Nase.', 'Riecht nach Sommerferien.'], { shake: true }),
  barrel: p('Planschen', 'harvest', 'splash', ['Brr, ist das kalt!', 'Platsch!', 'Da schwimmt ein Blatt wie ein Boot.']),
  scarecrow: p('Begrüßen', 'wave', 'shake', ['Guten Tag, Herr Stroh!', 'Hat der gerade gezwinkert?', 'Du machst das prima.'], { shake: true }),
  bread_stand: p('Kostprobe nehmen', 'use', 'hearts', ['Mmh, noch warm!', 'Nur ein klitzekleines Stück.', 'Martha, das ist göttlich!']),
  anvil: p('Hämmern', 'hammer', 'sparks', ['Kling, klang, klong!', 'Das wird mal ein Hufeisen.', 'Bei Oskar sieht das eleganter aus.']), forge: p('Blasebalg treten', 'use', 'sparks', ['Puh, ist das heiß!', 'Fauch!', 'Jetzt glüht es richtig.']),
  moon_lamp: look('Das Licht ist ganz kühl und weich.', 'Heute Nacht träume ich bestimmt vom Fliegen.'), mist_bowl: look('Der Nebel kräuselt sich zu einem Lächeln.', 'Pst. Ich glaube, ich höre den See.'), heart_crystal: look('Er summt! Ein bisschen schief.', 'Er leuchtet heller, wenn ich lache.'), star_rod: look('Der Stern hat gezwinkert!', 'Ob heute einer anbeißt?'),
  golden_sunflower: look('Sie dreht sich nach mir um!', 'Echtes Gold. Oder echt gelb.'),
  // Wald, See, Obstwiese und Steinbruch
  campfire: p('Marshmallow rösten', 'use', 'sparks', ['Außen knusprig, innen flüssig!', 'Ups, der ist schwarz.', 'Wer kennt eine Gruselgeschichte?', 'So warm hier.']),
  tent: p('Hineinkriechen', 'harvest', 'zzz', ['Fünf Minuten Mittagsschlaf.', 'Hier riecht es nach Abenteuer.', 'Da liegt noch eine Socke!'], { shake: true }),
  boat: p('Unter die Bank schauen', 'harvest', 'splash', ['Leinen los! Ach so, angebunden.', 'Es schaukelt!', 'Ahoi!'], { shake: true }),
  press: p('Kurbel drehen', 'hammer', 'splash', ['Tropf, tropf, süßer Saft!', 'Quietsch! Die braucht Öl.', 'Ein Schlückchen zum Probieren.'], { shake: true }),
  crate: p('In der Kiste kramen', 'harvest', 'dust', ['Unten liegen die besten.', 'Wer hat hier reingebissen?', 'Ganz schön staubig.'], { items: ['apple', 'plum', 'cherry'], shake: true }),
  mine: p('Hineinrufen', 'wave', 'echo', ['Haaallo! … allo … lo', 'Ist da wer? … wer … er', 'Juhuuu! … huuu … uu'], { items: ['stone', 'ore'] }),
  cliff: p('Abklopfen', 'hammer', 'dust', ['Tock, tock. Klingt hohl!', 'Ein Abdruck! Oder ein Kratzer.', 'Millionen Jahre alt und staubig.'], { items: ['stone'] }),
  cart: p('Anschubsen', 'use', 'shake', ['Alle einsteigen!', 'Quiiietsch!', 'Die rollt wohl nirgends mehr hin.'], { items: ['stone'], shake: true }),
  // Festwiese, Strand und Meer
  stage: p('Auftreten', 'dance', 'notes', ['Tralala, tirili!', 'Und jetzt alle!', 'Zugabe? Gern!', 'Danke, danke, ihr seid wunderbar!']), fest_center: p('Tanzen', 'dance', 'notes', ['Eins, zwei, Wiegeschritt!', 'Wer tanzt mit?', 'Mir ist ganz schwindlig!']),
  kettle: p('Hineinschauen', 'use', 'steam', ['Leer. Aber er riecht noch nach Suppe.', 'Hallooo! Ganz schön tief.', 'Bald wird hier wieder gekocht.']),
  garland: p('Anstupsen', 'use', 'sparks', ['Wie Glühwürmchen an der Schnur.', 'Bimmel, bammel!'], { shake: true }), fest_table: p('Naschen', 'use', 'hearts', ['Nur eins noch. Versprochen.', 'Wer hat den Kuchen gebacken?', 'Prost!']),
  sandcastle: p('Weiterbauen', 'harvest', 'dust', ['Noch ein Turm, dann ist sie fertig!', 'Hier kommt der Burggraben hin.', 'Hoffentlich bleibt die Flut weg.']),
  wheelhouse: p('Nebelhorn ziehen', 'use', 'horn', ['Tuuuuut!', 'Volle Kraft voraus!', 'Hier spricht die Kapitänsmütze.']),
  // Festschmuck
  blossom_arch: flower, beehive: p('Lauschen', 'use', 'petals', ['Summ, summ, summ.', 'Da drin ist Hochbetrieb.']), parasol: look('Endlich Schatten.', 'Fehlt nur noch ein Eis.'), lampion: p('Anstupsen', 'use', 'sparks', ['Schaukel, schaukel, Licht!', 'So schön bunt.'], { shake: true }),
  pumpkins: p('Abklopfen', 'use', 'dust', ['Klingt reif!', 'Der da grinst mich an.']), harvest_crown: look('Ein ganzes Jahr in einem Kranz.', 'Danke, liebe Felder.'), snowman: p('Umarmen', 'use', 'hearts', ['Kalt, aber herzlich.', 'Deine Nase sitzt schief. So!']), fairy_tree: look('Hundert kleine Sterne.', 'Ich könnte ewig hinsehen.'),
  // Im Haus
  stove: p('Kochen', 'hammer', 'steam', ['Es duftet nach Gemüsesuppe!', 'Eine Prise Salz. Oder zwei.', 'Hilfe, es kocht über!', 'Pfannkuchen für alle!']), sink: p('Abwaschen', 'harvest', 'bubbles', ['Blitzeblank!', 'Wer trocknet ab?', 'Seifenblasen!']),
  icebox: p('Naschen', 'use', 'hearts', ['Nur mal gucken …', 'Wer hat den Pudding gegessen?', 'Mitternachtssnack!']), counter: p('Teig kneten', 'hammer', 'dust', ['Mehl überall!', 'Das wird ein Brot. Vielleicht.', 'Noch einmal kräftig durch.']),
  bookshelf: p('Lesen', 'use', 'petals', ['Hier steht: Nasse Felder wachsen doppelt so schnell.', 'Kapitel 3: Der Goldkarpfen beißt nur ganz selten.', 'Aha! Glückliche Tiere geben mehr.', 'Es war einmal eine Rübe …', 'Hier steht: Auf See beißt es schneller.']),
  desk: p('Schreiben', 'use', 'petals', ['Liebes Tagebuch, heute war es schön.', 'Klecks! Schon wieder Tinte.', 'Einkaufsliste: Samen, Samen, Samen.']), globe: p('Drehen', 'use', 'shake', ['Und wo der Finger stoppt … Sonnental!', 'So viel Meer!', 'Einmal um die Welt.'], { shake: true }),
  piano: p('Klavier spielen', 'hammer', 'tune', ['Das kann ich auswendig!', 'Plim, plim, plam!', 'Und jetzt mit beiden Händen.']), easel: p('Malen', 'use', 'paint', ['Das ist eine Kuh. Glaube ich.', 'Mehr Blau!', 'Moderne Kunst.', 'Halt still, Sonnenblume!']),
  aquarium: p('Fische füttern', 'use', 'bubbles', ['Blubb!', 'Der kleine Rote ist der frechste.', 'Alle da. Eins, zwei, drei!']), teddy: p('Knuddeln', 'use', 'hearts', ['Er heißt Herr Brumm.', 'Ganz weich.', 'Du passt auf, ja?']), rocking_horse: p('Anschubsen', 'use', 'shake', ['Hüa!', 'Hoppe, hoppe!', 'Galopp!'], { shake: true }),
  house_plant: p('Gießen', 'water', 'petals', ['Trink, meine Kleine.', 'Schon wieder ein neues Blatt!']), fern: p('Gießen', 'water', 'petals', ['Der wuchert ja!', 'Ein Dschungel im Topf.']), cactus: p('Anfassen', 'use', 'petals', ['Aua!', 'Ich lerne es nie.', 'Der tut nur so gemütlich.']),
  wall_clock: p('Aufziehen', 'use', 'notes', ['Tick, tack.', 'Kuckuck!']), picture_farm: look('Ganz schön was geschafft.', 'Hier war früher nur Wiese.'), picture_sea: look('Man hört fast die Möwen.', 'Ich will wieder ans Meer.'), wreath: flower,
};
export const playOf = (k: ObjectKind): PlayDef | undefined => PLAYS[k];
/** So lange dauert es, bis dieselbe Stelle wieder etwas bringt, und so oft klappt es je Stunde. Ausprobieren darf man immer. */
export const PLAY_MS = 25 * 60_000, PLAYS_PER_HOUR = 20;

/** Fundstücke für die Sammlung. Jedes Gebiet hat seine eigenen. */
export const CURIOS = {
  clover: { name: 'Vierblättriges Kleeblatt', area: 'farm', text: 'Zwischen tausend dreiblättrigen versteckt.' }, horseshoe: { name: 'Rostiges Hufeisen', area: 'farm', text: 'Mit der Öffnung nach oben aufhängen!' },
  old_button: { name: 'Perlmuttknopf', area: 'village', text: 'Clara vermisst ihn seit dem Sommerball.' }, lucky_coin: { name: 'Glückstaler', area: 'village', text: 'Auf der Rückseite lacht eine Sonne.' },
  acorn_man: { name: 'Eichelmännchen', area: 'forest', text: 'Jemand hat ihm einen Hut geschnitzt.' }, owl_feather: { name: 'Eulenfeder', area: 'forest', text: 'So leise wie die Nacht.' }, pine_cone: { name: 'Goldener Zapfen', area: 'forest', text: 'Er glänzt nur im Abendlicht.' },
  bottle_post: { name: 'Flaschenpost', area: 'lake', text: '„Wer das liest: Wink mal!“' }, dragonfly: { name: 'Libelle aus Glas', area: 'lake', text: 'Dünner als Papier und bunt wie Öl.' },
  snail_shell: { name: 'Schneckenhaus', area: 'orchard', text: 'Der Mieter ist ausgezogen.' }, wax_bee: { name: 'Wachsbiene', area: 'orchard', text: 'Aus echtem Bienenwachs geformt.' },
  ammonite: { name: 'Ammonit', area: 'quarry', text: 'Eine Schnecke aus der Urzeit.' }, crystal: { name: 'Bergkristall', area: 'quarry', text: 'Im Licht wirft er kleine Regenbögen.' }, miner_lamp: { name: 'Grubenlampe', area: 'quarry', text: 'Sie hat schon viele heimgebracht.' },
  whistle: { name: 'Musikantenpfeife', area: 'fair', text: 'Sie kann nur ein Lied.' }, ribbon: { name: 'Festschleife', area: 'fair', text: 'Vom allerersten Erntefest.' },
  starfish: { name: 'Seestern', area: 'beach', text: 'Beim Wünschen vom Himmel gefallen.' }, amber: { name: 'Bernstein', area: 'beach', text: 'Eine Mücke hält darin Winterschlaf.' }, pirate_coin: { name: 'Piratendublone', area: 'beach', text: 'Ein Bissabdruck beweist: Sie ist echt.' },
} as const satisfies Record<string, { name: string; area: Area; text: string }>;
export type CurioId = keyof typeof CURIOS;
export const CURIO_IDS = Object.keys(CURIOS) as CurioId[];
export const curiosIn = (a: Area) => CURIO_IDS.filter((c) => CURIOS[c].area === a);
/** Doppelte Fundstücke bringen etwas Geld, ein vollständiges Gebiet Sonnentaler. */
export const CURIO_COINS = 10, CURIO_SET_GEMS = 2;
export interface Played { id: string; kind: ObjectKind; line: number; curio?: CurioId; first?: boolean; /** Gebiet vollständig */ set?: boolean }
