# Phase 1: Umsetzungsplan

1. **Regeln** (`packages/shared`): Pflanzen, Dekoration, Zeit, Wetter, Wachstum, Wegfindung, Aufgaben. Mit Tests.
2. **Assets** (`tools/assets`): Renderer, Modelle, Atlas.
3. **Server** (`apps/server`): Schema, Gerätekonto, Aktionen in Transaktionen. Mit Tests gegen echte SQL-Datenbank.
4. **Spielwelt** (`apps/client/src/game`): Boden, Tiefensortierung, Avatar, Kamera, Maus/Tastatur/Touch, Tag und Nacht.
5. **Oberfläche** (`apps/client/src/ui`): HUD, Werkzeuge, Laden, Lager, Smartphone.
6. **Durchspielen** im Browser, Desktop und Handygrösse.

## Werkzeuge
| Werkzeug | Wirkung |
|---|---|
| Hand | reife Pflanzen ernten, Gebäude und Bänke benutzen |
| Hacke | Wiese in Acker verwandeln |
| Saatgut | gewählte Sorte säen |
| Gießkanne | Feld nass machen, Pflanze wächst doppelt so schnell |
| Sichel | reife Pflanze ernten, leeren Acker wieder zu Wiese machen (Wachsendes bleibt geschützt) |
| Erntekorb | alles Reife im Umkreis von 3 x 3 Feldern ernten |
| Dekoration | kaufen, platzieren, verschieben, drehen, zurückgeben |
