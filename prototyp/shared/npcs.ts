import type { Avatar, Face } from './avatar';
import { MAP_SIZE } from './config';
import type { ItemId } from './goods';
import { doorOf, EXITS, exitTo, gate, isBlocked, occupancy, type SharedArea } from './map';
import { areaBlocked, OCCS } from './areas';
import { feastOn, feastSpots } from './feasts';
import { festAt } from './fests';
import { isHouse } from './estate';
import { isHome } from './animals';
import { footprint, isPath, type FarmObject } from './objects';
import { findPath, type Pt } from './path';
import type { AnimName } from './pixel';
import { DAY_MS, dayIndexOf, dayStart, DAYS_PER_SEASON, PACE, gameTime, seasonOf, SEASONS, weatherOf, type Season } from './time';
import { PLACES, type PlaceId } from './village';
import { INNER, innerOf } from './inner';
import type { Area } from './map';

export const NPC_IDS = ['martha', 'ben', 'clara', 'oskar', 'finn', 'emma', 'quirin', 'hedda', 'thilda', 'jonte', 'ayla'] as const;
export type NpcId = (typeof NPC_IDS)[number];
/** Ort und Tätigkeit. x, y ist die Kachel, von der aus gehandelt wird. */
interface Spot { x: number; y: number; dir: number; anim: AnimName; text: string; face?: Face; /** genaue Sitzposition */ seat?: Pt; /** tanzt */ dance?: boolean; farm?: 'mailbox' | 'stable' | 'garden' | /** vor der Haustür */ 'home'; /** außerhalb des Dorfs */ area?: SharedArea }
interface Stop { h: number; spots: Spot[]; /** im Haus, nicht ansprechbar */ inside?: string }
export interface NpcDef {
  name: string; job: string; home: PlaceId; look: Avatar; about: string;
  love: ItemId[]; like: ItemId[]; dislike: ItemId[]; birthday: { season: Season; day: number };
}

