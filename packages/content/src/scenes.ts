/** Herzszenen aus docs/03-bewohner.md. Zeile: `|Text` erzählt, `f|Text` spricht die Person, `henk:t|Text` spricht jemand anderes. {name} ist der Name der Spielfigur. */
export type Mood = 'freude' | 'ruhig' | 'traurig' | 'veraergert' | 'ueberrascht' | 'verlegen';
const MOODS: Record<string, Mood> = { f: 'freude', r: 'ruhig', t: 'traurig', v: 'veraergert', u: 'ueberrascht', g: 'verlegen' };
export interface Line { who: string | null; mood: Mood; text: string }
export interface Scene { id: string; npc: string; hearts: number; title: string; lines: Line[]; choice?: { ask: string; options: [text: string, points: number, reply: string][] }; /** Bruchstück der Flutnacht */ fragment?: number; flag?: string }
export const parseLines = (npc: string, text: string): Line[] => text.trim().split('\n').map((l) => { const i = l.indexOf('|'), h = l.slice(0, i).trim(), t = l.slice(i + 1).trim(); if (!h) return { who: null, mood: 'ruhig', text: t }; const [a, b] = h.includes(':') ? (h.split(':') as [string, string]) : [npc, h]; return { who: a, mood: MOODS[b] ?? 'ruhig', text: t }; });
type O = { ask?: string; opt?: [string, number, string][]; fragment?: number; flag?: string };
const s = (npc: string, hearts: number, title: string, text: string, o: O = {}): Scene => ({ id: `${npc}-${hearts}`, npc, hearts, title, lines: parseLines(npc, text), ...(o.opt ? { choice: { ask: o.ask ?? '', options: o.opt } } : {}), ...(o.fragment ? { fragment: o.fragment } : {}), ...(o.flag ? { flag: o.flag } : {}) });

