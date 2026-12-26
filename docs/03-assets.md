# Grafiksystem

Alle Grafiken entstehen aus einem Generator (`npm run assets`). Er tastet 3D-Formen Pixel für Pixel in
2:1-Isometrie ab. Dadurch haben alle Sprites dasselbe Licht, dieselben Farbrampen und dieselbe Kontur.

- **Kachel:** 64 x 32 px, x-Achse nach rechts unten, y-Achse nach links unten
- **Licht:** von links oben, sechs Helligkeitsstufen je Farbe, Schatten kühl und Lichter warm
- **Kontur:** dunkelste Stufe des jeweiligen Materials, kein Schwarz
- **Schatten:** eigene Sprites auf Bodenebene

## Bestand Phase 1
| Gruppe | Inhalt |
|---|---|
| Boden | nahtloses Gras je Jahreszeit, Erd-/Stein-/Ziegelwege mit 16 Übergängen, Acker trocken/nass, Teich animiert |
| Gebäude | Farmhaus, Scheune, Hofladen |
| Pflanzen | 7 Sorten x 5 Stadien x 2 Windphasen |
| Natur | Eiche, Apfelbaum, Birke, Tanne je Jahreszeit; Büsche, Steine, Blumen |
| Dekoration | Zaun (16 Verbindungen), Bank, Laterne, Brunnen, Briefkasten, Vogelscheuche u. a. |
| Avatar | 8 Richtungen; Stehen, Laufen, Hacken, Gießen, Ernten, Winken, Sitzen |
| Oberfläche | Symbole aus demselben Renderer, Holz- und Papierrahmen |

## Avatar-Schichten
Jedes Kleidungsstück ist ein eigenes Sheet, das Farbfach (R), Helligkeit (G) und Tiefe (B) speichert.
Der Client setzt die Schichten per Tiefenvergleich zusammen und färbt sie ein. Neue Kleidung braucht nur ein
weiteres Modell und passt automatisch zu allen Richtungen und Bewegungen. NPCs nutzen dasselbe System.

## Mimik

Jede Mimik ist eine eigene Avatar-Schicht: `face_smile`, `face_neutral`, `face_laugh` (mit Zähnen), `face_sad` (mit Tränen), `face_surprised`. Der Grundausdruck gehört zum Avatar (`avatar.face`) und wird im Kleiderschrank gewählt. Vorübergehende Gefühle setzt der Client über `AvatarSprite.feel(face, ms)`: Lachen bei Ernte und Winken, traurig, wenn eine Aktion abgelehnt wird, überrascht beim Stufenaufstieg, frei wählbar über das Gefühle-Menü und die Kamera. Eine neue Mimik braucht einen Eintrag in `FACES` und eine Zeichnung in `tools/assets/src/models/avatar.ts`.

## Bestand Phase 2
Sechs Dorfgebäude, Brottheke, Amboss, Esse, Steg; Figurenbewegungen Angeln und Hämmern; Symbole für Freunde und Nachrichten (Phase 3); Symbole für Herzen, Gespräch, Kontakte, Geschenk, Aufträge und Dorf. Quelle: `tools/assets/src/models/village.ts`.

## Bestand Phase 4
Fünf Tierarten in acht Richtungen (stehen, laufen, fressen, schlafen), zwei Ställe, Windmühle mit drehenden Flügeln, Backofen, Käserei, Marmeladenküche, Webstube; Symbole für zwölf Waren, Bürste, Markt und Tausch. Quellen: `tools/assets/src/models/animals.ts` und `yard.ts`.

## Bestand Phase 6
Tierarztpraxis, Obstbäume und Bienenkästen je Jahreszeit (voll und abgeerntet), Obstkiste, Obstpresse sowie Symbole für Obst, Honig, Gebäck, Tierarzt und Gruppe.

## Bestand Phase 7
Palme, Strandkorb, Sandburg, Boje, Muscheln, Treibholz, Kutter am Steg, begehbares Deck mit Steuerhaus; Symbole für die Meeresfische, Muscheln, Fischsuppe und das Boot. Meer und Küste liegen als eigene Dateien `sea_0..3.png` und `shore_0..3.png` neben der Weltgrafik. Quellen: `tools/assets/src/models/sea.ts` und `ground.ts`.

## Bestand Phase 5
Zwei neue Hausstufen, Grenzstein, Sammelstellen mit vollem und leerem Zustand, Felswand, Stollen, Lore, Zelt, Lagerfeuer, Ruderboot, Wegweiser, Bühne, Feststand und Festplatz je Jahreszeit, acht Festdekorationen, großer See mit Eis; Symbole für neue Waren, Fische, Festmarken, Pokale und Sterne. Quellen: `tools/assets/src/models/lands.ts` und `icons2.ts`.

## Bestand Phase 8
Eigenes Bildblatt `house.png` mit 275 Bildern: Möbel in allen Drehungen, Lampen an und aus, acht Tapeten, acht Böden, Zwischenwände, Fußmatte. Dazu 23 neue Symbole auf dem Oberflächen-Bildblatt.
