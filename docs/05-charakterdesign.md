# Charakterdesign: Analyse, System, Muster

Stand 30.12.2026. Ganzkörperfigur, Ansichten und Laufanimationen sind bestätigt, als Porträt ist Variante B gewählt. Levke ist damit die verbindliche Vorlage für alle 20 Bewohner, die Spielfigur und die Elfen. Alle 20 Bewohner sind gezeichnet. Alle 20 haben auch ihre sechs Ausdrücke. Auch die Mimik ist abgenommen.

![Mustercharakter Levke](bilder/muster-levke.png)

## 1. Warum die bisherigen Figuren nicht funktionieren

| Problem | Ursache |
|---|---|
| Gesichter wirken austauschbar | Fünf Gesichtsformen, aber überall dieselben fünf Augenstempel, dieselbe Nase und dieselbe Position für Augen und Mund |
| Haare wirken wie Helme | Eine große Fläche mit wenigen Glanzlinien statt einzelner Strähnen |
| Schatten wirken zufällig | Licht wurde automatisch aus dem Umriss berechnet, nicht dem Gesicht entsprechend gesetzt |
| Farben wirken stumpf | Farbstufen wurden aus einer Grundfarbe errechnet, dunkle Töne wurden grau |
| Spielfiguren sind unförmig | Der Kopf war ein verkleinertes Porträt. Dabei zerfallen Details, und er war zu groß für den Körper |
| Porträt und Figur passen nicht genau | Kopf und Kleidung kamen aus verschiedenen Zeichnungen |

**Stand der Einbindung:** Im alten Spiel zeichnet ein 3D-Generator die Figuren und 64 × 64 große Porträts. Das neue Spiel hat noch kein Programmgerüst (Phase 3). Bisher sind die neuen Figuren also Grafikdateien und nicht in ein Spiel eingebaut.

## 2. Designsystem

| Bereich | Regel |
|---|---|
| Porträt | 96 × 96 Pixel, Kopf bis Brust. Der Blick geht nach vorn, eine leichte Drehung ist erlaubt, wenn sie zum Charakter passt |
| Gesicht | Nase, Mund und Kinn liegen auf einer Achse. Ein geschlossener Mund ist höchstens so breit wie der Abstand der Pupillen, ein Lachen reicht knapp darüber hinaus. Die Nase hat eine Schattenseite und Nasenflügel |
| Augen | natürlich klein, weinrotes Oberlid nur einen Pixel dick, zartes Unterlid, drei Iristöne, kein Glanzpunkt. Form je Person eigen |
| Schattierung | klar abgegrenzte Farbflächen, keine weichen Verläufe und kein Raster |
| Persönlichkeit | mindestens zwei Eigenheiten im Gesicht, bei Levke das offene Lachen und die geröteten Wangen mit Sommersprossen |
| Ganzkörperfigur | im Spiel 24 × 36 Pixel, Fuß in Reihe 34, gezeichnet in `figuren/grob/`. Die frühere feine Fassung (48 × 72) liegt unverändert in `figuren/assets/`, von ihr nutzt das Spiel nur noch Porträts und Ausdrücke |
| Körperbau | runde Glieder mit Schulter, Ellbogen, Hüfte, Knie und Knöchel. Keine Rechtecke |
| Ansichten | alle vier entstehen aus derselben Pose, nichts wird gespiegelt. Zopf, Schleife und Lappen bleiben auf ihrer Seite |
| Vergrößerung | nur ganzzahlig (2-, 3-, 4-fach), sonst werden die Pixel ungleich |
| Proportion Erwachsene | gut zweieinhalb Köpfe hoch, eine Kachel breit, zwei Kacheln hoch |
| Proportion Kinder | rund zwei Köpfe hoch, größere Augen, weichere Wangen, kein Kinnschatten |
| Proportion Ältere | schmalere oder gebeugte Schultern, Falten als Farbfläche, schwerere Lider |
| Farben | feste Handpalette mit fünf bis sechs Stufen je Material. Schatten gehen ins Weinrote oder Violette, Lichter ins Warme |
| Konturen | dunkelster Ton des Materials, nie Schwarz. An Lichtkanten eine Stufe heller |
| Licht | immer von links oben |
| Haare | große Locken mit Grundton, einer Schattenkante und schmalem Glanz, dazu wenige Haarlinien |
| Kleidung | höchstens drei Hauptfarben und ein Akzent, der in Porträt und Figur vorkommt |

