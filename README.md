# FarmVille Life

Gemütliches Farm-Browsergame in isometrischer Pixel-Art, auf Alleinspielen ausgelegt, mit Mitspielern als Zugabe. Das Dorf handelt, schreibt Briefe und kommt zu Besuch, und Kapitel 1 erzählt vom vergessenen Glashaus. Die Zeit läuft nur, während du spielst, und Aufgabenlisten gibt es keine. Hundert Elfen kann man auf den Hof locken, das Handy verrät, wie. Mit Professor Quirin baust du die alte Sternwarte wieder auf. Die Farm gestaltest du frei: Wege und Zäune ziehen, Gruppen versetzen, einlagern und rückgängig machen. Auch das Gelände formst du selbst: Teiche, Bäche, Brücken, Böden und mehr Land. Außerdem: eigene ausbaubare Farm mit Feldern, Tieren und Betrieben, gemeinsames Dorf mit elf Bewohnern, Konto, Chat, Freunde, Farmbesuche, Gruppen, Marktplatz, Tausch und Geschenke. Dazu Wald, See, Strand, Obstplantage, Steinbruch und Festwiese, Angeln, Bootsfahrten, vier Jahreszeitenfeste und Erfolge. Das eigene Haus ist begehbar, lässt sich einrichten und um Zimmer erweitern, und an allen Orten gibt es Dinge zum Anklicken und Fundstücke zu sammeln. Haus, Ställe und Zäune streichst du in deinen Farben. Verwilderte Ecken räumst du frei und lässt mit dem Holz und Stein in der Schmiede deine Werkzeuge verbessern: Kupfer, Stahl, Gold. Bäume fällst du überall im Tal, und jeden Morgen liegt neues Holz und Gestein herum. Sprenger aus der Schmiede gießen deine Felder jeden Morgen von selbst. Mit den Dorfleuten wächst du über zehn Herzen und eigene Szenen zusammen, bis hin zur Hochzeit. An vier Tagen je Jahreszeit feiert das ganze Dorf ein Stadtfest mit Suchspiel, Tanz, großem Topf oder Angelwettbewerb. Per Smartphone bestellst du beim Talversand, das Paket kommt später vor die Haustür.

## Starten

Voraussetzung: Node.js 22.

    npm install
    npm run dev

Danach http://localhost:5173 öffnen. Der Spielserver läuft auf Port 3001, die eingebettete Datenbank liegt in `.data/pg`.

Fertiger Build mit einem einzigen Prozess: `npm run build`, dann `npm start` (Port 3001). Online stellen: `docs/11-render.md`.

| Befehl | Zweck |
| --- | --- |
| `npm test` | Regel- und Servertests |
| `npm run typecheck` | Typprüfung |
| `npm run assets` | alle Grafiken neu erzeugen |

| Umgebungsvariable | Bedeutung |
| --- | --- |
| `PORT` | Port des Servers bei `npm start` |
| `DATABASE_URL` | echtes PostgreSQL statt der eingebetteten Datenbank |
| `FL_DATA_DIR` | anderer Ordner für die eingebettete Datenbank |
| `FL_TIME_OFFSET_MS` | nur zum Testen: verschiebt die Serverzeit |

## Steuerung

Klicken oder tippen: hingehen, Werkzeug benutzen oder jemanden ansprechen. Die Straßen am Kartenrand führen in andere Gebiete. Auf Wasser tippen (Farmteich mit der Hand als Werkzeug, Dorf, See, Strand, auf dem Boot): angeln, beim Biss erneut tippen oder Leertaste, dann zum Einholen halten und rechtzeitig loslassen. F: auf- und absteigen, wenn du ein Pferd hast. Über Felder ziehen: mehrere bearbeiten. WASD oder Pfeile: laufen. E oder Leertaste: Werkzeug. 1 bis 7: Werkzeugwahl (im Haus 1 bis 3). Auf das Haus klicken: hineingehen. Q: winken. Enter: chatten. R: drehen. Mausrad: zoomen.

## Aufbau

- `packages/shared`: Spielregeln, die Server und Client gemeinsam nutzen
- `apps/server`: Spielserver, entscheidet über jede Aktion
- `apps/client`: Spielwelt (Phaser) und Oberfläche (React)
- `tools/assets`: Generator für alle Grafiken
- `docs`: Projektplan, Architektur, Assets, Umsetzungsplan

## Noch nicht enthalten

Eine Bestätigung der E-Mail, weil kein Mailversand angebunden ist, und eine Oberfläche zum Bearbeiten von Meldungen. Dafür gibt es im Spiel bewusst keine Knöpfe. Der Spieltitel steht in `GAME_TITLE` (`packages/shared/src/config.ts`) und im `<title>` von `apps/client/index.html`.
