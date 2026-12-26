# Architektur

```
apps/client      React (Oberfläche) + Phaser 3 (Spielwelt)
apps/server      Node + Socket.IO + Drizzle, alleinige Autorität
packages/shared  Spieldaten, reine Spielregeln, Protokoll (Zod), Farbrampen
tools/assets     Pixel-Art-Generator: 3D-Formen -> isometrische Sprites
```

## Datenfluss
1. Phaser meldet eine Absicht („Feld 10/18 gießen“).
2. `net/` schickt sie per Socket.IO, der Server prüft das Format mit Zod.
3. Der Server sperrt die Spielerzeile, wendet die Regel aus `shared` an und speichert in einer Transaktion.
4. Die Antwort ist ein `Patch` mit den geänderten Teilen. Der Store übernimmt ihn, Phaser und React zeichnen neu.

React und Phaser kennen sich nicht. Sie teilen sich den Zustand-Store und einen kleinen Ereignisbus.

## Entscheidungen
| Thema | Entscheidung | Grund |
|---|---|---|
| ORM | **Drizzle statt Prisma** | Drizzle spricht direkt mit eingebettetem Postgres (PGlite) und echtem PostgreSQL. So startet das Projekt ohne Datenbank-Installation, mit demselben SQL. |
| Datenbank | PGlite in `.data/`, mit `DATABASE_URL` echtes PostgreSQL | gleiche Migrationen für beide |
| Phaser | 3.90 statt 4 | ausgereift und breit dokumentiert |
| Konto in Phase 1 | Gerätekonto mit Zufallsschlüssel, in der DB nur als Hash | seit Phase 3 optional E-Mail und Passwort an derselben Spielerzeile |
| Wachstum | aus Zeitstempeln berechnet, keine Timer | läuft offline weiter, kostet nichts |
| Spielzeit | 1 Spieltag = 48 Minuten, 30 Tage = 1 Jahreszeit = 1 echter Tag | jeder sieht Tag und Nacht, egal wann er spielt |
| Wetter | aus der Tagesnummer berechnet | für alle gleich, Vorhersage stimmt, Regen gießt Felder |

## Vorbereitet für später
- **Gebiete:** Position und Objekte gehören zu einer Karte. Die Farm ist die erste Karte; das Dorf und besuchte Farmen sind Socket.IO-Räume, ebenso Wald, See, Steinbruch und Festwiese (seit Phase 5).
- **Positionen (seit Phase 3):** Der Client meldet seine Stelle bis zu zehnmal je Sekunde. Der Server prüft Tempo und Hindernisse mit `step` aus `shared` und verteilt sie gebündelt. Details in `06-phase-3.md`.
- **Skalierung:** Spielstände liegen in der Datenbank, Räume und Positionen seit Phase 3 im Speicher eines Prozesses. Mehrere Instanzen brauchen einen Socket.IO-Adapter und eine gemeinsame Raumverwaltung.

## Bewohner (seit Phase 2)
Positionen werden nicht übertragen: Client und Server berechnen sie mit `npcAt` aus der abgeglichenen Serverzeit. Beziehungen liegen in `bonds`, Erinnerungen in `memories`. Details in `05-phase-2.md`.

## Wirtschaft (seit Phase 4)
Tiere liegen in `animals`, Aufträge der Betriebe in `jobs`, Angebote in `offers`. Hunger, Ertrag und Fertigstellung werden wie das Wachstum aus Zeitstempeln berechnet. Den Handel zwischen zwei Spielern führt nur `DealBook` (`apps/server/src/deals.ts`) aus. Details in `07-phase-4.md`.

## Gruppen (seit Phase 6)
Gruppen, Mitglieder, Anfragen und Chatzeilen liegen in `groups`, `group_members`, `group_asks` und `group_lines`. Alle Änderungen laufen über `GroupBook` (`apps/server/src/groups.ts`). Es sperrt die Gruppe während der Änderung, danach bekommen alle Betroffenen den neuen Stand. Details in `09-phase-6.md`.

## Bootsfahrten (seit Phase 7)
Eine bezahlte Fahrt steht in `players.life.trip`. Jeder Kutter auf See ist ein eigener Raum `sea:<Kapitän>`, den der Server am Ende der Fahrt räumt. Details in `10-phase-7.md`.

## Langzeitspiel (seit Phase 5)
Sammelzeiten, Angel, Erfolge, Wochenaufgaben und Festmarken einer Person liegen in `players.life`, das gemeinsame Dorfziel in der Tabelle `fests`. Feste ergeben sich mit `festAt` aus der Serverzeit, Sammelstellen mit `nodeState` aus dem letzten Sammeln. Die Größe des Grundstücks folgt aus der Zahl der Grenzsteine. Details in `08-phase-5.md`.

## Haus und Ausprobieren (seit Phase 8)
Jedes Haus ist ein eigener Raum `house:<Besitzer>` mit der Tabelle `furniture`. Zimmer, Tapeten, Fundstücke und Wartezeiten stehen in `players.life`. Änderungen gehen als `world:house` an alle im Haus, Ausprobiertes als `world:play` an alle am Ort. Details in `12-phase-8.md`.
