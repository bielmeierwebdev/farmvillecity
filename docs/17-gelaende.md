# 17 Gelände formen

Zweiter Schritt des Umbaus. Im Gestaltungsmodus (Werkzeug 7) gibt es den Reiter „Gelände“.

## Bedienung
- **Wasser** malen: einzeln, als Linie (Bach) oder als Fläche (Teich). Ufer runden sich von selbst. Geangelt werden kann überall.
- **Holzbrücke, Seerose, Schilf** gehören ins Wasser. Brücken sind begehbar, solange eine steht, bleibt das Wasser darunter.
- **Sand, Kies, Steinplatten, Holzdielen** liegen unter Dingen durch. Auf Belägen und im Wasser gibt es keine Beete.
- **Wiese** nimmt Wasser und Beläge weg. Sie kommen ins Dekolager und lassen sich kostenlos wieder auslegen.
- **Teich verlegen:** „Mehrere auswählen“, Rahmen um den Teich, wegziehen.
- **Mehr Land:** sechs statt drei Erweiterungen. Die ersten drei gehen nach Osten (je 156 Kacheln), die neuen nach Süden neben der Straße (je 180, ab Stufe 14, 16 und 18).

## Technik
- Boden ist eine eigene Schicht: Objekte der Kategorie `ground` stehen in `Occupancy.ground`, alles andere darüber. `fits` in `packages/shared/src/map.ts` ist die einzige Platzprüfung.
- Der Farmteich steckt nicht mehr in `terrainAt`. `groundAt` kennt das selbst angelegte Wasser. Das Dorf behält seine feste Teichform.
- Migration `0010_ground` legt jeder bestehenden Farm ihren Teich als 46 Kacheln mit 9 Pflanzen an.
- `lawn` ist nur der Pinsel zum Wegräumen und wird nie gespeichert.
- Wasser wird auf einem um eine halbe Kachel versetzten Raster gezeichnet: 15 Uferformen, 4 Muster, 4 Bilder und Eis. Bildblatt `land.png`, neu bauen mit `tsx src/build.ts land`.

## Danach
Farben für Gebäude und mehr Deko, dann freizuräumende Ecken und bessere Werkzeuge.
