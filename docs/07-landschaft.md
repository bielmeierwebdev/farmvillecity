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
| `gebaeude.mjs`, `geraete.mjs`, `raum.mjs`, `nutzpflanzen.mjs`, `tiere.mjs`, `jungtiere.mjs`, `wildtiere.mjs`, `symbole.mjs` | zeichnen Dorf, Werkstätten, Innenräume, Pflanzen, Tiere und Symbole |
| `ausgeben.mjs` | schreibt Vorschaubilder des Frühlings nach `assets`. Das Spiel baut seine Blätter mit `tools/assets` direkt aus den Programmen |
| `pruefen.mjs` | prüft Nähte, Farben, Ränder, Türhöhen und ob die Dateien aktuell sind |
| `alt/` | frühere Fassungen, nur zum Nachschlagen |

## Noch nicht gezeichnet

Windbewegung der Bäume und Tore in senkrechten Zäunen.
