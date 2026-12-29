import type { GnomeDef } from './gnomes';
import type { StatKey } from './state';
import type { NpcId } from './npcs';

/** Aussehen: Haare, Kleid aus Blättern, Hut. Mehrere Elfen teilen sich eine Gestalt. */
export interface ElfLook { hair: string; coat: string; cap: string; hat: 'bell' | 'leaf' | 'petal' | 'acorn' | 'shroom' | 'star' | 'none'; wing: string }
export const ELF_LOOKS: ElfLook[] = [
  { hair: '#b5683a', coat: '#d9483f', cap: '#e86a5c', hat: 'bell', wing: '#ffe3d8' }, { hair: '#8a5a35', coat: '#e8893a', cap: '#6f9a44', hat: 'leaf', wing: '#ffeec4' },
  { hair: '#7da35c', coat: '#5f8a48', cap: '#8a5f42', hat: 'acorn', wing: '#dff0c4' }, { hair: '#cfe6f2', coat: '#4f8fc9', cap: '#7cc4e2', hat: 'petal', wing: '#d8f2ff' },
  { hair: '#f7dfa0', coat: '#f0a5bf', cap: '#ef86ab', hat: 'petal', wing: '#ffe6f0' }, { hair: '#9a95a8', coat: '#6b6f8a', cap: '#8a7fa8', hat: 'bell', wing: '#e6e2f2' },
  { hair: '#e9b56a', coat: '#35a99b', cap: '#f1c98a', hat: 'none', wing: '#d2f5ee' }, { hair: '#fff0b8', coat: '#5a4f96', cap: '#f0c03c', hat: 'star', wing: '#fff3c4' },
  { hair: '#c9474a', coat: '#7fae54', cap: '#5f9a4c', hat: 'leaf', wing: '#e6f7c9' }, { hair: '#5a3a2c', coat: '#c99be0', cap: '#a874cc', hat: 'petal', wing: '#f0e0fb' },
  { hair: '#f3ead6', coat: '#a9cfe6', cap: '#ffffff', hat: 'bell', wing: '#eef8ff' }, { hair: '#d97a35', coat: '#a5552e', cap: '#d9483f', hat: 'shroom', wing: '#ffe0b8' },
  { hair: '#3f3550', coat: '#3d6f8e', cap: '#f0c03c', hat: 'star', wing: '#cfe0ff' }, { hair: '#e8a8c4', coat: '#f6e08a', cap: '#f2b63c', hat: 'petal', wing: '#fffbd6' },
  { hair: '#6d4636', coat: '#b58a56', cap: '#8a5f42', hat: 'acorn', wing: '#f5e6c8' }, { hair: '#f0c86a', coat: '#6fbf8a', cap: '#e8504a', hat: 'shroom', wing: '#dcf7e2' },
  { hair: '#84c6b4', coat: '#e8735c', cap: '#f29a7c', hat: 'none', wing: '#ffe2da' }, { hair: '#b98ad0', coat: '#46558f', cap: '#6f7fc4', hat: 'bell', wing: '#dde2ff' },
  { hair: '#f5b13f', coat: '#d24f7c', cap: '#6f9a44', hat: 'leaf', wing: '#ffdcea' }, { hair: '#4d6b3c', coat: '#ead9b0', cap: '#d8b26a', hat: 'none', wing: '#f3f0d8' },
];

/** Wodurch eine Elfe einzieht. */
export type Need =
  | { stat: StatKey; n: number } | { hearts: NpcId; n: number } | { friends: number; n: number } | { fish: number } | { mine: number } | { tower: number } | { spirits: number } | { curios: number } | { chapter: true } | { married: true };
type Place = Pick<GnomeDef, 'area' | 'from' | 'to' | 'also' | 'never' | 'only' | 'season'>;
const hid = (name: string, look: number, place: Place, hint: string, hello: string): GnomeDef => ({ name, look, ...place, hint, hello });
const got = (name: string, look: number, need: Need, hello: string): GnomeDef => ({ name, look, need, hello });