### Animationen

| Bewegung | Bilder | Stand bei Levke |
|---|---|---|
| Stehen in 4 Richtungen | 1, dazu Blinzeln | fertig |
| Laufen in 4 Richtungen | je 8, 90 ms pro Bild | fertig |
| Interaktion: Geben, Reden | je 2 bis 4 | offen |
| Berufsbewegung, bei Levke Hämmern | 4 | offen |
| Sechs Gesichtsausdrücke im Porträt | je 1 | fertig |

So ist der Schritt aufgebaut: Ferse setzt auf, Gewicht kommt aufs Bein, das andere Knie zieht durch, der Fuß stößt sich ab. Die Arme schwingen gegengleich. Der Körper hebt und senkt sich dabei um einen Pixel und schwingt leicht in Hüfte und Schultern, Zopf, Haarspitzen, Schleife und Lappen schwingen verzögert nach.

`figuren/pruefen.mjs` kontrolliert jedes Bild: Rand frei, Füße am Boden, deutliche Unterschiede zwischen den Bildern, nur Palettenfarben, Arme gegengleich.

## 3. Levke

Sonnenblondes Haar mit dickem Seitenzopf, korallrotes Haartuch, Sommersprossen, Perlenohrring (in der Seitenansicht zu sehen), marineblauer Strickpullover mit hochgekrempelten Ärmeln, gelbe Latzhose aus Ölzeug, korallrote Gummistiefel, heller Lappen in der Gesäßtasche. Im Stehen stemmt sie eine Hand in die Hüfte. Das Tuch ersetzt die gelbe Mütze, damit die Haare sichtbar sind. Name, Beruf und Charakter bleiben gleich.

![Levke im Dorf](bilder/levke-im-dorf.png)

## 4. Erste Gruppe: Tarek, Ines, Jaro und Noor

![Erste Gruppe](bilder/muster-gruppe-1.png)

| Person | Gesicht | Statur und Haltung | Daran erkennt man sie klein |
|---|---|---|---|
| [Tarek](bilder/muster-tarek.png) | breit, kurzer Bart, schwere Lider, sanfter Mund | normal groß, Arme locker | runde Locken, mintgrüner Schal, weißer Kittel, Kätzchen |
| [Ines](bilder/muster-ines.png) | kantig, schmale graue Augen, eine Braue hoch, fast kein Lächeln | groß, breite Schultern, kräftige Arme, breiter Stand | hoher Pferdeschwanz, Lederschürze |
| [Jaro](bilder/muster-jaro.png) | lang und schmal, große Nase, breites Grinsen | groß und dünn, eine Hand an der Brusttasche | orange Strubbelhaare, grüne Latzhose, kurze Hosenbeine |
| [Noor](bilder/muster-noor.png) | herzförmig, breite Nase, volle Lippen, eine Braue hoch | klein, Buch im Arm, auch beim Laufen | zwei Haarknoten, Brille, langer Mantel |

Alle vier haben dieselben Bilder wie Levke: Porträt, Stehen und Blinzeln in vier Ansichten, Laufen in vier Richtungen mit je 8 Bildern. Ausdrücke, Interaktionen und Berufsbewegungen fehlen noch.

## 5. Zweite Gruppe: Valentin, Lior, Juna, Eska und Fenn

![Zweite Gruppe](bilder/muster-gruppe-2.png)