export const SCENES: readonly Scene[] = [
  s('levke', 2, 'Die Taufe', `|Am Steg liegt ein frisch gestrichenes Ruderboot. Levke hält dir eine Flasche Limonade hin.
f|Du kommst genau richtig. Das hier schwimmt seit einer Stunde, und es hat noch keinen Namen.
r|Bei uns tauft, wer gerade danebensteht. Also los.`, { ask: 'Wie soll das Boot heißen?', opt: [['„Blumenkasten“', 30, 'f|HA! Frech. Es bleibt dabei. Wehe, es sinkt.'], ['„Kleine Welle“', 20, 'f|Das ist … schön. Sag niemandem, dass ich das gesagt habe.'], ['„Levke“', 5, 'v|Nein. Ich steige doch nicht in mich selbst ein.']] }),
  s('levke', 4, 'Unter der Plane', `|Die Werft ist leer. Hinten, im Halbdunkel, steht etwas Großes unter einer grauen Plane. Du hebst eine Ecke an: ein Boot, halb fertig, das Holz silbern vor Alter.
v|Finger weg!
v|Raus. Sofort.
|Am nächsten Morgen sitzt sie auf deinem Zaun und hat zwei Fischbrötchen dabei.
g|Das war nicht wegen dir. Das Boot gehört meinem Vater. Gehörte. Ich weiß nicht, welches Wort stimmt.
r|Iss. Ist frisch.`),
  s('levke', 6, 'Was Henk nie erzählt hat', `|In der Hafenmeisterei brennt eine Kerze im Fenster. Henk dreht seine kalte Pfeife in den Händen.
henk:t|Es war nie wegen der Motten, Deern. Die Kerze.
u|Opa?
henk:t|Dein Vater ist in der Nacht nicht zum Fischen raus. Drei Boote waren noch draußen. Er ist los, um sie zu holen. Zwei sind heimgekommen, mit Leuten drauf, die heute noch leben.
henk:t|Ich hab dir nie gesagt, dass er kein Pech hatte. Dass er es so wollte.
t|Zwanzig Jahre lang dachte ich, er war leichtsinnig.
|Sie greift nach deiner Hand, ohne hinzusehen, und hält sie sehr fest.`, { fragment: 4 }),
  s('levke', 8, 'Arnes Boot', `|Die Plane liegt gefaltet in der Ecke. Zwei Wochen lang habt ihr gehobelt, gedichtet und gestritten.
f|Halt die Planke. Nein, da. Nein, DA. Ja. Genau so.
|Beim letzten Nagel reicht sie dir den Hammer.
r|Der ist deiner. Papa hätte dich gemocht. Er mochte Leute, die nicht fragen, ob sie helfen sollen, sondern wo.`),
  s('levke', 10, 'Hinter der Hafenmauer', `|Arnes Boot gleitet am Ende des Stegs vorbei, dann an der Mauer. Levke hat noch nie weiter gesteuert als bis hierhin.
u|Da ist die Boje. Da ist … einfach alles.
|Sie lacht, zu laut wie immer, und dann weint sie ein bisschen, auch zu laut.
g|Ich hatte so lange Angst vor dem Stück Wasser. Und jetzt sitzt du da vorn im Bug, mit Heu im Haar, und es ist nur Wasser.
f|Weiter?`, { ask: 'Was sagst du?', opt: [['„Weiter.“', 50, 'f|Dann halt dich fest.'], ['„So weit du willst.“', 50, 'g|Mit dir? Dann wird das eine lange Fahrt.']] }),

  s('tarek', 2, 'Kompass auf Abwegen', `|Im Vorgarten der Praxis raschelt es. Tarek liegt bäuchlings vor einer Hecke.
r|Psst. Kompass ist da drin. Er ist … ha … hatschi! Er hat nur drei Beine und trotzdem immer Vorsprung.
|Ihr kreist die Hecke ein. Tarek niest achtmal. Beim neunten Mal springt der Kater direkt in deine Arme.
g|Ich habe eine Katzenallergie. Ja. Ich weiß. Er wusste es auch und ist trotzdem geblieben.`),
  s('tarek', 4, 'Die Laterne', `|Es ist weit nach Mitternacht. Im Stall eines Nachbarhofs dampft der Atem der Stute. Tarek hat die Ärmel hochgekrempelt.
r|Halt die Laterne höher. Gut. Jetzt atmen. Du auch.
|Eine Stunde später stehen vier dünne Beine im Stroh und wissen noch nicht, wozu sie gut sind.
f|Schau. Da war eben noch niemand. Und jetzt ist da jemand.
g|Danke, dass du nicht gefragt hast, ob es gut geht. Das hätte ich nicht gewusst.`),
  s('tarek', 6, 'Der eine Fehler', `|Das Wartezimmer ist leer, das Licht noch an. Tarek schaut auf eine Akte, die nicht aus diesem Tal stammt.
t|In der Klinik damals. Ein Hund, Routine. Ich habe die Dosis einmal gelesen, nicht zweimal. Die Familie hatte zwei Kinder.
t|Seitdem prüfe ich alles dreimal. Es hilft nicht. Er bleibt trotzdem tot.`, { ask: 'Er sieht dich nicht an.', opt: [['Ihn in den Arm nehmen', 50, 't|… |Lange sagt er nichts. Dann atmet er zum ersten Mal an diesem Abend aus.'], ['„Wie hieß der Hund?“', 50, 't|Motte. Sie hieß Motte. Danach hat mich nie jemand gefragt.'], ['Schweigend sitzen bleiben', 50, 'r|Du bist gut im Stillsein. Die meisten Menschen halten das nicht aus.']] }),
  s('tarek', 8, 'Einmal', `|Eine Ziege hat etwas verschluckt, das keine Ziege verschlucken sollte. Tareks Hände sind ruhig.
r|Dosis berechnet. Aufgezogen. Geprüft.
|Er greift nach dem Zettel, um noch einmal nachzusehen. Dann legt er ihn weg.
r|Einmal. Es stimmt.
|Die Ziege meckert zwei Stunden später schon wieder. Tarek sitzt auf der Treppe und lacht über gar nichts.`),
  s('tarek', 10, 'Der Allergieplan', `|Er hat Papiere dabei. Mit Register. Und farbigen Reitern.
g|Also. Ich habe das durchdacht. Seite eins: zwei Menschen, ein Kater, ein Stall. Seite zwei: Wo der Kater schläft. Seite drei: Wo ich schlafe, wenn der Kater dort schläft.
g|Seite vier ist leer. Da steht nur eine Überschrift. „Für immer“, mit Fragezeichen.
f|Ich habe es nur einmal geprüft. Es stimmt.`, { ask: 'Du nimmst den Stift.', opt: [['Das Fragezeichen durchstreichen', 50, 'u|… |Er niest. Vor Rührung, behauptet er.'], ['„Und wo schlafe ich?“', 50, 'f|Seite sieben! Mit Zeichnung!']] }),

  s('ines', 2, 'Ein Vogel im Gras', `|Vor der Schmiede blinkt etwas im Gras: ein Vogel aus Silber, kaum größer als ein Fingernagel, jede Feder einzeln graviert.
r|Was hast du da.
|Du hältst ihn ihr hin. Sie sieht den Vogel an, dann die Wand.
v|Kenne ich nicht. Hat wohl jemand verloren.
g|… Leg ihn auf die Fensterbank. Für den Jemand.
|Am nächsten Tag ist die Fensterbank leer.`),
  s('ines', 4, 'Die Musik', `|Nachts klingt es aus der Schmiede: hell, dunkel, hell-hell, dunkel. Kein Klavier klingt so.
|Ines steht zwischen vier Ambossen und schlägt sie nacheinander an, die Augen geschlossen.
u|Wie lange stehst du schon da?
g|Das ist kein Lied. Ich prüfe das Metall. Vier Stunden lang. Jede Nacht.
r|… Setz dich. Der zweite Teil ist besser.`),
  s('ines', 6, 'Der Brief', `|Sie legt dir einen Umschlag hin. Das Siegel der Kunstakademie, zehn Jahre alt.
r|Sie wollten mich. Dann wurde Mama krank, und die Esse geht nicht von allein an.
t|Ich hab ihnen abgesagt. Aufgemacht hab ich den Brief nie. So konnte ich mir vorstellen, es stünde eine Absage drin.
|Du öffnest ihn für sie. Es war keine Absage. Es war ein Stipendium.
r|Hm.
r|Hätte ich damals keine Schmiede gehabt, hätte ich heute keine Vögel. Ist gut so. Hält.`),
  s('ines', 8, 'Ausverkauft', `|Samstag, Wochenmarkt. Ganz am Rand steht ein Tisch, darauf ein schwarzes Tuch und vierunddreißig silberne Vögel.
g|Das kauft keiner. Ich packe ein.
|Um elf sind es noch zwölf. Um halb zwölf drei. Um zwölf steht sie vor einem leeren Tuch.
u|Alle?
f|Eine Frau hat geweint. Wegen eines Vogels. Von mir.
|Sie grinst. Es sieht aus, als müsste sie die Muskeln dafür erst suchen.`),
  s('ines', 10, 'Der letzte Vogel', `|Sie stellt eine kleine Schachtel auf den Amboss und dreht sich sofort wieder zur Glut.
r|Einer war noch übrig.
|Der Vogel hat dein Gesicht. Nicht genau, aber so, wie dich jemand sieht, der sehr lange hingesehen hat.
g|Ist nur ein Vogel.`, { ask: 'Ist es nicht.', opt: [['„Das bin ich.“', 50, 'g|… Ja. |Der Handschuh liegt neben dem Amboss. Zum ersten Mal gibt sie dir die linke Hand.'], ['„Hält das?“', 50, 'f|Das hält. |Und sie lacht, zum allerersten Mal laut.']] }),

  s('jaro', 2, 'Die Wand', `|In der Zimmerei zieht es. In Jaros Küche fehlt eine Wand. Komplett.
f|Ich wollte sie seit Mai bauen! Oder seit dem Mai davor. Halt mal. Und das. Und das auch.
|Drei Stunden später steht sie: gerade, stabil, wunderschön.
u|Moment. Wo ist die Tür?
|Die Tür ist auf der anderen Seite. Ihr beide auch nicht mehr in der Küche.
f|Das ist jetzt eine Speisekammer! Ich wollte immer eine Speisekammer!`),
  s('jaro', 4, 'Das Baumhaus', `|Zwischen den Bauplänen liegt ein fleckiger Bogen mit Buntstiftlinien: ein Baumhaus mit Rutsche, Aufzug und Kanone.
f|Haha! Das hat Juna gezeichnet, da war sie neun. Siehst du die Zahlen? Alle richtig. Mit NEUN.
t|Sie hat geplant, ich hab gebaut. Immer. Dann war da diese Sache mit dem Steg.
r|Sie hat gesagt, er bricht. Ich hab gesagt, sie spinnt. Er ist gebrochen.
t|Seitdem kriege ich bei mir nichts mehr fertig. Komisch, oder?`),
  s('jaro', 6, 'Ein Brief ins Moor', `|Jaro hat einen Umschlag in der Hand. Er ist mindestens fünfmal zu- und wieder aufgeklebt worden.
g|Kannst du … also. Sie wohnt im Hochmoor. Im Pfahlhaus. Ich kenne den Weg, ich bin ihn oft gegangen. Bis zur Hälfte.
t|Sag nicht, dass ich geheult hab. Hab ich nicht. Das war Sägemehl.
|Er zeichnet dir den Moorpfad auf ein Brettchen: Hinter dem Bergsee, immer auf den Bohlen bleiben.
r|Danke. Wirklich. Du bringst sowas zu Ende.`, { flag: 'moorpfad' }),
  s('jaro', 8, 'Rutsche oder Kanone', `|Im Wald hämmert es zweistimmig. Hoch oben in einer Eiche streiten zwei rothaarige Menschen.
juna:v|Der Balken ist vier Zentimeter zu kurz.
f|Der ist genau richtig zu kurz!
juna:r|Jaro. Das ist kein Satz.
|Sie sehen sich an. Dann lachen sie so sehr, dass Rinde herunterfällt.
f|{name}! Komm hoch! Wir sind bei der Kanone!`),
  s('jaro', 10, 'Das letzte Zimmer', `|Die Küche hat vier Wände und eine Tür. Die Treppe führt irgendwohin. Zum ersten Mal ist Jaros Haus fertig.
f|Alles! Ich habe ALLES fertig gebaut! Außer dem hier.
|Er öffnet eine Tür. Dahinter: ein leerer, heller Raum, auf dem Boden ein Zollstock und zwei Bleistifte.
g|Den plane ich nicht allein. Den planen wir zu zweit. Falls du … also falls. Oh Mann, ich habe die Rede vergessen.`, { ask: 'Du hebst einen Bleistift auf.', opt: [['„Hier kommt ein Fenster hin.“', 50, 'f|JA! Zwei! Drei! Halt mal den Hammer!'], ['Ihm den Bleistift hinters Ohr stecken', 50, 'g|Da war er also. |Beide Ohren sind jetzt rot. Und voll.']] }),

  s('noor', 2, 'Nachtwache', `|Mitternacht im Archiv. Noor sitzt mit Thermoskanne und Notizbuch zwischen den Regalen.
r|Seit Wochen stehen morgens Bücher falsch. Ich will wissen, wer das ist. Mäuse kann ich ausschließen. Mäuse alphabetisieren nicht.
|Hinter ihr schwebt ein Atlas aus dem Regal, dreht sich und stellt sich verkehrt herum wieder hinein.
r|Luftzug.
|Ein zweites Buch klappt auf und kichert.
r|Ein … feuchter Luftzug.`),
  s('noor', 4, 'Fall 213', `|Auf ihrem Tisch liegt die Liste der erklärbaren Vorfälle. 212 Einträge, saubere Schrift.
r|Nummer 47, die tanzenden Lichter: Sumpfgas. Nummer 130, die sprechende Eichel: Beerenwein.
g|Und dann ist da Nummer 213. Den habe ich gestern eingetragen.
|Dort steht dein Name. Dahinter: „Bringt mich zum Lachen. Ursache ungeklärt.“
v|Das ist rein wissenschaftlich.`),
  s('noor', 6, 'Die Rückseite', `|Ihr habt die Chronik gegen das Licht gehalten. Auf der Seite nach der herausgerissenen haben sich Buchstaben durchgedrückt.
u|Warte. Bleistift. Ganz sanft schraffieren.
|Langsam erscheint Schrift, spiegelverkehrt: „… Befehl gegeben um 22 Uhr … Schleuse … Gott vergebe mir, der Hafen …“
r|Jemand hat das nicht verloren. Jemand hat es herausgerissen, der es selbst geschrieben hat.
r|Ich kenne die Schrift. Sie steht auf jedem Bescheid in diesem Ort.
t|Ich werde sie nicht fragen. Nicht so. Das muss von ihr kommen.`, { fragment: 9 }),
  s('noor', 8, 'Fall 214', `|Ihr lest, Schulter an Schulter. Da setzt sich etwas auf Noors Brille. Es ist so groß wie ein Daumen, hat Flügel und isst einen Kekskrümel.
|Noor bewegt sich nicht. Das Wesen winkt.
|Es dauert sehr, sehr lange.
r|Gut.
u|Fall 214.
|Dann nimmt sie vorsichtig die ganze Liste, dreht sie um und schreibt auf die leere Rückseite: „Unerklärt. Zum Glück.“`),
  s('noor', 10, 'Platz für zwei', `|Die Chronik liegt offen da. Noor hat die fehlende Seite neu geschrieben: die ganze Nacht der Flut, mit allen, die etwas gerettet haben.
r|Eine Chronik braucht Menschen, die bezeugen, was drinsteht. Unten ist Platz für Unterschriften.
g|Ich habe Platz für zwei gelassen. Nebeneinander. Das ist nicht üblich.
g|Ich möchte, dass man in hundert Jahren sieht, dass wir das zusammen waren.`, { ask: 'Sie reicht dir die Feder.', opt: [['Unterschreiben', 50, 'f|Mit Klecks. Perfekt. Der bleibt.'], ['„Und die Ursache?“', 50, 'g|Ungeklärt. |Sie küsst dich auf die Wange. Das trägt sie nicht ein.']] }),

  s('valentin', 2, 'Die Rolle', `f|Stehen bleiben! Dieses Kinn! Diese Stiefel! Ich brauche dich für eine Rolle.
|Er wirft dir Umhänge, Hüte und einen falschen Bart zu, bis du aussiehst wie ein königlicher Wäscheständer.
f|Hinreißend. Du bist die Gräfin von Heuhaufen. Oder der Pirat Rübenbart. Das Stück gibt es nicht. Noch nicht.
r|Weißt du, was das Beste an Kostümen ist? Niemand fragt, wie es dir darunter geht.`),
  s('valentin', 4, 'Ohne Ton', `|Das Theater ist dunkel bis auf eine Kerze am Bühnenrand. Valentin steht in der Mitte, die Arme weit, den Kopf im Nacken.
|Er singt. Man sieht jeden Ton: im Atem, in den Händen, im Gesicht. Man hört nur nichts.
|Als er dich bemerkt, verbeugt er sich tief.
f|Eine Pantomime! Sehr modern!
|Sein Schnurrbart lächelt. Sonst nichts an ihm.`),
  s('valentin', 6, 'Der Chor fällt aus', `|An der Bibliothek hängt ein Zettel: Chor entfällt. Valentin sitzt daneben auf der Stufe.
t|Traudl wollte, dass ich das Solo übernehme. Zwölf Leute, eine Bibliothek. Ich habe vor Königinnen gesungen.
t|Mitten in der Arie, damals, war da nichts mehr. Die Ärzte sagen, alles ist gesund. Alles! Weißt du, was das heißt?
t|Dass ich es selbst bin. Ich habe Angst. Der große Valentin Roth hat Angst vor zwölf Leuten und einem Regal.`, { ask: 'Er wartet darauf, dass du lachst.', opt: [['„Dann sing erst mal für das Regal.“', 50, 'u|Für das … Ha. HA! |Es ist ein echtes Lachen. Es ist sogar ziemlich laut.'], ['„Danke, dass du es mir sagst.“', 50, 'g|Du bist die erste Person, bei der ich nicht hinter den Vorhang wollte.']] }),
  s('valentin', 8, 'Kisten', `|Ihr schleppt Kulissen vom Hafen zum Theater. Kiste drei: ein halber Mond. Kiste vier: ein Drache, zerlegt.
|Irgendwo zwischen Kiste sieben und acht hörst du es: eine Melodie, tief und warm. Valentin summt. Er merkt es nicht.
|Du sagst nichts. Du gehst nur ein bisschen langsamer.
|Beim Abstellen verstummt er, sieht dich an und wird blass.
u|War … war das …
f|Noch eine Kiste. Bitte. Noch irgendeine Kiste.`),
  s('valentin', 10, 'Reihe eins, Platz eins', `|Im Theater steht ein einziger Stuhl. Darauf liegt eine Rose und ein Programm: „Heute: alles. Für: dich.“
|Der Vorhang geht auf. Kein Kostüm, keine Schminke. Nur ein Mann mit weißer Strähne, der sich an einem Notenpult festhält.
|Dann singt er. Beim ersten Ton zittert die Stimme. Beim zweiten zittert der Saal.
g|Ich habe geglaubt, ich brauche ein Publikum. Ich brauchte nur jemanden, vor dem es schiefgehen darf.`, { ask: 'Der letzte Ton hängt noch in der Luft.', opt: [['Applaudieren, ganz allein', 50, 'f|Der lauteste Applaus meines Lebens.'], ['„Zugabe.“', 50, 'f|Jeden Abend. Wenn du willst: jeden Abend.']] }),

  s('lior', 2, 'Ein ganzer Tag', `r|Erzähl mir von heute. Von Anfang an, wenn du Zeit hast. Ich habe bis zwei.
|Du erzählst: vom Tau, vom Hahn, der zu spät dran war, vom Licht auf dem Fluss um elf.
u|Was für ein Geräusch macht die Mittagshitze?
|Du denkst nach. Ein Summen. Und ganz hinten jemand, der eine Tür zufallen lässt.
f|Ja. Ja, genau. Das hatte ich vergessen.`),
  s('lior', 4, 'Schach', `|Auf dem Sockel steht ein Schachbrett. Lior zieht mit Schwarz, einen einzigen Zug.
r|Mittwochs zieht Egon, nachts ziehe ich. Seit zwanzig Jahren. Er glaubt, es sei der Wind.
f|Er opfert immer den Springer. Schon als Junge.
t|Er kommt um vier Uhr nachmittags und redet mit mir. Ich höre jedes Wort. Stein hat gute Ohren.
t|Er entschuldigt sich jedes Mal. Und ich kann ihm nicht sagen, wofür er sich nicht entschuldigen muss.`),
  s('lior', 6, 'Dämmerung', `|Ihr habt geredet und die Zeit vergessen. Über den Dächern wird es grau.
r|Du solltest gehen. Es ist kein schöner Anblick.
|Du bleibst. Das Grau wird rosa. Seine Hand liegt in deiner, warm, dann kühl, dann schwer.
t|Rosa. Ist das das Rosa, von dem du erzählt hast?
|Die Hand in deiner ist aus Stein. Sie hält deine noch immer.`),
  s('lior', 8, 'Wofür', `r|Du hast nie gefragt. Das ist höflich. Ich möchte es trotzdem sagen.
t|In der Flutnacht verschwand ein Junge am Waldrand. Fünf Jahre alt, er trug nur einen Schuh. Ich sah vom Turm aus Lichter zwischen den Bäumen und lief los.
t|Die Elfen hatten ihn schon aus dem Wasser gezogen. Aber er war kalt. Um ein Kind zu wärmen, brauchten sie einen Tag. Einen ganzen, mit Sonne darin.
r|Ich hatte so viele. Ich habe ihnen meine gegeben.
|Er lächelt in Richtung der Bäckerei, wo gerade das erste Licht angeht.
f|Er lebt. Weißt du? Ich habe ihn neulich lachen gehört.`, { fragment: 7 }),
  s('lior', 10, 'Der erste Morgen', `|Der Leuchtturm brennt. Sein Strahl wandert über das Tal, über den Hain, über das Wasser. Ihr steht auf der Galerie.
t|Gleich. Gleich werde ich wieder …
|Der Himmel wird grau. Dann rosa. Dann golden. Liors Hand bleibt warm.
u|Es wird nicht … ich bin nicht …
|Die Sonne steigt über das Meer, und zum ersten Mal seit zwanzig Jahren wirft er einen Schatten.
f|Guten Morgen. Das wollte ich so lange zu jemandem sagen.
g|Darf ich es morgen wieder sagen? Zu dir?`, { ask: 'Unten auf dem Steg winkt ein alter Bergmann mit seinem Hut.', opt: [['„Guten Morgen, Lior.“', 50, 'f|Noch einmal. Bitte. Noch einmal.'], ['„Jeden Morgen.“', 50, 'g|Dann brauche ich wohl einen Wecker. Was ist ein Wecker?']] }),

  s('juna', 2, 'Der Test', `r|Bleib stehen. Drei Schritte links von dir ist kein Boden. Es sieht aus wie Boden.`, { ask: 'Links von dir: eine hübsche Wiese voller Wollgras.', opt: [['Stehen bleiben', 40, 'f|Gut. |Sie wirft einen Stein auf die Wiese. Er verschwindet ohne ein Geräusch.'], ['Nachfragen, woran sie es sieht', 40, 'u|Am Wollgras. Es steht zu gerade. … Du bist die erste Person, die fragt.'], ['Einen Fuß hinstrecken', 5, 'v|Und genau deshalb gehe ich nicht mehr mit Leuten spazieren. |Sie zieht dich am Kragen heraus. Dein Stiefel bleibt.']] }),
  s('juna', 4, 'Das alte Bett', `|Junas Tisch ist eine einzige Karte. Darunter liegt eine zweite, vergilbt und dreimal so alt.
r|Schau. So floss der Fluss vor zweihundert Jahren. Mitten durch den Marktplatz.
r|Wasser vergisst nicht. In der Flutnacht wollte es nur nach Hause.
t|Ich habe es Jaro gezeigt, vor drei Jahren. Er sagte, eine Karte ist kein Beweis. Dann brach der Steg.
r|Ich hatte recht. Weißt du, wie wenig einem das nützt?`, { fragment: 2 }),
  s('juna', 6, 'Der letzte Satz', `|Der Brief ist abgegriffen. Sie muss ihn oft gelesen haben.
r|„Liebe Juna. Ich hab die Wand an die falsche Stelle gebaut und an dich gedacht. Du hättest gelacht. Ich hab den Steg gebaut, weil ich dir beweisen wollte, dass ich es ohne dich kann. Ich kann es nicht.“
|Sie hält inne. Da kommt noch ein Satz, man sieht es an ihren Augen.
g|Der Rest ist unleserlich.
|Ist er nicht. Sie faltet den Brief sehr sorgfältig und steckt ihn dorthin, wo sonst der Kompass hängt.`),
  s('juna', 8, 'Vier Zentimeter', `|Vor der Zimmerei bleibt Juna stehen. Drei Jahre lang war sie nicht hier.
r|Das Dach hängt.
|Sie geht hinein. Jaro lässt den Hammer fallen. Niemand sagt etwas. Dann nimmt Juna den obersten Bauplan und zückt den Bleistift.
v|Der Balken ist vier Zentimeter zu kurz.
jaro:f|SIE IST WIEDER DA!
|Sie wird rot bis unter die Sommersprossen und zeichnet weiter.`),
  s('juna', 10, 'Der Nullpunkt', `|Sie rollt eine Karte aus. Das ganze Tal: jeder Steg, jeder Baum, die Moorpfade in drei Farben.
r|Zwei Jahre Arbeit. Jede Karte braucht einen Nullpunkt. Von dort aus misst man alles andere.
g|Man nimmt eigentlich einen Kirchturm.
|In der Mitte, wo die feinen Linien zusammenlaufen, ist deine Farm. Daneben steht winzig: „Hier.“
g|Egal wo ich bin. Ich weiß immer, wie weit es bis dahin ist.`, { ask: 'Sie hat Tinte auf der Nase.', opt: [['Die Tinte wegwischen', 50, 'g|Du verwischst die Karte. … Mach weiter.'], ['„Null ist eine gute Entfernung.“', 50, 'f|Die beste, die ich je gemessen habe.']] }),

  s('eska', 2, 'Wie Sommer schmeckt', `u|Stimmt es, dass Obst an den Bäumen hängt? Einfach so? Und niemand hat es festgemacht?
|Du gibst ihr etwas aus deiner Vorratskammer. Sie hält die Frucht mit beiden Händen wie ein Vogelei.
u|Sie ist … weich. Und sie riecht nach … nach laut.
f|So ist also der Sommer. Laut und weich. Erzähl mir mehr. Erzähl mir von den Fliegen!`),
  s('eska', 4, 'Sieben Minuten', `|Eska steht vor der Tür des Wirtshauses. Drinnen glüht der Kamin.
g|Ich sehe seit Jahren durchs Fenster. Zählst du mit?
|Eine Minute: Sie berührt einen Tisch. Drei Minuten: Traudl stellt ihr ein Glas Eiswasser hin, ohne zu fragen. Fünf: Jemand macht Platz auf der Bank.
|Sieben: Von ihren Wimpern tropft es.
f|Sieben! Hast du gesehen? Sie haben Platz gemacht. Für MICH.`),
  s('eska', 6, 'Eine Woche zu lang', `|Auf dem See schnitzt sie eine Eisfigur, zerschlägt sie, beginnt neu.
t|Ich bringe den Winter und nehme ihn wieder mit. Das ist alles, was ich kann.
t|Vor zwanzig Jahren war es hier so schön. Jemand hat mir eine Schale Nüsse vor die Tür gestellt. Da bin ich geblieben. Nur eine Woche.
t|Eine Woche Schnee zu viel. Und dann schmolz alles an einem einzigen Tag.
t|Die Brücke. Der Hafen. Das war ich. Weil ich nicht nach Hause wollte.`, { fragment: 1, ask: 'Ihre Hände sind ganz durchsichtig.', opt: [['„Niemand war schuld. Alle haben etwas gerettet.“', 50, 't|Auch ich? Was habe ich denn gerettet? |Du zeigst auf die Schale Nüsse, die seit Neuestem wieder vor dem Eiskeller steht.'], ['„Du durftest bleiben wollen.“', 50, 'u|Das hat noch nie jemand gesagt.']] }),
  s('eska', 8, 'Der Abschied', `|Der See ächzt. Unter dem Eis gluckst schon das Wasser.
r|Diesmal gehe ich pünktlich.
|Sie drückt dir eine kleine Eisfigur in die Hand: zwei Leute auf einer Bank.
t|Die schmilzt. Das ist so mit Dingen von mir.
g|Schreibst du mir? Ich weiß nicht, wohin. Schreib einfach. Der Wind weiß es.
|Im Schnee sind keine Fußspuren. Nur ein roter Faden vom Schal.`),
  s('eska', 10, 'Den Winter mitnehmen', `|Der erste Schnee fällt. Sie rennt über das Eis und bremst erst einen Zentimeter vor dir.
f|Ich habe auf alle deine Briefe geantwortet! Ein paar sind Eisblumen geworden, hast du sie am Fenster gesehen?
g|Ich habe eine Frage. Ich habe sie den ganzen Sommer geübt.
g|Darf jemand den Winter auch mit nach Hause nehmen? Nicht den ganzen. Nur mich.`, { ask: 'Eine Flocke landet auf ihrer Nase und bleibt.', opt: [['„Der Keller ist schön kühl.“', 50, 'f|Ein KELLER! Ich hatte noch nie einen Keller!'], ['„Bleib. Diesmal nicht nur eine Woche.“', 50, 'u|Nicht nur eine Woche. |Sie sagt es dreimal hintereinander, jedes Mal leiser.']] }),

  s('fenn', 2, 'Dem Reh zuhören', `f|Du bist laut. Nicht mit dem Mund. Mit den Schultern.
|Er zeigt dir, wie man sich hinsetzt, ohne sich hinzusetzen. Nach einer Weile steht ein Reh auf der Lichtung.
r|Hörst du? Sie sagt: Da drüben ist Klee. Und: Der da mit den Stiefeln ist in Ordnung.
|Das Reh hat keinen Ton gesagt. Trotzdem hast du es auch gehört. Fast.`),
  s('fenn', 4, 'Über die Hecke', `|Fenn steht an der Hecke, die Zehen genau an der Grenze.
g|Dahinter ist woanders. Ich war noch nie woanders.
|Er macht einen Schritt. Er schaut, ob etwas passiert. Er macht noch einen.
f|Zwei! Drei! Vier! … Wie viele hat man?
|Bei zweiundvierzig muss er sich setzen. Er strahlt, als hätte er den Mond umrundet.`),
  s('fenn', 6, 'Der Geruch', `|Es ist früh. Der Wind steht vom Dorf her. Fenn bleibt mitten im Satz stehen.
u|Was ist das?
|Warmes Brot. Aus Gustavs Ofen.
|Sein Gesicht ist nass. Er fasst hin und sieht seine Finger an.
t|Ich bin nicht traurig. Warum läuft das? Da war … ein Tisch. Und eine Schürze mit Mehl. Und jemand hat gesungen, falsch.
t|Die Großmutter Rinde sagt, ich kam mit dem Wasser. Mit nur einem Schuh. Sie sagt, ich habe nach Brot gerochen.`, { fragment: 8 }),
  s('fenn', 8, 'Das übrige Brötchen', `|Die Bäckerei ist leer bis auf Gustav. Fenn steht in der Tür. Türen mag er nicht. Er ist trotzdem hier.
|Gustav sieht ihn an. Lange. Dann nimmt er das eine Brötchen, das er jeden Tag zu viel backt, und stellt es vor ihn hin.
gustav:t|Noch warm.
|Fenn beißt hinein. Lässt die Kruste liegen, für zuletzt. Gustav hält sich am Ofen fest.
gustav:t|Jonas hat das auch immer so …
|Oben klappern Teller. Rosalie kommt die Treppe herunter, sieht die Zahnlücke und die olivgrünen Augen und stellt ohne ein Wort den dritten Teller auf den Tisch.
rosalie:t|Der stand all die Jahre schon da. Setz dich, mein Junge. Er ist deiner.
|Du gehst leise hinaus. Drinnen fängt jemand an zu singen. Falsch.`),
  s('fenn', 10, 'Wörtlich', `|Vor dem Elfenbaum steht eine Reihe sehr kleiner, sehr feierlicher Gestalten.
r|Ich habe um Erlaubnis gefragt. Sie haben abgestimmt. Es waren vierundzwanzig dafür. Eine hat geniest, das zählt auch.
g|Gustav sagt, man bittet um die Hand. Ich habe gefragt, um welche. Er hat gelacht.
g|Also. Ich hätte gern beide. Wenn du sie gerade nicht brauchst.`, { ask: 'Er hält seine schon hin.', opt: [['Ihm beide Hände geben', 50, 'f|Sie passen! |Vierundzwanzig Elfen jubeln. Eine niest.'], ['„Ich brauche sie. Aber du darfst sie halten.“', 50, 'u|Gleichzeitig?! |Das findet er die beste Idee, die je jemand hatte.']] }),

  s('adele', 4, 'Rede vor Stühlen', `|Im Ratssaal hörst du eine Stimme. Adele steht am Pult. Vor ihr: vierzig leere Stühle.
r|„… und darum, liebe Bürgerinnen und Bürger, werden wir …“ Nein. Zu lang. „Darum.“ Punkt.
u|Wie lange stehst du schon da?
g|Früher waren die voll. Ich übe, damit ich es noch kann, wenn sie es wieder sind.
r|Setz dich. Dritte Reihe. Und huste nicht.`),
  s('adele', 8, 'Die fehlende Seite', `|Sie schließt die Tür des Amtszimmers ab und legt ein gefaltetes Blatt auf den Tisch.
t|Du hast lange nicht gefragt. Noor auch nicht. Sie weiß es, oder?
t|Zweiundzwanzig Uhr. Das Wasser stand an der Schule. Ich konnte die Schleuse schließen. Dann ist das Dorf sicher, und alles geht durch den Hafen.
t|Ich wusste, dass Boote draußen sind. Ich habe unterschrieben.
|Die Kreidetafel an der Wand ist zum ersten Mal leer.
t|Bring ihr die Seite. Sie soll hinein. Alles soll hinein.`, { fragment: 3, ask: 'Ihre Stiefel stehen ordentlich nebeneinander.', opt: [['„Du hast das Dorf gerettet.“', 30, 't|Das sagt sich leicht. … Sag es noch mal.'], ['„Henk muss es von dir hören.“', 30, 'r|Ja. |Sie nimmt den Mantel. „Heute ist Dienstag. Er schummelt beim Kartenspiel. Das trifft sich.“']] }),
  s('henk', 4, 'Ohne Pointe', `f|… und der Hai sagt zum Leuchtturmwärter: „Dann nehme ich eben die Treppe!“ Haha!
|Er lacht, bis er hustet. Dann sieht er aufs Wasser.
r|Ich kannte mal einen, der ist bei Sturm raus. Kein Fisch wert, so ein Sturm. Er ist trotzdem raus.
|Du wartest auf den Witz.
t|Das war's. Mehr kommt da nicht.`),
  s('henk', 8, 'Die Kerze', `|Am Fenster der Hafenmeisterei stehen Henk und Levke. Die Kerze brennt wie jeden Abend.
r|Zwanzig Jahre. Damit er den Weg sieht. Dumm, was? Er kennt den Weg.
levke:t|Nicht dumm, Opa.
|Henk nimmt ihre Hand. Gemeinsam befeuchten sie die Finger, gemeinsam löschen sie die Flamme.
t|Gute Nacht, Arne.
|Durch das dunkle Fenster sieht man zum ersten Mal, wie viele Sterne auf dem Wasser liegen.`),
  s('rosalie', 4, 'Die unterste Schublade', `|Du suchst Bindfaden. In der untersten Schublade liegt ein einzelner Kinderschuh, blau, mit offener Schleife.
u|Nicht … die nicht.
t|Es ist gut. Mach sie nicht zu. Das ist Jonas' Schuh. Er war fünf.
t|In der Flutnacht wollte er zu den Lichtern am Waldrand. Ich hatte die Tür nicht abgeschlossen. Wir schließen hier nie ab.
|Sie streicht die Schleife glatt.
r|Weißt du jetzt, warum ich einzelne Sachen nicht wegwerfe? Irgendwo ist der andere.`, { fragment: 5 }),
  s('rosalie', 8, 'Drei Teller', `|Sonntagmittag, über dem Laden. Es riecht nach Zwiebelkuchen. Auf dem Tisch stehen drei Teller, wie immer. Und ein vierter.
f|Der dritte war zwanzig Jahre lang für jemanden, der nicht kam. Ich hab ihn jeden Tag abgewaschen, obwohl er sauber war.
gustav:r|Heute wird er schmutzig.
f|Und der vierte ist für dich. Den habe ich neu gekauft. Der hat noch gar nichts erlebt.
|Es wird sehr laut, sehr lange, und niemand räumt ab.`),
  s('gustav', 4, 'Bis zum Sonnenaufgang', `|Drei Uhr nachts. In der Bäckerei brennt Licht. Gustav nickt dir zu und schiebt dir eine Schürze hin.
|Ihr knetet. Niemand spricht. Der Teig atmet. Einmal schüttelt er den Kopf und zeigt dir, wie man die Kante einschlägt.
|Als die Sonne kommt, stehen achtzig Brötchen auf dem Tisch. Und eins.
r|Gut.
|Es ist das größte Lob, das in diesem Haus je vergeben wurde.`),
  s('gustav', 8, 'Etwas für ihn', `|Sonntag am Waldrand. Gustav legt das übrige Brötchen auf den Baumstumpf, wie jede Woche.
|Aber der Stumpf ist nicht leer. Darauf liegt eine Glasmurmel, blau mit einem kleinen Sturm darin.
u|Die …
t|Die hab ich ihm geschenkt. Zum fünften Geburtstag.
|Er setzt sich ins nasse Gras, zwei Meter groß und so leise wie immer. Zwischen den Bäumen bewegt sich ein Farn.`),
  s('gundula', 4, 'Ohne Absender', `u|Eine Postkarte! OHNE ABSENDER! An mich! In meinem eigenen Postamt!
r|„Danke, dass du immer klingelst.“ Wer schreibt so was? Ich habe schon elf Verdächtige. Du bist Nummer vier.
|Sie vergleicht Briefmarken, Tinte, Fingerabdrücke aus Marmelade. Dann schnieft sie sehr laut.
g|Sonst bringe ich die ja nur. Ich hab noch nie so eine gekriegt.`),
  s('gundula', 8, 'Die Handschrift', `|Auf dem Tisch liegt ein Lieferschein. Das große G mit dem Kringel. Das kennst du. Aus deinem Briefkasten, vom schlimmsten Regentag des Jahres.
r|Was guckst du so?
|Du legst den Mutmachbrief daneben.
g|… Das ist Zufall. Viele Leute haben Kringel.
t|Man sieht so viel, wenn man Briefe austrägt. Wer keine kriegt. Wer am Fenster steht. Da kann ich doch nicht einfach weiterradeln.
f|Wenn du das jemandem erzählst, erzähle ich allen von der Sache mit dem Huhn!`),
  s('amara', 4, 'Der freie Tag', `|Doktor Okoye sitzt auf der Bank vor der Praxis und sieht ihre Hände an.
r|Heute ist mein freier Tag. Der erste seit vier Jahren. Es ist jetzt neun Uhr zwölf.
u|Was macht man da?
|Ihr füttert Enten. Ihr werft Steine. Um elf schläft sie mit offenem Mund in der Sonne ein.
|Die Praxistasche bleibt den ganzen Tag zu. Kofi hat ein Schild darangehängt: „Mama ist außer Betrieb.“`),
  s('amara', 8, 'Zuhause', `|Abendessen in der Praxis. Es gibt Nusseintopf und drei Gespräche gleichzeitig.
nela:f|Können wir morgen nach Hause zum Strand?
kofi:v|Das heißt nicht „nach Hause zum Strand“. Wir WOHNEN ja hier. Der Strand ist bei zu Hause.
|Amara legt den Löffel hin.
t|Sie haben „zu Hause“ gesagt. Beide.
f|Adele hat elf Jahre lang jede Woche eine Anzeige geschaltet: „Ärztin gesucht. Es ist schön hier.“ Mehr stand da nicht. Es war die einzige, die nicht gelogen hat.`),
  s('kofi', 4, 'Expedition', `f|Achtung! Der Goldene Panzerkäfer! Ich verfolge ihn seit DREI WOCHEN! Er bewegt sich nie! Sehr schlau!
|Ihr kriecht durchs Gebüsch. Da blinkt er, rund, golden, mit vier Löchern in der Mitte.
u|Das ist … ein Knopf.
|Eine lange, wissenschaftliche Pause.
r|Dann ist es der erste Knopf, der sich drei Wochen lang als Käfer getarnt hat. Das schreibe ich auf.`),
  s('kofi', 8, 'Sonnentalensis', `|Kofi hat sein bestes Hemd an. Unter der Lupe sitzt ein kleiner grüner Käfer mit einem hellen Streifen.
r|Er steht in keinem Buch. Noor hat dreimal gesucht. Wenn man etwas entdeckt, darf man den Namen aussuchen.
g|Ich wollte ihn nach unserer alten Stadt nennen. Weil ich sie so vermisse. Das weiß aber keiner.
|Er schreibt langsam, mit Zunge zwischen den Zähnen: Carabus sonnentalensis.
f|Er wohnt ja hier. Ich auch.`),
  s('nela', 4, 'Der leere Stuhl', `|Teekränzchen auf dem Marktplatz. Fünf Stühle, vier Kuscheltiere und einer, auf dem nichts sitzt.
f|Das ist Murmel. Er nimmt zwei Stück Zucker.
|Du gibst zwei Stück Zucker in die kleine Tasse. Sie sind weg, bevor du den Löffel holst.
r|Er sagt, du kannst gut so tun, als ob du nicht guckst. Das ist ein Kompliment.`),
  s('nela', 8, 'Guten Abend, Steinmann', `|Nela sollte längst schlafen. Sie steht im Nachthemd vor dem Sockel am Markt.
f|Guten Abend! Du hast heute eine andere Nase.
lior:u|Ich … guten Abend. Du kannst mich sehen?
r|Tagsüber auch. Du hast nur nie zurückgewinkt.
|Lior geht in die Hocke. Sehr langsam hebt er die Hand und winkt.
lior:f|Entschuldige die Verspätung.`),
  s('traudl', 4, 'Duell der Suppen', `v|Heute wird gekocht! Du gegen mich! Dasselbe Rezept: Mamas Lauchsuppe!
|Ihr kocht. Sie wirft, sie flucht, sie singt. Dann probiert sie ihre. Dann deine. Dann noch mal ihre.
t|Beide falsch.
g|Weißt du, ich rate. Seit zwanzig Jahren. Mamas Buch ist in der Flut weggeschwommen, und keiner hat es gemerkt, weil ich so laut serviere.
f|Deine ist aber näher dran. Ein Hauch. VERRATE ES NIEMANDEM.`),
  s('traudl', 8, 'Seite 42', `|Im Schlick am Hafen steckt Papier, eingeschlagen in Wachstuch. Fettflecken. Eine runde, energische Schrift.
u|Gib her. Gib … das ist Mama. Das ist MAMAS SCHRIFT.
t|„Lauchsuppe. Man nehme, was da ist. Den Rest rate man.“
|Es ist lange still. Dann lacht Traudl, dass die Gläser klirren.
f|Sie hat AUCH geraten! Die ganze Zeit! Zwanzig Jahre lang hab ich es RICHTIG GEMACHT!`),
  s('egon', 4, 'Den Berg abhören', `r|Hand flach auf den Fels. Nicht drücken. Zuhören.
|Erst ist da nichts. Dann, ganz tief, ein Knacken. Und noch eins.
r|Der redet mit sich selbst. Wenn er aufhört, gehst du raus. Sofort. Nicht erst den Eimer holen.
t|Mein bester Freund hatte den Turm unten am Meer. Er hat auch immer zugehört. In der Flutnacht ist er an mir vorbeigerannt, Richtung Wald. „Ein Kind“, hat er gerufen. Dann ging das Licht aus.
t|Ich hab den Eimer geholt.`, { fragment: 6 }),
  s('egon', 8, 'Bis acht Uhr', `|Mittwoch. Egon sitzt am Schachbrett vor der Steinfigur. Um fünf geht er sonst. Heute bleibt er sitzen.
r|Der Springer steht jeden Donnerstag woanders. Wind schlägt keine Springer.
|Sechs Uhr. Sieben. Die Schatten werden lang. Um acht atmet jemand über ihm ein.
lior:g|Du hast den Turm vergessen, Egon. Links.
|Egon dreht sich nicht um. Seine Schultern zittern.
t|… Hab ich nicht. Hab ich dir gelassen.
|Du gehst. Auf dem Markt sitzen zwei alte Freunde, einer siebzig, einer achtundzwanzig, und streiten über einen Bauern.`),
];
export const sceneById = new Map(SCENES.map((x) => [x.id, x]));
