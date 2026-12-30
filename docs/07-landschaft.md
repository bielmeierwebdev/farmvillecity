# Landschaft und Häuser

Stand 30.12.2026. Die Landschaft ist im 16er-Raster gezeichnet, nach dem Vergleich mit den Farmkarten im Stardew-Valley-Wiki überarbeitet und im Spiel eingebaut. Deine Freigabe steht noch aus.

![Hof](bilder/muster-hof.png)

[Mit bewegtem Wasser](bilder/muster-hof-bewegt.png)

Das Bild ist das Schaubild aus dem Entwurf. Die Karte im Spiel ist größer und anders angeordnet.

## Regeln

| Bereich | Regel |
|---|---|
| Kachel | 16 × 16 Pixel, im Spiel vierfach vergrößert. Figuren werden zweifach vergrößert, ihre Pixel sind also halb so groß |
| Farben | kräftig und warm: gelbgrünes Gras, goldorange Erde, orangebraunes Holz. Alle stehen in `landschaft/farben.mjs` |
| Umrisse | ein Pixel, fast schwarz, im Laub blaugrün, am Holz weinrot |
| Laub | eiförmige Kronen aus hängenden Blättern, oben hell, unten fast schwarz. Fichten haben hängende Wedel |
| Licht | von links oben, Schatten fallen nach rechts unten und sind eigene Bilder |
| Hofboden | goldene Erde. Gras wächst nur am Rand, ums Haus und in hohen Inseln |
| Rahmen | Der Hof liegt tiefer als der Wald: oben eine Felswand mit Treppe, sonst schmale Kanten |
| Dichte | Zu Beginn ist der Hof verwildert, mit Kraut, Ästen, Steinen, Stümpfen und Bäumen. Die Wege bleiben frei |
| Türen | 35 Pixel an der Haustür, 36 am Stalltor. Alle Bewohner passen durch |
| Motive | eigene Entwürfe. Stardew Valley ist Stilvorbild, nichts wird kopiert |

## Was es gibt

| Teil | Umfang |
|---|---|
| Boden | Gras in drei Helligkeiten, Hoferde, Steinplatten |
| Wasser | oben eine Kante aus orangem und grauem Fels, unten flacher Sand, dazu dunkle Tiefe und Seerosen. Vier Bilder zu je 260 ms |
| Fels | Wand mit Enden, Seitenkanten, Kante unten, Holztreppe |
| Acker | trocken und nass mit je 16 Verbindungen, Dünger, Pflanzmulde |
| Zaun | 16 Verbindungen, vier Pfostenarten. Tor zu und offen, nur in waagerechten Zäunen |
| Bäume | Eiche, Birke, Fichte, blühender Apfelbaum, Blütenkirsche, je zwei Wuchsformen |
| Kleinkram | drei Büsche, Löwenzahn, Brennnessel, Klee, Grasbüschel, hohes Gras, zwei Äste, Stein, Geröll, Findling, Stumpf, Baumstamm, drei Blumen, eine Beispielpflanze |
| Weitere Böden | Sand, Bergboden, Moor, Zauberhain, Dickicht, Holzstege, Minenboden |
| Gebäude | Bauernhaus, Ställe, Dorfhäuser, Werkstätten, Stadtprojekte |
| Pflanzen | 42 Sorten mit Wachstumsstufen, 8 Obstbäume |
| Übriges | 10 Tierarten samt Jungtieren, 8 Arten Wildtiere, Hund, Katze, Pferd, Elfen, 12 Gegner, Möbel, Symbole, Festschmuck |
| Jahreszeiten | alle vier, umgefärbt aus denselben Programmen. Welche, sagt die Variable `JAHR` |

## Technik

Boden liegt auf den Ecken der Kacheln: 16 Formen reichen für jeden Verlauf, die Muster wiederholen sich nach 4 Kacheln. Acker und Zaun rechnen Feld für Feld.

