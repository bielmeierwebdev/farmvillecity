# 20 Hacken überall

Vierter Schritt des Umbaus, zweiter Teil.

## Bedienung
- **Axt und Spitzhacke** stehen in der Werkzeugleiste: auf der Farm auf den Tasten 8 und 9, in Dorf, Wald, Steinbruch und den anderen Gebieten auf 2 und 3.
- Mit der Axt fällst du Eichen, Tannen, Birken und Apfelbäume, mit der Spitzhacke zerschlägst du Findlinge. Das geht auf der Farm und in allen Gebieten. Mit der Hand schüttelst du Bäume weiterhin.
- In den Gebieten bleibt ein Stumpf stehen, nach drei Spieltagen ist der Baum nachgewachsen. Auf der eigenen Farm ist der Baum weg, den Stumpf gräbst du extra aus.
- Jeden Morgen liegen in jedem Gebiet neue Äste, Steine, Unkraut und Stümpfe herum. Die räumst du auch mit der Hand auf. Was liegen bleibt, ist am nächsten Tag woanders.
- Bessere Werkzeuge brauchen weniger Schläge und bringen in den Gebieten mehr. Eigene Bäume bringen keinen Zuschlag.
- Holz und Stein bringen im Hofladen nur noch 4 Münzen (vorher 8 und 9), weil es jetzt viel mehr davon gibt.
- Obstbäume der Plantage und Palmen bleiben stehen.

## Technik
- `packages/shared/src/chop.ts`: was sich hacken lässt, Nachwachsen und `litter`, das Herumliegende eines Tages. Es wird aus Tag und Gebiet berechnet und nicht gespeichert.
- `life.cut` merkt sich je Person den Tag, an dem etwas gehackt wurde. Einträge älter als drei Tage fallen weg. Alle sehen also ihren eigenen Wald, Mitspieler nehmen sich nichts weg.
- Gefällte Bäume versperren die Kachel weiter, damit die Wege der Dorfleute und die Prüfung der Schritte für alle gleich bleiben. Herumliegendes gibt es nur dort, wo ringsum frei ist.
- Aktion `chop` mit `area`. `world.ts` prüft Gebiet und Abstand.

## Danach
Sprenger, siehe `21-sprenger.md`. Dann tiefere Freundschaften bis zur Hochzeit.
