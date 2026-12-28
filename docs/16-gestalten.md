# 16 Farm gestalten

Erster Schritt des Umbaus Richtung klassisches Farmspiel: Werkzeug 7 ist jetzt ein richtiger Gestaltungsmodus.

## Bedienung
- **Ziehen:** Alles auf der Farm lässt sich festhalten und an einen neuen Platz ziehen, auch Haus und Scheune. Auf freier Fläche bewegt Ziehen die Kamera.
- **Pinsel:** Alles, was genau eine Kachel braucht, geht einzeln, als Linie oder als Fläche. Bei Zäunen wird aus der Fläche ein Gehege. Preis und Vorrat stehen beim Ziehen am Zeiger.
- **Austauschen:** Ein Weg über einem anderen Weg ersetzt ihn, ebenso Zaun und Gartentor. Das Alte kommt ins Lager.
- **Mehrere auswählen:** Rahmen aufziehen, dann alles zusammen versetzen oder einlagern. Beete wandern samt Pflanzen mit.
- **Dekolager:** Eingelagertes braucht keinen Lagerplatz, lässt sich kostenlos wieder aufstellen oder zum halben Preis verkaufen.
- **Rückgängig:** Knopf oder Strg+Z, bis zu 50 Schritte je Sitzung. Verkaufen gehört nicht dazu.

## Technik
- Aktion `design` (`add`, `move`, `stow`, `plots`, je höchstens 200) gilt ganz oder gar nicht. Der Server prüft alles, gerechnet wird in `packages/shared/src/design.ts`, die Vorschau nutzt dieselben Funktionen.
- `designFits` macht erst alle alten Plätze frei und prüft dann die neuen. So kann sich eine Gruppe auch um eine Kachel verschieben.
- Das Lager nutzt wie die Möbelkammer `home_…` im Inventar, deshalb ist keine Migration nötig.
- Rückgängig (`apps/client/src/net/design.ts`) ist ein ganz normaler Umbau in die Gegenrichtung. Gekauftes kommt dabei ins Lager statt zurück in Münzen. So kann man nichts verlieren und nichts erschleichen.

## Danach
Gelände formen, Farben für Gebäude und mehr Deko, freizuräumende Ecken und bessere Werkzeuge.