/** Versteckte Elfen, die man an ihrem Ort zur richtigen Zeit entdeckt. */
export const HIDDEN_ELVES = {
  glimm: hid('Glimm', 7, { area: 'village', from: 19, to: 24 }, 'Abends im Dorf, wenn die Laternen angehen. Eine davon leuchtet ein bisschen zu fröhlich.', 'Ich bin gar keine Laterne! Aber danke fürs Anschauen.'),
  flocke: hid('Flocke', 10, { area: 'village', from: 8, to: 19, season: 'winter' }, 'Im Winter tagsüber im Dorf. Nicht jede Schneeflocke fällt nach unten.', 'Fang mich! Ach so, du hast mich ja schon.'),
  laubina: hid('Laubina', 18, { area: 'village', from: 9, to: 19, season: 'autumn' }, 'Im Herbst im Dorf, wo das Laub raschelt, obwohl kein Wind geht.', 'Raschel, raschel! Ich sortiere die Blätter nach Rot.'),
  tauwin: hid('Tauwin', 3, { area: 'farm', from: 6, to: 11 }, 'Früh am Morgen auf deiner Farm, solange das Gras noch nass ist.', 'Pscht, ich hänge gerade die Tautropfen auf.'),
  nachtfalter: hid('Nachtfalter', 17, { area: 'farm', from: 21, to: 2 }, 'Spätabends auf deiner Farm. Wer zu früh schläft, verpasst ihn.', 'Du gehst ja noch später ins Bett als ich!'),
  pfuetzi: hid('Pfützi', 16, { area: 'farm', from: 6, to: 22, only: ['rain'] }, 'An Regentagen auf deiner Farm. Platsch!', 'Nochmal springen! Nochmal! Du auch!'),
  farnja: hid('Farnja', 8, { area: 'forest', from: 6, to: 18, season: 'spring' }, 'Im Frühling im Flüsterwald, wenn sich der Farn ausrollt.', 'Einmal strecken … so, jetzt ist Frühling.'),
  pilzli: hid('Pilzli', 11, { area: 'forest', from: 8, to: 20, season: 'autumn' }, 'Im Herbst im Flüsterwald. Einer der Pilze hat Füße.', 'Nicht in den Korb! Ich bin nur verkleidet!'),
  eulalia: hid('Eulalia', 14, { area: 'forest', from: 20, to: 2 }, 'Nachts im Flüsterwald, wo die Eulen Unterricht haben.', 'Schuhu! Das war falsch? Ich übe noch.'),
  schlummer: hid('Schlummer', 13, { area: 'lake', from: 12, to: 17, season: 'summer' }, 'Im Sommer am Spiegelsee, zur Mittagsruhe im Schatten.', 'Gähn … noch fünf Minuten. Oder sechs.'),
  schilfa: hid('Schilfa', 19, { area: 'lake', from: 18, to: 24 }, 'Abends am Spiegelsee, wenn die Frösche ihr Konzert geben.', 'Ich dirigiere. Der dritte Frosch quakt immer zu früh.'),
  eisblume: hid('Eisblume', 10, { area: 'lake', from: 7, to: 20, season: 'winter' }, 'Im Winter am Spiegelsee. Sie malt das Eis an.', 'Vorsicht, frisch gemalt!'),
  glutherz: hid('Glutherz', 0, { area: 'quarry', from: 18, to: 24 }, 'Abends im Steinbruch, wenn die Felsen noch warm von der Sonne sind.', 'Fass mal den Stein an. Kuschelig, oder?'),
  tropfstein: hid('Tropfstein', 5, { area: 'quarry', from: 7, to: 22, only: ['rain'] }, 'Bei Regen im Steinbruch. Sie stellt Eimerchen auf.', 'Ich warte, bis hier eine Höhle draus wird. Dauert nicht mehr lange. Tausend Jahre.'),
  konfetti: hid('Konfetti', 13, { area: 'fair', from: 10, to: 17 }, 'Tagsüber auf der Festwiese. Nach jedem Fest fehlt ein bisschen Buntes.', 'Das Fest ist nie vorbei, wenn man genug aufhebt!'),
  drachenschwanz: hid('Drachenschwanz', 18, { area: 'fair', from: 9, to: 19, season: 'autumn' }, 'Im Herbst auf der Festwiese, wo der Wind am besten zieht.', 'Hältst du mal die Schnur? Ich bin der Drachen.'),
  bluetel: hid('Blütel', 4, { area: 'orchard', from: 7, to: 19, season: 'spring' }, 'Im Frühling auf der Obstplantage, mitten in den Blüten.', 'Eine Biene hat mich geküsst! Das kitzelt.'),
  kernchen: hid('Kernchen', 1, { area: 'orchard', from: 8, to: 19, season: 'autumn' }, 'Im Herbst auf der Obstplantage. Achte auf angebissene Äpfel mit sehr kleinen Bissen.', 'Das war so, als ich kam! Fast.'),
  zimtel: hid('Zimtel', 14, { area: 'orchard', from: 14, to: 22, season: 'winter' }, 'An Winternachmittagen auf der Obstplantage. Es duftet nach Bratapfel.', 'Der Trick ist Zimt. Der Trick ist immer Zimt.'),
  salzi: hid('Salzi', 6, { area: 'beach', from: 6, to: 10 }, 'Ganz früh in der Muschelbucht, vor den Möwen.', 'Ich war zuerst da! Vor dir, vor den Möwen, vor dem Meer!'),
  abendrot: hid('Abendrot', 16, { area: 'beach', from: 17, to: 22, season: 'summer' }, 'An Sommerabenden in der Muschelbucht, wenn die Sonne untergeht.', 'Noch ein bisschen Rosa … perfekt. Jetzt darf sie untergehen.'),
  sturmi: hid('Sturmi', 12, { area: 'beach', from: 7, to: 23, only: ['rain'] }, 'Bei Regen in der Muschelbucht, wenn alle anderen heimlaufen.', 'Hui! Hast du die Welle gesehen? Die war von mir!'),
} satisfies Record<string, GnomeDef>;