const L = (o: Partial<Avatar>): Avatar => ({ skin: 1, hair: 'short', hairColor: 1, eyes: 0, face: 'smile', top: 'shirt', topColor: 0, bottom: 'pants', bottomColor: 10, shoes: 'boots', shoesColor: 9, hat: 'none', hatColor: 0, acc: 'none', accColor: 0, ...o });
export const NPCS: Record<NpcId, NpcDef> = {
  martha: {
    name: 'Martha', job: 'Bäckerin', home: 'bakery', about: 'Steht vor allen anderen auf und kennt jeden Appetit im Dorf.',
    look: L({ skin: 1, hair: 'buns', hairColor: 2, eyes: 2, top: 'sweater', topColor: 7, bottom: 'longskirt', bottomColor: 9, shoes: 'sneaker', shoesColor: 0, acc: 'apron', accColor: 8 }),
    love: ['strawberry', 'flour', 'berry'], like: ['wheat', 'sunflower', 'egg', 'milk'], dislike: ['corn'], birthday: { season: 'spring', day: 12 },
  },
  ben: {
    name: 'Ben', job: 'Fischer', home: 'fisher_hut', about: 'Redet wenig, hört viel und weiß, wann es regnet.',
    look: L({ skin: 3, hair: 'curly', hairColor: 0, eyes: 0, face: 'neutral', top: 'overall', topColor: 4, bottom: 'pants', bottomColor: 4, shoes: 'boots', shoesColor: 2, hat: 'cap', hatColor: 10, acc: 'beard' }),
    love: ['corn', 'bread', 'pike'], like: ['potato', 'tomato', 'goat_cheese', 'mackerel', 'fish_soup'], dislike: ['sunflower'], birthday: { season: 'summer', day: 21 },
  },
  clara: {
    name: 'Clara', job: 'Bürgermeisterin', home: 'cottage', about: 'Hat für alles eine Liste und für alle ein offenes Ohr.',
    look: L({ skin: 4, hair: 'long', hairColor: 0, eyes: 0, top: 'sweater', topColor: 6, bottom: 'skirt', bottomColor: 10, shoes: 'sneaker', shoesColor: 6, acc: 'glasses', accColor: 2 }),
    love: ['sunflower', 'cloth'], like: ['tomato', 'strawberry', 'jam', 'truffle', 'mushroom_pie', 'shell'], dislike: ['potato'], birthday: { season: 'autumn', day: 8 },
  },
  oskar: {
    name: 'Oskar', job: 'Schmied', home: 'smithy', about: 'Große Hände, lautes Lachen, sehr weiches Herz.',
    look: L({ skin: 0, hair: 'messy', hairColor: 4, eyes: 1, top: 'overall', topColor: 9, bottom: 'pants', bottomColor: 9, shoes: 'boots', shoesColor: 10, acc: 'scarf', accColor: 0 }),
    love: ['potato', 'cheese', 'ore'], like: ['carrot', 'corn', 'bread', 'egg'], dislike: ['strawberry'], birthday: { season: 'winter', day: 17 },
  },
  finn: {
    name: 'Finn', job: 'Postbote', home: 'post', about: 'Immer in Eile, nie zu spät und furchtbar neugierig.',
    look: L({ skin: 2, hair: 'pony', hairColor: 3, eyes: 2, face: 'smile', top: 'tee', topColor: 5, bottom: 'shorts', bottomColor: 10, shoes: 'sneaker', shoesColor: 0, hat: 'cap', hatColor: 5, acc: 'backpack', accColor: 1 }),
    love: ['carrot', 'jam', 'berry_jam'], like: ['strawberry', 'wheat', 'wool', 'goat_milk', 'shell'], dislike: ['tomato'], birthday: { season: 'spring', day: 25 },
  },
  emma: {
    name: 'Emma', job: 'Tierärztin', home: 'vet', about: 'Versteht jedes Muhen, trägt Leckerli in allen Taschen und sagt Tieren immer die Wahrheit.',
    look: L({ skin: 2, hair: 'braids', hairColor: 3, eyes: 1, top: 'shirt', topColor: 3, bottom: 'pants', bottomColor: 4, shoes: 'boots', shoesColor: 7, acc: 'scarf', accColor: 7 }),
    love: ['apple', 'honey', 'apple_pie'], like: ['carrot', 'feed', 'cherry', 'plum', 'goat_cheese'], dislike: ['smoked_fish'], birthday: { season: 'summer', day: 9 },
  },
  quirin: {
    name: 'Quirin', job: 'Professor', home: 'lab', about: 'Erfindet Dinge, die es zum Glück nur einmal gibt. Hat eine Augenbraue und sehr viele Ideen.',
    look: L({ skin: 0, hair: 'messy', hairColor: 5, eyes: 3, face: 'laugh', top: 'shirt', topColor: 8, bottom: 'pants', bottomColor: 6, shoes: 'boots', shoesColor: 1, acc: 'glasses', accColor: 4 }),
    love: ['chili', 'ore', 'mushroom_pie'], like: ['radish', 'potato', 'stone', 'honey', 'egg'], dislike: ['poppy', 'sunflower'], birthday: { season: 'winter', day: 4 },
  },
  hedda: {
    name: 'Hedda', job: 'Zimmerin', home: 'workshop', about: 'Misst zweimal, sägt einmal und redet nur, wenn es etwas zu sagen gibt.',
    look: L({ skin: 1, hair: 'pony', hairColor: 4, eyes: 2, face: 'neutral', top: 'overall', topColor: 3, bottom: 'pants', bottomColor: 9, shoes: 'boots', shoesColor: 9, hat: 'beanie', hatColor: 1 }),
    love: ['plum_cake', 'pumpkin', 'honey'], like: ['wood', 'apple', 'bread', 'corn', 'acorn'], dislike: ['shell'], birthday: { season: 'autumn', day: 19 },
  },
  thilda: {
    name: 'Thilda', job: 'Wirtin', home: 'inn', about: 'Führt den Goldenen Schöpflöffel. Wer hungrig hineingeht, kommt satt und mit drei Geschichten heraus.',
    look: L({ skin: 5, hair: 'curly', hairColor: 0, eyes: 0, face: 'laugh', top: 'shirt', topColor: 0, bottom: 'longskirt', bottomColor: 4, shoes: 'sneaker', shoesColor: 9, acc: 'apron', accColor: 2 }),
    love: ['grapes', 'goat_cheese', 'pumpkin'], like: ['onion', 'cauliflower', 'potato', 'fish_soup', 'mushroom'], dislike: ['flour'], birthday: { season: 'autumn', day: 26 },
  },
  jonte: {
    name: 'Jonte', job: 'Musiker', home: 'beach_hut', about: 'Spielt lieber für Möwen als für Menschen. Wird beim Reden rot und beim Musizieren groß.',
    look: L({ skin: 3, hair: 'bob', hairColor: 0, eyes: 1, top: 'sweater', topColor: 5, bottom: 'pants', bottomColor: 8, shoes: 'sneaker', shoesColor: 8, acc: 'scarf', accColor: 2 }),
    love: ['blueberry', 'shell', 'berry_jam'], like: ['berry', 'poppy', 'tulip', 'bread', 'cherry'], dislike: ['stone', 'ore'], birthday: { season: 'summer', day: 3 },
  },
  ayla: {
    name: 'Ayla', job: 'Gärtnerin', home: 'nursery', about: 'Kennt jede Pflanze im Tal beim Vornamen. Redet auch mit denen, die keinen haben.',
    look: L({ skin: 4, hair: 'long', hairColor: 1, eyes: 2, face: 'smile', top: 'tee', topColor: 7, bottom: 'pants', bottomColor: 3, shoes: 'boots', shoesColor: 3, hat: 'straw', hatColor: 7 }),
    love: ['tulip', 'melon', 'beans'], like: ['beet', 'acorn', 'pinecone', 'sunflower', 'eggplant', 'honey'], dislike: ['wood'], birthday: { season: 'spring', day: 5 },
  },
};
export const isNpc = (s: string): s is NpcId => (NPC_IDS as readonly string[]).includes(s);

