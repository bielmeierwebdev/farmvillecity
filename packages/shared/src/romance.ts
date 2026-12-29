import { FOLK_HELP, FOLK_LOVE } from './folk';
import type { Avatar } from './avatar';
import { heartsOf, HEARTS } from './bonds';
import { houseLevel } from './estate';
import type { ItemId } from './goods';
import { l, type Line } from './lines';
import type { NpcId } from './npcs';
import type { FarmState, Player } from './state';
import { dayIndexOf } from './time';

/** Eine feste Beziehung: erst ein Paar, dann verlobt, dann verheiratet. Immer nur mit einer Person. */
export interface Love { npc: NpcId; stage: 'dating' | 'engaged' | 'married'; /** Spieltag, an dem es begann */ since: number; /** frühester Tag der Hochzeit */ wedding: number; /** Spieltag der letzten Hilfe auf der Farm */ helped: number }

/** Bis hierhin wächst jede Freundschaft. Mehr gibt es nur als Paar. */
export const FRIEND_HEARTS = 8, WED_AFTER = 2, PART_HEARTS = 5;
export const loveOf = (p: Player): Love | null => p.life.love;
/** Mit wem man verheiratet ist */
export const mateOf = (p: Player): NpcId | null => (p.life.love?.stage === 'married' ? p.life.love.npc : null);
/** Höchste Punktzahl, die mit dieser Person gerade möglich ist */
export const pointCap = (p: Player, n: NpcId): number => (p.life.love?.npc === n ? HEARTS[HEARTS.length - 1] : HEARTS[FRIEND_HEARTS] - 1);

/** Strauß und Ring liegen in der Tasche, nicht im Lager. */
export const KEEPSAKE_IDS = ['bouquet', 'ring'] as const;
export type KeepsakeId = (typeof KEEPSAKE_IDS)[number];
export const KEEPSAKES: Record<KeepsakeId, { name: string; text: string; coins: number; items: Partial<Record<ItemId, number>> }> = {
  bouquet: { name: 'Blumenstrauß', text: 'Sagt mehr als „Hallo“. Für jemanden, mit dem du 8 Herzen hast.', coins: 200, items: { sunflower: 5 } },
  ring: { name: 'Verlobungsring', text: 'Oskar fragt nicht, für wen er ist. Er grinst nur.', coins: 4000, items: { ore: 10 } },
};
const hearts = (s: FarmState, n: NpcId) => heartsOf(s.bonds[n]?.points ?? 0);
/** Warum der Strauß noch nicht passt, sonst null */
export function whyNotCourt(s: FarmState, n: NpcId): string | null {
  if (s.player.life.love) return s.player.life.love.npc === n ? 'Ihr seid schon ein Paar.' : 'Dein Herz ist schon vergeben.';
  return hearts(s, n) < FRIEND_HEARTS ? `Dafür braucht ihr ${FRIEND_HEARTS} Herzen.` : (s.inventory.bouquet ?? 0) < 1 ? 'Dir fehlt ein Blumenstrauß.' : null;
}
/** Warum der Antrag noch warten muss, sonst null */
export function whyNotPropose(s: FarmState, n: NpcId): string | null {
  const v = s.player.life.love;
  if (v?.npc !== n) return 'Ihr seid noch kein Paar.';
  if (v.stage !== 'dating') return 'Ihr habt euch schon versprochen.';
  return hearts(s, n) < HEARTS.length ? `Dafür braucht ihr ${HEARTS.length} Herzen.` : houseLevel(s.objects) < 1 ? 'Für zwei ist dein Haus noch zu klein. Bau es zuerst aus.' : (s.inventory.ring ?? 0) < 1 ? 'Dir fehlt ein Verlobungsring.' : null;
}
export const weddingReady = (p: Player, now: number) => p.life.love?.stage === 'engaged' && dayIndexOf(now) >= p.life.love.wedding;
/** Festkleidung mit Blumenkranz */
export const bridal = (a: Avatar): Avatar => ({ ...a, hat: 'flowers', hatColor: 8, face: 'smile' });

