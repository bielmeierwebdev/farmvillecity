# Architektur: Konten, Spielstand, Befehle

Stand 30.12.2026.

## Weg einer Aktion

1. Der Client schickt einen Befehl, zum Beispiel `sleep`, mit einer eigenen Nummer und der Fassung des Spielstands, die er kennt.
2. Der Server prüft Anmeldung, Form und Fassung und sperrt den Spielstand.
3. Er rechnet das Ergebnis mit den Regeln aus `packages/rules` selbst aus. Vom Client kommt nie ein Ergebnis, nur die Absicht.
4. Er schreibt alles in einem Schritt: Entweder wird die ganze Änderung gespeichert oder nichts.
5. Der Client rechnet dieselbe Regel sofort mit, damit nichts wartet, und übernimmt danach den Stand des Servers. Mehrere Befehle gehen gebündelt in einer Anfrage.
6. Alles, was gewürfelt wird, entscheidet nur der Server. Die Würfe hängen fest an Farm, Tag und Zahl der bisherigen Würfe: Wer eine Sicherung lädt und dasselbe tut, bekommt dasselbe Ergebnis.

Kommt dieselbe Nummer noch einmal, etwa nach einem Verbindungsabbruch, zählt der Befehl nur einmal. Wurde inzwischen auf einem anderen Gerät gespielt, lehnt der Server ab, und der Client lädt den neuen Stand.

## Spielstand

- Jedes Spielsystem hat einen eigenen Abschnitt und eine eigene Tabelle, zum Beispiel `save_farm`, `save_bag` und `save_social`.
- `version` nennt das Format, `revision` zählt die Änderungen.
- Jeden Morgen entsteht eine Sicherung. Die letzten sieben Spieltage bleiben erhalten. Wer zurückkehrt, verliert die Tage danach.
- Ein Stand aus einer neueren Version des Spiels wird nicht angefasst, sondern als Fehler gemeldet.

### Ein neues System ergänzen

1. Abschnitt in `packages/rules/src/save.ts` hinzufügen, `SAVE_VERSION` erhöhen und in `UPGRADES` den Schritt für alte Stände schreiben.
2. Tabelle in `apps/server/src/db/schema.ts` anlegen und mit `npm run db:generate -- --name=<name>` die Umstellung der Datenbank erzeugen.
3. Abschnitt in `apps/server/src/saves/sections.ts` eintragen. Fehlt er, meldet das die Typprüfung.
4. Befehle in `packages/rules/src/commands.ts` ergänzen und testen.

## Spielwelt im Browser

| Datei in `apps/client/src/game` | Aufgabe |
|---|---|
| `scene.ts` | Kamera, Figur, Nachladen der Umgebung, Tiere, Kampf |
| `places.ts`, `ground.ts`, `objects.ts`, `people.ts` | Orte, Boden, Häuser und Pflanzen, Bewohner |
| `actions.ts`, `path.ts` | was beim Benutzen einer Kachel passiert, Wegsuche |
| `feast.ts`, `weather.ts`, `light.ts` | Festschmuck und Gäste, Wetter, Licht |
| `sound.ts`, `tunes.ts` | Geräusche, Tierstimmen und Umgebung; Hintergrundmusik |
| `wild.ts` | Wildtiere der Außenkarte, reine Zierde ohne Spielstand |

`tint.ts` färbt die Spielfigur um, die Farbstufen dafür stehen in `farbstufen.json`. Figurenbögen haben 6 Spalten (vier Schritte, Stand, Blinzeln) und 4 Reihen (vorn, hinten, links, rechts).

Hinter der Anmeldung zeichnet `ui/Dorf.tsx` das bewegte Dorf. Wer wohin läuft, steht in `ui/titelweg.ts`, Häuser und Pflanzen in `tools/assets/titel.mjs`. Bei „weniger Bewegung“ im System steht das Bild still.

Das Spiel selbst lädt erst nach der Anmeldung. In Menüs und Gesprächen steht die Uhr.

## Konten

| Thema | Lösung |
|---|---|
| Passwort und Wiederherstellungscode | nur als scrypt-Hash gespeichert |
| Sitzung | zufälliger Schlüssel in einem Cookie, das Skripte nicht lesen können. In der Datenbank steht nur der Hash. Läuft nach 90 Tagen ohne Besuch ab |
| Passwort vergessen | Code, der einmal gezeigt wird und nur einmal gilt |
| Passwort geändert | alle anderen Geräte werden abgemeldet |
| Ausprobieren von Passwörtern | Bremse je E-Mail und je Internetadresse |
| Anfragen fremder Seiten | werden abgewiesen |
| Konto löschen | entfernt auch Farm, Sicherungen und Sitzungen |

## Einstellungen für den Betrieb

| Variable | Bedeutung |
|---|---|
| `DATABASE_URL` | PostgreSQL-Datenbank. Ohne sie nutzt der Server eine eingebettete im Ordner `FC_DATA_DIR` |
| `FC_DATA_DIR` | dauerhafter Datenordner, sonst `.data/pg` |
| `FC_SECURE=1` | Spiel läuft über HTTPS, Cookie nur verschlüsselt senden. Im öffentlichen Betrieb Pflicht |
| `FC_TRUST_PROXY=1` | nur setzen, wenn der Server hinter dem Vermittler eines Hosters steht |
| `PORT`, `HOST` | Adresse des Servers |

Mit `NODE_ENV=production` startet der Server nur, wenn `DATABASE_URL` oder `FC_DATA_DIR` gesetzt ist. So gehen keine Farmen verloren, weil ein Hoster seine Platte leert.

## Abweichungen vom Plan aus Phase 1

- **Kein Gastspiel.** Man legt gleich ein Konto an. Das alte Projekt begann mit einer Gastfarm.
- **Der Client wartet beim Schlafen und bei Gewürfeltem auf den Server.** Dafür gibt es nichts vorab zu zeigen.
- **Freunde brauchen einen Code und Zustimmung.** Geschenke kommen aus einer festen Liste statt aus dem eigenen Rucksack.
- **Die Karte liegt in `karten/welt.tmj`** für den Editor Tiled. `tools/world/einlesen.mjs` prüft sie bei jedem Bauen und schreibt daraus `terrain.ts` und `orte.ts` in `packages/content/src/world/`. Mehr in [karten/LIESMICH.md](../karten/LIESMICH.md).
