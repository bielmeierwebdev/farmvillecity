import type { Season } from './calendar';
import type { Weather } from './weather';

const at = (h: number) => (h - 6) * 60;
/** 24 Elfen mit Versteck, siehe docs/04. `x`/`y` in Kacheln der Außenkarte, in der Mine zählt die Ebene */
export interface Elf {
  id: number; name: string; area: string; x: number; y: number; level?: number; hint: string; text: string;
  /** Nur ein Glitzern verrät das Versteck, man muss hinfassen */
  sly?: boolean;
  /** Spielminuten, in denen die Elfe da ist: ab, bis */
  time?: readonly [from: number, to: number]; weather?: readonly Weather[]; season?: readonly Season[];
  /** Kommt erst heraus, wenn man das mitbringt */
  wants?: string;
  /** Kommt erst heraus, wenn man so viele andere kennt */
  friends?: number;
  /** Lieblingsgeschenk und was sie sagt, wenn man sie besucht */
  love: string; chat: string;
}
const e = (id: number, name: string, area: string, x: number, y: number, hint: string, text: string, love: string, chat: string, o: Partial<Elf> = {}): Elf => ({ id, name, area, x, y, hint, text, love, chat, ...o });
export const ELVES: readonly Elf[] = [
  e(0, 'Pimpernell', 'Farm', 104, 71, 'Auf deiner Westwiese kichert das hohe Gras.', '„Du hast mich gefunden! Zählt nicht. Ich hatte die Augen zu.“', 'loewenzahn', '„Löwenzahn ist kein Unkraut. Löwenzahn ist ein Löwe, der geduldig ist.“'),
  e(1, 'Knöterich', 'Farm', 158, 90, 'Am Fluss deiner Farm wirft jemand Steinchen. Zu sehen ist nur ein Glitzern im Gras.', '„Ich halte den Fluss an. Siehst du? Jetzt nicht mehr.“', 'glatter-stein', '„Sieben Hüpfer. Mein Rekord ist einer.“', { sly: true }),
  e(2, 'Mützchen', 'Dorf', 98, 124, 'Hinter der Bäckerei verschwinden Krümel. Mit einem ganzen Brot in der Tasche bekommst du sicher Gesellschaft.', '„Gustav backt immer eins mehr. Ich habe eine Theorie.“', 'brot', '„Die Kruste ist der Hut vom Brot. Darum mag ich sie.“', { wants: 'brot' }),
  e(3, 'Tintenklecks', 'Dorf', 130, 134, 'Im Bibliotheksgarten blättert am Nachmittag der Wind sehr gezielt.', '„Noor schreibt mich auf. Als Luftzug. LUFTZUG!“', 'altes-buch', '„Ich lese nur die Seitenzahlen. Es wird immer spannender.“', { time: [at(14), at(19)] }),
  e(4, 'Murmel', 'Marktplatz', 154, 127, 'Auf dem Markt rollt nach neun Uhr abends eine Kugel bergauf.', '„Der Steinmann blinzelt. Ich sag’s nur dir.“', 'glasmurmel', '„Bergauf rollen ist leicht. Man darf dem Berg nur nichts sagen.“', { time: [at(21), 1200] }),
  e(5, 'Quendel', 'Wohnviertel', 58, 118, 'In einem Vorgarten zieht jemand Unkraut hinein statt heraus.', '„Ordnung ist, wenn alles da wächst, wo ich hinzeige.“', 'gaensebluemchen', '„Gundula und ich haben eine Abmachung. Sie weiß nur nichts davon.“'),
  e(6, 'Farnhild', 'Wald', 52, 60, 'Im Nordwesten des Waldes wippt ein Farn ohne Wind. Schau auf das Glitzern, nicht auf den Farn.', '„Psst. Ich bin ein Farn. Farne bekommen keinen Besuch.“', 'veilchen', '„Heute bin ich ein Busch. Zur Abwechslung.“', { sly: true }),
  e(7, 'Bucheckerle', 'Wald', 90, 58, 'Dort, wo der Wald an die Berge stößt, knackt jemand Nüsse.', '„Eine für mich, eine für das Eichhorn, eine für mich.“', 'haselnuss', '„Das Eichhorn schuldet mir elf Nüsse. Es tut so, als könnte es nicht zählen.“'),
  e(8, 'Pfifferling', 'Wald', 58, 94, 'Im Süden des Waldes steht ein Pilz, aber nur, wenn es nass ist: bei Regen, Gewitter oder Nebel.', '„Vollmond, Pilzring, Mitternacht. Mehr weiß ich nicht, und das war schon alles.“', 'pfifferling', '„Unter meinem Hut regnet es nicht. Darunter ist aber auch nur Platz für mich.“', { weather: ['regen', 'gewitter', 'nebel'] }),
  e(9, 'Lausch', 'Wald', 84, 98, 'Unterhalb der Zimmerei hört vormittags jemand beim Hämmern zu.', '„Er sagt immer ‚gleich fertig‘. Ein schönes Lied.“', 'harz', '„Heute hat er sich auf den Daumen gehauen. Das war die zweite Strophe.“', { time: [at(8), at(12)] }),
  e(10, 'Muschelin', 'Strand', 24, 173, 'Ganz im Westen des Strands baut jemand Burgen ohne Eimer.', '„Das Meer hat gestern gewonnen. Heute ich.“', 'muschel', '„In jeder Muschel rauscht es. In dieser hier schnarcht es.“'),
  e(11, 'Sandkorn', 'Strand', 86, 174, 'Am Ostende des Strands gehen Fußspuren ins Nichts. Nur am Abend glitzert es an ihrem Ende.', '„Rückwärts laufen. Alter Trick.“', 'seestern', '„Ich zähle den Strand. Bei vier hast du mich gestört.“', { sly: true, time: [at(17), at(23)] }),
  e(12, 'Klabauta', 'Hafen', 110, 160, 'Bei der Hafenmeisterei knotet jemand alle Taue neu, sobald es ordentlich bläst oder donnert.', '„Das ist ein doppelter Elfenstek. Hält ewig oder gar nicht.“', 'treibholz', '„Henk sagt, Knoten lösen sich nicht von allein. Stimmt. Ich helfe.“', { weather: ['wind', 'gewitter'] }),
  e(13, 'Tropfnase', 'Hafen', 152, 166, 'Neben der Werft niest jemand sehr leise. Eine Tasse schwarzer Tee würde helfen.', '„Hatschi. Unter der Plane ist es staubig. Aber wunderschön.“', 'schwarztee', '„Ich bin gar nicht erkältet. Meine Nase singt nur nach.“', { wants: 'schwarztee' }),
  e(14, 'Kiesel', 'Berge', 78, 36, 'Westlich der Mine stapelt jemand Steine. Der letzte fehlt noch: glatt muss er sein.', '„Sieben. Acht. Jetzt hast du geatmet. Eins.“', 'quarz', '„Neun! Fast neun. Acht mit Ehrgeiz.“', { wants: 'glatter-stein' }),
  e(15, 'Grubenlicht', 'Berge', 140, 38, 'Über dem Felssturz blinkt es nach acht Uhr abends zweimal kurz.', '„Lang, kurz, kurz. Das heißt ‚Hallo Egon‘. Er antwortet nie.“', 'lampenoel', '„Gestern hat er zurückgewinkt. Oder eine Mücke verjagt.“', { time: [at(20), 1200] }),
  e(16, 'Seerose', 'See und Ostufer', 204, 96, 'Südlich vom See liegt mittags jemand in der Sonne, den man nicht sieht. Es muss aber wirklich die Sonne scheinen.', '„Ich bin eine Seerose. An Land. Es ist kompliziert.“', 'rose', '„Links bin ich schon braun. Rechts bin ich noch Schatten.“', { sly: true, time: [at(10), at(16)], weather: ['sonnig'] }),
  e(17, 'Zugwind', 'See und Ostufer', 244, 116, 'An der Landstraße im Osten winkt jemand jedem Wagen nach.', '„Irgendwann steigt einer aus. Bei dir hat es geklappt!“', 'feder', '„Heute kamen null Wagen. Ich habe trotzdem gewinkt.“'),
  e(18, 'Moosbart', 'Hochmoor', 182, 30, 'Im Westen des Moors ist ein Moospolster beleidigt. Es glitzert vor Ärger.', '„Draufgetreten. Alle treten drauf. Du nicht. Freund.“', 'moosbeere', '„Ich bin nicht mehr beleidigt. Nur noch aus Gewohnheit.“', { sly: true }),
  e(19, 'Schlagwetter', 'Mine', 0, 0, 'Auf der zehnten Ebene der Mine klopft es zurück.', '„Klopf, klopf. Du musst ‚Wer da?‘ sagen!“', 'kohle', '„Klopf, klopf. Ach, du bist’s. Dann klopf du mal.“', { level: 10 }),
  e(20, 'Leuchtl', 'Leuchtturminsel', 228, 178, 'Auf der Insel jagt nach acht Uhr abends jemand Möwen und verliert.', '„Früher war das Licht an. Da konnte ich lesen.“', 'bernstein', '„Null zu vierhundert. Aber die Möwen werden müde.“', { time: [at(20), 1200] }),
  e(21, 'Morgentau', 'Zauberhain', 12, 60, 'Im Norden des Hains tropft es nach oben, aber nur vor zehn Uhr morgens.', '„Heute ist schon morgen. Hier jedenfalls.“', 'gluehbeere', '„Du bist früh. Oder ich bin spät. Es ist jedenfalls nass.“', { time: [0, at(10)] }),
  e(22, 'Dämmerling', 'Zauberhain', 32, 88, 'Im Süden des Hains wird es früher Abend. Zwischen sechs und zehn siehst du, wer ihn anknipst.', '„Ich mache den Abend an. Jemand muss ja.“', 'lavendel', '„Rosa oder orange heute? Du darfst aussuchen. Zu spät, orange.“', { time: [at(18), at(22)] }),
  e(23, 'Großmutter Rinde', 'Zauberhain', 26, 74, 'Vor dem Elfenbaum sitzt jemand, der älter ist als er. Sie zeigt sich erst, wenn du zwölf von uns kennst.', '„Wir haben den Jungen nicht genommen, Kind. Wir haben ihn gehalten.“', 'honigkuchen', '„Setz dich, Kind. Der Baum erzählt gleich weiter, er holt nur Luft. Das dauert ein Jahr.“', { friends: 12 }),
];

/** Aufgaben auf dem Hof */
export const ELF_JOBS = { giessen: 'Felder gießen', ernten: 'Ernte einholen', tiere: 'Tiere versorgen' } as const;
export type ElfJob = keyof typeof ELF_JOBS;
export const ELF_JOB_IDS = Object.keys(ELF_JOBS) as [ElfJob, ...ElfJob[]];
/** Wie lange sie helfen: Tage, nötige Herzen, Ruhetage danach */
export const ELF_TERMS = [{ days: 1, hearts: 1, rest: 1 }, { days: 3, hearts: 2, rest: 2 }, { days: 7, hearts: 3, rest: 3 }] as const;
/** So viele Elfen passen gleichzeitig auf den Hof */
export const ELF_CREW = 6;
/** Was eine Elfe an einem Morgen schafft: Felder oder Tiere */
export const elfPower = (hearts: number, job: ElfJob) => (job === 'tiere' ? 2 + hearts * 2 : 10 + hearts * 6);
