# 22 Die Farm selbst bestimmen

Wunsch: Am Anfang stehen nur das Haupthaus und der Verkaufsstand, alles andere bestimmt man selbst.

- **Neue Farmen** (`newFarm` in `map.ts`) haben nur Haus und Hofladen. Die frühere Startausstattung (Scheune, Aufgabenbrett, Wege, Zäune, Teich, Bäume, Brunnen, Briefkasten und mehr) liegt im Lager. Felder legt man selbst an, das ist jetzt die erste Aufgabe. Das Grundstück ist frei von Wildwuchs, nur neu gekauftes Land ist verwildert.
- **Bestehende Farmen** ändern sich nicht von allein. Beim Gestalten gibt es „Farm leerräumen“ (Aktion `sweep`), wahlweise mit oder ohne Wildwuchs. Wildwuchs verschwindet dabei ohne Ertrag. Bepflanzte Beete, bewohnte Ställe und laufende Betriebe bleiben stehen, lassen sich aber verschieben. Rückgängig geht es nicht.
- **Haus und Verkaufsstand** lassen sich verschieben, aber nicht einlagern.
- **Scheune und Aufgabenbrett** lassen sich jetzt auch einlagern (`isLoose`), aber weder kaufen noch verkaufen. Lager und Aufgaben sind immer über die Leiste erreichbar.
- Aufstellen aus dem Lager zählt jetzt für die Aufgaben zum Dekorieren.
- `starterFarm` bleibt als Quelle der Ausstattung und für Tests mit alten Farmen.
