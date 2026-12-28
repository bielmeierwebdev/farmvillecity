import { heartsOf, met, NO_BOND, type Bond } from './bonds';
import { hash } from './config';
import { itemName } from './goods';
import { l, o, type Line, type Option } from './lines';
import { LOVE, loveOf, mateOf } from './romance';
import { sceneDef } from './scenes';
import { isBirthday, isPartyDay, NPC_IDS, NPCS, PARTY_END, PARTY_START, type NpcId } from './npcs';
import { chapterDone, CHAPTERS } from './story';
import type { Player } from './state';
import { gameTime, weatherOf, type Weather } from './time';

export interface Topic { id: string; hearts: number; lines: Line[]; options: Option[] }
interface Voice {
  first: Line[]; /** Begrüßung für 0-1, 2-3 und ab 4 Herzen */ hello: [Line, Line, Line]; again: Line; weather: Record<Weather, Line>; party: Line;
  chat: Line[]; close: Line[]; topics: Topic[]; bye: Line; offer: string;
  gift: Record<'love' | 'like' | 'neutral' | 'dislike' | 'birthday' | 'full', Line>; recallGift: Line; recallFavor: Line; birthday: Line;
}

export const VOICES: Record<NpcId, Voice> = {
  martha: {
    first: [l('surprised', 'Oh! Ein neues Gesicht! Du bist bestimmt von der Farm da oben.'), l('smile', 'Ich bin Martha. Wenn es im Dorf nach Brot riecht, bin ich schuld. Schön, dass du da bist, {name}!')],
    hello: [l('smile', 'Guten Tag, {name}! Frisch gebacken ist heute alles, sogar meine Laune.'), l('smile', '{name}, Schatz! Komm näher, die Brötchen sind noch warm.'), l('laugh', 'Da ist ja mein Lieblingsmensch vom Hügel! Ich habe dir die knusprigste Ecke aufgehoben.')],
    again: l('smile', 'Na, noch Hunger? Oder nur Lust auf ein Schwätzchen?'),
    weather: { sun: l('laugh', 'Bei der Sonne geht der Teig fast von allein auf!'), cloud: l('neutral', 'Grauer Himmel, goldene Kruste. So gleicht sich das aus.'), rain: l('sad', 'Bei Regen bleibt mir immer Brot übrig. Das macht mich ganz traurig.'), snow: l('smile', 'Schnee draußen, Ofen drinnen. Rate, wo es mir besser gefällt.') },
    party: l('laugh', 'Dorfabend! Ich habe drei Bleche Kuchen gebacken und zwei davon sind schon weg!'),
    chat: [l('neutral', 'Um halb sechs stehe ich hinter der Theke. Da schläft sogar der Hahn noch.'), l('smile', 'Gieß deine Felder, Schatz. Nasser Boden, doppelt so schnelles Korn. Das weiß jede Bäckerin.'), l('laugh', 'Oskar hat einmal sieben Brote an einem Tag gegessen. Sieben! Ich war so stolz.'), l('neutral', 'Ben bringt mir Fisch und nimmt Brot. Geredet haben wir dabei bisher vier Wörter.'), l('smile', 'Abends gehe ich gern zum See. Da ist es so still, dass ich den Teig denken höre.')],
    close: [l('sad', 'Weißt du, die Bäckerei gehörte meiner Oma. An manchen Morgen decke ich noch zwei Tassen.'), l('smile', 'Seit du hier bist, backe ich ein Brötchen mehr. Nur so. Falls du vorbeikommst.')],
    topics: [
      { id: 'martha_bread', hearts: 0, lines: [l('smile', 'Eine wichtige Frage, {name}. Davon hängt ab, wie ich dich einschätze.'), l('neutral', 'Was ist das Beste am Brot?')], options: [o('Die Kruste!', 6, 'laugh', 'Ha! Ich wusste es. Krustenmenschen erkenne ich am Gang.', 'Für dich natürlich ein Stück mit viel Kruste, ich weiß Bescheid.'), o('Das weiche Innere.', 5, 'smile', 'Ein sanftes Gemüt. Ich hebe dir die Mitte auf.', 'Die weiche Mitte habe ich dir schon beiseitegelegt.'), o('Der Duft am Morgen.', 7, 'surprised', 'Oh. Das hat meine Oma auch immer gesagt.', 'Der Duft heute früh hätte dir gefallen.')] },
      { id: 'martha_early', hearts: 1, lines: [l('neutral', 'Ich stehe seit zwanzig Jahren vor der Sonne auf. Manchmal frage ich mich, ob das vernünftig ist.')], options: [o('Das Dorf braucht dich.', 6, 'smile', 'Ach, du. Jetzt werde ich rot, und das liegt nicht am Ofen.', 'Du hast gesagt, das Dorf braucht mich. Daran denke ich oft beim Kneten.'), o('Schlaf doch mal aus!', 5, 'laugh', 'Ausschlafen! Und wer beruhigt dann Oskar ohne Frühstück?', 'Stell dir vor, ich habe ausgeschlafen. Ganze zehn Minuten!')] },
      { id: 'martha_oma', hearts: 3, lines: [l('sad', 'Heute habe ich Omas altes Rezeptbuch gefunden. Auf der letzten Seite steht nur ein Satz.'), l('neutral', '„Backe nie allein.“ Was sie wohl damit gemeint hat?')], options: [o('Vielleicht, dass man teilen soll.', 8, 'laugh', 'Teilen. Ja. Das klingt genau nach ihr. Danke, Schatz.', '„Backe nie allein.“ Ich habe den Satz jetzt über den Ofen gehängt.'), o('Dann helfe ich dir einmal.', 9, 'surprised', 'Das würdest du tun? Um vier Uhr früh? Du bist ja noch verrückter als ich!', 'Mein Angebot steht noch: vier Uhr früh, zwei Schürzen.')] },
    ],
    bye: l('smile', 'Bis bald, Schatz! Und iss was.'), offer: 'Kann ich dir in der Bäckerei helfen?',
    gift: { love: l('laugh', '{item}! Woher weißt du das? Das ist mein allerliebstes!'), like: l('smile', 'Wie aufmerksam, {item}! Daraus mache ich etwas Feines.'), neutral: l('smile', 'Danke dir, {name}. In einer Bäckerei findet alles seinen Platz.'), dislike: l('neutral', '{item} ... Oh. Der Gedanke zählt, Schatz. Der Gedanke.'), birthday: l('surprised', 'Du hast an meinen Geburtstag gedacht? Komm her, lass dich drücken!'), full: l('smile', 'Du verwöhnst mich! Eines am Tag ist genug, sonst platzt meine Schürze.') },
    recallGift: l('smile', 'Von deinem Geschenk schwärme ich immer noch. {item}, einfach so!'), recallFavor: l('laugh', 'Erinnerst du dich an „{favor}“? Ich erzähle jedem an der Theke davon.'), birthday: l('laugh', 'Heute ist mein Geburtstag! Ich habe mir selbst einen Kuchen gebacken. Drei Etagen!'),
  },
  ben: {
    first: [l('neutral', 'Hm? Ach. Du bist neu.'), l('neutral', 'Ben. Ich fische. Meine alte Angel steht herum. Nimm sie. Auswerfen, warten, und wenn der Schwimmer taucht: ziehen.'), l('smile', '... Willkommen, {name}.')],
    hello: [l('neutral', 'Tag.'), l('smile', 'Ah, {name}. Dachte mir schon, dass du kommst. Die Enten waren unruhig.'), l('smile', '{name}. Setz dich. Bei dir beißen sie besser, ich schwöre es.')],
    again: l('neutral', 'Noch da? Gut. Stört mich nicht.'),
    weather: { sun: l('neutral', 'Zu hell. Da sehen einen die Fische kommen.'), cloud: l('smile', 'Wolken. Gutes Licht. Gute Ruhe.'), rain: l('laugh', 'Regen! Endlich. Alle rennen rein, und der See gehört mir.'), snow: l('neutral', 'Das Eis knackt manchmal. Es redet mehr als ich.') },
    party: l('smile', 'Viele Leute hier. Aber gute Leute. Ich bleibe noch ein bisschen.'),
    chat: [l('neutral', 'Regen gießt deine Felder. Spar dir an solchen Tagen die Kanne.'), l('neutral', 'Morgens um halb fünf ist der See wie Glas. Lohnt sich.'), l('smile', 'Finn schaut mir abends zu. Er hält es ganze zwei Minuten still aus. Ist schon viel, für ihn.'), l('neutral', 'Marthas Brot. Das ist alles, was ich dazu sage. Marthas Brot.'), l('neutral', 'Netze flicken ist wie Unkraut jäten. Hört nie auf. Beruhigt trotzdem.'), l('neutral', 'Dein Teich hinterm Hof. Barsche drin, Karpfen auch. Die Großen sind woanders.'), l('smile', 'Hinterm Spiegelsee liegt die Muschelbucht. Am Steg liegt mein Kutter, die „Möwe“. Ich vermiete sie.'), l('neutral', 'Draußen auf dem Meer beißt anderes. Bei Tag der mit dem Schwert, bei Nacht der mit der Laterne.')],
    close: [l('sad', 'Früher bin ich zur See gefahren. Große Schiffe. War nie so allein wie dort unter hundert Leuten.'), l('smile', 'Ich rede nicht viel. Mit dir schon mehr als im ganzen letzten Jahr.')],
    topics: [
      { id: 'ben_quiet', hearts: 0, lines: [l('neutral', 'Die meisten reden, weil sie die Stille nicht mögen.'), l('neutral', 'Und du?')], options: [o('(Schweigend aufs Wasser schauen)', 8, 'smile', '... Ja. Genau so.', 'Mit dir kann man gut schweigen. Weiß ich noch.'), o('Ich rede schon gern.', 4, 'neutral', 'Auch in Ordnung. Die Fische gewöhnen sich daran.', 'Du redest gern. Dann red. Ich höre zu.')] },
      { id: 'ben_rain', hearts: 1, lines: [l('neutral', 'Ich rieche Regen einen Tag vorher. Glaubt mir keiner.')], options: [o('Ich glaube dir.', 7, 'smile', 'Hm. Dann sage ich dir ab jetzt Bescheid.', 'Du hast mir das mit dem Regen geglaubt. So etwas vergesse ich nicht.'), o('Wonach riecht er denn?', 6, 'surprised', 'Nach Stein. Und nach ... Anfang. Hat noch nie jemand gefragt.', 'Regen riecht nach Stein und nach Anfang. Du hast gefragt.')] },
      { id: 'ben_sea', hearts: 3, lines: [l('sad', 'Meine Schwester schreibt, ich soll wieder zur See fahren. Gutes Geld.'), l('neutral', 'Was würdest du tun?')], options: [o('Bleib. Hier ist dein Zuhause.', 9, 'smile', 'Zuhause. Das Wort habe ich lange nicht benutzt. Passt aber.', 'Ich habe meiner Schwester geschrieben. Ich bleibe. Hier ist mein Zuhause.'), o('Hör auf dein Herz.', 7, 'neutral', 'Das sitzt meistens hier auf dem Steg. Gut. Dann weiß ich Bescheid.', 'Mein Herz sitzt immer noch auf dem Steg. Ich also auch.')] },
    ],
    bye: l('neutral', 'Hm. Bis dann.'), offer: 'Brauchst du etwas, Ben?',
    gift: { love: l('laugh', '{item}. Du hast dir das gemerkt. Das ist ... wirklich nett.'), like: l('smile', '{item}. Kann ich brauchen. Danke.'), neutral: l('neutral', 'Für mich? Hm. Danke.'), dislike: l('neutral', '{item}. Sehr ... gelb. Ich stelle es irgendwo hin.'), birthday: l('surprised', 'Das weiß sonst keiner. Danke, {name}. Ehrlich.'), full: l('neutral', 'Heute hast du mir schon was gebracht. Reicht.') },
    recallGift: l('smile', '{item} neulich. War gut. Wollte ich noch sagen.'), recallFavor: l('smile', 'Das mit „{favor}“. Hast du gut gemacht.'), birthday: l('neutral', 'Heute werde ich älter. Der See merkt nichts davon. Gut so.'),
  },
  clara: {
    first: [l('smile', 'Da bist du ja! Neuzugang auf der Farm, Punkt drei auf meiner Liste.'), l('laugh', 'Clara, Bürgermeisterin. Und du bist {name}. Willkommen in Sonnental! Häkchen dran.')],
    hello: [l('smile', 'Guten Tag, {name}! Alles in Ordnung auf der Farm? Ich notiere: ja.'), l('smile', '{name}! Du stehst heute gar nicht auf meiner Liste. Umso schöner.'), l('laugh', 'Meine Liste hat heute einen einzigen Punkt: {name} treffen. Erledigt!')],
    again: l('smile', 'Tagesordnungspunkt Verschiedenes. Was gibt es noch?'),
    weather: { sun: l('smile', 'Sonne in Sonnental. So steht es im Prospekt, und so gehört sich das!'), cloud: l('neutral', 'Bewölkt. Das Rathaus nimmt dazu keine Beschwerden entgegen.'), rain: l('sad', 'Regen! Und ich hatte die Stühle schon draußen.'), snow: l('surprised', 'Schnee! Wer hat das genehmigt? Es ist wunderschön!') },
    party: l('laugh', 'Dorfabend! Alle da, niemand streitet, die Laternen gehen an. Genau dafür mache ich das alles.'),
    chat: [l('neutral', 'Jeden siebten Tag gibt es einen Dorfabend am Brunnen. Außer bei Regen. Steht auch in deinem Kalender.'), l('smile', 'Für jeden erledigten Auftrag im Dorf bekommst du Münzen und, viel wichtiger, einen guten Ruf.'), l('neutral', 'Früher war hier nur Wiese und ein Brunnen. Und sehr viele Meinungen darüber.'), l('laugh', 'Finn hat mir einmal einen Brief zugestellt, bevor ich ihn abgeschickt hatte. Frag nicht.'), l('smile', 'Oskar und ich planen neue Laternen. Er hämmert, ich nicke. Das funktioniert.')],
    close: [l('sad', 'Darf ich ehrlich sein? Nachts frage ich mich, ob ich das alles gut genug mache.'), l('smile', 'Du bist die einzige Person, bei der ich meine Liste weglege. Merkst du? Sie liegt da drüben.')],
    topics: [
      { id: 'clara_wish', hearts: 0, lines: [l('smile', 'Eine kleine Bürgerbefragung! Teilnehmerzahl bisher: eins. Du.'), l('neutral', 'Was braucht Sonnental am dringendsten?')], options: [o('Mehr Feste!', 6, 'laugh', 'Notiert, unterstrichen, zwei Ausrufezeichen!', 'Du wolltest mehr Feste. Ich arbeite daran, versprochen!'), o('Mehr Blumen.', 6, 'smile', 'Blumen! Dafür finde ich sogar im Haushalt noch einen Topf.', 'Dein Wunsch nach mehr Blumen hängt bei mir am Brett.'), o('Es ist gut, wie es ist.', 7, 'surprised', 'Das ... hat noch niemand geantwortet. Danke. Das tut gut.', '„Es ist gut, wie es ist.“ Das habe ich mir eingerahmt.')] },
      { id: 'clara_lists', hearts: 1, lines: [l('neutral', 'Oskar sagt, ich hätte zu viele Listen. Ich habe eine Liste meiner Listen gemacht. Es sind neunzehn.')], options: [o('Beeindruckend!', 6, 'laugh', 'Nicht wahr? Endlich sagt es jemand!', 'Es sind jetzt übrigens zwanzig Listen. Du verstehst das.'), o('Streich doch eine.', 6, 'surprised', 'Eine ... streichen? Einfach so? Du lebst gefährlich, {name}.', 'Ich habe wirklich eine Liste gestrichen. Es hat gekribbelt!')] },
      { id: 'clara_doubt', hearts: 3, lines: [l('sad', 'Heute lief alles schief. Der Antrag für die Brücke wurde abgelehnt. Zum dritten Mal.')], options: [o('Beim vierten Mal klappt es.', 8, 'smile', 'Du hast recht. Ich nehme diesmal grüne Tinte.', 'Der vierte Antrag ist raus. Mit grüner Tinte!'), o('Komm, wir schauen auf den See.', 9, 'smile', 'Ja. Der See lehnt nie etwas ab. Danke, {name}.', 'Seit du mir den See empfohlen hast, mache ich öfter Pause.')] },
    ],
    bye: l('smile', 'Auf bald! Ich trage dich gleich wieder ein.'), offer: 'Hast du etwas auf deiner Liste für mich?',
    gift: { love: l('laugh', '{item}! Eine Sonne zum Hinstellen! Ich bin ganz hin und weg!'), like: l('smile', '{item}, wie schön! Das kommt auf die Liste der guten Dinge.'), neutral: l('smile', 'Eine Spende! Sehr freundlich, {name}. Ich schreibe dir eine Quittung.'), dislike: l('neutral', '{item}. Hm. Ich leite das an Oskar weiter. Diskret.'), birthday: l('surprised', 'Zum Geburtstag? Für mich? Das stand nicht auf der Liste!'), full: l('neutral', 'Ein Geschenk am Tag, so steht es in der Dorfordnung. Paragraf neun.') },
    recallGift: l('smile', 'Dein Geschenk, {item}, steht immer noch auf meinem Schreibtisch.'), recallFavor: l('smile', 'In der letzten Sitzung habe ich „{favor}“ lobend erwähnt. Es gab Applaus!'), birthday: l('laugh', 'Ich habe heute Geburtstag und mir selbst freigegeben. Für elf Minuten!'),
  },
  oskar: {
    first: [l('laugh', 'Hoho! Besuch! Pass auf die Funken auf!'), l('smile', 'Oskar heiße ich. Ich biege alles gerade und manches krumm. Und du bist {name}, stimmt es? Prima Name!')],
    hello: [l('smile', 'Moin, {name}! Komm rein in die gute Stube, also vor die Tür.'), l('laugh', '{name}! Genau dich habe ich gebraucht. Halt mal. Ach was, Spaß!'), l('laugh', 'Da ist {name}! Der Amboss klingt gleich viel fröhlicher!')],
    again: l('laugh', 'Du schon wieder! Kannst wohl nicht genug vom Krach bekommen?'),
    weather: { sun: l('smile', 'Draußen heiß, am Feuer heißer. Ich schwitze Eisen!'), cloud: l('smile', 'Schmiedewetter! Nicht zu heiß, nicht zu nass.'), rain: l('neutral', 'Regen und Glut. Zischt schön, bringt aber nichts voran.'), snow: l('laugh', 'Bei mir schmilzt der Schnee drei Schritte vor der Tür. Praktisch, was?') },
    party: l('laugh', 'Tanzen? Ich? Na klar! Geh lieber zwei Schritte zurück!'),
    chat: [l('smile', 'Eine gute Hacke gräbt fast allein. Deine habe übrigens ich gemacht. Vor Jahren. Hält noch, oder?'), l('neutral', 'Nachts suche ich am See Sternbilder. Den Großen Amboss habe ich selbst entdeckt.'), l('laugh', 'Clara hat eine Liste für ihre Listen. Ich habe ihr eine Klammer dafür geschmiedet. Die größte des Landes!'), l('smile', 'Zwischen sieben und elf findest du mich am Amboss. Einfach dem Krach nach.'), l('neutral', 'Erdbeeren? Davon bekomme ich Ausschlag. Sag das nicht Martha, die backt so gern Törtchen.')],
    close: [l('sad', 'Alle denken, ich wäre immer laut. Zu Hause ist es manchmal ganz schön leise.'), l('smile', 'Ich schmiede etwas für dich. Mehr sage ich nicht. Ups. Jetzt habe ich es gesagt.')],
    topics: [
      { id: 'oskar_strong', hearts: 0, lines: [l('laugh', 'Schätz mal! Wie viele Hammerschläge braucht ein Hufeisen?')], options: [o('Fünfzig?', 5, 'laugh', 'Mit dem linken Arm vielleicht! Dreiundzwanzig sind es. Merk dir das!', 'Dreiundzwanzig Schläge! Weißt du noch? Du hattest fünfzig gesagt!'), o('Dreiundzwanzig.', 7, 'surprised', 'Was?! Wer hat dir das verraten? Du bist ja unheimlich!', 'Du hast die dreiundzwanzig Schläge erraten. Ich zähle seitdem doppelt nach.'), o('So viele, wie nötig sind.', 7, 'smile', 'Ha! Das hat mein alter Meister auch immer gesagt.', '„So viele, wie nötig sind.“ Du klingst wie mein alter Meister.')] },
      { id: 'oskar_knit', hearts: 1, lines: [l('neutral', 'Versprich mir, dass du nicht lachst.'), l('neutral', 'Den Schal hier. Den habe ich selbst gestrickt.')], options: [o('Der ist wunderschön!', 7, 'laugh', 'Echt? Mit diesen Pranken! Ich mache dir auch einen!', 'Dein Schal ist fast fertig! Also, die erste Reihe.'), o('(Ein bisschen lachen)', 4, 'smile', 'He! Na gut. Ein bisschen lustig ist es ja.', 'Du hast über meinen Schal gelacht! Der nächste wird noch bunter.')] },
      { id: 'oskar_alone', hearts: 3, lines: [l('sad', 'Mein Lehrling ist in die Stadt gezogen. Der Amboss klingt jetzt so nach einem allein.')], options: [o('Ich komme dich oft besuchen.', 9, 'laugh', 'Dann stelle ich dir einen Hocker hin! Mit Namen drauf!', 'Siehst du den Hocker? Da steht dein Name drauf. Na ja, fast richtig geschrieben.'), o('Schreib ihm doch einen Brief.', 8, 'surprised', 'Einen Brief! Mit Tinte und allem? Finn fällt vom Rad, wenn ich das mache!', 'Ich habe ihm geschrieben. Er hat geantwortet! Drei Seiten!')] },
    ],
    bye: l('laugh', 'Mach es gut! Und Daumen weg vom Amboss!'), offer: 'Kann ich in der Schmiede anpacken?',
    gift: { love: l('laugh', '{item}! In die Glut damit! Du bist ein Goldstück!'), like: l('laugh', 'Ha, {item}! Futter für die Muskeln!'), neutral: l('smile', 'Für mich? Na so was! Danke, {name}!'), dislike: l('neutral', '{item} ... hatschi! Oh weh. Lieb gemeint. Hatschi!'), birthday: l('surprised', 'Geburtstag? Heute? Stimmt! Und du hast daran gedacht! Jetzt muss ich mich setzen.'), full: l('laugh', 'Noch mehr? Meine Taschen sind voll! Morgen wieder!') },
    recallGift: l('laugh', '{item} von neulich! Davon träume ich noch!'), recallFavor: l('laugh', 'Weißt du noch, „{favor}“? Das war ein Spaß!'), birthday: l('laugh', 'Ich habe Geburtstag! Heute schlage ich nur Rhythmen, keine Nägel!'),
  },
  finn: {
    first: [l('surprised', 'Oh! Du bist die neue Adresse! Farm auf dem Hügel, Hausnummer eins, einzige Nummer!'), l('laugh', 'Finn! Post! Freut mich, {name}! Ich komme jeden Morgen bei dir vorbei, versprochen!')],
    hello: [l('smile', 'Hallo, {name}! Keine Zeit, aber für dich zwei Minuten!'), l('laugh', '{name}! Ich habe so viel zu erzählen und so wenig Puste!'), l('laugh', 'Beste Adresse im ganzen Tal! Hallo, {name}!')],
    again: l('surprised', 'Schon wieder du? Bin ich im Kreis gelaufen?'),
    weather: { sun: l('smile', 'Trockene Briefe, trockene Socken. Ein perfekter Tag!'), cloud: l('smile', 'Wolken sind gut. Da schwitzt der Rucksack nicht so.'), rain: l('sad', 'Heute sind alle Briefe wellig. Und ich auch.'), snow: l('laugh', 'Ich bin dreimal ausgerutscht und zweimal davon mit Absicht!') },
    party: l('laugh', 'Dorfabend! Heute trage ich nur eins aus: gute Laune!'),
    chat: [l('smile', 'Gegen halb acht bin ich bei dir am Briefkasten. Und nachmittags noch einmal, weil es bei dir so schön ist.'), l('neutral', 'Ich lese keine Postkarten. Nie. Tante Inge kommt übrigens am Sonntag. Hoppla.'), l('smile', 'Wenn du jemandem etwas schenkst, das er liebt, wird er es nie vergessen. Clara und Sonnenblumen, nur so als Beispiel!'), l('surprised', 'Wusstest du, dass Ben früher zur See gefahren ist? Von mir hast du das nicht!'), l('laugh', 'Karotten sind gut für die Augen. Und Augen sind gut für Hausnummern!')],
    close: [l('sad', 'Ich bringe allen Briefe. Aber für mich ist fast nie einer dabei. Komisch, oder?'), l('smile', 'Weißt du, warum ich nachmittags noch einmal zu dir komme? Post ist da keine. Ich mag es einfach bei dir.')],
    topics: [
      { id: 'finn_fast', hearts: 0, lines: [l('laugh', 'Mein Rekord von der Post bis zu deiner Farm: vierundzwanzig Sekunden!'), l('neutral', 'Findest du mich zu hektisch? Clara sagt das.')], options: [o('Du bist genau richtig!', 7, 'laugh', 'Ha! Das schreibe ich mir auf und stelle es mir selbst zu!', 'Du hast gesagt, ich bin genau richtig. Den Zettel trage ich in der Mütze!'), o('Atme ruhig mal durch.', 6, 'surprised', 'Durchatmen ... Oh. Es riecht ja nach Brot! Ist das immer so?', 'Ich atme jetzt jeden Tag einmal durch. Immer bei Martha!')] },
      { id: 'finn_secret', hearts: 1, lines: [l('neutral', 'Psst. Ich habe einen Brief ohne Absender gefunden. Soll ich hineinschauen?')], options: [o('Auf keinen Fall!', 7, 'sad', 'Du hast recht. Postgeheimnis. Ehrenwort. Aber es kribbelt so!', 'Der Brief ist noch zu! Du wärst stolz auf mich!'), o('Nur ganz kurz ...', 5, 'laugh', 'Du bist ja schlimmer als ich! Nein, nein. Wir bleiben stark!', 'Du wolltest in den Brief schauen. Ich verrate dich nicht!')] },
      { id: 'finn_letter', hearts: 3, lines: [l('sad', 'Heute war wieder kein Brief für mich dabei. Nicht schlimm. Nur so ein kleines bisschen.')], options: [o('Dann schreibe ich dir einen.', 9, 'surprised', 'Mir? Einen echten? Mit meinem Namen drauf? Den bringe ich mir persönlich!', 'Dein Brief hängt über meinem Bett. Es ist mein erster!'), o('Du bist für alle wichtig.', 8, 'smile', 'Danke, {name}. Das war fast so gut wie ein Brief.', 'Du hast gesagt, ich bin für alle wichtig. Seitdem laufe ich noch schneller!')] },
    ],
    bye: l('laugh', 'Ich muss los! Bis später! Oder früher!'), offer: 'Soll ich dir etwas abnehmen, Finn?',
    gift: { love: l('laugh', '{item}! Knack! Treibstoff für die Beine! Du bist großartig!'), like: l('smile', 'Oh, {item}! Die überleben die nächste Kurve nicht!'), neutral: l('surprised', 'Ein Päckchen für MICH? Danke, danke, danke!'), dislike: l('neutral', '{item} im Rucksack, das gibt Flecken auf den Briefen ... aber danke!'), birthday: l('surprised', 'Geburtstagspost! Für mich! Ich glaube, ich weine. Nein, ich lache!'), full: l('laugh', 'Zustellung heute schon erfolgt! Morgen wieder!') },
    recallGift: l('laugh', '{item} von dir, das war die beste Sendung der Woche!'), recallFavor: l('smile', '„{favor}“, weißt du noch? Ohne dich wäre ich verloren gewesen!'), birthday: l('laugh', 'Rate, wer heute Geburtstag hat! Ich! ICH!'),
  },
  emma: {
    first: [l('smile', 'Oh, hallo! Vorsicht, da liegt noch ein Napf. So. Du bist {name} von der Farm, oder?'), l('smile', 'Ich bin Emma, die Tierärztin. Wenn du Tiere hast, sehe ich gern nach ihnen. Und wenn nicht, dann reden wir einfach.')],
    hello: [l('smile', 'Hallo, {name}! Alles gesund auf deinem Hof?'), l('smile', '{name}, wie schön! Du riechst nach Heu. Das ist ein Kompliment.'), l('laugh', '{name}! Meine Patienten freuen sich immer, wenn du kommst. Ich natürlich auch!')],
    again: l('smile', 'Noch eine Frage? Ich habe Zeit, meine Patienten schlafen.'),
    weather: { sun: l('smile', 'Bei Sonne liegen alle draußen und tun so, als wären sie nie krank gewesen.'), cloud: l('neutral', 'Bewölkt. Genau richtig für alle mit dickem Fell.'), rain: l('laugh', 'Regen! Die Enten jubeln, die Katzen schreiben Beschwerdebriefe.'), snow: l('smile', 'Im Schnee sehe ich morgens genau, wer nachts zu Besuch war.') },
    party: l('smile', 'Dorfabend! Ich habe nur ganz kurz jemanden in der Jackentasche. Er schläft.'),
    chat: [l('smile', 'Tiere, die satt und gestriegelt sind, geben ein Stück mehr. Sie zeigen damit, dass sie sich wohlfühlen.'), l('neutral', 'Eine Mahlzeit hält etwa sechs Stunden, einmal Striegeln zwölf. Danach machen Tiere einfach Pause.'), l('laugh', 'Marthas Kater hat Übergewicht. Marthas Kater wohnt über einer Bäckerei. Ich sehe da einen Zusammenhang.'), l('smile', 'Nachmittags bin ich oft in der Obstplantage. Geh am Spiegelsee den Weg nach Norden, die Bienen dort sind sehr höflich.'), l('neutral', 'Kirschen hängen im Frühling und im Sommer. Auf Äpfel und Pflaumen musst du bis zum Sommer warten.')],
    close: [l('sad', 'Manchmal kann ich nicht helfen. Dann sitze ich einfach daneben und halte eine Pfote. Das ist auch etwas.'), l('smile', 'Die Tiere sind ganz ruhig, wenn du da bist. Das können nicht viele. Ich habe es gleich gemerkt.')],
    topics: [
      { id: 'emma_animal', hearts: 0, lines: [l('smile', 'Eine Frage, die ich allen stelle. Es gibt keine falsche Antwort. Fast keine.'), l('neutral', 'Welches Tier wärst du gern für einen Tag?')], options: [o('Eine Katze.', 6, 'laugh', 'Schlafen, essen, wichtig schauen. Eine sehr vernünftige Wahl!', 'Na, heute schon wie eine Katze gelebt? Mit Nickerchen und allem?'), o('Ein Vogel.', 6, 'smile', 'Dann würdest du sehen, wie schön das Tal von oben ist. Bring mir eine Feder mit.', 'Du wolltest ein Vogel sein. Ich denke daran, wenn die Schwalben kommen.'), o('Eine Kuh.', 7, 'surprised', 'Wirklich? Das sagt nie jemand! Dabei sind sie die Klügsten von allen.', 'Ich habe den Kühen erzählt, dass du gern eine von ihnen wärst. Sie haben genickt.')] },
      { id: 'emma_talk', hearts: 1, lines: [l('neutral', 'Clara findet, ich rede mehr mit Tieren als mit Menschen. Ist das schlimm?')], options: [o('Tiere hören besser zu.', 7, 'laugh', 'Danke! Genau das hat die Ziege auch gesagt.', 'Tiere hören besser zu, hast du gesagt. Du bist aber auch nicht schlecht darin.'), o('Mit mir redest du ja auch.', 7, 'smile', 'Stimmt. Und es fällt mir gar nicht schwer.', 'Mit dir rede ich gern. Das habe ich sogar der Ziege erzählt.')] },
      { id: 'emma_owl', hearts: 3, lines: [l('sad', 'Heute habe ich eine Eule freigelassen, die drei Monate bei mir war. Ihr Flügel ist wieder heil.'), l('sad', 'Ich sollte mich freuen, oder?')], options: [o('Du darfst beides sein, froh und traurig.', 9, 'smile', 'Beides. Ja. Das fühlt sich richtig an. Danke, {name}.', 'Froh und traurig zugleich, das hast du mir erlaubt. Die Eule war übrigens gestern Nacht auf meinem Dach.'), o('Sie kommt dich bestimmt besuchen.', 8, 'surprised', 'Meinst du? Dann lasse ich nachts das Fenster einen Spalt offen.', 'Rate, wer heute Nacht am Fenster saß! Du hattest recht!')] },
    ],
    bye: l('smile', 'Mach es gut! Und grüß deine Tiere, einzeln und mit Namen.'), offer: 'Brauchst du Hilfe in der Praxis?',
    gift: { love: l('laugh', '{item}! Die Hälfte teile ich mit meinen Patienten. Na gut, ein Viertel!'), like: l('smile', 'Oh, {item}! Das findet hier ganz schnell Abnehmer.'), neutral: l('smile', 'Das ist lieb von dir, {name}. Danke!'), dislike: l('neutral', '{item} ... Ich habe am Dienstag noch einen Fisch verarztet. Aber danke.'), birthday: l('surprised', 'Du hast an meinen Geburtstag gedacht? Sonst gratuliert mir nur der Papagei!'), full: l('laugh', 'Heute hast du mich schon beschenkt! Meine Taschen sind voll, und eine davon bewegt sich.') },
    recallGift: l('smile', '{item} von dir, das war ein Fest! Für mich und elf andere.'), recallFavor: l('smile', 'Weißt du noch, „{favor}“? Da hast du wirklich jemandem geholfen.'), birthday: l('laugh', 'Ich habe heute Geburtstag! Der Papagei hat gesungen. Das falsche Lied, aber laut!'),
  },
};
export interface TalkContext { id: NpcId; bond?: Bond; name: string; now: number; /** für Paare und Gäste der Hochzeit */ player?: Player }
export function fill(line: Line, name: string, item = '', favor = ''): Line { return { face: line.face, text: line.text.replaceAll('{name}', name).replaceAll('{item}', item).replaceAll('{favor}', favor) }; }