| Datei in `landschaft/` | Aufgabe |
|---|---|
| `boden.mjs`, `fels.mjs`, `acker.mjs`, `zaun.mjs`, `pflanzen.mjs`, `bauteile.mjs`, `haus.mjs`, `stall.mjs` | zeichnen die Teile |
| `szene.mjs`, `hof.mjs` | setzen das Schaubild zusammen |
| `gebaeude.mjs`, `geraete.mjs`, `raum.mjs` (Mine), `nutzpflanzen.mjs`, `tiere.mjs`, `jungtiere.mjs`, `wildtiere.mjs`, `symbole.mjs` | zeichnen Dorf, Werkstätten, Innenräume, Pflanzen, Tiere und Symbole |
| `ausgeben.mjs` | schreibt Vorschaubilder des Frühlings nach `assets`. Das Spiel baut seine Blätter mit `tools/assets` direkt aus den Programmen |
| `pruefen.mjs` | prüft Nähte, Farben, Ränder, Türhöhen und ob die Dateien aktuell sind |
| `alt/` | frühere Fassungen, nur zum Nachschlagen |

## Noch nicht gezeichnet

Windbewegung der Bäume und Tore in senkrechten Zäunen.

## Innenräume

Seit dem 30.12.2026 neu, Richtschnur ist Stardew Valley. Die Möbel sind selbst gezeichnet.

| Datei | Aufgabe |
|---|---|
| `packages/content/src/rooms.ts` | Grundriss als Zeichenkarte, Einrichtung, Plätze der Bewohner, Kinderbetten |
| `landschaft/zimmer.mjs` | Böden, Tapeten, Täfelungen, Holzarten |
| `landschaft/moebel.mjs` | Wohnmöbel, Küche, Pflanzen, Teppiche, Kleinigkeiten auf Tischen |
| `landschaft/einrichtung.mjs` | Läden, Werkstätten, Ställe, Hafen, Turm und Elfenbaum |
| `landschaft/raumbild.mjs` | setzt Boden, Wände, Holzrahmen, Wandstücke und Schatten zu einem Bild zusammen |

Ein Möbel heißt wie seine Beschreibung, zum Beispiel `bett/nuss/3c74c0/karo`. Nur was in einem Raum steht, landet in `raeume.png`. Übereinander liegende Zimmer brauchen vier Reihen Abstand. `packages/rules/test/raeume.test.ts` prüft Laufwege, Doppelbelegung und Plätze. Fenster, Lampen und Feuer leuchten im Spiel je nach Tageszeit.

### Einrichten im eigenen Haus

Im Wohnhaus (`haus`, `haus2`, `haus3`) sind nur Boden, Wände, Fenster und Fußmatte fest gezeichnet. Teppiche, Wandstücke, Möbel und ihre Schatten setzt das Spiel einzeln zusammen, damit man sie umstellen kann.

| Datei | Aufgabe |
|---|---|
| `packages/content/src/home.ts` | Welche Stücke beweglich sind, Namen, Maße, Drehrichtungen, Grundausstattung |
| `packages/rules/src/home.ts` | Regeln: Platz frei, Haustür und Bett erreichbar, Kinderbetten; Befehle `furnMove`, `furnStore`, `furnPlace` |
| `apps/client/src/game/furnish.ts` | Greifen, Ziehen, Drehen, Einlagern |
| `apps/client/src/ui/Furnish.tsx` | Leiste mit Möbellager |

Der Spielstand (Version 5) merkt sich unter `farm.home` nur Räume, in denen etwas verändert wurde. Beim Hausausbau wandern die alten Möbel ins Lager. Drehen lassen sich nur Stühle und seitliche Sessel, weil es von den übrigen Möbeln nur die Vorderansicht gibt. Neue Möbel zu kaufen gibt es noch nicht.

### Wege, Zäune und Tore zum Selbstverlegen

Fünf Wegarten (Trittstein, Kies, Holzdielen, Kopfsteinpflaster, Ziegel) und vier Begrenzungen (Holzzaun, Steinmauer, Eisenzaun, Gartentor). Gezeichnet in `landschaft/wege.mjs` und `landschaft/zaun.mjs`, Liste in `packages/content/src/wege.ts`.

- **Form nach Nachbarn:** Jeder Weg hat 47 Bilder und schließt nur an die eigene Art an. Zäune, Mauern und Tore schließen aneinander an. Die Auswahl trifft `laid` in `apps/client/src/game/objects.ts`.
- **Verlegen durch Ziehen:** `stroke` in `apps/client/src/game/scene.ts`, Befehle `lay`, `lift` und `swingGate` in `packages/rules/src/farm.ts`. Eine Wegart ersetzt eine andere, das alte Stück kommt zurück in den Rucksack.
- **Tor:** `n: 1` am Gegenstand heißt offen. Ein geschlossenes Tor sperrt auch für Bewohner und Tiere.
