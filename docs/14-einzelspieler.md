# Einzelspieler: das Dorf spielt mit, Kapitel 1

Das Spiel ist jetzt darauf ausgelegt, allein gespielt zu werden. Der Mehrspielerteil bleibt erhalten, steht aber im Hintergrund. Keine Aufgabe und kein Erfolg hängt mehr davon ab, dass andere Leute mitspielen.

## Das Dorf spielt mit
- **Dorfmarkt:** Jeden Spieltag drei Gesuche (1,4-facher Ladenpreis, dazu Freundschaftspunkte und EP) und vier Angebote (1,6-fach). Hin- und Herhandeln lohnt sich nie.
- **Eigener Stand:** Bewohner kaufen Angebote bis zum 1,5-fachen Ladenpreis. Günstiges geht in Minuten weg, Teures dauert länger. Das läuft auch weiter, wenn man nicht da ist.
- **Feste:** Das Dorf spendet über die Festzeit verteilt bis zu 160 Punkte. Den Rest zum großen Ziel schafft man allein.
- **Besuche:** Bei trockenem Wetter kommt nachmittags oft jemand auf die Farm. Das erste Gespräch des Tages bringt dort ein Mitbringsel.
- **Post:** Briefe zu Geschichte, Herzen, Meilensteinen, Festen und Geburtstagen, dazu alle drei Spieltage ein Gruß, manche mit Beilage.

## Kapitel 1: Das vergessene Glashaus
Ab Stufe 3, zehn Schritte mit allen sechs Bewohnern. Die Ruine neben der Schmiede wird Schritt für Schritt zum Glashaus (vier Bilder: `ruin`, `clear`, `frame`, `done`). Danach steht dort jeden Spieltag ein Korb Gemüse. Der Fortschritt gilt je Spielstand.

## Technik
- Regeln in `packages/shared/src/neighbors.ts`, `story.ts` und `letters.ts`. Alles wird aus Spieltag und Spielstand berechnet, der Server prüft jede Aktion (`story`, `basket`, `letter`, `stall`, `wish`) samt Standort.
- Einkäufe am Stand macht der Server in derselben Transaktion wie Käufe von Mitspielern. Neue Spalte `offers.by_npc` (Migration `0009_village.sql`).
- Ein neues Kapitel ist ein weiterer Eintrag in `CHAPTERS`.
- Tests: `packages/shared/test/solo.test.ts`, „Dorf kauft ein“ in `apps/server/test/economy.test.ts`.

## Noch offen
Tiefere Freundschaften mit eigenen Szenen, mehr Inhalte für höhere Stufen, weitere Kapitel.