| Person | Gesicht | Statur und Haltung | Daran erkennt man sie klein |
|---|---|---|---|
| [Valentin](bilder/muster-valentin.png) | lang, eine Braue weit oben, gezwirbelter Schnurrbart | groß, eine Hand zur großen Geste erhoben | weiße Strähne, Frack mit Schößen |
| [Lior](bilder/muster-lior.png) | schmal, steingraue Haut, ruhiges Lächeln | groß und aufrecht, Stab in der rechten Hand | langes Silberhaar, leuchtende Laterne |
| [Juna](bilder/muster-juna.png) | Jaros Nase, Augen und Sommersprossen, ernster Mund | mittelgroß, eine Hand am Riemen | zwei rote Zöpfe, Kartenrollen |
| [Eska](bilder/muster-eska.png) | klein und spitz, große staunende Augen, Raureif auf den Wimpern | zierlich, Hände vor der Brust | eisweißes Haar, roter Schal |
| [Fenn](bilder/muster-fenn.png) | breit, kräftige Brauen, Zahnlücke | locker, Arme offen | wildes Haar mit Blütenkranz, nackte Füße |

Fenns Kranz gibt es bisher nur für den Frühling, die drei anderen Jahreszeiten fehlen noch. Seitenmerkmale liegen in Porträt und allen Ansichten auf derselben Körperseite.

## 6. Dritte Gruppe: Adele, Henk, Rosalie, Gustav und Gundula

![Dritte Gruppe](bilder/muster-gruppe-3.png)

| Person | Gesicht | Statur und Haltung | Daran erkennt man sie klein |
|---|---|---|---|
| [Adele](bilder/muster-adele.png) | schmal, Stirnfalten, eine Braue hochgezogen | schlank und aufrecht, eine Hand in der Hüfte | Haarknoten, roter Blazer, grüne Gummistiefel |
| [Henk](bilder/muster-henk.png) | rote Wangen, kräftige Nase, Levkes Augen | breit, Hände in den Hüften | Rauschebart, Kapitänsmütze, Pfeife |
| [Rosalie](bilder/muster-rosalie.png) | rund, Lachfalten, Fenns Augen und Zahnlücke | klein und rundlich, Hände vor der Schürze | Bob mit rotem Band, gelbe Schürze |
| [Gustav](bilder/muster-gustav.png) | breit, schwere Lider, Bartschatten, Schnauzer | groß und schwer, Brötchen in der rechten Hand | hohe Bäckermütze, lange weiße Schürze |
| [Gundula](bilder/muster-gundula.png) | spitze Nase, offener Mund, veilchenblaue Augen | drahtig, Hand zum Flüstern erhoben | Lockenkopf, blaue Uniform, kurze Hose |

**Alter zeichnen:** Falten sind schmale Farbflächen im nächsten Hautton, nie dunkle Linien. Leichte Falten an Augen und Mund ab etwa 45, dazu Stirnfalten ab etwa 60. Das Alter zeigt sich außerdem an Statur, Haltung und Haaren.

**Verwandtschaft:** Verwandte teilen ein bis zwei Merkmale, zum Beispiel Augenfarbe oder Zahnlücke, nie das ganze Gesicht.

## 7. Vierte Gruppe: Amara, Kofi, Nela, Traudl und Egon

![Vierte Gruppe](bilder/muster-gruppe-4.png)

| Person | Gesicht | Statur und Haltung | Daran erkennt man sie klein |
|---|---|---|---|
| [Amara](bilder/muster-amara.png) | ruhiger Blick, geschlossenes Lächeln, Lachfalten | aufrecht, Arzttasche in der linken Hand | lange Flechtzöpfe, rotes Haartuch, weißer Kittel |
| [Kofi](bilder/muster-kofi.png) | rund, hochgezogene Brauen, breites Grinsen | Kind, 10 Jahre | großer grüner Rucksack, Lupe |
| [Nela](bilder/muster-nela.png) | rund, Blick zur Seite, verschmitzter Mund | Kind, 7 Jahre, kleinste Figur | zwei Zöpfe mit Gänseblümchen, pinke Latzhose |
| [Traudl](bilder/muster-traudl.png) | breit, rote Wangen, großes Lachen | kräftig, Hände in den Hüften | blonder Zopfkranz, rote Schürze |
| [Egon](bilder/muster-egon.png) | schmale Augen, Narbe, tiefe Falten | leicht gebeugt, Kopf vorgeschoben | Hut mit Grubenlampe, gebundener Bart |

**Kinder zeichnen:** Beine, Arme und Rumpf sind deutlich kürzer, der Kopf bleibt fast so groß wie bei Erwachsenen. Das Gesicht ist runder, mit kleiner Nase und etwas höheren Augen, ohne Falten. Im Porträt sitzen Kinder tiefer im Bild und haben schmale Schultern.

