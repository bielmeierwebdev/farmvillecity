# Übergabe, 30.12.2026

**Das Spiel ist im Browser spielbar, vom Anlegen der Farm bis zur Hochzeit.** Starten mit `npm run dev`, dann http://localhost:5180 öffnen. In der Datenbank war kein Konto gespeichert, bitte einmal neu registrieren.

## Was du ausprobieren kannst

| Bereich | Umfang |
|---|---|
| Welt | eine zusammenhängende Karte mit 256 × 192 Kacheln, vier Jahreszeiten, Tag und Nacht, sieben Wetterlagen, 28 begehbare Innenräume |
| Farm | 42 Pflanzen, 8 Obstbäume, Dünger, Sprenger, Gewächshaus, zwei Landkäufe |
| Tiere | 10 Arten, dazu Hund, Katze und Pferd |
| Jungtiere, Wildtiere | eigene Bilder für alle 10 Jungtiere; Schmetterlinge, Libellen, 4 Vogelarten, Frösche, Eichhörnchen und Glühwürmchen je nach Jahreszeit, Wetter, Uhrzeit und Boden |
| Einführung | Begrüßung durch Adele, Zettel mit sieben ersten Schritten, Hilfefenster (Taste H) |
| Herstellen | 12 Werkstätten mit je 3 Stufen und 55 Rezepten, 50 Gerichte, 14 Bauanleitungen |
| Angeln, Mine | 45 Fische mit Minispiel, 60 Ebenen in 4 Zonen, 12 Gegnerarten |
| Bewohner | alle 20 mit Tagesablauf, Gesprächen, Geschenken und zusammen 70 Herzszenen, 10 davon heiratbar, dazu 24 Elfen |
| Stadt | 8 Bauprojekte, Museum, Briefe, 40 Erfolge |
| Feste | alle 14, mit Schmuck, Aktivität und Feststand |
| Freunde | Anfrage per Code, täglich ein Geschenk an jeden Freund, Besuch auf Festen auch ohne online zu sein |
| Eigene Figur | 20 Frisuren, 50 Kleidungsstücke, freie Farben, später am Kleiderschrank änderbar |

## Entschieden ohne Rückfrage, bitte ansehen

1. **Bilder ohne deine Freigabe:** Dorfhäuser, Tiere, Elfen, Symbole, Möbel, Spielfigur und die drei Jahreszeiten nach dem Frühling. Die freigegebenen Bewohner sind unverändert.
2. **Pixelgröße:** Erledigt am 30.12.2026. Alle Figuren sind im Raster der Landschaft neu gezeichnet und eingebaut.
3. **Texte:** Gespräche und Szenen folgen dem Bewohnerkonzept, der Wortlaut ist neu.
4. **Geräusche** erzeugt das Spiel selbst, die Musik kommt seit dem 30.12.2026 aus fertigen Stücken (docs/10-musik.md). Ich kann nichts hören, bitte hör hinein. Beides lässt sich leiser stellen.
5. **Freunde** finden sich über einen Code und müssen zustimmen. Geschenke kommen aus einer festen Liste, je Freund eines am echten Kalendertag.
6. **Häuser** sind immer offen, verkauft wird nur zu den Öffnungszeiten.
7. **Schwerste Fische** habe ich nach einer Rechnung leichter gemacht. Die legendären bleiben schwer.

## Was geprüft ist

- 85 automatische Tests, Typprüfung, Bau der fertigen Fassung und 620 Prüfungen der Landschaft: alle ohne Fehler.
- Im Browser ausprobiert, teils mit künstlich gefüllter Testfarm: Registrierung, Aussehen, hacken bis verkaufen, Truhe, Einkaufen, Bauprojekt samt Brücke, Werkstatt, Tiere, Mine mit Kampf, Herzszene, Antrag und Hochzeit, Freundschaft und Geschenk, Eiersuche mit Freundin als Gast, Umkippen um 2 Uhr.
- Alle 14 Festfenster geöffnet. Bis zum Ende gespielt habe ich nur die Eiersuche, die übrigen Regeln prüfen die automatischen Tests.

## Was nicht geprüft ist

- **Tempo:** Mein Testfenster zeigt fast keine Bilder je Sekunde. Ob es flüssig läuft, siehst nur du.
- **Spielgefühl** von Angeln, Tanz und Kampf in Echtzeit.
- **Echtes Handy oder Tablet:** nur die schmale Ansicht ist geprüft, nicht das Tippen auf einem Gerät.
- **Balance:** Ein ganzes Jahr ist durchgerechnet, siehe [09-spieljahr.md](09-spieljahr.md). Von Hand gespielt hat es noch niemand.

Was gegenüber dem Plan fehlt, steht in [offen.md](offen.md).
