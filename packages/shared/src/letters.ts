import { kidReady } from './family';
import { boxKey } from './house';
import { FOLK_NOTES } from './folk';
import { heartsOf, met } from './bonds';
import { hash } from './config';
import { GNOME_IDS } from './gnomes';
import { festAt } from './fests';
import { itemName } from './goods';
import { FRIEND_HEARTS, loveOf, mateOf, weddingReady } from './romance';
import { houseLevel } from './estate';
import { NPC_IDS, NPCS, isBirthday, type NpcId } from './npcs';
import type { FarmState } from './state';
import { chapterDone, CHAPTERS, storyOf } from './story';
import { DAY_MS, dayIndexOf, dayStart, gameTime, SEASON_NAMES } from './time';

/** Post aus dem Dorf. Briefe entstehen aus dem Spielstand, gespeichert wird nur, welche schon geöffnet sind. */
export interface Letter { id: string; from: NpcId; title: string; text: string; coins?: number; gems?: number; items?: Record<string, number> }
interface Rule extends Letter { when: (s: FarmState, now: number) => boolean }
const near = (n: NpcId, h: number) => (s: FarmState) => heartsOf(s.bonds[n]?.points ?? 0) >= h, stat = (k: keyof FarmState['player']['stats'], n: number) => (s: FarmState) => (s.player.stats[k] ?? 0) >= n;
const step = (n: number) => (s: FarmState) => (s.player.life.story[CHAPTERS[0].id] ?? 0) >= n;
const RULES: Rule[] = [
  { id: 'welcome', from: 'clara', title: 'Willkommen in Sonnental', text: 'Schön, dass auf dem alten Hof wieder Licht brennt! Unser Dorf ist ein wenig eingeschlafen, aber die Leute sind herzlich. Komm vorbei, wir beißen nicht. Anbei etwas Saatgut für den Anfang.', items: { seed_carrot: 5 }, when: () => true },
  { id: 'story_start', from: 'clara', title: 'Ein seltsamer Fund', text: 'Beim Aufräumen im Rathaus ist mir etwas in die Hände gefallen, das dich interessieren könnte. Ich mag es nicht aufschreiben, sonst weiß es morgen das ganze Dorf. Finn liest nämlich Postkarten. Komm bitte zu mir!', when: (s) => step(1)(s) || !!storyOf(s.player) },
  { id: 'story_martha', from: 'martha', title: 'Noch ein Stück', text: 'Ich habe die halbe Nacht wach gelegen und an Omas Sonntage gedacht. Schön war das. Hier ist noch ein Brot für alle, die auf dem Bau arbeiten. Also für dich.', items: { bread: 1 }, when: step(3) },
  { id: 'story_oskar', from: 'oskar', title: 'Vom Bau', text: 'Ich gehe jetzt jeden Morgen einmal um das Glashaus herum. Nur so. Es steht ja gleich nebenan. Hier ist ein bisschen Holz, falls etwas klappert.', items: { wood: 5 }, when: step(5) },
  { id: 'story_done', from: 'clara', title: 'Amtliche Mitteilung', text: 'Gestern saß das ganze Dorf im Glashaus, und niemand hatte einen Grund dafür. Das ist das schönste Protokoll, das ich je geschrieben habe. Mir fallen übrigens noch ein paar andere verschlossene Türen in diesem Tal ein …', gems: 2, when: (s) => chapterDone(s.player, CHAPTERS[0]) },
  { id: 'gnomes', from: 'finn', title: 'GANZ kleine Fußspuren!', text: 'Auf meiner Runde habe ich Fußspuren gesehen, so groß wie Bohnen! Und hinter einem Fass hat ein Flügel geglitzert! Emma sagt, das sind Elfen. HUNDERT soll es geben! Manche verstecken sich im Tal, jeden Tag woanders. Andere ziehen ein, wenn du fleißig warst. In deinem Handy steht jetzt, wie man jede bekommt!', items: { berry: 3 }, when: (s) => (s.player.stats.harvest ?? 0) >= 6 },
  { id: 'gnomes_all', from: 'emma', title: 'Alle hundert!', text: 'Meine Großmutter hat mir von den Elfen erzählt, und ich habe es nie jemandem gesagt. Und du findest sie einfach alle. Sie suchen sich ihre Menschen aus, weißt du. Nicht umgekehrt.', items: { honey: 1 }, gems: 2, when: (s) => Object.keys(s.player.life.gnomes).length >= GNOME_IDS.length },
  { id: 'wilma', from: 'finn', title: 'Eine Karte vom Meer!', text: 'Post von Wilma! Diesmal hat es nur zwei Tage gedauert, ich bin nämlich gerannt! Sie schreibt: „Ich habe gehört, auf meinem Feld wächst wieder etwas. Ich habe den ganzen Strand zusammengerufen und es allen erzählt. Auch den Möwen.“ Der Honig ist von ihr!', items: { honey: 1 }, when: (s) => s.player.life.intro && (s.player.stats.harvest ?? 0) >= 12 },
  { id: 'martha2', from: 'martha', title: 'Zu viel gebacken', text: 'Ich habe mich verzählt. Schon wieder. Komisch, dass es immer genau ein Brot für dich zu viel ist.', items: { bread: 2 }, when: near('martha', 2) },
  { id: 'ben2', from: 'ben', title: 'Fisch', text: 'War zu viel im Netz. Iss.', items: { trout: 2 }, when: near('ben', 2) },
  { id: 'clara2', from: 'clara', title: 'Punkt 14 auf der Liste', text: 'Auf meiner Liste steht seit Wochen „{name} danken“. Hiermit erledigt! Obwohl, ich schreibe es gleich noch einmal auf.', coins: 80, when: near('clara', 2) },
  { id: 'oskar2', from: 'oskar', title: 'Reste aus der Schmiede', text: 'Die Steine lagen im Weg herum. Du baust doch immer etwas. Und komm mal wieder vorbei, alleine lachen ist nur halb so laut.', items: { stone: 6 }, when: near('oskar', 2) },
  { id: 'finn2', from: 'finn', title: 'Geheime Eilpost!', text: 'Das ist der erste Brief, den ich SELBST geschrieben habe! Normalerweise trage ich sie ja nur! Die Beeren habe ich unterwegs gepflückt. Ein paar fehlen. Hups.', items: { berry: 7 }, when: near('finn', 2) },
  { id: 'emma2', from: 'emma', title: 'Mit Pfotenabdruck', text: 'Unten rechts hat die Praxiskatze unterschrieben. Sie sagt, du riechst vertrauenswürdig. Das Futter ist für deine Tiere, das Lob ist für dich.', items: { feed: 10 }, when: near('emma', 2) },
  { id: 'martha4', from: 'martha', title: 'Omas Rezeptbuch', text: 'Auf der letzten Seite steht „Backe nie allein“. Ich habe daruntergeschrieben: „Tue ich nicht mehr.“ Der Kuchen ist nach ihrem Rezept.', items: { apple_pie: 1 }, gems: 1, when: near('martha', 4) },
  { id: 'ben4', from: 'ben', title: 'Vom Steg', text: 'Früher saß ich gern allein hier. Jetzt schaue ich manchmal, ob du kommst. Komisch. Nicht schlimm. Nur komisch.', items: { moonfish: 1 }, gems: 1, when: near('ben', 4) },
  { id: 'clara4', from: 'clara', title: 'Ganz ohne Liste', text: 'Diesen Brief habe ich nicht geplant, nicht nummeriert und nicht abgeheftet. Ich wollte nur sagen: Seit du da bist, fühlt sich dieses Dorf wieder nach etwas an.', items: { sunflower: 2 }, gems: 1, when: near('clara', 4) },
  { id: 'oskar4', from: 'oskar', title: 'Für besondere Leute', text: 'Das Erz hebe ich seit Jahren auf. Für etwas Besonderes, habe ich immer gesagt. Tja. Jetzt weiß ich, für wen.', items: { ore: 4 }, gems: 1, when: near('oskar', 4) },
  { id: 'finn4', from: 'finn', title: 'Lieblingsadresse', text: 'Ich habe alle Häuser nach Beliebtheit sortiert. Du bist Platz eins! Verrate es Clara nicht, sie ist Platz zwei und liest alles!', items: { berry_jam: 1 }, gems: 1, when: near('finn', 4) },
  { id: 'emma4', from: 'emma', title: 'Etwas, das ich selten sage', text: 'Tieren kann ich alles erzählen, Menschen fast nichts. Bei dir ist es wie bei den Tieren. Das ist das Netteste, was ich über jemanden sagen kann.', items: { honey: 2 }, gems: 1, when: near('emma', 4) },
  { id: 'fish1', from: 'ben', title: 'Gesehen', text: 'Habe gesehen, wie du geangelt hast. Gute Haltung. Mehr sage ich nicht.', coins: 30, when: stat('fish', 5) },
  { id: 'animal1', from: 'emma', title: 'Nachwuchs auf dem Hof!', text: 'Finn sagt, bei dir gackert, blökt oder muht jetzt etwas! Ich komme jeden Tag gegen zehn vorbei. Nicht, weil ich muss.', items: { feed: 6 }, when: (s) => Object.keys(s.animals).length > 0 },
  { id: 'harvest1', from: 'martha', title: 'Das ganze Dorf redet', text: 'Hundert Ernten! Ich habe es an die Tafel geschrieben, gleich neben die Brezeln. Weiter so, Schatz!', coins: 100, when: stat('harvest', 100) },
  { id: 'craft1', from: 'oskar', title: 'Von Handwerk zu Handwerk', text: 'Ich habe etwas gegessen, das du selbst gemacht hast. Zwei Portionen. Ehrliche Arbeit schmeckt man.', items: { wood: 6 }, when: stat('craft', 10) },
  { id: 'museum', from: 'clara', title: 'Leere Vitrinen', text: 'Unser Talmuseum hat vierzehn wunderschöne Vitrinen und genau null Ausstellungsstücke. Ich habe schon überlegt, meine Listen hineinzulegen. Falls du beim Angeln, Graben oder Sammeln etwas Schönes findest: Das Dorf wird sich bedanken! Das Museum steht im Süden, neben dem Gasthaus.', when: (s) => (s.player.stats.night ?? 0) >= 2 && !s.player.life.museum.length },
  { id: 'pets', from: 'emma', title: 'Pfoten suchen Hof', text: 'Bei mir in der Praxis sitzen gerade ein Hund und eine Katze und schauen aus dem Fenster. In deine Richtung, möchte ich betonen. Komm an den Tresen, wenn du Platz für vier Pfoten hast.', when: (s) => (s.player.stats.night ?? 0) >= 3 && !s.player.life.buddy },
  { id: 'horse', from: 'emma', title: 'Es wiehert', text: 'Auf meiner Koppel steht ein Pferd, das dringend jemanden zum Traben braucht. Mit ihm bist du viel schneller unterwegs. Billig ist es nicht, aber es ist sehr weich an der Nase.', when: (s) => (s.player.stats.night ?? 0) >= 8 && !s.player.life.horse },
  { id: 'kid', from: 'clara', title: 'Eine wichtige Frage', text: 'Ich schreibe diesen Brief zum vierten Mal, weil er richtig werden soll. Es gibt da ein kleines Kind, das ein Zuhause sucht. Ein warmes, mit viel Platz und noch mehr Liebe. Ich habe sofort an euch gedacht. Oskar hat schon eine Wiege gezimmert, sie liegt bei. Stell sie in eurem Haus auf, wenn ihr so weit seid. Und wenn nicht, ist sie auch ein sehr hübscher Brotkorb.', items: { [boxKey('cradle')]: 1 }, when: (s, now) => kidReady(s.player, dayIndexOf(now)) },
  { id: 'bouquet', from: 'martha', title: 'Unter uns', text: 'Ich habe Augen im Kopf, Schatz. Da ist jemand im Dorf, der dich besonders gern hat. Hier in Sonnental schenkt man dann einen Blumenstrauß. Im Hofladen binden sie dir einen aus fünf Sonnenblumen. Mehr sage ich nicht. Ich backe nur schon mal.', items: { sunflower: 3 }, when: (s) => NPC_IDS.some((n) => near(n, FRIEND_HEARTS)(s)) },
  { id: 'pair', from: 'oskar', title: 'Nur so, ganz allgemein', text: 'Falls mal jemand einen Ring braucht: Ich kann auch klein und fein. Ich frage nicht, für wen. Zehn Erz und ein paar Münzen. Und ein Haus für zwei wäre auch nicht schlecht, sagt Clara. Ganz allgemein!', when: (s) => !!loveOf(s.player) && NPC_IDS.some((n) => near(n, 9)(s)) },
  { id: 'house1', from: 'clara', title: 'Bauabnahme', text: 'Deine Veranda ist genehmigt. Eigentlich hättest du vorher fragen müssen. Ich habe das Datum auf dem Formular einfach etwas großzügig gelesen.', coins: 100, when: (s) => houseLevel(s.objects) > 0 },
];
/** Grüße zwischendurch. Alle drei Spieltage schreibt jemand, den man schon kennt. */
const NOTES: Record<NpcId, [string, string, Record<string, number>][]> = {
  martha: [['Kurz notiert', 'Heute ist mir ein Brötchen gelungen, das aussieht wie Oskar. Ich bringe es nicht übers Herz, es zu verkaufen.', { flour: 2 }], ['Frage aus der Backstube', 'Mohn oder Sesam? Antworte mir ruhig persönlich. Ich habe beides da.', { egg: 2 }]],
  ben: [['Wetter', 'Die Enten sitzen heute tief. Heißt vielleicht etwas. Vielleicht auch nicht.', { perch: 1 }], ['Netz geflickt', 'Hat drei Stunden gedauert. War schön.', { carp: 1 }]],
  clara: [['Kleine Erinnerung', 'Vergiss nicht, Pausen zu machen! Ich habe meine heute um 13 Uhr im Kalender. Von zehn bis elf übe ich dafür.', { carrot: 3 }], ['Umfrage', 'Neun von zehn Leuten mögen das Dorf. Der zehnte war Ben, und er hat nur genickt. Ich zähle das als Ja.', { potato: 3 }]],
  oskar: [['Kling, klang', 'Ich habe heute ein Lied geschmiedet. Also gesungen, beim Schmieden. Martha hat das Fenster zugemacht.', { stone: 2 }], ['Muskelkater', 'Habe versucht, zwei Ambosse auf einmal zu heben. Frag nicht.', { wood: 3 }]],
  finn: [['Neuigkeiten!', 'Heute habe ich 41 Briefe ausgetragen und bin nur einmal in den Brunnen gefallen!', { berry: 3 }], ['Wettrennen', 'Ich bin gegen eine Ente gelaufen und habe verloren! Sie ist aber geflogen, das zählt nicht!', { carrot: 2 }]],
  emma: [['Aus der Praxis', 'Der Papagei kann jetzt „Bitte tief einatmen“ sagen. Meine Patienten sind verwirrt.', { feed: 4 }], ['Gute Nachricht', 'Alle gesund, alle satt, und die Ziege hat nur eine einzige Akte gefressen.', { egg: 1 }]],
  ...FOLK_NOTES,
};
const EVERY = 3;
/** Alle Briefe, die gerade im Kasten liegen, die neuesten zuerst. */
export function lettersFor(s: FarmState, now: number): Letter[] {
  const day = dayIndexOf(now), out: Letter[] = [], fest = festAt(now), pals = NPC_IDS.filter((n) => met(s.bonds[n]));
  for (const n of pals) if (isBirthday(n, now + DAY_MS)) out.push({ id: `bday:${n}:${gameTime(now + DAY_MS).year}`, from: n === 'finn' ? 'clara' : 'finn', title: `Morgen hat ${NPCS[n].name} Geburtstag`, text: `Nur damit du es weißt: Morgen wird gefeiert! Ein kleiner Tipp: ${itemName(NPCS[n].love[0])} kommt bei ${NPCS[n].name} immer gut an.` });
  if (fest) out.push({ id: `fest:${fest.key}`, from: 'clara', title: `Einladung: ${fest.def.name}`, text: `${fest.def.text} Alle geben etwas für das Dorfziel, wir haben schon angefangen. Mit dir schaffen wir es ganz bestimmt! Die Festwiese liegt südlich vom Dorf.` });
  const love = loveOf(s.player), them = love && NPCS[love.npc].name, host: NpcId = love?.npc === 'clara' ? 'martha' : 'clara';
  if (love?.stage === 'engaged') out.push(weddingReady(s.player, now) ? { id: `wed:${love.wedding}`, from: host, title: 'HEUTE!', text: `Der Platz ist geschmückt, der Kuchen steht, und ${them} ist schon dreimal um den Brunnen gelaufen. Komm zwischen 9 und 20 Uhr auf den Dorfplatz. Wir fangen nicht ohne dich an!` } : { id: `plan:${love.wedding}`, from: host, title: 'Eure Hochzeit', text: `Ihr heiratet! Wir bereiten alles vor, du musst nur kommen. Ab dem ${gameTime(dayStart(love.wedding)).day}. ${SEASON_NAMES[gameTime(dayStart(love.wedding)).season]} ist der Dorfplatz zwischen 9 und 20 Uhr für euch bereit.` });
  if (mateOf(s.player)) out.push({ id: `wedded:${love!.since}`, from: love!.npc === 'finn' ? 'emma' : 'finn', title: 'Glückwunschpost!', text: `Das ganze Dorf hat für dich und ${them} zusammengelegt. ${them} wohnt jetzt bei dir auf der Farm. Morgens und abends seid ihr zusammen, und tagsüber geht die Arbeit im Dorf weiter. Alles Liebe von uns allen!`, coins: 500, items: { plum_cake: 1 } });
  const slot = Math.floor(day / EVERY), first = Math.floor(dayIndexOf(s.player.createdAt) / EVERY);
  // Solange der Gruß nicht geöffnet ist, bleibt auch der vorige noch liegen
  if (pals.length) for (const k of [slot, slot - 1]) if (k > first) { const from = pals[Math.floor(hash(k, 41) * pals.length)], [title, text, items] = NOTES[from][Math.floor(hash(k, 42) * 2)]; out.push({ id: `day:${k}`, from, title, text, items }); }
  for (const { when, ...e } of [...RULES].reverse()) if (when(s, now)) out.push(e);
  return out.map((e) => ({ ...e, text: e.text.replaceAll('{name}', s.player.name) }));
}
export const unopened = (s: FarmState, now: number) => lettersFor(s, now).filter((e) => !s.player.life.mail.includes(e.id));
/** Merkt sich einen geöffneten Brief. Alte Grüße fallen irgendwann aus der Liste. */
export function keepMail(mail: string[], id: string): string[] { const once = mail.filter((e) => !e.includes(':')), more = [...mail.filter((e) => e.includes(':')), ...(id.includes(':') ? [id] : [])].slice(-24); return [...once, ...(id.includes(':') ? [] : [id]), ...more]; }
