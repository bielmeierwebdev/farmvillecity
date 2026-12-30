# Offene Punkte

Stand 30.12.2026. Was hier fehlt, hat im Spiel keinen Knopf. Übergabe: [nachtbericht.md](nachtbericht.md)

## Am 30.12.2026 ergänzt

Alle acht Punkte, die hier als fehlend standen, sind umgesetzt.

| Thema | Umsetzung |
|---|---|
| Bewegungen der eigenen Figur | Der Arm führt das Werkzeug. Dazu Sitzhaltung im Sattel, Tragen über dem Kopf, Essen, Tanzen |
| Bewegungen der Festgäste | Bis zu 10 Freunde tanzen, essen, winken und bringen etwas vom eigenen Hof mit. Auf der Festtafel darf man je Freund einmal probieren |
| Frisuren und Kleidung | 20 Frisuren, 23 Schnitte, 15 Hüte, 12 Zubehörteile. Umziehen am Kleiderschrank im Haus |
| Kinder nach der Hochzeit | bis zu zwei, im großen Haus, ab 14 Tagen Ehe. Säugling, Krabbelkind, Kind |
| Gegner in der Mine | 12 Arten, zwei davon mit neuem Verhalten (lauern, rollen) |
| Freundschaftsbaum, Freundesprofil | Baum neben dem Haus mit einer Blüte je Freund, der in den letzten sieben Tagen gespielt hat. Steckbrief ohne Kontodaten |
| Windbewegung der Bäume | drei Biegungen, Stärke nach Wetter. Aus bei „weniger Bewegung“ im System |
| Karten im Editor „Tiled“ | [karten/welt.tmj](../karten/LIESMICH.md) ist die Quelle, geprüft bei jedem Bauen. Im Editor selbst noch nicht geöffnet, weil Tiled auf dem Rechner fehlt |

## Beim Abgleich mit dem Plan gefunden (30.12.2026)

Einführung, Geräusche, Jungtiere und Wildtiere sind seit dem 30.12.2026 eingebaut. Am selben Tag kamen dazu: Brunnen auf dem Hof, Elfensuche mit Liste und Hofhilfe, neue Bilder für Schwein, Schaf, Alpaka und Kuh, Wiesenflecken auf dem Hof und ein bepflanzter Marktplatz. Offen sind noch:

- **Klang beurteilen:** Lautstärke, Länge und Tonlage aller Geräusche sind gemessen, gehört hat sie noch niemand.
- **Bewohner untereinander:** sie reden nicht miteinander.
- **Auswahl:** nur ein Pferd, keine Fellfarben, keine Riesenpflanzen, keine Rätsel in der Mine.

## Bekannte Grenzen

- **Was der Browser meldet:** Position der Figur, Ergebnis der Minispiele und Treffer durch Gegner kommen vom Browser. Der Server begrenzt sie, kann sie aber nicht nachmessen. Beute, Belohnung, Preise und Spielstand rechnet er selbst.
- **Elfen nach langer Zeit:** Dauer, Ruhetage und Zahl der versorgten Felder sind gerechnet, aber noch nicht über ein ganzes Jahr gespielt.

## Vor einer Veröffentlichung nötig

- E-Mail-Adressen bestätigen. Bisher prüft das Spiel nur die Schreibweise. Dafür braucht es einen Versanddienst.
- Der neue Name „Sonnental“ (seit 30.12.2026) ist rechtlich nicht geprüft, zum Beispiel beim Markenamt. Er steht in `packages/content/src/title.ts`, dazu als Ortsname in einigen Texten und auf dem Ortsschild (`landschaft/geraete.mjs`).
- Impressum, Datenschutzerklärung und ein Weg, die eigenen Daten herunterzuladen.

## Später zu beachten

- **Bremse gegen Ausprobieren:** Sie zählt im Speicher eines Servers. Bei mehreren Servern muss sie in die Datenbank.
- **Entwicklungswerkzeug `drizzle-kit`:** Es bringt gemeldete, mittelschwere Lücken in alten Teilpaketen mit. Es läuft nur beim Entwickeln und ist nicht Teil des fertigen Spiels.
