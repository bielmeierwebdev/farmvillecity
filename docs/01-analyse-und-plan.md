# Sonnental: Analyse und Entwicklungsplan

Seit dem 30.12.2026 heißt das Spiel „Sonnental“. Der Plan entstand unter dem Arbeitstitel „Farmville City“.

Stand: 29.12.2026. Grundlage ist das bestehende Projekt „FarmVille Life“ (Commit `28ba8ab` plus 13 geänderte oder neue Dateien, die noch nicht committet sind). Am alten Projekt wurde nichts verändert.

## 1. Ergebnis in Kürze

- **Das alte Spiel ist technisch gesund.** Alle 310 Tests und die Typprüfung laufen durch, der Server entscheidet über jede Aktion, Passwörter und Schlüssel liegen nur als Hash vor.
- **Es verfehlt die Vision an drei Stellen im Fundament:** isometrische Ansicht statt Stardew-Perspektive, acht getrennte 32×32-Karten statt einer zusammenhängenden Welt, und eine Oberfläche wie in einer Handy-App (Handy, Chat, Marktplatz) statt wie in einem Rollenspiel.
- **Empfehlung:** neues Projekt mit neuer Welt, neuem Client und neuem Spielstandformat. Übernommen werden Konten, bewährte Spielregeln und vor allem der Grafikgenerator. Die Bewohner und ihre Texte entstehen neu.
- **Der Perspektivwechsel ist machbar.** Eine Probe zeigt die vorhandenen Häuser, Pflanzen, Tiere und Figuren bereits von vorn (`docs/bilder/perspektive-probe.png`).

## 2. Analyse des Bestands

### Technik

| Bereich | Heute | Urteil |
|---|---|---|
| Client | React 19 + Phaser 3.90, TypeScript, Vite | Werkzeuge behalten, Spielszene neu |
| Server | Node 22, Socket.IO, ein Prozess | Konten behalten, Rest umbauen |
| Datenbank | PostgreSQL, lokal eingebettet (PGlite), Drizzle | behalten, Schema neu schneiden |
| Anmeldung | Gastfarm, dann E-Mail und Passwort (scrypt), Wiederherstellungscode, Bremse gegen Ausprobieren | behalten. Es fehlt die Bestätigung per E-Mail |
| Regeln | `packages/shared`, reine Funktionen, vom Server geprüft | Prinzip behalten, Dateien aufteilen |
| Tests | 238 Regel- und 72 Servertests | Muster behalten |

### Was einer Weiterentwicklung im Weg steht

1. **Isometrie steckt überall im Client.** `FarmScene.ts` hat 1.607 Zeilen (168 KB) und vereint Bewegung, Eingabe, Bäume, Angeln, Bauen, Feste, Bewohner und Mitspieler. Das lässt sich nicht sinnvoll umstellen, nur ersetzen.
2. **Fast alle Aktionen liegen in einer Datei.** `actions.ts` hat 100 KB.
3. **Ein großer Teil des Spielstands liegt in einem einzigen JSON-Feld** (`players.life`, 51 Einträge). Es gibt keine Versionsnummer. Jede neue Funktion macht das riskanter.
4. **Die Gebiete sind einzelne Räume** mit Übergang am Kartenrand. Die Regeln rechnen fest mit der Kantenlänge 32.
5. **Aktionen warten auf die Serverantwort.** Bei schlechter Verbindung wirkt das Spiel träge.

### Lücken gegenüber der neuen Vision

| Thema | Vorhanden | Fehlt |
|---|---|---|
| Zeit | 6 bis 2 Uhr, ein Tag gut 14 Minuten (wie Stardew Valley) | 28 statt 30 Tage, Wochentage |
| Wetter | Sonne, Wolken, Regen, Schnee | Gewitter, Wind, Nebel |
| Pflanzen | 21 Sorten, 5 Stadien, 3 Güten, Dünger, Sprenger, 3 Obstbäume | mehr Sorten, seltene Sorten |
| Tiere | Huhn, Ziege, Schaf, Kuh, Schwein, Hund, Katze, ein Pferd | Enten, Strauße, mehrere Pferde, besondere Arten |
| Werkstätten | 5 Betriebe, 14 Rezepte | Butter, Mayonnaise, Öl, Saft, Einmachen, Getränke, Schmelzofen, Edelsteine, Holzwerkstatt, Ausbaustufen |
| Kochen | 16 Gerichte mit Wirkung | mehr Rezepte, Wettbewerb |
| Angeln | Drill als Minispiel, 13 Fische, 4 legendäre | mehr Arten, Fluss und Hafen |
| Mine | 20 Ebenen, 3 harmlose Wesen | Zonen, echte Herausforderungen, Bergregion |
| Bewohner | 11 mit Tagesablauf, 44 Szenen, Hochzeit, Kind | mehr Bewohner, Begegnungen untereinander, Wochenrhythmus |
| Besondere Charaktere | 4 geheimnisvolle Wesen | sie sind nicht heiratbar und haben keine Freischaltgeschichte |
| Elfen | 100, davon 30 versteckt | eigene Persönlichkeit und Geschichte für jede |
| Freunde | Anfragen, Liste, Entfernen, Profil | – |
| Geschenke | 5 am Tag aus dem eigenen Rucksack | Überraschungen, tägliche Gabe |
| Freunde auf Festen | nur wer gerade online am selben Ort ist | Darstellung aus gespeicherten Daten |
| Feste | 16 Stadtfeste mit vier Spielarten | die 14 gewünschten Feste mit eigenem Charakter |
| Fortschritt | Erfolge, Museum, Farmsterne | Spielerlevel und Farmlevel |

