# Phase 7: Farmteich, Strand und Bootsfahrt

## Was es gibt
- **Farmteich:** Mit der Hand als Werkzeug auf den eigenen Teich tippen. Dort beißen Barsch und Karpfen, etwas schneller als am See. Voraussetzung ist wie überall Bens Angel, also ein erstes Gespräch mit Ben.
- **Muschelbucht:** neues Gebiet, erreichbar über das Südufer des Spiegelsees oder die Karte im Smartphone. Sand, Brandung, Palmen, Strandkörbe zum Hinsetzen, Steg. Muscheln und Treibholz lassen sich sammeln und wachsen nach.
- **Meeresfische:** Hering, Flunder, Makrele und Wolfsbarsch. Aus Hering und Karotten wird im Backofen Fischsuppe.
- **Kutter „Möwe“:** Eine Fahrt kostet 60 Münzen und dauert 6 Minuten. Draußen beißt es schneller, und Thunfisch, Schwertfisch und Laternenfisch gibt es nur dort.
- **Gemeinsam fahren:** Bis zu drei Freunde steigen am Steg für je 15 Münzen zu. Das Geld bekommt, wer den Kutter gemietet hat. Wer zwischendurch an Land geht, kommt ohne neue Zahlung zurück, solange die Fahrt läuft.

## Schutz auf dem Server
- Aufs Meer kommt nur, wer eine laufende, bezahlte Fahrt hat. Mieten und Zusteigen gehen nur direkt am Kutter.
- Zusteigen geht nur bei Freunden. Beide Spielstände ändern sich in einer Transaktion, doppelte Klicks zahlen nur einmal.
- Das Ende der Fahrt bestimmt die Serverzeit. Danach holt der Server alle zurück und lehnt weitere Würfe ab.
- Bisszeit und Fisch bleiben wie bisher geheim.

## Wo was liegt
| Was | Datei |
|---|---|
| Fahrt, Preise, Zusteigen | `packages/shared/src/boat.ts`, Aktion `sail` in `actions.ts` |
| Fischarten und Tempo je Gewässer | `packages/shared/src/fishing.ts` |
| Strand und Deck | `areas.ts`, Küstenlinie in `map.ts` |
| Räume auf See | `apps/server/src/world.ts` |
| Bootsfenster | `apps/client/src/ui/Boat.tsx` |

Eine Datenbankumstellung ist nicht nötig, die Fahrt steht im vorhandenen Feld `life`.

## Entscheidungen
| Thema | Umsetzung |
|---|---|
| Der Kutter fährt nicht über eine Karte | Das Deck steht still, das Meer zieht vorbei. So bleiben Laufen und Angeln an Bord genau |
| Das Meer friert nicht zu | Im Winter wird nur auf Teich und Seen durchs Eis geangelt |
| Handy | Solange die Angel im Wasser ist, blendet sich der Chat aus |

## Geprüft
97 automatische Tests, darunter Fahrt ohne Bezahlung, doppeltes Mieten und Zusteigen im selben Moment, Zusteigen ohne Freundschaft und Angeln nach Ablauf.

Im Browser: Angeln am Farmteich, am Strand und auf See, Muscheln sammeln, Strandkorb, Winter und Nacht, Karte und Seefahrt in Handygröße. Zu zweit: mieten, zusteigen, Bezahlung auf beiden Seiten, Chat an Bord, gemeinsames Anlegen nach Ablauf. Zwischen den Gebieten wurde dabei per Testbefehl gewechselt, nicht zu Fuß.

Nicht im Browser durchgespielt: Fischsuppe kochen, volles Boot mit vier Personen und der Fang der drei Hochseefische.