![Alle 20 Bewohner](bilder/muster-alle.png)

## 8. Mimik

Levke ist die Vorlage für alle.

![Levkes Ausdrücke](bilder/muster-levke-mimik.png)

| Ausdruck | Brauen | Augen | Mund |
|---|---|---|---|
| Freude | locker | offen | offenes Lachen (gewähltes Porträt) |
| Ruhig | eine etwas höher | offen | geschlossen, ein Winkel höher |
| Traurig | innen hoch, außen tief | Oberlid schwer, feuchter Rand | schmal, Winkel nach unten |
| Verärgert | innen tief, Falte dazwischen | von oben zugekniffen | gerade zusammengepresst |
| Überrascht | hoch | etwas höher, Weiß über der Iris | klein und rund offen |
| Verlegen | weich gehoben | Lid halb zu, Blick zur Seite | leises Lächeln, dazu kräftigeres Wangenrot |

Regeln für alle Bewohner:

- Nur Brauen, Augen, Mund, Wangenrot und kleine Falten ändern sich. Kopf, Nase, Haare und Kleidung bleiben pixelgleich, damit im Dialog nichts springt. Auch der Umriss bleibt gleich, das wird mitgeprüft.
- Bei Überraschung wird das Auge höchstens einen Pixel höher, die Iris bleibt gleich groß.
- Mundwinkel wandern höchstens ein bis zwei Pixel. Keine Tränen, Schweißtropfen oder Wangenstriche.
- Jeder Ausdruck passt zur Person: Jeder hat dieselben sechs, aber nicht jeder zeigt sie gleich stark.

### Erste Gruppe

![Mimik der ersten Gruppe](bilder/muster-mimik-gruppe-1.png)

| Person | Fertiges Porträt zählt als | So zeigt die Person Gefühle |
|---|---|---|
| [Tarek](bilder/muster-tarek-mimik.png) | Ruhig | sanft und müde, vor allem über die kräftigen Brauen, Ärger wirkt enttäuscht |
| [Ines](bilder/muster-ines-mimik.png) | Ruhig | sparsam, kleine Bewegungen, nur Lachen und Ärger sind deutlich |
| [Jaro](bilder/muster-jaro-mimik.png) | Freude | am stärksten von allen, großer Mund, weite Augen |
| [Noor](bilder/muster-noor-mimik.png) | Ruhig | eine Braue spricht mit, die Brille liegt immer über den Augen |

### Zweite Gruppe

![Mimik der zweiten Gruppe](bilder/muster-mimik-gruppe-2.png)

| Person | Fertiges Porträt zählt als | So zeigt die Person Gefühle |
|---|---|---|
| [Valentin](bilder/muster-valentin-mimik.png) | Freude | theatralisch über die hohe Braue, nur die Traurigkeit ist still |
| [Lior](bilder/muster-lior-mimik.png) | Ruhig | höflich und leise, das Wangenrot bleibt steingrau getönt |
| [Juna](bilder/muster-juna-mimik.png) | Ruhig | seltenes, kleines Lächeln, klarer Ärger, der Tintenfleck bleibt |
| [Eska](bilder/muster-eska-mimik.png) | Freude | staunend, große Augen, der Raureif liegt auf dem Lid |
| [Fenn](bilder/muster-fenn-mimik.png) | Freude | offen und ungeschützt, die Zahnlücke bleibt sichtbar |

### Dritte Gruppe

![Mimik der dritten Gruppe](bilder/muster-mimik-gruppe-3.png)

| Person | Fertiges Porträt zählt als | So zeigt die Person Gefühle |
|---|---|---|
| [Adele](bilder/muster-adele-mimik.png) | Ruhig | beherrscht, die strengen Brauen führen |
| [Henk](bilder/muster-henk-mimik.png) | Ruhig | über Brauen und Augen, der Bart verdeckt fast den ganzen Mund, die Pfeife bleibt |
| [Rosalie](bilder/muster-rosalie-mimik.png) | Freude | herzlich und offen, Zahnlücke wie bei Fenn |
| [Gustav](bilder/muster-gustav-mimik.png) | Ruhig | winzige Bewegungen unter schweren Lidern, das Mehl wandert mit den Brauen |
| [Gundula](bilder/muster-gundula-mimik.png) | Freude | laut und lebhaft, vor allem über den Mund |

