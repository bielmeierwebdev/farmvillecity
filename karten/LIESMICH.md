# Die Karte in Tiled bearbeiten

`welt.tmj` ist die Außenkarte des Spiels. Sie lässt sich mit dem kostenlosen Editor [Tiled](https://www.mapeditor.org) öffnen und ohne Änderung am Code bearbeiten.

1. `karten/welt.tmj` in Tiled öffnen, ändern, speichern.
2. `npm run karte` prüft die Karte und schreibt die Spieldaten. `npm run dev` und `npm run build` machen das von selbst.
3. Stimmt etwas nicht, bricht der Bau ab und nennt jede Stelle in einem Satz. Die alten Spieldaten bleiben dann stehen.

## Ebenen

| Ebene | Inhalt | Was geht |
|---|---|---|
| Boden | eine Kachel je Feld, lückenlos | frei malen mit dem Satz „boden“ |
| Bewuchs | Bäume, Büsche, Steine, Blumen | frei malen und löschen mit dem Satz „bewuchs“ |
| Fundgebiete | Rechtecke, in denen Wildes wächst (ausgeblendet) | verschieben, Größe ändern |
| Sperren | Felssturz, Brücke, Hecke, Moorpfad | verschieben, Größe ändern |
| Häuser | Rechtecke in der Größe der Zeichnung | verschieben |
| Dinge | Bänke, Laternen, Schilder, Stände | verschieben, kopieren, löschen, neu anlegen |
| Treffpunkte | Orte für Tagesabläufe, Feste und Reisen | verschieben |
| Fest (nur Ansicht) | Hof der Spieler, Start, Elfen | gesperrt, wird nicht gelesen |

Wiesen, die gleich aussehen, tragen eine farbige Ecke: rot für Dorf und Festwiese, weiß für den Hof.

## Eigenschaften eines Dings

| Name | Bedeutung |
|---|---|
| `bild` | Name der Zeichnung, zum Beispiel `bank`, `wegweiser`, `strassenlaterne` |
| `fest` | `false`: Man kann hindurchgehen. Fehlt die Angabe, versperrt das Ding seine Breite |
| `nach` | erscheint erst nach diesem Stadtprojekt, zum Beispiel `markt` |
| `vor` | verschwindet nach diesem Stadtprojekt |
| `aktion` | was beim Antippen geschieht: `sockel`, `brett`, `marktstand`, `eigenstand`, `faehre`, `mine` |

## Was geprüft wird

Größe und Raster, lückenloser Boden, bekannte Kacheln, vollständige und eindeutige Namen, keine überlappenden Häuser, vorhandene Bilder und Projekte, genug Höhe für Felswände. Außerdem muss jede Tür, jeder Treffpunkt, jede Elfe und jedes Ding mit Aktion zu Fuß erreichbar sein.

Auf den Hof dürfen keine Dinge und Häuser, denn der Platz gehört den Spielern. Boden und Bewuchs lassen sich dort ändern. Auf bestehenden Farmen kann dann aber ein Baum in einem Beet stehen, also besser nur vor dem Start ändern.

Welcher Fisch wo beißt, hängt an der Lage auf der Karte (`waterKind` in `packages/rules/src/land.ts`). Wer Gewässer weit verschiebt, passt das dort an.

## Kachelsätze neu zeichnen

`npm run karte:vorlagen` erneuert `boden.png` und `bewuchs.png` aus den Zeichnungen des Spiels. Die Karte bleibt dabei unberührt.
