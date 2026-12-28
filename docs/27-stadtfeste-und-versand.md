# 27 Stadtfeste, Talversand und neues Smartphone

## Keine Erfahrungspunkte mehr

- EP und Stufen sind weg. Neues wird allein durch Ernten freigeschaltet (`packages/shared/src/reach.ts`), ohne Balken und ohne Zahl.
- Belohnungen, die früher EP waren, sind jetzt Münzen. Die alte Spalte `players.xp` bleibt unbenutzt in der Datenbank, damit bestehende Farmen ohne Umstellung weiterlaufen.
- Angaben zu EP und Stufen der Farm in den älteren Dokumenten gelten nicht mehr.

## Stadtfeste

- Am 7., 14., 21. und 28. jeder Jahreszeit kommt das ganze Dorf zusammen, 16 Feste im Jahr. An Festtagen regnet es nicht. Die alten Dorfabende sind darin aufgegangen.
- Vier Arten: Suchen (acht Verstecke), Tanzen (Taktspiel, bis zu drei Tänze), gemeinsamer Topf (eine Zutat, je feiner, desto besser) und Angeln (Rangliste, Preise ab 1, 3 und 6 Fischen).
- Feste, Zeiten und Orte stehen in `packages/shared/src/feasts.ts`, die Begrüßungen in `feastlines.ts`. Ein neues Fest braucht nur einen Eintrag.
- Aktionen `feastFind`, `feastDance`, `feastPot`; beim Angelfest zählt `reel` mit. Der Server prüft Gebiet, Uhrzeit und Nähe. Den Takt beim Tanz misst der Client, der Server prüft nur die Mindestdauer und begrenzt die Belohnung.
- Beim Angelfest sind die Fänge der Dorfleute aus Tag und Uhrzeit berechnet und für alle gleich.

## Talversand

- App im Smartphone: Saatgut, Vorrat, Garten und Möbel, dazu jeden Tag vier Angebote mit 20 Prozent Rabatt.
- Finns Morgenrunde (15 Münzen) kommt am nächsten Spieltag um 7:30 Uhr, der Eilbote (60 Münzen) nach vier Spielstunden, also acht Minuten.
- Bezahlt wird beim Bestellen. Das Paket steht neben der eigenen Haustür und wird dort ausgepackt. Reicht der Platz im Lager nicht, bleibt es stehen.
- Regeln in `packages/shared/src/orders.ts`, Aktionen `order` und `unpack`.

## Smartphone

- Neuer runder Rahmen, Startbildschirm mit Uhr, Wetter, nächstem Fest und Paketstand, vier Apps je Reihe und eine feste Leiste unten. Jede App hat einen Zurück-Knopf.

## Geprüft

Automatische Tests in `packages/shared/test/feasts.test.ts` und `apps/server/test/feasts.test.ts`. Im Browser in Desktop- und Handygröße gespielt: Nestersuche, Tanz, Suppe, Angeltag, Glühwürmchennacht, Bestellung und Auspacken.