/** Elfen, die von selbst einziehen, sobald sie von deiner Arbeit hören. */
export const EARNED_ELVES = {
  erdi: got('Erdi', 14, { stat: 'till', n: 50 }, 'So schön locker, der Boden! Darin schläft man wie in Kuchen.'),
  saatje: got('Saatje', 1, { stat: 'plant', n: 25 }, 'Ich habe jedem Samen gute Nacht gesagt.'),
  keimling: got('Keimling', 8, { stat: 'plant', n: 300 }, 'Dreihundert! Ich kenne sie alle mit Vornamen.'),
  plitsch: got('Plitsch', 3, { stat: 'water', n: 100 }, 'Deine Gießkanne singt. Hörst du das nicht?'),
  platsch: got('Platsch', 16, { stat: 'water', n: 1000 }, 'Mein Zwilling sagt, hier wird man schön nass. Stimmt!'),
  aehrlein: got('Ährlein', 13, { stat: 'harvest', n: 30 }, 'Erntezeit ist die beste Zeit. Darf ich den Korb tragen? Er ist größer als ich.'),
  garbe: got('Garbe', 18, { stat: 'harvest', n: 200 }, 'Im ganzen Tal reden sie von deinem Gemüse!'),
  fuellhorn: got('Füllhorn', 15, { stat: 'harvest', n: 1000 }, 'Tausend! Ich musste viermal nachzählen, ich habe nur acht Finger.'),
  groschen: got('Groschen', 5, { stat: 'sell', n: 50 }, 'Kling! Ich mag das Geräusch.'),
  taler: got('Taler', 7, { stat: 'earned', n: 5000 }, 'Ich passe auf deinen Geldbeutel auf. Ich sitze drauf.'),
  goldina: got('Goldina', 13, { stat: 'earned', n: 50000 }, 'So viel Glitzer an einem Ort! Ich ziehe ein.'),
  schatzwart: got('Schatzwart', 17, { stat: 'earned', n: 250000 }, 'Ich habe Drachen gekannt, die weniger besaßen.'),
  zweiglein: got('Zweiglein', 19, { stat: 'gather', n: 40 }, 'Du bückst dich für jeden Ast. Das haben die Äste erzählt.'),
  rodi: got('Rodi', 8, { stat: 'clear', n: 60 }, 'Endlich sieht man wieder, wo die Wiese aufhört.'),
  spaenchen: got('Spänchen', 11, { stat: 'chop', n: 25 }, 'Aus den Spänen habe ich mir ein Bett gebaut. Danke!'),
  axtel: got('Axtel', 2, { stat: 'chop', n: 100 }, 'Hau ruck! Ich rufe nur. Hauen musst du.'),
  geroell: got('Geröll', 5, { stat: 'dig', n: 40 }, 'Klopf klopf! Wer ist da? Stein. Der Witz ist sehr alt.'),
  grubine: got('Grubine', 12, { stat: 'dig', n: 250 }, 'Unten im Stollen hört man dich schon von weitem. Schönes Klopfen!'),
  flossi: got('Flossi', 3, { stat: 'fish', n: 10 }, 'Die Fische sagen, du bist nett. Also, die, die noch reden.'),
  wellina: got('Wellina', 6, { stat: 'fish', n: 75 }, 'Ich halte dir die Angel, wenn du niesen musst.'),
  setzli: got('Setzli', 8, { stat: 'tree', n: 1 }, 'Du hast einen Baum gepflanzt! In hundert Jahren sage ich dir, wie er geworden ist.'),
  haini: got('Haini', 2, { stat: 'tree', n: 10 }, 'Zehn Bäume! Das ist fast schon Wald. Ich habe mich verlaufen.'),
  sternguck: got('Sternguck', 12, { stat: 'star', n: 1 }, 'Der da oben, der zwinkert, das ist meine Tante.'),
  kometa: got('Kometa', 17, { stat: 'star', n: 7 }, 'Sieben Nächte! Die Sterne kennen dich jetzt.'),
  schnurri: got('Schnurri', 4, { stat: 'pet', n: 20 }, 'Die Tiere haben gesagt, bei dir wird man gekrault. Stimmt das?'),
  kuschel: got('Kuschel', 9, { stat: 'pet', n: 150 }, 'Ich stehe auch gern in der Schlange. Hinter der Kuh.'),
  eierlein: got('Eierlein', 13, { stat: 'collect', n: 50 }, 'Ich habe jedes Ei gewendet. Damit es keine Falten kriegt.'),
  tueftel: got('Tüftel', 18, { stat: 'craft', n: 20 }, 'Das Mühlrad quietscht in B. Ich habe es gestimmt.'),
  naschi: got('Naschi', 11, { stat: 'eat', n: 10 }, 'Du isst gern. Ich auch. Wir sollten zusammenziehen.'),
  haemmerle: got('Hämmerle', 0, { stat: 'make', n: 5 }, 'Selbst gebaut hält am besten. Meistens. Klopf mal dran.'),
  traumi: got('Traumi', 9, { stat: 'night', n: 7 }, 'Sieben Nächte habe ich an deinem Fenster gesungen. Hast du gut geschlafen?'),
  mondel: got('Mondel', 10, { stat: 'night', n: 28 }, 'Fast ein ganzer Monat! Jetzt gehörst du hierher.'),
  jahrel: got('Jahrel', 15, { stat: 'night', n: 112 }, 'Ich habe die Tage mit Kieseln gezählt. Der Haufen ist größer als ich.'),
  girlande: got('Girlande', 4, { stat: 'feast', n: 1 }, 'Du hast gefeiert! Ich hing oben an der Lampe.'),
  trubel: got('Trubel', 16, { stat: 'feast', n: 8 }, 'Acht Feste! Meine Schuhe sind durchgetanzt.'),
  schleifchen: got('Schleifchen', 9, { stat: 'gift', n: 15 }, 'Verschenken macht warm im Bauch. Ich habe es ausprobiert.'),
  gabriela: got('Gabriela', 4, { stat: 'gift', n: 100 }, 'Hundert Geschenke. Hier, von mir für dich: ich.'),
  neugier: got('Neugier', 6, { stat: 'play', n: 20 }, 'Du fasst auch alles an! Endlich jemand wie ich.'),
  segelin: got('Segelin', 3, { stat: 'sail', n: 3 }, 'Ich war blinder Passagier. Dreimal. Seekrank auch dreimal.'),
  knips: got('Knips', 12, { stat: 'photo', n: 3 }, 'War ich drauf? Links? Der kleine Fleck, das bin ich!'),
  stuebchen: got('Stübchen', 14, { stat: 'furnish', n: 10 }, 'So gemütlich! Ich wohne jetzt hinter dem Schrank.'),
  spruehel: got('Sprühel', 3, { stat: 'spray', n: 3 }, 'Regen mit Knopf! Dass wir darauf nicht gekommen sind.'),
  schleifstein: got('Schleifstein', 5, { stat: 'tool', n: 1 }, 'Oh, das blitzt! Ich habe mich darin gekämmt.'),
  baldur: got('Baldur', 2, { stat: 'place', n: 40 }, 'Hier steht ja jeden Tag etwas Neues. Ich komme mit der Karte nicht nach.'),
  helfa: got('Helfa', 8, { stat: 'help', n: 10 }, 'Wer dem Dorf hilft, dem helfen die Elfen. Alte Regel. Von mir, eben erfunden.'),
  broesel: got('Brösel', 1, { hearts: 'martha', n: 5 }, 'Martha hat gesagt, du magst Brot. Ich mag Leute, die Brot mögen.'),
  muh: got('Muhle', 14, { hearts: 'ben', n: 5 }, 'Bens Kühe lassen grüßen. Muh heißt grüßen.'),
  tintina: got('Tintina', 17, { hearts: 'clara', n: 5 }, 'Clara schreibt über dich. Nur Gutes. Ich habe es heimlich gelesen.'),
  funkenflug: got('Funkenflug', 0, { hearts: 'oskar', n: 5 }, 'Aus Oskars Esse gehüpft. Mir ist noch ganz warm.'),
  briefel: got('Briefel', 18, { hearts: 'finn', n: 5 }, 'Ich bin in Finns Posttasche gereist. Ohne Briefmarke.'),
  kraeutel: got('Kräutel', 19, { hearts: 'emma', n: 5 }, 'Emma hat mir von dir erzählt. Sie hat dabei gelächelt.'),
  zahnraedchen: got('Zahnrädchen', 12, { hearts: 'quirin', n: 5 }, 'Der Professor hält mich für eine Messung. Lass ihn.'),
  hobelina: got('Hobelina', 11, { hearts: 'hedda', n: 5 }, 'Hedda misst zweimal. Ich verstecke dazwischen den Zollstock.'),
  suppenloeffel: got('Schöpfel', 15, { hearts: 'thilda', n: 5 }, 'Ich habe bei Thilda abgeschmeckt. Elfmal. Zur Sicherheit.'),
  traellala: got('Trällala', 9, { hearts: 'jonte', n: 5 }, 'Jontes neues Lied? Die zweite Stimme bin ich.'),
  knospine: got('Knospine', 4, { hearts: 'ayla', n: 5 }, 'Ayla redet mit Pflanzen. Manchmal antworte ich.'),
  dorfel: got('Dorfel', 6, { friends: 5, n: 4 }, 'Alle mögen dich. Ich habe herumgefragt.'),
  herzblatt: got('Herzblatt', 4, { friends: 3, n: 8 }, 'So viele gute Freunde. Hier drin ist es richtig warm.'),
  schuppi: got('Schuppi', 6, { fish: 5 }, 'Fünf verschiedene! Kennst du auch den mit dem Hut? Schade.'),
  neptunia: got('Neptunia', 12, { fish: 13 }, 'Alle Fische im Tal! Du darfst jetzt offiziell blubbern.'),
  stollin: got('Stollin', 5, { mine: 5 }, 'So tief unten triffst du sonst nur mich.'),
  tiefenlicht: got('Tiefenlicht', 7, { mine: 20 }, 'Ganz unten! Da war seit hundert Jahren niemand. Ich hatte schon Selbstgespräche.'),
  mauerblume: got('Mauerblume', 19, { tower: 1 }, 'Sie bauen wieder! Ich habe in den Trümmern gewohnt und auf dich gewartet.'),
  kuppelin: got('Kuppelin', 17, { tower: 3 }, 'Die Kuppel dreht sich wieder! Ich sitze obendrauf und fahre Karussell.'),
  raunen: got('Raunen', 10, { spirits: 1 }, 'Du hast mit einem Wesen gesprochen! Und es hat geantwortet!'),
  uralt: got('Uralt', 2, { spirits: 4 }, 'Alle vier Wesen kennen dich. Das ist zuletzt passiert, als ich noch jung war.'),
  fundi: got('Fundi', 16, { curios: 5 }, 'Was du alles findest! Hast du auch meinen linken Schuh?'),
  kuriosa: got('Kuriosa', 9, { curios: 15 }, 'Deine Sammlung ist besser als meine. Meine ist eine Eichel.'),
  scherbel: got('Glasel', 13, { chapter: true }, 'Das Glashaus steht wieder! Ich habe schon alle Scheiben angehaucht.'),
  ringlein: got('Ringlein', 18, { married: true }, 'Ich habe beim Ja-Wort geweint. Drei Tropfen. Das ist viel für mich.'),
} satisfies Record<string, GnomeDef>;

