# Phase 6: Gruppen, Obstplantage und Tierärztin

## Was es gibt
- **Gruppen:** Kontakte im Smartphone, Reiter „Gruppe“. Gründen ab Stufe 3 für 200 Münzen, bis zu 30 Mitglieder, eine Gruppe je Person. Name, Beschreibung und Wappen sind frei wählbar, der Beitritt ist offen, auf Anfrage oder nur mit Einladung. Einladen geht über die Spielerkarte.
- **Gruppensuche** nach Namen. Ohne Suchwort erscheinen Gruppen mit freien Plätzen. Geschlossene Gruppen findet nur, wer nach ihrem Namen sucht.
- **Gruppenchat** als eigener Reiter in der Chatleiste. Die letzten 100 Zeilen bleiben gespeichert. Neue Mitglieder lesen nur, was seit ihrem Beitritt geschrieben wurde. Wer jemanden gesperrt hat, sieht dessen Zeilen nicht.
- **Wochenziel:** Ernten, Sammeln, Herstellen, Angeln und Helfen bringen Punkte. Ziel sind 60 Punkte je Mitglied, mindestens 150. Belohnung für alle, die selbst 20 Punkte beigetragen haben, einmal je Woche.
- **Obstplantage** (ab Stufe 2) nördlich vom Spiegelsee: Kirschen, Äpfel, Pflaumen und Honig, je nach Jahreszeit. Dazu Apfelkuchen, Pflaumenkuchen und Kirschmarmelade.
- **Emma, die Tierärztin:** Praxis im Dorf, eigener Tagesablauf mit Besuch auf der Farm, fünf Aufträge. Sie sagt, wie es den Tieren geht, und untersucht sie gegen Münzen. Danach bleiben sie 48 Stunden gepflegt. Ab drei Herzen kostet es die Hälfte.

## Rollen in der Gruppe
| Rolle | Darf |
|---|---|
| Leitung | alles: ändern, befördern, übergeben, entfernen, auflösen |
| Stellvertretung | Anfragen beantworten, einladen, Mitglieder entfernen |
| Mitglied | chatten, zum Wochenziel beitragen, verlassen |

Geht die Leitung, übernimmt die Stellvertretung oder das älteste Mitglied. Geht die letzte Person, verschwindet die Gruppe.

## Angeln: Schutz vor umgebauten Clients
Bisher kannte der Client Bisszeit und Fisch schon beim Auswerfen. Jetzt bleiben beide auf dem Server (`veil` in `fishing.ts` entfernt sie aus jeder Antwort). Der Server meldet den Biss erst in dem Moment, in dem er passiert. Außerdem gilt:
- Wer schneller zieht, als ein Mensch reagieren kann (110 ms), zieht zu früh.
- Nach 25 Fängen in einer Stunde beißen die Fische langsamer.

Ein Programm, das mit menschlicher Reaktionszeit auf die Meldung antwortet, lässt sich damit nicht ausschließen. Es kann aber weder vorausplanen noch den Fisch vorher kennen, und das Tempo ist gebremst.

## Wo was liegt
| Was | Datei |
|---|---|
| Regeln und Werte der Gruppen | `packages/shared/src/groups.ts` |
| Gruppen auf dem Server | `apps/server/src/groups.ts`, Migration `0006_groups.sql` |
| Oberfläche | `apps/client/src/ui/Group.tsx` |
| Untersuchung | `animals.ts` (`WELL_MS`, `CHECK_PRICE`), Aktion `checkup` in `actions.ts` |
| Plantage | `areas.ts`, Waren in `goods.ts`, Rezepte in `works.ts` |

## Entscheidungen
| Thema | Umsetzung |
|---|---|
| Tiere werden nicht krank | Emma ist ein Vorteil, kein Zwang. Wer sie nicht besucht, verliert nichts |
| Wochenziel | wird aus den Wochenzählern der Mitglieder berechnet. Wer die Gruppe verlässt, nimmt die eigenen Punkte mit |
| Belohnung | hängt an der Person, nicht an der Gruppe. Ein Wechsel bringt keine zweite |

## Geprüft
91 automatische Tests, darunter gleichzeitige Beitritte an der Obergrenze, Rechte, Sperren im Chat und mehrfaches Abholen. Die Datenbankumstellung lief zuerst an einer Kopie des vorhandenen Spielstands, ohne Verluste.

Im Browser mit zwei Personen: gründen, suchen, anfragen, annehmen, Gruppenchat. Mit einer Person: Untersuchung bei Emma, Honig und Pflaumen, Angeln mit Fang und verpasstem Biss, Sonnenwendfest (Fundstück, Spende) und Erntefest (Spende, erste Stufe des Dorfziels, Belohnung). Die Gruppenseite auch in Handygröße. Zwischen den Gebieten wurde dabei per Testbefehl gewechselt, nicht zu Fuß.

Nur durch automatische Tests geprüft, nicht im Browser: Einladungen, Rollenwechsel, Entfernen, Auflösen und das Abholen des Wochenziels. Emmas Aufträge und die neuen Rezepte sind im Browser nicht durchgespielt.

## Bewusst nicht enthalten
Bestätigung der E-Mail, weil kein Mailversand angebunden ist. Meldungen zu Namen und Personen werden gespeichert, eine Oberfläche zum Bearbeiten gibt es noch nicht.
