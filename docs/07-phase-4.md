# Phase 4: Wirtschaft

## Was es gibt
- **Tiere:** Huhn, Ziege, Schaf, Kuh und Schwein laufen sichtbar über die Farm, fressen und schlafen nachts. Sie geben Eier, Milch, Wolle und Trüffel, solange sie satt sind. Füttern, Striegeln, Umbenennen, Abgeben.
- **Ställe:** Hühnerstall (4 Tiere) und Weidestall (5 Tiere), je zweimal.
- **Betriebe:** Windmühle, Backofen, Käserei, Marmeladenküche und Webstube mit sieben Rezepten und je vier Plätzen in der Reihe. Die Arbeit läuft weiter, wenn niemand da ist.
- **Lager:** 120 Plätze, zehnmal um je 40 erweiterbar. Saatgut zählt nicht mit.
- **Marktplatz** (Smartphone und Seitenmenü): verkaufen an alle, kaufen, eigene Angebote zurückziehen.
- **Tausch und Geschenke** zwischen Freunden, mit bis zu vier Warenarten. Beim Tausch auch mit Münzen, beim Geschenk mit ein paar Worten.

Alle Preise, Zeiten und Stufen stehen in `packages/shared/src/animals.ts`, `works.ts`, `goods.ts`, `objects.ts` und `trade.ts`.

## Warum nichts doppelt entstehen kann
1. **Hinterlegung:** Angebotenes verlässt beim Einstellen sofort das Lager und liegt beim Angebot.
2. **Eine Transaktion:** Ein Abschluss ändert beide Spielstände und das Angebot gemeinsam oder gar nicht.
3. **Sperren in fester Reihenfolge:** erst beide Spielerzeilen nach Kennung, dann das Angebot. Von zwei gleichzeitigen Käufen gewinnt einer, der andere bekommt „nicht mehr da“.
4. **Nichts vom Client geglaubt:** Der Client schickt nur die Kennung des Angebots. Preis, Ware und Mengen liest der Server.

## Entscheidungen
| Thema | Umsetzung |
|---|---|
| Marktpreis | 50 % bis 500 % des Hofladenpreises, dazu 5 % Gebühr. Hält Münzen knapp und bremst Geldschieberei |
| Grenzen | 6 Angebote am Markt, 12 offene Tausche und Geschenke, 5 Geschenke am Tag |
| Ablauf | nach 48 Stunden nicht mehr annehmbar. Die Ware holt man selbst zurück, sie verfällt nicht |
| Volles Lager | Ernten, Einsammeln und Kaufen werden abgelehnt. Eigenes zurückholen geht immer |
| Hungrige Tiere | machen Pause, werden aber nicht krank und sterben nicht |
| Zufriedenheit | ab 70 % gibt es ein Stück mehr |
| Tierbewegung | aus der Serverzeit berechnet (`animalAt`), deshalb sehen Gäste die Tiere an derselben Stelle |
| Blockierte | sehen gegenseitig keine Angebote und können nicht handeln |

## Geprüft
Automatische Tests in `packages/shared/test/economy.test.ts` und `apps/server/test/economy.test.ts`: gleichzeitiger Doppelkauf, Annehmen gegen Ablehnen gegen Zurückziehen, manipulierte Anfragen, Ablauf, volles Lager, Nähe zum Gebäude. Dazu ein Durchlauf mit zwei Spielerkonten im Browser (Rechner und Handygröße): Verkauf, Tausch, Geschenk und Besuch.

## Bewusst nicht enthalten
Gruppen und Gruppensuche, Events und die Tierärztin Emma aus dem Konzept. Dafür gibt es keine Knöpfe. Münzen lassen sich nicht verschenken.