const HOUR = DAY_MS / 24;
const s = (x: number, y: number, dir: number, anim: AnimName, text: string, o: Partial<Spot> = {}): Spot => ({ x, y, dir, anim, text, ...o });
const COUNTER = [s(6, 9, 2, 'idle', 'verkauft Brot'), s(7, 9, 2, 'use', 'legt frische Brote aus'), s(6, 9, 1, 'use', 'zählt die Brezeln')];
const FORGE = [s(23, 15, 2, 'hammer', 'hämmert am Amboss', { face: 'neutral' }), s(24, 15, 0, 'use', 'schürt das Schmiedefeuer', { face: 'neutral' })];
const FISH = [s(22, 24, 0, 'fish', 'angelt vom Steg')];
/** Sitzplätze: Bank bei (11,12), Bank bei (16,12) und die Bank am Brunnen */
const sit = (bench: 'west' | 'east' | 'side', seat: 0 | 1, text: string) => {
  const u = seat ? 1.45 : 0.55;
  if (bench === 'side') return s(12, 15 + seat, 0, 'sit', text, { seat: { x: 11.52, y: 15 + u } });
  const x = bench === 'west' ? 11 : 16;
  return s(x + seat, 13, 2, 'sit', text, { seat: { x: x + u, y: 12.52 } });
};

