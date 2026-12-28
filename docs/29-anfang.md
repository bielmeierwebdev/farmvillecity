# 29 Der Anfang

- **Film** (`ui/Intro.tsx`, Bilder in `game/introArt.ts`): Stadtzimmer im Regen, Postkarte von Großtante Wilma, Überfahrt mit dem Kutter. Texte in `packages/shared/src/intro.ts`.
- **Empfang**: Danach laufen Clara und Finn auf dem eigenen Hof heran (`FarmScene.greet`) und erklären die ersten Schritte. Gespielt wird sie wie eine Herzszene, mit einer Antwortauswahl.
- Aktion `intro`: Mit Antwort gelten Clara und Finn als kennengelernt. Ohne Antwort (übersprungen) begrüßen sie einen später wie bisher.
- Der Film startet nur auf Farmen, auf denen noch nichts passiert ist (`introOpen`), also bei neuen Konten und nach „Neu anfangen“. Ansehen geht jederzeit über Einstellungen → Spielstand → „Anfang ansehen“.
- Bricht die Verbindung im Empfang ab, spielt der Anfang beim nächsten Laden erneut.
- **Hinweisleiste** (`ui/Guide.tsx`, Regeln in `guideOf`): hacken, säen, gießen, warten, ernten, verkaufen. Sie verschwindet nach dem ersten Verkauf oder per Kreuz (je Farm im Browser gemerkt).
- Nach zwölf Ernten kommt ein Brief von Wilma mit einem Glas Honig.
- Tests: `packages/shared/test/intro.test.ts`.
