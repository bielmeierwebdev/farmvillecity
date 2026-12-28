# 26 Mine und Wesen des Tals

## Alter Stollen

- Eingang im Alten Steinbruch, 20 Ebenen, vier Höhlenarten mit je fünf Ebenen: Stollen, Kristallhöhle, Pilzhöhle, Sternentiefe.
- Unter einem der Steine liegt die Leiter nach unten. Der Förderkorb hält auf 1, 5, 10, 15 und 20, sobald man dort war.
- Jeden Tag entstehen neue Höhlen (`packages/shared/src/cave.ts`). Server und Client berechnen sie aus demselben Tageswert. Der Server prüft Nähe, Ebene und ob ein Fund schon geholt wurde.
- Aktionen `dig` und `delve`, Regeln in `packages/shared/src/mine.ts`.

## Wesen

| Wesen | Ort und Zeit | Segen | Andenken |
| --- | --- | --- | --- |
| Mirabel, Mondmotte | Flüsterwald, 19 bis 5 Uhr, trocken | Mondstaub: Pflanzen wachsen schneller | Mondlaterne |
| Quilla, Nebelhüterin | Spiegelsee, 4 bis 10 Uhr oder bei Regen | Nebeldecke: Felder bleiben einen Tag nass | Nebelschale |
| Glimma, Kristallhüterin | Alter Stollen, Ebene 10 | Steinlied: doppelte Ausbeute | Herzkristall |
| Nox, Sternenfischer | Muschelbucht, 20 bis 5 Uhr, trocken | Sternenköder: doppelter Fang | Sternenangel |

- Reden und Schenken je einmal am Tag. Stufe 2 bringt den Segen, Stufe 3 das Andenken, Stufe 4 einen stärkeren Segen.
- Das Buch der Wesen liegt im Handy unter „Wesen“.
- Regeln: `packages/shared/src/spirits.ts`, Aktion `spirit`.