### Was wird übernommen?

| Übernehmen | Anpassen | Neu |
|---|---|---|
| Kontenverwaltung, Freundes- und Blockierlogik | Grafikgenerator (neue Kamera, neue Modelle) | Welt, Karten, Kollision, Kampf |
| Datenbankzugang und Migrationen | Regeln für Wachstum, Güte, Kochen, Angeln, Beziehungen | Spielszene, Steuerung, Oberfläche |
| Farbrampen, Avatar-Schichten, Mimik | Technik für Dialoge, Szenen und Briefe | alle Bewohner und Texte, Spielstandformat, Festsystem, Freunde auf Festen |
| Prinzip „Server entscheidet“, Testaufbau | Musik und Klänge | Werkstattsystem mit Stufen, Minenzonen |

Es entfallen Chat, Gruppen, Marktplatz, Tauschhandel und das Handy als Menü. Alte Spielstände werden nicht übernommen, weil Karte und Kalender nicht mehr passen.

## 3. Spielkonzept

### Die eigene Idee: aus dem Dorf wird eine Stadt

Das Tal ist halb verlassen. Mit deiner Farm, deinen Materialien und deinen Freundschaften kehrt das Leben zurück: Die Brücke wird repariert, der Hafen öffnet, der Marktplatz füllt sich, neue Leute ziehen ein. So wird aus dem Dorf wieder die **Stadt Sonnental**, und die Welt selbst zeigt den Fortschritt. Das unterscheidet das Spiel von beiden Vorbildern.

Weitere Vorschläge:

- **Gerüchte im Wirtshaus:** Bewohner erzählen, was sie gesehen haben. Daraus ergeben sich Hinweise auf Elfen, seltene Fische und besondere Charaktere, ohne Aufgabenliste.
- **Das Tal erinnert sich:** Bewohner sprechen miteinander über das, was du getan hast.
- **Mitbringsel auf Festen:** Die Figur eines Freundes stellt etwas von der eigenen Farm auf die Festtafel, zum Beispiel den größten Kürbis.
- **Freundschaftsbaum:** Er steht auf deiner Farm und bekommt für jeden aktiven Freund eine Blüte.

### Welt

Eine durchgehende Außenkarte von 256 × 192 Kacheln, ohne Ladebildschirm. Lage, Wege, Hindernisse und Stadtprojekte stehen in [04-weltkarte.md](04-weltkarte.md), die Bewohner in [03-bewohner.md](03-bewohner.md).

![Weltkarte](bilder/weltkarte.png)

Innenräume und Minenebenen sind eigene Karten, wie in Stardew Valley. Freigeschaltet wird durch Hindernisse in der Welt: Felssturz, kaputte Brücke, Dornenhecke, Moorpfad, versandeter Hafen.

### Kalender

28 Tage je Jahreszeit, sieben Wochentage, ein Spieltag dauert rund 14 Minuten. In Menüs und Gesprächen steht die Zeit still.

| Jahreszeit | Feste (Tag) |
|---|---|
| Frühling | Eierfestival (7), Blumenfest (16), Frühlingsfest (25) |
| Sommer | Strandfest (5), Angelwettbewerb (12), Tierfestival (19), Sommernachtfest (27) |
| Herbst | Kürbisfestival (9), Kochwettbewerb (17), Erntefest (26) |
| Winter | Schneefestival (8), Weihnachtsmarkt (15 bis 17), Winterfest (22), Neujahrsfest (28) |

### Umfang der ersten vollständigen Version

| Inhalt | Heute | Ziel |
|---|---|---|
| Pflanzen / Obstbäume | 21 / 3 | 40 / 8 |
| Nutz- und besondere Tierarten | 5 | 10, dazu Hund, Katze, Pferde |
| Werkstätten / Rezepte | 5 / 14 | 12 mit je 3 Stufen / rund 50 |
| Gerichte | 16 | 50 |
| Fische | 17 | 45, davon 6 legendär |
| Minenebenen | 20 | 60 in vier Zonen |
| Bewohner | 11 (entfallen) | 20 neue, davon 10 heiratbar, 4 davon besondere Charaktere |
| Elfen | 100 | 24, jede mit Persönlichkeit und Geschichte |
| Feste | 16 | 14 mit eigenem Ort und eigener Aktivität |