/** Tagesablauf eines verheirateten Bewohners: morgens und abends auf der gemeinsamen Farm, dazwischen bei der Arbeit. */
function shared(l: Stop[], id: NpcId, wet: boolean): Stop[] {
  const HOME: Record<NpcId, [AnimName, string]> = { martha: ['water', 'gießt eure Kräuter'], ben: ['idle', 'schaut in den Abendhimmel über eurem Hof'], clara: ['use', 'schreibt eine sehr kurze Liste'], oskar: ['hammer', 'repariert etwas auf eurem Hof'], finn: ['wave', 'winkt den Wolken nach'], emma: ['harvest', 'sammelt Kräuter neben eurem Haus'], quirin: ['use', 'baut euch eine Maschine zum Fensterputzen'], hedda: ['hammer', 'macht euer Haus noch ein bisschen gerader'], thilda: ['wave', 'ruft zum Essen'], jonte: ['idle', 'summt vor eurer Haustür'], ayla: ['water', 'gießt euren ganzen Hof'] };
  const inn = (h: number, inside: string): Stop => ({ h, inside, spots: [s(0, 0, 1, 'idle', inside, { farm: 'home' })] }), out = (h: number, anim: AnimName, text: string): Stop => ({ h, spots: [s(0, 0, 1, anim, text, { farm: 'garden', face: 'smile' })] });
  const work = l.filter((e) => e.h <= 9).at(-1)!, [anim, text] = HOME[id];
  return [inn(0, 'kuschelt sich zu Hause ins Kissen'), ...(wet ? [] : [out(6.5, 'idle', 'genießt den Morgen auf eurem Hof')]), { ...work, h: 9 }, ...l.filter((e) => e.h > 9 && e.h < 16.5), ...(wet ? [] : [out(17, anim, text)]), inn(wet ? 17 : 20.5, 'macht es sich bei euch zu Hause gemütlich')];
}
function plan(id: NpcId, day: number, mate = false): Stop[] {
  const wet = ['rain', 'snow'].includes(weatherOf(day)), winter = seasonOf(day) === 'winter', P = PLACES;
  /** Reihum schaut nachmittags jemand auf der Farm vorbei. */
  const guest = ({ 1: 'martha', 2: 'ben', 3: 'oskar', 4: 'clara', 5: 'quirin', 6: 'hedda', 7: 'jonte', 8: 'ayla' } as Record<number, NpcId>)[((day % 9) + 9) % 9] === id && !wet;
  const visit = (h: number, anim: AnimName, text: string): Stop => ({ h, spots: [s(0, 0, 1, anim, text, { farm: 'garden', face: 'smile' })] });
  const home = (h: number, inside: string): Stop => ({ h, inside, spots: [s(P[NPCS[id].home].door.x, P[NPCS[id].home].door.y, 2, 'idle', inside, P[NPCS[id].home].area === 'village' ? {} : { area: P[NPCS[id].home].area })] });
  let l: Stop[];
  switch (id) {
    case 'martha': l = [
      home(0, 'schläft'), home(3.5, 'backt in der Backstube'), { h: 5.5, spots: COUNTER },
      wet ? home(12, 'macht drinnen Mittagspause') : { h: 12, spots: [sit('west', 0, 'macht Mittagspause')] }, { h: 13, spots: COUNTER }, ...(guest ? [visit(13.75, 'idle', 'bewundert deinen Hof'), { h: 15.25, spots: COUNTER }] : []),
      { h: 16.5, spots: winter ? [s(9, 10, 2, 'harvest', 'räumt den Weg frei')] : [s(8, 10, 5, 'water', 'gießt die Blumen'), s(9, 10, 1, 'idle', 'genießt die Abendluft')] },
      ...(wet ? [] : [{ h: 18, spots: [s(18, 25, 0, 'idle', 'schaut auf den See')] }]), home(19.5, 'rührt den Teig für morgen an'), home(21, 'schläft'),
    ]; break;
    case 'ben': l = [
      home(0, 'schläft'), { h: 4.5, spots: FISH }, home(8.25, 'räuchert Fische'), { h: 10, spots: [s(7, 11, 6, 'idle', 'bringt Martha Fisch und nimmt Brot mit')] },
      { h: 11, spots: wet ? [s(15, 23, 2, 'use', 'flickt Netze unter dem Vordach')] : [sit('east', 0, 'döst in der Sonne')] }, { h: 12.5, spots: [s(15, 23, 2, 'use', 'flickt seine Netze'), s(17, 23, 1, 'harvest', 'sortiert Schwimmer')] },
      ...(guest ? [visit(13.75, 'idle', 'schaut sich deinen Teich an'), { h: 15.5, spots: FISH }] : day % 2 ? [{ h: 13.5, spots: [s(13, 17, 0, 'fish', 'angelt am Spiegelsee', { area: 'lake' })] }, { h: 17, spots: FISH }] : [{ h: 15, spots: FISH }]), { h: 19, spots: [s(18, 26, 0, 'idle', 'lauscht dem See')] }, home(21.5, 'schläft'),
    ]; break;
    case 'clara': l = [
      home(0, 'schläft'), { h: 6.75, spots: winter ? [s(5, 23, 2, 'idle', 'trinkt Tee vor der Tür')] : [s(5, 23, 2, 'water', 'gießt ihren Vorgarten'), s(9, 23, 4, 'harvest', 'zupft Unkraut')] },
      { h: 8.5, spots: [s(18, 12, 7, 'use', 'hängt Neuigkeiten ans Brett')] }, { h: 9.5, inside: 'arbeitet im Rathaus', spots: [s(P.townhall.door.x, P.townhall.door.y, 2, 'idle', 'arbeitet im Rathaus')] },
      { h: 11, spots: [s(13, 16, 1, 'idle', 'hört sich im Dorf um'), s(16, 16, 1, 'wave', 'grüßt alle auf dem Platz'), s(17, 16, 2, 'idle', 'macht sich Notizen')] },
      { h: 13, spots: wet ? [s(18, 10, 2, 'idle', 'wartet den Schauer ab')] : [sit('side', 0, 'isst ihr Pausenbrot')] }, festAt(dayStart(day) + 14 * HOUR) ? { h: 14, spots: [s(8, 13, 4, 'use', 'schmückt den Feststand', { area: 'fair' }), s(12, 13, 1, 'wave', 'begrüßt die Festgäste', { area: 'fair', face: 'laugh' })] } : { h: 14, inside: 'arbeitet im Rathaus', spots: [s(P.townhall.door.x, P.townhall.door.y, 2, 'idle', 'arbeitet im Rathaus')] },
      guest ? visit(14.75, 'idle', 'macht sich Notizen über deine Farm') : { h: 15.25, spots: [s(7, 11, 6, 'idle', 'holt sich ein Stück Kuchen')] }, { h: 16.5, spots: [s(22, 17, 7, 'idle', 'plaudert mit Oskar')] },
      { h: 18.25, spots: wet ? [s(18, 10, 2, 'idle', 'schließt das Rathaus ab')] : [sit('east', 0, 'liest auf der Bank')] }, home(20.5, 'schreibt Listen'), home(22, 'schläft'),
    ]; break;
    case 'oskar': l = [
      home(0, 'schläft'), home(6.25, 'heizt die Esse an'), { h: 7.5, spots: FORGE }, { h: 11.25, spots: [s(6, 11, 6, 'idle', 'holt sich ein großes Brot')] }, { h: 12, spots: [s(13, 15, 0, 'use', 'kühlt sich am Brunnen ab')] },
      wet ? home(13, 'sortiert Nägel nach Größe') : { h: 13, spots: FORGE }, ...(guest ? [visit(13.75, 'use', 'prüft deine Zäune'), { h: 15.25, spots: FORGE }] : []), { h: 18.5, spots: wet ? [s(22, 15, 2, 'idle', 'schaut dem Wetter zu')] : [sit('side', 1, 'ruht sich am Brunnen aus')] },
      { h: 20.5, spots: [s(19, 23, 1, 'idle', 'sucht Sternbilder')] }, home(23, 'schläft'),
    ]; break;
    case 'emma': {
      const clinic = [s(24, 9, 2, 'use', 'rollt Verbände auf'), s(26, 9, 1, 'water', 'füllt die Wassernäpfe')];
      l = [
        home(0, 'schläft'), home(6, 'füttert ihre Pfleglinge'), home(7, 'versorgt kleine Patienten'), { h: 10, spots: [s(0, 0, 1, 'use', 'sieht nach deinen Tieren', { farm: 'stable' })] },
        { h: 11.75, spots: [s(5, 11, 6, 'idle', 'holt sich ein Rosinenbrötchen')] }, { h: 12.75, spots: wet ? clinic : [sit('east', 1, 'macht Pause in der Sonne')] },
        { h: 14, spots: winter ? [s(8, 14, 1, 'idle', 'lauscht dem verschneiten Garten', { area: 'orchard' })] : [s(13, 24, 1, 'harvest', 'sammelt Kräuter', { area: 'orchard' }), s(15, 21, 0, 'idle', 'beobachtet die Bienen', { area: 'orchard' })] },
        home(17, 'sortiert Salben und Verbände'), ...(wet ? [] : [{ h: 18.5, spots: [s(17, 25, 0, 'idle', 'zählt Enten')] }]), home(20.5, 'schreibt Patientenakten'), home(22.5, 'schläft'),
      ]; break;
    }
    case 'quirin': {
      const q = { area: 'quarry' as const }, lab = [s(15, 25, 0, 'use', 'schraubt an einer Antenne', q), s(16, 25, 1, 'idle', 'rechnet in der Luft', q), s(13, 25, 2, 'hammer', 'klopft auf etwas, das zurückklopft', q)];
      l = [home(0, 'schläft mit der Brille auf der Nase'), home(7.5, 'kocht Tee mit Chili'), home(9, 'füttert die Blitzmaschine mit Tee'), { h: 10.5, spots: lab }, { h: 12, spots: [s(12, 20, 1, 'harvest', 'sammelt glitzernde Steine', q)] }, ...(guest ? [visit(13, 'use', 'misst deinen Hof aus'), { h: 16, spots: [s(24, 10, 2, 'idle', 'erklärt Emma den Regen')] }] : [{ h: 13.5, spots: lab }]),
        { h: 18, inside: 'löffelt Suppe im Wirtshaus', spots: [s(P.inn.door.x, P.inn.door.y, 2, 'idle', 'löffelt Suppe im Wirtshaus')] }, ...(wet ? [home(20, 'streitet mit einer Maschine')] : [{ h: 20, spots: [s(15, 6, 2, 'idle', 'zählt Sterne', { area: 'lake' })] }]), home(22.5, 'schreibt Formeln an die Wand')]; break;
    }
    case 'hedda': {
      const f = { area: 'forest' as const }, yard = [s(23, 16, 0, 'hammer', 'nagelt einen Dachstuhl zusammen', f), s(25, 16, 2, 'use', 'misst zweimal nach', f)];
      l = [home(0, 'schläft'), { h: 7, spots: yard }, { h: 11.5, spots: [s(16, 21, 6, 'idle', 'isst Brot am Feuerplatz', f)] }, { h: 12.5, spots: yard }, ...(guest ? [visit(13.25, 'use', 'klopft deine Balken ab')] : [{ h: 14, spots: [s(20, 20, 1, 'harvest', 'sammelt Eicheln', f)] }]), { h: 16, spots: yard }, { h: 18.5, spots: [s(8, 28, 1, 'idle', 'trinkt Saft vor dem Wirtshaus')] }, home(21.5, 'schnitzt am Küchentisch'), home(23, 'schläft')]; break;
    }
    case 'thilda': {
      const serve = [s(11, 28, 1, 'use', 'schöpft Suppe aus'), s(9, 28, 1, 'harvest', 'wischt die Tische ab')];
      l = [home(0, 'schläft'), home(7, 'schält Kartoffeln'), { h: 8.5, spots: [s(11, 28, 2, 'use', 'schreibt die Tageskarte')] }, { h: 9.5, spots: [s(10, 10, 6, 'idle', 'holt zwanzig Brote bei Martha')] }, home(11, 'schöpft Suppe aus'), { h: 14.5, spots: wet ? serve : [s(17, 25, 0, 'idle', 'macht Pause am See')] }, { h: 16, spots: serve }, home(22.5, 'zählt Teller'), home(23.5, 'schläft')]; break;
    }
    case 'jonte': {
      const b = { area: 'beach' as const }, porch = [s(18, 7, 1, 'idle', 'spielt für sieben Möwen', b), s(19, 7, 2, 'use', 'stimmt sein Instrument', b)];
      l = [home(0, 'schläft'), { h: 8, spots: wet ? [s(19, 7, 1, 'idle', 'hört dem Regen zu', b)] : porch }, { h: 11.5, spots: [s(11, 13, 1, 'harvest', 'sucht Muscheln mit gutem Klang', b)] }, ...(guest ? [visit(13, 'idle', 'summt deinen Tieren etwas vor')] : [{ h: 13.5, spots: [s(12, 20, 0, 'idle', 'lauscht dem Meer', b)] }]), { h: 16, spots: porch }, ...(wet ? [] : [{ h: 18, spots: [s(13, 26, 5, 'idle', 'spielt ganz leise neben dem Wirtshaus')] }]), home(wet ? 18 : 21.5, 'schreibt Noten'), home(23, 'schläft')]; break;
    }
    case 'ayla': {
      const r = { area: 'orchard' as const }, beds = winter ? [s(11, 23, 1, 'harvest', 'deckt ihre Beete mit Reisig zu', r)] : [s(11, 23, 1, 'water', 'gießt ihre Töpfe', r), s(9, 23, 2, 'harvest', 'spricht mit einem Löwenzahn', r)];
      l = [home(0, 'schläft'), { h: 6.5, spots: beds }, { h: 11, spots: [s(13, 14, 2, 'idle', 'riecht an der Erde', r)] }, { h: 12.5, spots: [s(15, 11, 2, 'use', 'bringt Blumen ins Rathaus')] }, ...(guest ? [visit(14, 'harvest', 'plaudert mit deinem Gemüse')] : []), { h: 15.5, spots: beds }, { h: 18.5, spots: wet ? beds.slice(0, 1) : [s(7, 28, 1, 'idle', 'knabbert Radieschen vor dem Wirtshaus')] }, home(21, 'topft in der Küche um'), home(23, 'schläft')]; break;
    }
    case 'finn': {
      const sort = [s(5, 16, 2, 'use', 'sortiert Briefe'), s(7, 17, 1, 'use', 'stempelt Pakete')];
      const farm = (text: string) => [s(0, 0, 1, 'use', text, { farm: 'mailbox' as const })];
      l = [
        home(0, 'schläft'), home(6, 'sortiert Briefe'), { h: 7.5, spots: farm('bringt dir die Post') },
        { h: 9.25, spots: [s(18, 11, 6, 'use', 'bringt Post ins Rathaus'), s(8, 11, 6, 'use', 'bringt Post zur Bäckerei'), s(22, 16, 7, 'use', 'bringt Post zur Schmiede'), s(8, 24, 6, 'use', 'bringt Post zu Clara'), s(17, 24, 6, 'use', 'bringt Post zu Ben')] },
        { h: 12, spots: wet ? sort : [sit('west', 1, 'macht Pause auf der Bank')] }, home(13, 'stempelt Pakete'), { h: 15.5, spots: farm('schaut auf deiner Farm vorbei') },
        { h: 17.25, spots: [s(20, 24, 0, 'idle', 'schaut Ben beim Angeln zu')] }, { h: 19.5, spots: wet ? sort : [sit('east', 1, 'erzählt Neuigkeiten')] }, home(21.5, 'schläft'),
      ]; break;
    }
  }
  if (mate) l = shared(l, id, wet);
  // Zum Stadtfest kommen alle, egal was sonst ansteht
  const feast = feastOn(day);
  if (feast) {
    const { from, to, area } = feast.def, go = from - 0.8, after = l.filter((e) => e.h <= to + 1).at(-1)!, spots = feastSpots(feast)[id].map((e) => ({ ...e, ...(area === 'village' ? {} : { area }) }));
    l = [...l.filter((e) => e.h < go - 1), { h: go, spots: spots.slice(0, 1) }, ...(spots.length > 1 ? [{ h: from, spots }] : []), { ...after, h: to, spots: after.spots.slice(0, 1) }, ...(after.spots.length > 1 ? [{ ...after, h: to + 1 }] : []), ...l.filter((e) => e.h > to + 1)];
  }
  return l;
}
export interface Leg { /** Aufbruch, ms seit Tagesbeginn */ t: number; spot: Spot; area: Area; inside?: string }
const CYCLE = 90_000, legCache = new Map<string, Leg[]>();
/** Tagesablauf als Liste von Aufbrüchen. Für alle Spieler gleich, ganz ohne laufende Simulation. */
export function legsOf(id: NpcId, day: number, mate = false): Leg[] {
  const k = `${id}:${day}${mate ? ':m' : ''}`;
  let r = legCache.get(k);
  if (r) return r;
  r = [];
  const stops = plan(id, day, mate);
  stops.forEach((p, i) => {
    const t0 = p.h * HOUR, t1 = (stops[i + 1]?.h ?? 24) * HOUR;
    for (let t = t0, n = 0; t === t0 || (p.spots.length > 1 && t < t1 - 70_000); t += CYCLE, n++) { const spot = p.spots[n % p.spots.length]; r!.push({ t, spot, area: spot.farm ? 'farm' : (spot.area ?? 'village'), inside: p.inside }); }
  });
  if (legCache.size > 60) legCache.clear();
  legCache.set(k, r);
  return r;
}

