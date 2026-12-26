# Phase 2: Dorf und Bewohner

## Umfang
- **Dorf Sonnental** als zweites Gebiet. Die Straße am Rand der Farm führt hin, die Karten-App reist direkt.
- **Fünf Bewohner:** Martha (Bäckerin), Ben (Fischer), Clara (Rathaus), Oskar (Schmied), Finn (Postbote). Jede Person hat Beruf, Zuhause, Vorlieben, Geburtstag, eigene Texte und Aufträge.
- **Gespräche** mit Mimik, Plaudern, Fragen mit Antwortauswahl, Geschenken, Liefer- und Botengängen.
- **Freundschaft** in fünf Herzen. Neue Herzen bringen ein Dankeschön, neue Themen und neue Aufträge.
- **Smartphone:** Kontakte, Karte beider Gebiete, Termine im Kalender.

## Wo etwas steht (`packages/shared/src`)
| Datei | Inhalt |
|---|---|
| `village.ts` | Dorfkarte, Türen, Übergänge zwischen den Gebieten |
| `npcs.ts` | Personen und Tagesabläufe; `npcAt(id, zeit, farm)` liefert Ort, Blick, Bewegung und Tätigkeit |
| `talk.ts` | alle Texte und die Auswahl der Begrüßung |
| `favors.ts` | Aufträge |
| `bonds.ts` | Punkte, Herzen, Geschmack, Erinnerungen |

## Entscheidungen
- **Tagesablauf als Funktion der Serverzeit.** Niemand muss online sein, nichts muss gespeichert werden, und alle Spieler sehen dieselbe Person am selben Ort. Regen, Dorfabend und Geburtstage fließen ein.
- **Erinnerungen in der Datenbank** (Tabellen `bonds` und `memories`), ohne externe KI. Texte greifen auf frühere Geschenke, Antworten und Aufträge zurück.
- **Der Server prüft** Ware, Auftrag, Freundschaftsstufe, Tageslimit und ob die Person gerade ansprechbar ist.
- Das Dorf ist für alle gleich und nicht bebaubar. Werkzeuge gibt es nur auf der Farm.

## Bewusste Grenzen
- Der Server kennt die Position der Spielfigur noch nicht. Er prüft deshalb nicht, ob man wirklich neben der Person steht. Das kommt mit Phase 3.
- Gebäude im Dorf sind nicht begehbar. Anklopfen sagt, wo die Person gerade ist.
- Tierärztin Emma folgt mit den Tieren in Phase 4. Angeln, Café, Blumenladen und Friseur sind noch nicht im Spiel und haben deshalb keine Knöpfe.