Bei den Elfen gilt Klasse statt Masse: 100 eigene Geschichten wären kaum gut zu schreiben, 24 schon.

### Kampf in der Mine

Leichter Kampf mit einfachen Waffen und Lebensenergie. Jede Zone hat Kreaturen mit eigenen, erkennbaren Mustern. Wer scheitert, wacht zu Hause auf oder, sobald sie eröffnet ist, in Amaras Praxis, und verliert etwas Zeit und einige Funde, nie Werkzeuge oder Besonderes. Der Server prüft Treffer auf Plausibilität und würfelt die Beute.

### Fortschritt

Sechs Fertigkeiten (Landwirtschaft, Tiere, Sammeln, Angeln, Bergbau, Kampf) steigen durch Benutzen. Ihre Summe ergibt das **Spielerlevel**. Das **Farmlevel** folgt aus Gebäuden, Vielfalt und Tierwohl. Keine Käufe mit echtem Geld.

Im alten Spiel wurden Erfahrungspunkte bewusst entfernt. Dein neues Konzept verlangt Level, deshalb kommen sie in dieser Form zurück.

## 4. Architektur

```
apps/client/src
  engine/     Kamera, Eingabe, Chunks, Sprites, Tiefensortierung, Ton
  world/      Karte, Kollision, Übergänge, Licht, Wetter
  systems/    farming, animals, npc, fishing, mining, events … (je ein Ordner)
  ui/         Rucksack, Dialog, Kalender, Bau, Freunde
apps/server/src
  accounts/   Anmeldung, Sitzungen
  saves/      Laden, Speichern, Versionen, Sicherungen
  commands/   nimmt Aktionen an, prüft, speichert
  social/     Freunde, Geschenke, Festgäste
packages/content   Daten: Pflanzen, Tiere, Rezepte, Bewohner, Dialoge, Feste
packages/rules     reine Spielregeln, je System ein Ordner
packages/protocol  Nachrichten zwischen Client und Server
tools/assets       Grafikgenerator
tools/maps         Karten prüfen und in Chunks zerlegen
```

Abhängigkeiten laufen nur in eine Richtung: `content` ← `rules` ← Server und Client. Systeme sprechen über Ereignisse miteinander (etwa `Tag beginnt`, `geerntet`), nicht direkt.

| Thema | Entscheidung | Grund |
|---|---|---|
| Engine | Phaser 3.90 | bewährt im Bestand, kann Kacheln, Kamera, WebGL |
| Welt | Chunks zu 16 × 16 Kacheln, geladen rund um die Kamera | gleichbleibendes Tempo bei großer Karte |
| Karten | im Editor Tiled bearbeitbar, beim Bauen geprüft | Karten bleiben ohne Code änderbar |
| Aktionen | Client zeigt das Ergebnis sofort, Server rechnet dieselbe Regel nach und korrigiert | flüssig und trotzdem abgesichert |
| Zufall und Belohnung | würfelt nur der Server | nicht manipulierbar |
| Spielwelt | jeder Spieler hat seine eigene, keine Live-Räume | passt zu „Social Multiplayer“ und spart viel Serverlast |
| Spielstand | Tabellen je System, mit Versionsnummer und Sicherung der letzten 7 Spieltage | Fehler lassen sich zurückdrehen |
| Bewohner | Tagesplan plus Wegfindung zwischen Wegpunkten, volle Bewegung nur in Kameranähe | viele Figuren ohne Ruckeln |

### Freunde auf Festen

1. Beginnt ein Fest, liefert der Server einmalig Name, Aussehen und Mitbringsel der Freunde. Ob sie online sind, spielt keine Rolle.
2. Jede Figur wird einmal zu einem fertigen Bildblatt zusammengesetzt und zwischengespeichert.
3. Der Client bewegt die Gäste selbst: tanzen, essen, zuschauen, plaudern. Es gibt keinen laufenden Datenverkehr.
4. Bis zu 40 Gäste sind gleichzeitig unterwegs. Bei mehr Freunden wechseln sie sich im Lauf des Festes ab.

Ziel: 60 Bilder je Sekunde am Desktop und 30 auf Mittelklasse-Handys, gemessen mit 40 Gästen.

## 5. Visuelles Konzept