Ausnahme bei Gustav: Weil seine Lider sonst fast geschlossen sind, geht das Auge bei Überraschung weiter auf als bei den anderen.

### Letzte Gruppe

![Mimik der letzten Gruppe](bilder/muster-mimik-gruppe-4.png)

| Person | Fertiges Porträt zählt als | So zeigt die Person Gefühle |
|---|---|---|
| [Amara](bilder/muster-amara-mimik.png) | Ruhig | gelassen und wissend, die hohe Braue kommentiert alles |
| [Kofi](bilder/muster-kofi-mimik.png) | Freude | Kindergesicht mit großen Augen, alles sofort sichtbar |
| [Nela](bilder/muster-nela-mimik.png) | Ruhig | schaut in jedem Ausdruck knapp an dir vorbei, dorthin, wo der Elf steht |
| [Traudl](bilder/muster-traudl-mimik.png) | Freude | laut und großzügig, großer Mund, hohe Braue wie Valentin |
| [Egon](bilder/muster-egon-mimik.png) | Ruhig | brummig, die Augen fast zu, die Narbe bleibt an ihrem Platz |

## 9. Nächste Schritte

1. Interaktion und Berufsbewegungen ergänzen, dazu Fenns Kränze für Sommer, Herbst und Winter und Gundulas Fahrrad.
2. In das Spiel einbauen. Seit Phase 3 erscheinen Porträts und Mimik bei der Anmeldung, auf der Farmseite und im Kalender. Dialogsystem und Spielwelt folgen.

**Falls die Qualität nicht reicht:** Die festen Maße, Paletten und Bodenlinien oben dienen auch als Vorgabe für externe Grafiken, von Hand gezeichnet oder generiert.

Quellen: `figuren/pinsel.mjs` (Zeichentechnik), `figuren/skelett.mjs` (Gelenke und Laufzyklus), `figuren/levke.mjs` (Levkes Figur und Palette), `figuren/levke-portraets.mjs` (Porträts, gewählt ist B), `figuren/assets/` (Rohdateien fürs Spiel), `figuren/musterblatt.mjs` (Musterblatt), `figuren/koerper.mjs` und `figuren/blatt.mjs` (gemeinsame Bausteine für Figuren und Porträts), `figuren/tarek.mjs`, `ines.mjs`, `jaro.mjs`, `noor.mjs`, `valentin.mjs`, `lior.mjs`, `juna.mjs`, `eska.mjs`, `fenn.mjs`, `adele.mjs`, `henk.mjs`, `rosalie.mjs`, `gustav.mjs`, `gundula.mjs`, `amara.mjs`, `kofi.mjs`, `nela.mjs`, `traudl.mjs`, `egon.mjs` (je eine Person), `figuren/namen.mjs` (Gruppen), `figuren/pruefen-gruppe.mjs` (Prüfung), `figuren/musterblatt-gruppe.mjs` (Musterblätter), `figuren/uebersicht.mjs` (alle zusammen), `figuren/mimik.mjs` (Technik der Ausdrücke), `figuren/levke-mimik.mjs`, `tarek-mimik.mjs`, `ines-mimik.mjs`, `jaro-mimik.mjs`, `noor-mimik.mjs`, `valentin-mimik.mjs`, `lior-mimik.mjs`, `juna-mimik.mjs`, `eska-mimik.mjs`, `fenn-mimik.mjs`, `adele-mimik.mjs`, `henk-mimik.mjs`, `rosalie-mimik.mjs`, `gustav-mimik.mjs`, `gundula-mimik.mjs`, `amara-mimik.mjs`, `kofi-mimik.mjs`, `nela-mimik.mjs`, `traudl-mimik.mjs`, `egon-mimik.mjs` (je eine Person), `figuren/musterblatt-mimik.mjs` (Musterblätter und Prüfung).