/** Wie man sie bekommt, in Worten. */
export const STAT_HOW: Partial<Record<StatKey, (n: string) => string>> = {
  till: (n) => `Harke ${n} Felder.`, plant: (n) => `Säe ${n} Samen.`, water: (n) => `Gieße ${n}-mal ein Feld.`, harvest: (n) => `Ernte ${n}-mal.`, sell: (n) => `Verkaufe ${n} Dinge.`, earned: (n) => `Verdiene insgesamt ${n} Münzen.`, gather: (n) => `Heb ${n} Dinge auf, zum Beispiel Äste, Beeren oder Pilze.`, clear: (n) => `Räum ${n}-mal Gras, Äste oder Steine von deiner Farm.`, chop: (n) => `Fälle Bäume und zerschlage Findlinge, zusammen ${n}.`, dig: (n) => `Schlag im Alten Stollen ${n} Steine auf.`, fish: (n) => `Angle ${n} Fische.`,
  tree: (n) => (n === '1' ? 'Pflanz einen Baum aus einem Samen oder Setzling.' : `Pflanz ${n} Bäume.`), star: (n) => (n === '1' ? 'Schau eine Nacht durchs Fernrohr deiner Sternwarte.' : `Schau in ${n} Nächten durchs Fernrohr.`), pet: (n) => `Streichle deine Tiere ${n}-mal.`, feed: (n) => `Füttere deine Tiere ${n}-mal.`, collect: (n) => `Hol ${n}-mal Eier, Milch oder Wolle.`, craft: (n) => `Stell ${n} Waren her, zum Beispiel Mehl, Brot oder Käse.`, eat: (n) => `Iss ${n}-mal etwas.`, make: (n) => `Werkle ${n}-mal etwas im Rucksack.`, night: (n) => `Verbring ${n} Nächte im Tal.`,
  feast: (n) => (n === '1' ? 'Feiere ein Stadtfest mit.' : `Feiere ${n} Stadtfeste mit.`), gift: (n) => `Mach ${n} Geschenke.`, play: (n) => `Probier unterwegs ${n}-mal etwas aus: klettern, schaukeln, lauschen.`, sail: (n) => `Fahr ${n}-mal mit dem Boot hinaus.`, photo: (n) => `Mach ${n} Fotos mit dem Handy.`, furnish: (n) => `Stell ${n} Möbel in dein Haus.`, spray: (n) => `Lass dir in der Schmiede ${n} Sprenger bauen.`, tool: () => 'Lass bei Oskar ein Werkzeug verbessern.', place: (n) => `Stell ${n} Dinge auf deiner Farm auf.`, help: (n) => `Erfüll ${n} Gesuche im Dorf.`,
};