/** Was der Mensch an deiner Seite einmal am Tag auf der Farm tut. */
export const MATE_HELP: Record<NpcId, { items?: Partial<Record<ItemId, number>>; coins?: number; job?: 'water' | 'brush' }> = {
  martha: { items: { bread: 2 } }, ben: { items: { trout: 2 } }, clara: { coins: 120 }, oskar: { items: { wood: 5, stone: 5, ore: 1 } }, finn: { job: 'water' }, emma: { job: 'brush' }, ...FOLK_HELP,
};
export interface Heart {
  /** Antwort auf den Strauß */ yes: Line[]; /** Antwort auf den Antrag */ promise: Line[]; /** am Brunnen */ vow: Line[];
  dating: Line[]; married: Line[]; /** beim Helfen auf der Farm */ help: Line; /** nach einer Trennung */ part: Line;
  /** über deine Hochzeit mit {mate} */ gossip: Line;
}
export const LOVE: Record<NpcId, Heart> = {
  martha: {
    yes: [l('surprised', 'Sonnenblumen? Für mich? Ich … Moment. Ich habe Mehl an den Händen.'), l('laugh', 'Ach, was soll das Mehl! Ja, {name}. Ich mag dich schon länger, als ich es dir gesagt habe.')],
    promise: [l('surprised', '{name}! Ist das … Ist das wirklich ein Ring?'), l('sad', 'Oma hat gesagt: Backe nie allein. Jetzt verstehe ich sie endlich.'), l('laugh', 'Ja! Tausendmal ja! Und den Kuchen backe ich selbst, da lasse ich niemanden ran!')],
    vow: [l('smile', 'Ich habe immer zwei Tassen gedeckt, {name}. Eine davon war all die Jahre leer.'), l('laugh', 'Ab heute nicht mehr. Ich verspreche dir warmes Brot, kalte Füße und mein ganzes Herz.')],
    dating: [l('smile', 'Da bist du ja. Ich habe heute aus Versehen lauter Herzen geformt. Aus Versehen!'), l('laugh', 'Oskar hat gefragt, warum ich beim Kneten singe. Ich habe gesagt: wegen der Hefe.')],
    married: [l('smile', 'Guten Morgen, mein Schatz. Diesmal meine ich es genau so.'), l('laugh', 'Weißt du, was das Schönste am frühen Aufstehen ist? Dass du dann noch da liegst und schnarchst.'), l('smile', 'Zwei Tassen auf dem Tisch, und beide werden leer. Mehr brauche ich nicht.')],
    help: l('smile', 'Ich habe schon gebacken, während du geschlafen hast. Nimm, es ist noch warm!'), part: l('sad', 'Ich verstehe. Das Brot bekommst du trotzdem weiter. Nur die Herzen lasse ich weg.'),
    gossip: l('laugh', 'Du und {mate}! Ich habe drei Taschentücher vollgeweint, und eins davon war Oskars!'),
  },
  ben: {
    yes: [l('surprised', 'Blumen.'), l('neutral', '…'), l('smile', 'Hab überlegt, wie ich es sage. Seit Wochen. Jetzt warst du schneller. Ja. Ich dich auch.')],
    promise: [l('surprised', 'Das ist ein Ring.'), l('sad', 'Entschuldige. Da ist nur etwas im Auge. Gischt.'), l('smile', 'Ja. Das ist das leichteste Wort, das ich je gesagt habe.')],
    vow: [l('neutral', 'Ich rede nicht viel. Heute reicht es für drei Sätze.'), l('smile', 'Auf See sucht man immer ein Licht. Ich habe meins gefunden. Ich fahre nirgendwo mehr hin ohne dich.')],
    dating: [l('smile', 'Hab an dich gedacht. Den ganzen Vormittag. Die Fische haben es gemerkt.'), l('laugh', 'Meine Schwester will alles über dich wissen. Ich habe ihr zwei Seiten geschrieben. Zwei!')],
    married: [l('smile', 'Morgen. Kaffee steht am Fenster.'), l('smile', 'Bei uns ist es still. Aber die gute Sorte.'), l('laugh', 'Ich habe heute im Schlaf geredet, sagst du? Dann rede ich jetzt wohl Tag und Nacht.')],
    help: l('smile', 'War schon draußen. Zwei Forellen. Für uns.'), part: l('sad', 'Hm. Gut, dass du es sagst. Ich bin am Steg. Wie immer.'),
    gossip: l('smile', '{mate} und du. Passt. Hab ich früh gesehen. Habe nichts gesagt.'),
  },
  clara: {
    yes: [l('surprised', 'Ein Strauß! Ist das für das Rathaus? Für die Vase im Flur?'), l('surprised', 'Für mich? Als … Oh. Oh!'), l('laugh', 'Ich hatte eine Liste mit Gründen dagegen, {name}. Sie ist leer. Schon die ganze Zeit. Ja!')],
    promise: [l('surprised', 'Moment. Setzen. Atmen. Ist das ein Antrag? Ein richtiger?'), l('laugh', 'Angenommen! Einstimmig! Ohne Gegenstimme und ohne Enthaltung!'), l('smile', 'Es ist der erste Antrag meines Lebens, bei dem ich nichts nachzufragen habe.')],
    vow: [l('smile', 'Ich habe siebzehn Seiten vorbereitet. Ich lese keine davon.'), l('laugh', 'Bei dir muss ich nichts abhaken, {name}. Du bist kein Punkt auf meiner Liste. Du bist der Grund, warum ich sie weglege.')],
    dating: [l('smile', 'Ich habe heute in der Sitzung gelächelt. Es wurde protokolliert.'), l('laugh', 'Wir zwei, heute Abend, keine Tagesordnung. Ich bin aufgeregt!')],
    married: [l('laugh', 'Guten Morgen! Punkt eins: Kuss. Punkt zwei: siehe Punkt eins.'), l('smile', 'Ich habe nur noch vier Listen. Du hast einen schlechten Einfluss auf mich. Bitte mach weiter.'), l('smile', 'Wenn das Licht so auf unseren Hof fällt, würde ich am liebsten die Zeit genehmigungspflichtig machen.')],
    help: l('smile', 'Ich habe unsere Bücher geordnet und noch etwas gefunden. Hier, für die Hofkasse!'), part: l('sad', 'Zur Kenntnis genommen. Nein, das klingt schrecklich. Ich brauche nur etwas Zeit, ja?'),
    gossip: l('laugh', 'Eure Hochzeit steht im Dorfbuch! {mate} und du, Seite eins, mit goldener Tinte!'),
  },
  oskar: {
    yes: [l('surprised', 'Für mich? Hat dir jemand gesagt, dass mir noch nie jemand Blumen geschenkt hat?'), l('sad', 'Jetzt muss ich weinen. Schau weg. Nein, schau her.'), l('laugh', 'JA! Ich hab dich lieb, {name}! So, jetzt weiß es auch der Steinbruch!')],
    promise: [l('surprised', 'Den Ring kenne ich doch. Den habe ICH geschmiedet!'), l('surprised', 'Moment. Der war die ganze Zeit … für MICH?'), l('laugh', 'Ja! Ja, ja, ja! Und ich habe ihn auch noch in meiner Größe gemacht, ich Esel! Was für ein Glück!')],
    vow: [l('smile', 'Eisen wird stark, wenn man es warm hält. Menschen auch, glaube ich.'), l('laugh', 'Du hast mich warm gehalten, {name}. Ich verspreche dir: Das hier hält. Ich habe es selbst geprüft!')],
    dating: [l('laugh', 'Da kommt mein Lieblingsmensch! Ich habe schon dreimal danebengehauen vor Freude!'), l('smile', 'Ich stricke dir gerade etwas. Es sollte ein Schal werden. Es wird vielleicht eine Decke.')],
    married: [l('laugh', 'Morgen! Ich habe Rührei gemacht. Und dann noch mal, weil ich das erste gegessen habe.'), l('smile', 'Zu Hause ist es jetzt nie mehr zu leise. Das ist das Beste, was mir je passiert ist.'), l('smile', 'Ich habe unsere Haustür geölt. Und das Gartentor. Und dann nur noch geguckt, wie schön alles ist.')],
    help: l('laugh', 'Ich habe schon Holz gemacht und Steine geklopft. Alles für unseren Hof!'), part: l('sad', 'Oh. Ist gut. Ist schon gut. Ich hämmere heute einfach ein bisschen leiser.'),
    gossip: l('laugh', 'Du und {mate}! Ich habe so laut gejubelt, dass zwei Hufeisen von der Wand gefallen sind!'),
  },
  finn: {
    yes: [l('surprised', 'Wohin soll ich die liefern? Da steht ja kein Name dran!'), l('surprised', '… Für mich? Von dir? Zu Händen von MIR?'), l('laugh', 'Annahme bestätigt! Ja! Zwölf Jahre trage ich hier schon die Post aus, und das ist die schönste Sendung von allen!')],
    promise: [l('surprised', 'So ein kleines Päckchen! Was ist da … OH.'), l('laugh', 'Ja! Per Eilpost! Per Einschreiben! JA!'), l('smile', 'Weißt du, {name}, ich bin mein Leben lang zu fremden Türen gelaufen. Jetzt laufe ich endlich zu meiner.')],
    vow: [l('smile', 'Ich stehe gerade still. Seht ihr das alle? Ganz still.'), l('laugh', 'Weil ich angekommen bin. Du bist meine Adresse, {name}. Die einzige, die ich mir nie aufschreiben musste.')],
    dating: [l('laugh', 'Ich bin heute eine Runde extra gelaufen, nur um an dir vorbeizukommen!'), l('smile', 'Ich habe dir einen Brief geschrieben und ihn dann gleich selbst gebracht. Er war noch warm!')],
    married: [l('laugh', 'Guten Morgen! Kürzeste Zustellung der Welt: ein Kuss, vom Kissen nebenan!'), l('smile', 'Früher hatte ich es immer eilig. Jetzt nur noch auf dem Heimweg.'), l('laugh', 'An unserem Briefkasten stehen jetzt zwei Namen! Ich habe ihn heute viermal geöffnet, nur so!')],
    help: l('laugh', 'Ich war schon auf allen Feldern! Mit der Kanne! Im Laufschritt! Alles nass, ich auch!'), part: l('sad', 'Zurück an Absender. Das ist … das passiert. Ich laufe heute mal eine große Runde.'),
    gossip: l('laugh', '{mate} und du! Ich habe allen Bescheid gesagt! Den Nachbardörfern auch! Und den Enten!'),
  },
  emma: {
    yes: [l('surprised', 'Oh. Sind die essbar? Entschuldige. Berufskrankheit.'), l('smile', 'Mein Herz schlägt gerade viel zu schnell. Ich habe nachgezählt.'), l('laugh', 'Das ist nichts Ernstes. Also doch. Aber etwas Schönes. Ja, {name}. Sehr gern.')],
    promise: [l('surprised', 'Das ist … Setz dich kurz. Nein, ich setze mich kurz.'), l('smile', 'Ich sage Tieren immer die Wahrheit. Dir auch: Ich habe darauf gehofft.'), l('laugh', 'Ja! Aber die Ziege kommt mit auf die Feier. Das ist nicht verhandelbar.')],
    vow: [l('smile', 'Tiere suchen sich aus, bei wem sie ruhig werden. Man kann sie nicht überreden.'), l('smile', 'Bei dir werde ich ruhig, {name}. Ich bleibe. In guten Nächten und in denen, in denen es noch einmal klopft.')],
    dating: [l('smile', 'Der Papagei kann jetzt deinen Namen. Ich habe ihm das nicht beigebracht. Nicht absichtlich.'), l('laugh', 'Ich habe heute einer Kuh von dir erzählt. Sie hat sehr verständnisvoll geschaut.')],
    married: [l('smile', 'Guten Morgen. Du hast dich im Schlaf eingerollt wie ein Igel. Das ist ein gutes Zeichen.'), l('laugh', 'In meiner Jackentasche sitzt jemand. Er bleibt nur eine Nacht. Vielleicht zwei.'), l('smile', 'Wenn ich abends den Weg heraufkomme und bei uns Licht brennt, ist jeder schwere Tag vorbei.')],
    help: l('smile', 'Ich war schon bei den Tieren. Alle gebürstet, alle gelobt, einzeln und mit Namen.'), part: l('sad', 'Danke, dass du ehrlich bist. Das tut weh, aber es heilt. Das tut es fast immer.'),
    gossip: l('smile', '{mate} und du, ihr tut einander gut. Das sehe ich so, wie ich es bei Tieren sehe.'),
  },
  ...FOLK_LOVE,
};
