# Offene Punkte

Stand 30.12.2026. Was hier fehlt, hat im Spiel keinen Knopf. Übergabe: [nachtbericht.md](nachtbericht.md)

## Gegenüber dem Plan noch nicht enthalten

| Thema | Stand |
|---|---|
| Bewegungen der eigenen Figur | Sie läuft und blinzelt. Beim Arbeiten schwingt das Werkzeug, der Arm bewegt sich nicht mit. Beim Reiten sitzt sie auf dem gesattelten Pferd, hat aber keine eigene Sitzhaltung. Eigene Bilder für Tragen, Essen, Tanzen fehlen |
| Bewegungen der Festgäste | Bis zu 10 Freunde stehen auf dem Fest. Sie tanzen und essen nicht und bringen nichts mit |
| Frisuren und Kleidung | 6 und 3, geplant waren rund 20 und 50. Hüte und Zubehör fehlen |
| Kinder nach der Hochzeit | nicht enthalten |
| Gegner in der Mine | 6 Arten, die Asset-Liste nannte 12 |
| Freundschaftsbaum, Freundesprofil | nicht enthalten |
| Windbewegung der Bäume | nicht enthalten |
| Karten im Editor „Tiled“ | Die Karte liegt als Text in `packages/content/src/world/terrain.ts` |

## Bekannte Grenzen

- **Was der Browser meldet:** Position der Figur, Ergebnis der Minispiele und Treffer durch Gegner kommen vom Browser. Der Server begrenzt sie, kann sie aber nicht nachmessen. Beute, Belohnung, Preise und Spielstand rechnet er selbst.
- **Leere Flächen:** Der Hof ist in der Mitte sehr sandig und im Winter recht grau.

## Vor einer Veröffentlichung nötig

- E-Mail-Adressen bestätigen. Bisher prüft das Spiel nur die Schreibweise. Dafür braucht es einen Versanddienst.
- Name prüfen oder ändern, siehe Risiken im [Plan](01-analyse-und-plan.md). Er steht nur in `packages/content/src/title.ts`.
- Impressum, Datenschutzerklärung und ein Weg, die eigenen Daten herunterzuladen.

## Später zu beachten

- **Bremse gegen Ausprobieren:** Sie zählt im Speicher eines Servers. Bei mehreren Servern muss sie in die Datenbank.
- **Entwicklungswerkzeug `drizzle-kit`:** Es bringt gemeldete, mittelschwere Lücken in alten Teilpaketen mit. Es läuft nur beim Entwickeln und ist nicht Teil des fertigen Spiels.