/** Wege auf der Farm hängen davon ab, was dort steht. */
type Ground = { spot: Pt; /** vor dem ersten Stall */ yard: Pt; /** wo Besuch steht */ garden: Pt; /** vor der Haustür */ door: Pt; route: (a: Pt, b: Pt) => Pt[] };
const grounds = new WeakMap<object, Ground>();
function router(blocked: (x: number, y: number) => boolean, cost: (x: number, y: number) => number) {
  const memo = new Map<string, Pt[]>();
  return (a: Pt, b: Pt): Pt[] => {
    const k = `${a.x},${a.y},${b.x},${b.y}`;
    let p = memo.get(k);
    // Ist alles zugestellt, geht es geradeaus: Bewohner dürfen nie festsitzen.
    if (!p) { p = [a, ...(findPath(MAP_SIZE, blocked, cost, a, [b]) ?? [b])]; memo.set(k, p); }
    return p;
  };
}
const routers = new Map<SharedArea, (a: Pt, b: Pt) => Pt[]>();
function areaRoute(area: SharedArea): (a: Pt, b: Pt) => Pt[] {
  let r = routers.get(area);
  if (!r) { r = router(areaBlocked(area), (x, y) => (isPath(OCCS[area].get(`${x},${y}`)?.kind ?? 'house') ? 0.8 : 1.2)); routers.set(area, r); }
  return r;
}
/** Kürzeste Folge von Gebieten zwischen zwei Orten. */
export function areaPath(from: Area, to: Area): Area[] {
  const queue: Area[][] = [[from]], seen = new Set<Area>([from]);
  for (let l = queue.shift(); l; l = queue.shift()) { const at = l[l.length - 1]; if (at === to) return l; for (const e of EXITS[at]) if (!seen.has(e.to)) { seen.add(e.to); queue.push([...l, e.to]); } }
  return [from];
}
export function farmGround(objects: Record<string, FarmObject>): Ground {
  let g = grounds.get(objects);
  if (!g) {
    const occ = occupancy(objects), all = Object.values(objects), o = all.find((e) => e.kind === 'mailbox') ?? all.find((e) => isHouse(e.kind));
    const blocked = (x: number, y: number) => isBlocked(occ, x, y), base = o ? (isHouse(o.kind) ? { x: o.x + 2, y: o.y + 4 } : { x: o.x + 1, y: o.y }) : gate(EXITS.farm[0]).inner;
    const free = (b: Pt, taken: Pt[] = []): Pt => { let r = gate(EXITS.farm[0]).inner, best = 1e9; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = b.x + i, y = b.y + j, d = i * i + j * j; if (d < best && !blocked(x, y) && !taken.some((t) => t.x === x && t.y === y)) { best = d; r = { x, y }; } } return r; };
    const stable = all.filter((e) => isHome(e.kind)).sort((a, b) => a.x - b.x || a.y - b.y)[0], spot = free(base), yard = stable ? free({ x: stable.x + 1, y: stable.y + footprint(stable.kind, stable.rot)[1] }) : spot, garden = free({ x: spot.x + 2, y: spot.y + 1 }, [spot, yard]), door = free(doorOf(objects));
    g = { spot, yard, garden, door, route: router(blocked, (x, y) => (isPath(occ.get(`${x},${y}`)?.kind ?? 'house') ? 0.8 : 1.2)) };
    grounds.set(objects, g);
  }
  return g;
}
export interface NpcPose { area: Area; x: number; y: number; dir: number; anim: AnimName; moving: boolean; text: string; face?: Face; seated: boolean; dance?: boolean; /** nicht ansprechbar */ inside: boolean }
export const NPC_SPEED = 1.7;
const dirOf = (dx: number, dy: number) => (Math.round((Math.atan2(dy, dx) / Math.PI) * 4) + 8) % 8;

