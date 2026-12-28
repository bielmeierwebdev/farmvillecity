# 19 Farmalltag: Ecken freiräumen, Werkzeuge verbessern

Vierter Schritt des Umbaus, erster Teil.

## Bedienung
- **Wilde Ecken:** Am Rand der Farm wuchern Unkraut, Dornen, Äste, Baumstümpfe, Geröll, umgestürzte Bäume und große Felsen. Mit der Hand antippen genügt, das passende Werkzeug nimmt die Figur selbst. Das bringt Futter, Waldbeeren, Holz, Stein, etwas Erz und Erfahrung.
- Jede Farm verwildert genau einmal, auch bestehende. Rund um alles Gebaute und Bepflanzte bleibt Platz, eingezäunte Flächen bleiben frei. Neues Land kommt verwildert dazu. Was weg ist, wächst nicht nach.
- Umgestürzte Bäume brauchen eine Axt aus Kupfer, große Felsen eine Spitzhacke aus Kupfer.
- **Werkzeuge:** Hacke, Gießkanne, Sichel, Axt und Spitzhacke gibt es in Eisen, Kupfer, Stahl und Gold. Verbessert wird in der Schmiede (Tür anklicken) oder im Gespräch mit Oskar.

| Stufe | Preis | ab Stufe | Hacke | Kanne | Sichel | Axt, Spitzhacke |
| --- | --- | --- | --- | --- | --- | --- |
| Kupfer | 200 Münzen, 8 Holz, 8 Stein | 2 | 2×2 | 2×2 | 3×3 | 1 mehr |
| Stahl | 1200 Münzen, 25 Holz, 25 Stein, 6 Erz | 6 | 3×3 | 3×3 | 5×5 | 2 mehr |
| Gold | 4500 Münzen, 60 Holz, 60 Stein, 20 Erz | 10 | 3×3, gleich nass | 5×5, doppelt so lange nass | 5×5, jede dritte Pflanze 1 mehr | 3 mehr, ein Schlag |

- Über der Werkzeugleiste lässt sich die Breite wählen. Beim Ziehen legen sich die Flächen nebeneinander.
- Axt und Spitzhacke bringen auch im Wald, im Steinbruch und am Strand mehr. Die Sichel mäht ab Kupfer Unkraut im Umkreis mit.

## Technik
- `packages/shared/src/wild.ts`: Arten, Erträge und `overgrow`. `life.wild` zählt, wie viele Landstücke schon verwildert sind. `Game.load` und das Erstellen der Farm rufen es auf, ebenso `expand` für neues Land. Wildwuchs sind normale Objekte der Kategorie `wild`, eine Migration war nicht nötig.
- `packages/shared/src/tools.ts`: Stufen, Flächen und Preise. Der Client schickt bei `till`, `water`, `harvest` und `cut` die gewünschte Breite `size`, der Server lehnt alles über der eigenen Stufe ab. Ohne `size` bleibt es bei einem Feld, so arbeiten die Wichtel weiter wie bisher.
- `upgradeTool` geht nur neben der Schmiede oder im Gespräch mit Oskar. Das prüft `world.ts`.
- Modelle: `tools/assets/src/models/wild.ts` (Bildblatt `land.png`), Werkzeugsymbole je Stufe in `icons.ts`. Die eigene Figur hält das Werkzeug in der Farbe seiner Stufe.

## Danach
Bäume, Äste und Steine auch in Wald, Steinbruch und den anderen Gebieten frei hacken (gewünscht am 28.12.2026), dann Sprinkler und tiefere Freundschaften bis zur Hochzeit.
