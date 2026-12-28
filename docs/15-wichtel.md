# 15 Wichtel

Im Tal verstecken sich acht Wichtel, einer je Gebiet: Krume (Dorf), Knolle (eigene Farm), Moosbert (Flüsterwald), Tropf (Spiegelsee), Flausch (Obstplantage), Kiesel (Steinbruch), Perle (Muschelbucht) und Funkel (Festwiese, nachts). Namen, Aussehen und Sprüche sind eigene Erfindungen.

## Suchen
- Jeder hat seine Uhrzeit, manche hängen auch am Wetter. Reine Jahreszeit-Bedingungen gibt es nicht, weil man sonst zu lange warten müsste.
- Das Versteck wechselt an jedem Spieltag. Es wird aus Spieltag und Wichtel berechnet (`gnomeSpot`), nichts wird gespeichert, und Server und Client kommen zum selben Ergebnis.
- Verstecke liegen hinter Büschen, Bäumen, Kisten und Ähnlichem (`HIDEOUTS`). Sie sind zu Fuß erreichbar und nicht von Häusern oder Bäumen davor verdeckt.
- Man sieht ein Stück Mütze. Ab und zu schaut der Wichtel weiter heraus und kichert, wenn man in der Nähe ist. Beim Betreten verrät eine Meldung einmal je Spieltag, dass hier jemand steckt.
- Aktion `gnome`: Der Server prüft Uhrzeit, Gebiet und Abstand. Belohnung: 60 Münzen, 1 Sonnentaler, 25 EP, für alle acht zusätzlich 500 Münzen, 5 Sonnentaler und 100 EP.

## Helfen
- Gefundene Wichtel wohnen auf der eigenen Farm, ums Farmhaus oder ums Pilzhaus (Deko, 150 Münzen).
- Jeder hilft einmal je Spieltag (`gnomeHelp`): gießen, bis zu 20 Felder ernten, striegeln oder Waren und Münzen bringen. Gibt es nichts zu tun, bleibt die Hilfe erhalten.
- Gießen, Ernten und Striegeln laufen über dieselben Regeln wie von Hand (`chain` in `actions.ts`).

## Wo man sie sieht
Wichtelbuch im Smartphone (über Erfolge oder einen Klick auf einen Wichtel), Erfolg „Wichtelfreundschaft“, Briefe von Finn und Emma.
