# Phase 8: Haus von innen und Dinge zum Anklicken

Wunsch: wie bei Freggers überall etwas tun können, das eigene Haus einrichten und erweitern.

## Dein Haus
- Ein Klick auf das Haus führt hinein, die Fußmatte oder „Hinaus“ wieder heraus. Alte Farmen bekommen beim ersten Laden einmalig dieselben Startmöbel wie neue.
- **Einrichten:** rund 45 Möbel in sieben Gruppen. Aufstellen, drehen, verschieben, in die Möbelkammer einlagern, zum halben Preis verkaufen. Teppiche liegen unter Möbeln, Bilder und Fenster hängen an der Wand.
- **Wände und Böden:** je acht Sorten, pro Zimmer wählbar. Einmal gekauft, gelten sie für alle Zimmer.
- **Anbauen:** Küche, Schlafzimmer, Bibliothek, Wintergarten und Atelier. Sie kosten Münzen und Baustoffe und verlangen eine Stufe, manche auch einen Hausausbau oder ein Nachbarzimmer. Was beim Umbau im Weg ist, landet in der Möbelkammer.
- **Benutzen:** sitzen, schlafen, baden, Lampen schalten. Kamin und Grammofon laufen für alle im Zimmer.
- **Gemütlichkeit:** null bis fünf Sterne, verschiedene Möbel zählen am meisten. Einmal am Tag ausschlafen bringt dafür Erfahrung.
- **Besuch:** Wer deine Farm besuchen darf, darf auch ins Haus und alles ausprobieren, aber nichts verändern.

## Dinge anklicken
- Bäume, Brunnen, Lagerfeuer, Zelte, Kisten, Büsche und vieles mehr reagieren an allen Orten mit Bewegung, Effekt, Klang und Sprechblase. Andere am selben Ort sehen dasselbe.
- Dieselbe Stelle bringt alle 25 Minuten Erfahrung, höchstens 20 Stellen je Stunde. Ausprobieren geht immer.
- Manchmal steckt ein Fundstück darin: 19 Stück in acht Gebieten. Jedes vollständige Gebiet gibt zwei Sonnentaler, doppelte kauft Clara für zehn Münzen ab. Das Album öffnet man über Erfolge oder eine Vitrine im Haus.
- Der Briefkasten öffnet die Nachrichten.

## Technik
- Regeln: `rooms.ts` (Grundriss, Tapeten, Böden), `house.ts` (Aufstellen, Sitzplätze, Gemütlichkeit), `plays.ts` (Ausprobieren, Fundstücke) in `packages/shared`.
- Das Haus ist ein eigener Raum `house:<Besitzer>` auf dem Server. Er prüft Ort, Nähe, Besitz und Preis jeder Aktion und würfelt die Fundstücke.
- Neue Tabelle `furniture` (Migration `0007_house.sql`). Sie ergänzt nur, vorhandene Farmen bleiben erhalten.
- Möbelbilder liegen auf einem eigenen Bildblatt `house.png` (`npx tsx tools/assets/src/build.ts house`).

## Geprüft
- 71 Regeltests und 46 Servertests, die Servertests zusätzlich gegen PostgreSQL 18. Neu sind je eine Datei `house.test.ts`: jeder Grundriss begehbar, Startmöbel, Kauf und Einlagern, gleichzeitige Anfragen, Besuchsrechte, alte Farmen.
- Im Browser zu zweit: Sofa, Uhr, Kamin, Wanne und Grammofon gekauft, tapeziert, zwei Zimmer angebaut, geschlafen, gebadet. Die Besucherin goss die Pflanze und setzte sich, der Gastgeber sah beides.
- Ausprobiert auf der Farm und in allen sieben gemeinsamen Gebieten an Land, dazu Einrichten in Handygröße.

Nicht im Browser geprüft: Bibliothek, Wintergarten und Atelier sowie das Ausprobieren auf dem Boot. Regeln und Wege dafür sind durch Tests abgedeckt.