/** Offenes Gesprächsthema, das bei dieser Freundschaft zur Sprache kommt. */
export function openTopic(id: NpcId, bond: Bond | undefined): Topic | null {
  const b = bond ?? NO_BOND, h = heartsOf(b.points);
  return VOICES[id].topics.find((t) => h >= t.hearts && !b.memories[`choice:${t.id}`]) ?? null;
}
/** Begrüßung: kennt Wetter, Feste, Geburtstage und gemeinsame Erinnerungen. `favorName` liefert den Titel eines Auftrags. */
export function greeting({ id, bond, name, now, player }: TalkContext, favorName: (id: string) => string): Line[] {
  const v = VOICES[id], g = gameTime(now), b = bond ?? NO_BOND, h = heartsOf(b.points), say = (x: Line, item = '', favor = '') => [fill(x, name, item, favor)];
  if (!met(bond)) return v.first.map((x) => fill(x, name));
  if (b.talkDay === g.dayIndex) return say(v.again);
  if (isBirthday(id, now)) return say(v.birthday);
  const love = player && loveOf(player), dear = love?.npc === id && LOVE[id][love.stage === 'married' ? 'married' : 'dating'];
  if (dear && hash(g.dayIndex, 77) < 0.75) return say(dear[g.dayIndex % dear.length]);
  if (player && love?.stage === 'married' && !dear && g.dayIndex - love.since < 6) return say(gossipOf(id, player)!);
  if (isPartyDay(g.dayIndex) && g.clock >= PARTY_START && g.clock < PARTY_END) return say(v.party);
  const mem = Object.values(b.memories), gift = mem.filter((m) => m.kind === 'gift' && ['love', 'like'].includes(m.value)).sort((x, y) => y.at - x.at)[0], favor = mem.filter((m) => m.kind === 'favor').sort((x, y) => y.at - x.at)[0], hello = say(v.hello[Math.floor(Math.min(h, 5) / 2)]);
  const pool: Line[][] = [hello, [...hello, v.weather[weatherOf(g.dayIndex)]], say(v.weather[weatherOf(g.dayIndex)])];
  if (gift) pool.push(say(v.recallGift, itemName(gift.ref)));
  if (favor) pool.push(say(v.recallFavor, '', favorName(favor.ref)));
  for (const m of mem) if (m.kind === 'choice') { const opt = v.topics.find((t) => t.id === m.ref)?.options[Number(m.value)]; if (opt) pool.push([l('smile', opt.recall)]); } else if (m.kind === 'scene') { const opt = sceneDef(m.ref)?.options[Number(m.value)]; if (opt) pool.push([l('smile', opt.recall)]); }
  return pool[Math.floor(hash(g.dayIndex, NPC_IDS.indexOf(id), 9) * pool.length)];
}
/** Was jemand über deine Hochzeit sagt */
function gossipOf(id: NpcId, player: Player): Line | null { const m = mateOf(player); return m && m !== id ? { ...LOVE[id].gossip, text: LOVE[id].gossip.text.replaceAll('{mate}', NPCS[m].name) } : null; }
/** Plauderei ohne Folgen. `n` zählt mit, damit sich nichts sofort wiederholt. */
export function smallTalk({ id, bond, name, now }: TalkContext, n: number, player?: Player): Line {
  const v = VOICES[id], h = heartsOf(bond?.points ?? 0), pool = [...(player ? CHAPTERS.filter((c) => chapterDone(player, c)).map((c) => c.chat[id]) : []), ...(player && loveOf(player)?.npc === id ? LOVE[id][mateOf(player) === id ? 'married' : 'dating'] : []), ...(player && gossipOf(id, player) ? [gossipOf(id, player)!] : []), ...v.chat, ...v.close.slice(0, h >= 4 ? 2 : h >= 2 ? 1 : 0)];
  return fill(pool[(gameTime(now).dayIndex * 2 + n) % pool.length], name);
}
export const npcName = (id: NpcId) => NPCS[id].name;