/** Wer wach in einem Dorfhaus ist, steht dort auch und lässt sich besuchen. Schlafende bleiben oben in ihrer Kammer. */
function within(id: NpcId, p: NpcPose): NpcPose {
  if (!p.inside || p.area === 'farm' || /schläft/.test(p.text)) return p;
  const x = Math.floor(p.x), y = Math.floor(p.y), e = Object.entries(PLACES).find(([, d]) => d.area === p.area && d.door.x === x && d.door.y === y); if (!e) return p;
  const r = INNER[e[0] as PlaceId], own = e[1].npc === id, at = own ? r.host : r.guests[NPC_IDS.indexOf(id) % r.guests.length];
  return { ...p, area: innerOf(e[0] as PlaceId), x: at.x + 0.5, y: at.y + 0.5, dir: own ? 2 : 5, anim: p.anim === 'idle' && own ? 'use' : p.anim, inside: false };
}
export const npcAt = (id: NpcId, now: number, farm: Record<string, FarmObject>, mate = false): NpcPose => within(id, poseAt(id, now, farm, mate));
/** Wo ist wer, und was geschieht dort gerade? Reine Funktion der Serverzeit. `mate` heißt: Diese Person wohnt mit dir auf der Farm. */
function poseAt(id: NpcId, now: number, farm: Record<string, FarmObject>, mate = false): NpcPose {
  const day = dayIndexOf(now), t = now - dayStart(day), legs = legsOf(id, day, mate);
  let i = 0;
  while (i + 1 < legs.length && legs[i + 1].t <= t) i++;
  const leg = legs[i], prev = legs[i - 1] ?? leg, g = farmGround(farm), tile = (l: Leg): Pt => (l.spot.farm ? (l.spot.farm === 'stable' ? g.yard : l.spot.farm === 'garden' ? g.garden : l.spot.farm === 'home' ? g.door : g.spot) : { x: l.spot.x, y: l.spot.y });
  const a = tile(prev), b = tile(leg), walk: { area: Area; pts: Pt[] }[] = [];
  const way = (area: Area, p: Pt, q: Pt) => walk.push({ area, pts: area === 'farm' ? g.route(p, q) : areaRoute(area as SharedArea)(p, q) });
  const chain = areaPath(prev.area, leg.area); let at = a;
  chain.forEach((area, n) => { const next = chain[n + 1]; if (!next) { way(area, at, b); return; } way(area, at, gate(exitTo(area, next)!).edge); at = gate(exitTo(next, area)!).edge; });
  // Gemütlich, aber wer weit muss, beeilt sich: Nach der halben Zeit ist man da
  const len = walk.reduce((n, { pts }) => pts.reduce((m, p, k) => m + (k ? Math.hypot(p.x - pts[k - 1].x, p.y - pts[k - 1].y) : 0), n), 0), dur = ((legs[i + 1]?.t ?? DAY_MS) - leg.t) / 1000;
  let left = ((t - leg.t) / 1000) * Math.max(NPC_SPEED / PACE, Math.min(NPC_SPEED, Math.max(len / dur / 0.5, len / 55)), len / dur / 0.95);
  for (const { area, pts } of walk) for (let n = 1; n < pts.length; n++) {
    const p = pts[n - 1], q = pts[n], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
    if (!l) continue;
    if (left < l) return { area, x: p.x + 0.5 + (dx / l) * left, y: p.y + 0.5 + (dy / l) * left, dir: dirOf(dx, dy), anim: 'walk', moving: true, text: leg.inside ? 'ist auf dem Heimweg' : 'ist unterwegs', seated: false, inside: false };
    left -= l;
  }
  const { spot } = leg;
  return { area: leg.area, x: spot.seat?.x ?? b.x + 0.5, y: spot.seat?.y ?? b.y + 0.5, dir: spot.dir, anim: spot.anim, moving: false, text: leg.inside ?? spot.text, face: spot.face, seated: !!spot.seat, dance: spot.dance, inside: !!leg.inside };
}
/** So lange darf ein begonnenes Gespräch weitergehen, wenn jemand schon nach Hause müsste. */
export const TALK_GRACE = 120_000;
/** Zu Hause im gemeinsamen Haus ist dein Mensch immer ansprechbar. */
export const indoors = (p: NpcPose) => p.inside && p.area === 'farm';
export const canTalk = (id: NpcId, now: number, farm: Record<string, FarmObject>, mate = false) => { const p = npcAt(id, now, farm, mate); return !p.inside || indoors(p) || !npcAt(id, now - TALK_GRACE, farm, mate).inside; };
/** Wann ist jemand wieder draußen? Liefert die Spielstunde des nächsten Aufbruchs. */
export function outAgain(id: NpcId, now: number, mate = false): number {
  const day = dayIndexOf(now), t = now - dayStart(day), l = [...legsOf(id, day, mate), ...legsOf(id, day + 1, mate).map((e) => ({ ...e, t: e.t + DAY_MS }))].find((e) => e.t > t && !e.inside);
  return l ? (l.t / HOUR) % 24 : 6;
}
export const isBirthday = (id: NpcId, now: number) => { const g = gameTime(now), b = NPCS[id].birthday; return g.season === b.season && g.day === b.day; };
/** Tag im laufenden oder nächsten Jahr, an dem jemand Geburtstag hat. */
export function nextBirthday(id: NpcId, now: number): number {
  const b = NPCS[id].birthday, len = DAYS_PER_SEASON * 4, day = dayIndexOf(now), d = SEASONS.indexOf(b.season) * DAYS_PER_SEASON + b.day - 1 + Math.floor(day / len) * len;
  return d < day ? d + len : d;
}
