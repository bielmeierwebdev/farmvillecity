# Phase 5: Langzeitspiel

## Was es gibt
- **Vier neue Gebiete:** Flüsterwald (Holz, Pilze, Beeren), Spiegelsee (Angeln), Alter Steinbruch (Stein und Erz, ab Stufe 3) und Festwiese. Erreichbar zu Fuß über die Straßen oder über die Karte im Smartphone. Wer sich im selben Gebiet aufhält, sieht sich und kann chatten.
- **Sammelstellen:** 25 bis 60 Minuten nach dem Sammeln wieder ergiebig, für jede Person getrennt. Beeren und Pilze ruhen im Winter.
- **Angeln:** auf Wasser tippen, warten, beim Biss ziehen. Sechs Fischarten, abhängig von Gebiet, Jahreszeit, Uhrzeit und Wetter. Die Angel verleiht Ben. Im Winter wird durch ein Eisloch geangelt.
- **Feste:** Blütenfest, Sonnenwendfest, Erntefest und Lichterfest, jeweils vom 4. bis zum 27. Tag der Jahreszeit. Dazu gehören eigene Aufgaben, Fundstücke, Spenden am Feststand, ein gemeinsames Dorfziel mit drei Stufen und besonderer Schmuck gegen Festmarken.
- **Erfolge:** 17 Erfolge mit je drei Stufen. Gold bringt einen Titel fürs Profil.
- **Wochenaufgaben** zusätzlich zu den Tagesaufgaben.
- **Farmausbau:** drei Grundstückserweiterungen nach Osten und zwei Ausbaustufen des Hauses, bezahlt mit Münzen, Holz, Stein und Erz. Beides erlaubt mehr Felder.
- **Farmbewertung** mit bis zu fünf Sternen, sichtbar im eigenen Profil und für andere.

## Neue Inhalte sind Daten
| Was | Datei in `packages/shared/src` |
|---|---|
| Gebiete, Sammelstellen | `areas.ts`, Straßen in `map.ts` |
| Feste, Spenden, Dorfziel | `fests.ts` |
| Fischarten | `fishing.ts` |
| Erfolge und Titel | `trophies.ts` |
| Ausbaustufen, Farmbewertung | `estate.ts` |
| Wochenaufgaben | `quests.ts` |

Welches Fest läuft, ergibt sich allein aus der Serverzeit. Niemand muss es ein- oder ausschalten.

## Schutz vor Manipulation
- Der Server prüft Gebiet, Stufe und Nähe, bevor jemand sammelt, angelt oder spendet.
- Welcher Fisch wann anbeißt, legt der Server beim Auswerfen fest. Gezählt wird der Zeitpunkt, zu dem das Einholen beim Server ankommt, mit 0,6 Sekunden Spielraum für die Leitung. Seit Phase 6 erfährt der Client den Biss erst, wenn er passiert, siehe `09-phase-6.md`.
- Spenden und Dorfziel ändern sich in einer gemeinsamen Transaktion. Jede Belohnung gibt es einmal, und nur für Leute, die selbst gespendet haben.

## Entscheidungen
| Thema | Umsetzung |
|---|---|
| Sammelstellen je Person | Niemand schnappt anderen etwas weg |
| Dorfziel | bewusst niedrig (30, 100 und 250 Punkte), damit es auch mit wenigen Leuten erreichbar ist. Werte in `FEST_GOALS` |
| Festschmuck | nur während des passenden Festes zu kaufen, danach bleibt er stehen. Beim Wegräumen gibt es keine Erstattung |
| Grundstück | wächst nur nach Osten, damit nichts Vorhandenes verrutscht |

## Geprüft
Automatische Tests in `packages/shared/test/longterm.test.ts` und `apps/server/test/longterm.test.ts`. Die Datenbankumstellung lief zuerst an einer Kopie des vorhandenen Spielstands, ohne Verluste. Im Browser geprüft: alle Straßen in beide Richtungen, die Stufensperre, Sammeln, Angeln (Fang und zu frühes Ziehen), Spenden und Belohnungen, Erfolge, Haus- und Landausbau, Festschmuck, zwei Personen auf der Festwiese, Frühling und Winter sowie Handygröße. Sommer- und Herbstfest wurden in Phase 6 im Browser nachgeholt.

## Bewusst nicht enthalten
Gruppen, Obstplantage und Tierärztin Emma kamen erst mit Phase 6, siehe `09-phase-6.md`.