- **Perspektive:** frontal von schräg oben, wie Stardew Valley. Der Boden ist unverkürzt, Gebäudefronten sind sichtbar.
- **HD-Pixelart:** 32 × 32 Pixel je Kachel, zweifach vergrößert. Das ist doppelt so fein wie Stardew Valley (16 × 16).
- **Herstellung:** Gebäude, Pflanzen, Tiere und Gegenstände formt der Generator als 3D-Modell und tastet sie zu Pixeln ab. Figuren und Porträts werden dagegen flächig gezeichnet (`konzept/zeichner.mjs`), mit Licht von links oben und farbigen Konturen.
- **Figuren:** Proportionen und Porträts orientieren sich an Stardew Valley, mit eigenen Entwürfen. Vier Laufrichtungen, Schichten für Haare, Kleidung und Zubehör. Jeder Bewohner bekommt eigene Teile, die es im Charaktereditor nicht gibt.

Was die Probe noch nicht löst: Dächer sind zu hoch und Wände zu niedrig, Wege und Ufer brauchen gezeichnete Übergangskacheln, Tiere wirken neben Figuren zu klein. Diese Punkte gehören in Phase 4.

Die vollständige Liste steht in [02-assetliste.md](02-assetliste.md).

## 6. Phasen

> Stand 30.12.2026: Die Phasen 4 bis 9 sind in einer Nacht umgesetzt, siehe [nachtbericht.md](nachtbericht.md). Abweichungen stehen in [offen.md](offen.md).

Jede Phase endet mit etwas, das du selbst im Browser ausprobieren kannst. Unfertiges bekommt keinen Knopf im Spiel und steht in `docs/offen.md`.

| Phase | Inhalt | Fertig, wenn |
|---|---|---|
| 1 Analyse | dieses Dokument | erledigt |
| 2 Konzept | 20 neue Bewohner mit Beziehungen und Geheimnissen, Weltkarte im Detail | erledigt, freigegeben am 30.12.2026 |
| 3 Gerüst | Projektstruktur, Konten, Spielstand mit Versionen, Tests | erledigt, siehe [06-architektur.md](06-architektur.md) |
| 4 Grafikbasis | Generator umgestellt, Kacheln für vier Jahreszeiten, Figur in vier Richtungen, Farm und Dorf | eine Szene den gewünschten Stil trifft |
| 5 Welt | Chunks, Kollision, Kamera, Tastatur, Maus, Touch, Tageszeit, Wetter | man ohne Ladepause von der Farm bis zum Strand läuft |
| 6 Kernspiel | Rucksack, Werkzeuge, Feld, Verkauf, Schlafen, danach Tiere, Werkstätten, Kochen, Angeln, Mine mit Kampf | eine ganze Jahreszeit sinnvoll spielbar ist |
| 7 Bewohner | Tagesabläufe, Dialoge, Geschenke, Herz-Events, Heirat, besondere Charaktere, Elfen | jeder Bewohner eine vollständige Geschichte hat |
| 8 Soziales | Freunde, tägliche Geschenke, Profil | Grenzen und Belohnungen auch gegen manipulierte Anfragen halten |
| 9 Feste und Ziele | 14 Feste mit Freunden, Level, Sammlungen, Erfolge, wachsende Stadt | ein volles Spieljahr ohne Lücke läuft |
| 10 Feinschliff | Balance, Leistung, Tablet und Handy, Veröffentlichung | alle Messziele erreicht sind |

In Phase 6 entsteht zuerst ein schmaler, vollständiger Durchstich: aufstehen, säen, gießen, ernten, verkaufen, schlafen. Erst wenn der sich gut anfühlt, kommt Breite dazu.

## 7. Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Der Umfang wächst schneller als die Qualität | erst Durchstich, dann Inhalte in Wellen |
| Figuren wirken austauschbar | eigene Kopf- und Kleidungsteile je Bewohner, Sichtprüfung vor dem Einbau |
| Der Name „Farmville“ | „FarmVille“ ist eine Marke von Zynga. Erledigt am 30.12.2026: Das Spiel heißt jetzt „Sonnental“ |
| Öffentliches Angebot mit Konten | Impressum, Datenschutzerklärung und E-Mail-Versand vor dem Start |
| Gratis-Hosting | Laut Hosting-Notiz im alten Projekt läuft Renders Gratis-Datenbank nach 30 Tagen ab. Für echte Spielstände braucht es einen bezahlten Tarif |

## 8. Entscheidungen vom 29.12.2026

| Frage | Entscheidung |
|---|---|
| Grafikrichtung | Stardew-Perspektive im Stil der Probe |
| Bewohner | alle neu erfinden, auch die geheimnisvollen Wesen |
| Chat, Gruppen, Marktplatz, Tausch | weglassen |
| Mine | leichter Kampf |
| Figurenstil | an Stardew Valley orientiert, statt der runden großen Köpfe |

Meine Annahmen, die du jederzeit ändern kannst: 24 statt 100 Elfen, Level über Fertigkeiten, 14 Feste an den genannten Tagen, alte Spielstände entfallen.
