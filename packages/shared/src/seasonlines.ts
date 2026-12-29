import { l, type Line } from './lines';
import type { NpcId } from './npcs';
import type { Season } from './time';

/** Was die Leute zu jeder Jahreszeit erzählen: je zwei Sätze, oft mit einem Tipp oder über jemanden im Tal. */
export const SEASON_LINES: Record<NpcId, Record<Season, [Line, Line]>> = {
  martha: {
    spring: [l('smile', 'Im Frühling will jeder Radieschen aufs Brot. Mit Butter und Salz, mehr braucht der Mensch nicht.'), l('laugh', 'Ayla hat mir Kräuter vor die Tür gestellt. Jetzt duftet die ganze Backstube nach Wiese.')],
    summer: [l('smile', 'Blaubeeren, Schatz! Wenn du welche übrig hast, backe ich die halbe Nacht.'), l('neutral', 'Im Sommer backe ich vor Sonnenaufgang. Danach ist es hier drin heißer als bei Oskar.')],
    autumn: [l('laugh', 'Kürbisbrot! Thilda macht die Suppe dazu, und das halbe Dorf sitzt bei ihr in der Stube.'), l('smile', 'Der Herbst riecht nach Hefe und nassem Laub. Meine liebste Zeit.')],
    winter: [l('smile', 'Im Winter wächst draußen nichts. Koch dir im Herbst Vorräte ein, Schatz, dann hast du jetzt was zu lachen.'), l('sad', 'Bei Schnee kommen weniger Leute. Dafür bleiben sie länger. Auch schön.')],
  },
  ben: {
    spring: [l('neutral', 'Frühling. Die Forellen sind hungrig. Ich auch.'), l('smile', 'Jonte hat am See gesungen. Die Fische sind nicht geflohen. Ein gutes Zeichen.')],
    summer: [l('neutral', 'Im Sommer früh raus oder spät. Mittags schläft der Fisch.'), l('smile', 'Abends steht das Licht flach auf der Bucht. Musst du mal sehen.')],
    autumn: [l('neutral', 'Nebel über dem See. Dann ist es noch stiller.'), l('neutral', 'Heb dir im Herbst Fisch auf. Geräuchert hält er den Winter.')],
    winter: [l('neutral', 'Kalt. Der Fisch steht tief. Geduld.'), l('smile', 'Wenn nichts wächst, ist Zeit zum Angeln. Und für den Stollen. Pass auf dich auf.')],
  },
  clara: {
    spring: [l('smile', 'Frühling! Ich habe alle Blumen im Dorf gezählt. Es fehlen drei. Finn schweigt verdächtig.'), l('neutral', 'Hedda will das Dach vom Rathaus prüfen. Ich habe ihr einen Termin gegeben. Sie war schon oben.')],
    summer: [l('laugh', 'Im Sommer verlege ich die Sprechstunde auf die Festwiese. Barfuß. Das steht so nicht im Protokoll.'), l('smile', 'Mohn am Wegrand! Wer hat den gesät? Ich will mich offiziell bedanken.')],
    autumn: [l('neutral', 'Im Herbst mache ich den Haushaltsplan. Das ist wie Marmelade kochen, nur ohne Marmelade.'), l('smile', 'Die alte Sternwarte auf deinem Hof steht in jedem Dorfbuch. Als Ruine. Das würde ich gern einmal ändern.')],
    winter: [l('smile', 'Im Winter liest das ganze Dorf. Ich führe eine Liste, wer welches Buch hat. Natürlich.'), l('sad', 'So früh dunkel. Ich lasse im Rathaus immer ein Licht an, falls jemand spät heimkommt.')],
  },
  oskar: {
    spring: [l('laugh', 'Im Frühling bringen alle ihre rostigen Hacken! Mit Erz und ein paar Münzen mache ich deine richtig scharf!'), l('smile', 'Hedda hat mir Nägel abgekauft. Fünfhundert! Die baut irgendwo etwas Großes.')],
    summer: [l('laugh', 'Dreißig Grad draußen, tausend drinnen! Merkst du keinen Unterschied, versprochen!'), l('smile', 'Eine bessere Kanne gießt mehrere Felder auf einmal. Dein Rücken wird mich lieben!')],
    autumn: [l('smile', 'Jetzt ist Zeit fürs Holz! Mit einer guten Axt fällst du im Flüsterwald bis zum Abendbrot genug.'), l('neutral', 'Der Professor wollte sich meinen Hammer leihen. Schon wieder. Ich habe Nein gesagt. Schon wieder.')],
    winter: [l('laugh', 'Winter! Jetzt sitzen alle bei mir am Feuer und tun so, als wollten sie etwas kaufen!'), l('smile', 'Im Stollen ist es im Winter wärmer als draußen. Bring mir Silber mit, ja?')],
  },
  finn: {
    spring: [l('laugh', 'Überall sprießt es! Ich bin gestern über eine Tulpe gestolpert! Ihr geht es gut!'), l('surprised', 'Der Professor hat ein Paket bekommen, das getickt hat! Es war eine Uhr. Glaube ich.')],
    summer: [l('smile', 'Im Sommer laufe ich über den Strand. Sand in den Schuhen, aber was für eine Aussicht!'), l('laugh', 'Ayla schenkt mir auf jeder Runde eine Melonenscheibe. Ich gehe jetzt zweimal vorbei.')],
    autumn: [l('surprised', 'Der Wind hat mir drei Briefe geklaut! Zwei habe ich wieder. Der dritte war eine Rechnung.'), l('smile', 'Wenn du Bäume fällst, heb die Eicheln und Zapfen auf! Auf deiner Wiese werden neue Bäume daraus!')],
    winter: [l('laugh', 'Im Winter rutsche ich den Hügel zu dir hinunter! Das spart sechs Sekunden!'), l('sad', 'Kalte Finger, dünne Briefe. Klopf mir bitte die Mütze ab.')],
  },
  emma: {
    spring: [l('smile', 'Überall Nachwuchs! Ich komme mit dem Namengeben kaum hinterher.'), l('neutral', 'Lass deine Tiere jetzt ruhig hinaus. Frisches Gras ist die beste Medizin.')],
    summer: [l('smile', 'Bei Hitze suchen Kühe den Schatten. Ein Baum am Stall ist kein Luxus, sondern Fürsorge.'), l('laugh', 'Die Ziege hat einen Bienenstock begrüßt. Beide sind wieder Freunde.')],
    autumn: [l('neutral', 'Leg jetzt Futter für den Winter zurück. Hungrige Tiere schauen dich sonst sehr lange an.'), l('smile', 'Im Herbst sammeln die Eichhörnchen Eicheln und vergessen die Hälfte. So entstehen Wälder.')],
    winter: [l('sad', 'Im Winter mache ich mehr Hausbesuche. Kalte Pfoten sind eine ernste Sache.'), l('smile', 'Streichle deine Tiere jeden Tag. Gerade im Winter. Sie merken sich das.')],
  },
  quirin: {
    spring: [l('smile', 'Frühlingsluft leitet Strom besonders gut! Frag nicht, woher ich das weiß. Schau auf meine Haare.'), l('neutral', 'Wer Sterne sehen will, braucht Silber und Geduld. Das Silber findest du im Stollen.')],
    summer: [l('laugh', 'Sternschnuppen! Der Sommer ist voll davon! Hätten wir bloß ein Fernrohr, groß wie eine Kuh!'), l('smile', 'Thilda serviert mir Eis mit Chili. Wir haben gemeinsam die Zunge der Zukunft erfunden.')],
    autumn: [l('surprised', 'Ein Kürbis hat mehr Kerne als mein Notizbuch Seiten! Ich zähle seit Tagen!'), l('neutral', 'Nebelnächte. Kein einziger Stern. Ich putze derweil Linsen.')],
    winter: [l('smile', 'Klare Winternächte! Die besten Sterne des Jahres, und die kältesten Nasenspitzen!'), l('laugh', 'Berta heizt jetzt das Labor. Sie weiß es nur noch nicht.')],
  },
  hedda: {
    spring: [l('smile', 'Frisches Holz arbeitet im Frühling. Ich auch. Willst du bauen, dann bring Holz und Stein, den Rest mache ich.'), l('neutral', 'Das Dach am Rathaus hält noch zwei Winter. Clara habe ich gesagt: einen.')],
    summer: [l('laugh', 'Lange Tage, gutes Licht! Da schaffe ich an einem Abend eine ganze Wand!'), l('smile', 'Stell den Stall nicht in die Senke. Im Herbst bist du mir dankbar.')],
    autumn: [l('neutral', 'Jetzt fällen, im Winter trocknen, im Frühling bauen. So macht man das seit immer.'), l('smile', 'Für jeden Baum, den ich fälle, stecke ich eine Eichel. Mach das auch, dann reicht der Wald.')],
    winter: [l('smile', 'Im Winter tischlere ich drinnen. Oskar bringt Nägel, ich koche Tee. Geredet wird nicht viel.'), l('neutral', 'Schnee ist schwer. Klopf dein Dach ab, bevor es klopft.')],
  },
  thilda: {
    spring: [l('smile', 'Die Frühlingssuppe steht auf dem Herd! Blumenkohl, Kräuter, ein Löffel Sahne. Setz dich.'), l('laugh', 'Kaum scheint die Sonne, wollen alle draußen sitzen. Ich habe nur vier Stühle!')],
    summer: [l('smile', 'Kalte Limonade, warme Nächte. Bleib ruhig, bis Jonte spielt.'), l('neutral', 'Bei Hitze essen die Leute wie die Spatzen. Nur Oskar isst wie Oskar.')],
    autumn: [l('laugh', 'Kürbis, Kürbis, Kürbis! Bring mir einen, und ich nenne die Suppe nach dir!'), l('smile', 'Der Herbst treibt die Leute zu mir an den Ofen. Dann erfahre ich alles. Wirklich alles.')],
    winter: [l('smile', 'Komm rein, Tür zu! Im Winter ist mein Kessel nie leer.'), l('neutral', 'Ben kommt bei Schnee jeden Abend. Er sagt, wegen der Suppe. Ich sage nichts.')],
  },
  jonte: {
    spring: [l('smile', 'Die Amseln haben ein neues Lied. Ich klaue nur die ersten vier Töne.'), l('laugh', 'Ayla sagt, ihre Tulpen wachsen besser, wenn ich spiele. Endlich ein Publikum mit Geschmack!')],
    summer: [l('smile', 'Abends am Strand klingt die Gitarre anders. Salziger.'), l('neutral', 'Ich habe drei Saiten an der Hitze verloren. Ein Lied mit drei Saiten geht auch. Sogar besser.')],
    autumn: [l('sad', 'Der Herbst schreibt immer in Moll. Ich komme gar nicht dagegen an.'), l('smile', 'Regen auf dem Hüttendach. Der beste Schlagzeuger im Tal.')],
    winter: [l('neutral', 'Im Winter spiele ich bei Thilda. Bezahlt wird in Suppe. Ich bin reich.'), l('smile', 'Hör mal, wie still es ist, wenn Schnee liegt. Das kann ich nicht spielen. Noch nicht.')],
  },
  ayla: {
    spring: [l('laugh', 'Säen, säen, säen! Tulpen für die Bienen, Radieschen für die Ungeduldigen!'), l('smile', 'Bohnen tragen immer wieder. Einmal pflanzen, oft ernten. Mein Lieblingsgeschenk an faule Tage.')],
    summer: [l('smile', 'Melonen brauchen Zeit und Wasser. Wie gute Freunde.'), l('neutral', 'Gieß früh am Morgen. Und wenn es regnet, gieß dir selbst einen Tee auf.')],
    autumn: [l('smile', 'Ein Setzling, jetzt gepflanzt, trägt dir jedes Jahr. Such ihm einen Platz auf freier Wiese.'), l('laugh', 'Trauben! Ich nasche mehr, als ich ernte. Verrat es nicht Clara, sie führt bestimmt eine Liste.')],
    winter: [l('smile', 'Draußen schläft alles. Ich sortiere Samen und stelle mir vor, was daraus wird.'), l('neutral', 'Der letzte Herbsttag ist der letzte Erntetag. Was dann noch steht, nimmt der Frost. Merk dir das fürs nächste Jahr.')],
  },
};
/** Am Tag vor einem Stadtfest */
export const EVE_LINES: Record<NpcId, string> = {
  martha: 'Morgen ist {feast}! Ich backe die ganze Nacht durch. Du kommst doch?', ben: 'Morgen ist {feast}. Viele Leute. Ich komme trotzdem.', clara: 'Morgen ist {feast}! Ich habe elf Listen und noch keine Schleifen!', oskar: 'Morgen ist {feast}! Ich habe schon mein gutes Hemd gebügelt! Mit dem Amboss!', finn: 'Morgen ist {feast}! MORGEN! Ich kann heute auf keinen Fall schlafen!', emma: 'Morgen ist {feast}. Ich bürste vorher noch alle Patienten, damit sie gut aussehen.',
  quirin: 'Morgen ist {feast}! Ich habe etwas vorbereitet. Clara hat gesagt: ohne Knall. Mal sehen.', hedda: 'Morgen ist {feast}. Ich habe alle Bänke geprüft. Die halten sogar Oskar aus.', thilda: 'Morgen ist {feast}, heute gibt es nur kalte Küche. Alle Töpfe sind schon verplant!', jonte: 'Morgen ist {feast}. Ich habe ein neues Lied. Sag mir hinterher ehrlich, wie es war.', ayla: 'Morgen ist {feast}! Ich binde heute Kränze, bis mir die Finger grün werden.',
};
