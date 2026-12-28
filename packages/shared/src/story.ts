import { levelOf } from './config';
import { isItem, type ItemId } from './goods';
import type { NpcId } from './npcs';
import type { FarmState, Player } from './state';
import type { Line } from './lines';

/**
 * Die Geschichte des Tals in Kapiteln. Ein Kapitel ist eine Liste von Schritten, die man der Reihe nach erledigt:
 * mit jemandem reden, etwas bringen oder am Bauplatz anpacken. Neue Kapitel brauchen nur Daten und Bilder.
 */
export interface StoryStep {
  id: string; title: string; /** Was zu tun ist, für die Aufgabenliste */ goal: string;
  /** Bei dieser Person. Ohne Angabe geschieht es am Bauplatz. */ npc?: NpcId;
  items?: Partial<Record<ItemId, number>>; coins?: number;
  /** Womit man das Gespräch beginnt */ open?: string; /** Was die Person braucht */ ask?: Line[]; /** Knopf am Bauplatz */ verb?: string; text?: string; done: Line[];
  xp: number; points?: number; /** So sieht der Bau danach aus */ look?: Look;
}
export type Look = 'ruin' | 'clear' | 'frame' | 'done';
export interface Chapter { id: string; no: number; title: string; text: string; /** nach dem Ende */ after: string; level: number; steps: StoryStep[]; reward: { coins: number; gems: number; xp: number; points: number }; /** Neue Sätze beim Plaudern, sobald es geschafft ist */ chat: Record<NpcId, Line> }
const l = (face: Line['face'], text: string): Line => ({ face, text });
export const CHAPTERS: Chapter[] = [{
  id: 'glass', no: 1, title: 'Das vergessene Glashaus', level: 3,
  text: 'Neben der Schmiede steht ein Gewächshaus, an dem seit dreißig Jahren alle vorbeigehen. Früher haben dort alle zusammen gegärtnert.',
  after: 'Im Glashaus brennt wieder Licht. Jeden Tag steht dort ein Korb Gemüse für dich bereit.',
  reward: { coins: 400, gems: 6, xp: 80, points: 15 },
  steps: [
    { id: 'key', title: 'Der rostige Schlüssel', goal: 'Clara hat im Rathaus etwas gefunden. Sprich mit ihr.', npc: 'clara', open: 'Du hast etwas gefunden?', xp: 10, points: 6, done: [
      l('surprised', 'Gut, dass du kommst, {name}! Ich habe die unterste Schublade im Rathaus aufgeräumt. Zum ersten Mal seit … nun ja. Überhaupt.'), l('neutral', 'Da lag dieser Schlüssel. Auf dem Anhänger steht „Glashaus“. Das ist die Ruine neben der Schmiede.'),
      l('sad', 'Als ich klein war, haben dort alle zusammen gegärtnert. Dann ging erst einer weg, dann noch einer. Irgendwann hat niemand mehr aufgeschlossen.'), l('smile', 'Du bist die erste Person seit Jahren, die hier etwas Neues anfängt. Magst du einmal nachsehen, ob der Schlüssel noch passt?')] },
    { id: 'clear', title: 'Dornröschenschlaf', goal: 'Schließe das alte Glashaus neben der Schmiede auf und räume das Gestrüpp weg.', verb: 'Aufräumen', text: 'Efeu, Dornen und dreißig Jahre Laub. Der Schlüssel klemmt, aber er passt.', xp: 15, look: 'clear', done: [l('smile', 'Unter dem Laub kommt ein alter Ziegelboden zum Vorschein. Und eine kleine Kelle mit einem M darauf. Ob Martha etwas darüber weiß?')] },
    { id: 'martha', title: 'Omas Kelle', goal: 'Frag Martha nach der Kelle und bring ihr 6 Karotten mit.', npc: 'martha', items: { carrot: 6 }, open: 'Kennst du diese Kelle?', xp: 15, points: 10, ask: [
      l('surprised', 'Wo hast du die her? Das M … das ist die Kelle meiner Oma!'), l('smile', 'Komm, ich erzähle dir alles. Aber nicht mit leerem Magen. Bring mir 6 Karotten, dann gibt es Omas Karottenkuchen dazu.')], done: [
      l('smile', 'Oma hat jeden Sonntag im Glashaus ausgeschenkt. Kuchen für alle, die Unkraut gezupft haben. Es war immer voll.'), l('sad', 'Nach ihr hat sich keiner mehr zuständig gefühlt. Ich auch nicht. Ich hatte ja die Bäckerei.'),
      l('laugh', 'Weißt du was? Der Kuchen ist noch derselbe. Bau es wieder auf, und ich schenke wieder aus!')] },
    { id: 'frame', title: 'Ein neues Gerüst', goal: 'Bring 12 Holz und 6 Stein zum Glashaus. Holz gibt es im Flüsterwald, Stein im Alten Steinbruch.', items: { wood: 12, stone: 6 }, verb: 'Gerüst bauen', text: 'Die Balken sind morsch und der Sockel bröckelt. Mit neuem Holz und Stein steht das Haus wieder sicher.', xp: 25, look: 'frame', done: [l('laugh', 'Das Gerüst steht! Jetzt fehlt nur noch das, was einem Glashaus den Namen gibt. Oskar hat das heißeste Feuer im Dorf.')] },
    { id: 'panes', title: 'Glas aus der Schmiede', goal: 'Bitte Oskar um neue Scheiben. Er braucht 200 Münzen für Sand und Kohle.', npc: 'oskar', coins: 200, open: 'Kannst du auch Glas machen?', xp: 20, points: 10, ask: [
      l('laugh', 'Glas? Ich bin Schmied, kein Zauberer!'), l('neutral', 'Wobei … Feuer ist Feuer. Mein Meister hat früher die Scheiben für das Glashaus gegossen, und ich habe den Blasebalg getreten.'), l('smile', 'Sand und Kohle kosten 200 Münzen. Die Arbeit schenke ich dir.')], done: [
      l('smile', 'Vierundsechzig Scheiben! Drei sind krumm geworden. Die nehmen wir für die Rückseite.'), l('sad', 'Als Lehrling habe ich hier mit dem Ball eine Scheibe eingeworfen und es nie jemandem erzählt. Jetzt sind wir quitt, das Haus und ich.')] },
    { id: 'rain', title: 'Regen auf Vorrat', goal: 'Ben weiß, wie Wasser ins Glashaus kommt. Bring ihm 5 Kartoffeln.', npc: 'ben', items: { potato: 5 }, open: 'Wie kommt Wasser ins Glashaus?', xp: 20, points: 10, ask: [l('neutral', 'Rohre. Vom See herauf. Habe ich mit meinem Vater verlegt. Verstopft, seit Jahren.'), l('smile', 'Ich mache sie frei. Dauert den halben Tag. Mit 5 Kartoffeln im Bauch dauert er kürzer.')], done: [
      l('neutral', 'Läuft wieder. Im Rohr saß ein Frosch. Hat sich beschwert.'), l('smile', 'Mein Vater hat ein Datum in das Rohr geritzt. Den Tag, an dem ich geboren bin. Wusste ich nicht. … Danke, {name}.')] },
    { id: 'parcel', title: 'Unzustellbar', goal: 'Finn hat in der Poststelle ein uraltes Päckchen entdeckt. Sprich mit ihm.', npc: 'finn', open: 'Du hast ein Päckchen für mich?', xp: 20, points: 10, done: [
      l('laugh', 'Da bist du ja! Das ist das spannendste Päckchen meines Lebens! Es lag hinter dem Regal und ist dreißig Jahre alt!'), l('surprised', 'Darauf steht: „An die Person, die das Glashaus wieder aufschließt.“ Ich habe nicht hineingeschaut. Ich habe nur sehr fest daran gerochen.'),
      l('smile', 'Samen! Ein ganzer Beutel! Und ein Zettel von Marthas Oma: „Fangt einfach an. Der Rest kommt von selbst.“')] },
    { id: 'hedgehog', title: 'Die Untermieter', goal: 'Emma hat jemanden im Glashaus entdeckt. Bring ihr 5 Futter. Du bekommst es am Stall oder am Markt.', npc: 'emma', items: { feed: 5 }, open: 'Wer wohnt im Glashaus?', xp: 20, points: 10, ask: [l('surprised', 'Psst! Hinten links, unter dem Laub: eine Igelfamilie. Vier Stück. Der Kleinste heißt Knopf.'), l('smile', 'Bevor gepflanzt wird, ziehen sie in eine Kiste neben die Tür um. Mit 5 Futter kann ich sie überreden.')], done: [
      l('laugh', 'Umzug geglückt! Knopf ist in meiner Tasche eingeschlafen, und ich musste zwei Stunden still stehen.'), l('smile', 'Igel fressen Schnecken. Ihr werdet euch also gut verstehen.')] },
    { id: 'plant', title: 'Fangt einfach an', goal: 'Bepflanze das Glashaus: 8 Karotten, 8 Kartoffeln und 8 Erdbeeren.', items: { carrot: 8, potato: 8, strawberry: 8 }, verb: 'Bepflanzen', text: 'Die Scheiben glänzen, das Wasser läuft, die Beete warten. Zu Omas Samen kommen die besten Pflanzen von deinem Hof.', xp: 30, look: 'done', done: [l('laugh', 'Alles grün! Vor der Tür bleiben schon die ersten Leute stehen. Das muss Clara sehen.')] },
    { id: 'open', title: 'Das Band', goal: 'Das Glashaus ist fertig. Sag Clara Bescheid.', npc: 'clara', open: 'Das Glashaus ist fertig!', xp: 0, done: [
      l('surprised', 'Schon? Ich habe die Rede noch gar nicht … ach, was soll’s.'), l('laugh', 'Liebes Sonnental! Dieses Haus war dreißig Jahre lang zu. Jemand hat einfach aufgeschlossen. Danke, {name}!'),
      l('smile', 'Ich habe beschlossen, dass dir jeden Tag ein Korb aus dem Glashaus zusteht. Das ist jetzt amtlich. Ich habe sogar einen Stempel benutzt.')] },
  ],
  chat: {
    martha: l('laugh', 'Sonntags schenke ich im Glashaus aus. Gestern war der Kuchen in vier Minuten weg. Vier!'), ben: l('smile', 'Im Glashaus ist es still. Und warm. Guter Ort.'), clara: l('laugh', 'Weißt du, was auf meiner Liste ganz oben steht? Nichts. Zum ersten Mal. Ich sitze einfach im Glashaus.'),
    oskar: l('laugh', 'Hast du die krummen Scheiben gesehen? Wenn die Sonne durchscheint, tanzt das Licht. Das war natürlich Absicht.'), finn: l('smile', 'Ich lege die Post jetzt im Glashaus ab. Da sind sowieso alle!'), emma: l('laugh', 'Knopf hat zugenommen! Er passt nicht mehr in meine Tasche.'),
  },
}];
export interface StoryView { chapter: Chapter; step: StoryStep; index: number; open: boolean }
export const chapterDone = (p: Player, c: Chapter) => (p.life.story[c.id] ?? 0) >= c.steps.length;
/** Der nächste Schritt der Geschichte. `open` sagt, ob die Stufe dafür reicht. */
export function storyOf(p: Player): StoryView | null {
  const chapter = CHAPTERS.find((c) => !chapterDone(p, c)); if (!chapter) return null;
  const index = p.life.story[chapter.id] ?? 0; return { chapter, step: chapter.steps[index], index, open: levelOf(p.xp) >= chapter.level };
}
export const storyReady = (st: StoryStep, s: FarmState) => s.player.coins >= (st.coins ?? 0) && Object.entries(st.items ?? {}).every(([i, n]) => isItem(i) && (s.inventory[i] ?? 0) >= n);
/** So steht das Glashaus im eigenen Spielstand da. */
export function glassLook(p: Player): Look {
  const c = CHAPTERS[0], n = p.life.story[c.id] ?? 0; return c.steps.slice(0, n).reduce<Look>((r, e) => e.look ?? r, 'ruin');
}
/** Der tägliche Korb aus dem Glashaus: Gemüse passend zur Stufe. */
export const BASKET: [ItemId, number, number][] = [['carrot', 4, 1], ['potato', 4, 2], ['strawberry', 3, 3], ['corn', 2, 4], ['tomato', 3, 5]];
export const basketFor = (level: number): [ItemId, number][] => BASKET.filter((b) => level >= b[2]).slice(-3).map(([i, n]) => [i, n]);
