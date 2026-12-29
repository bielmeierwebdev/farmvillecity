# 30 Der große Umbau

Richtung Stardew Valley und Harvest Moon, mit eigenen Figuren, Texten und Grafiken.

- **Zeit**: Jede Farm hat ihre eigene Uhr. Sie läuft nur, solange jemand auf der Farm im Spiel ist (`apps/server/src/clocks.ts`, Spalte aus Migration `0013_clock`). Ein Tag dauert etwa 17 echte Minuten, von 6 Uhr bis 2 Uhr nachts. Wer schläft, wacht um 6 Uhr auf. Pflanzen, Tiere und Bäume wachsen über Nacht (`day.ts`, `growth.ts`).
- **Keine Aufgaben mehr**: Tagesaufgaben und Gefallen sind entfernt.
- **Rucksack** (`bag.ts`): 12, 24 oder 36 Fächer, Ausbau im Hofladen. **Lagertruhen** (`store_chest`) baut man im Rucksack unter „Werkeln“.
- **Hände**: Äste, Steine und kleine Tiere hochheben, einstecken oder ablegen. Tiere streicheln, bürsten, melken.
- **Bauen**: Ställe und Werkstätten kosten Münzen, Holz und Stein. Hedda braucht zwei Nächte. Offene Baustellen stehen in `life.sites`.
- **Pflanzen**: 21 Sorten in `crops.ts`. **Bäume** (`trees.ts`): Eicheln, Zapfen und Birkensamen vom Fällen, Obstsetzlinge aus dem Hofladen. Samen in die Hand nehmen, auf freie Wiese tippen.
- **Alte Sternwarte** (`tower.ts`, `ui/Tower.tsx`): Ruine auf dem Hof, vier Abschnitte mit Professor Quirin. Je Abschnitt eine Nacht. Danach jede Nacht eine Sternschnuppe und die Wettervorhersage.
- **Neue Leute** (`folk.ts`): Quirin (Erfinder, Steinbruch), Hedda (Zimmerin, Flüsterwald), Thilda (Wirtin, Dorf), Jonte (Musiker, Muschelbucht), Ayla (Gärtnerin, Obstplantage). Jede Person hat Tagesablauf, vier Herzszenen und eigene Texte, auch als Paar.
- **Herzszenen** starten von selbst, wenn man in die Nähe kommt (`FarmScene.lure`). Bedingungen sind Herzen, Ort, Uhrzeit, Jahreszeit und Wetter.
- **Gespräche**: Sätze zur Jahreszeit und zum Tag vor einem Fest in `seasonlines.ts`.
- **100 Elfen** statt acht Wichteln (`gnomes.ts`, `elves.ts`): 30 sind versteckt, 70 ziehen ein, sobald etwas geschafft ist. Das Elfenbuch im Handy zeigt zu jeder den Weg und den Stand. Die ersten acht helfen einmal am Tag. Zugaben bei 8, 25, 50, 75 und 100. Seit Dokument 32 läuft nur herum, wer an diesem Tag hilft.
- Im Code heißen die Elfen weiter `gnome`, damit gespeicherte Funde gültig bleiben.
