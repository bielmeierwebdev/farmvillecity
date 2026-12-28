# 18 Farben und Gartenschmuck

Dritter Schritt des Umbaus.

## Bedienung
- Im Gestaltungsmodus (Werkzeug 7) ein Gebäude oder einen Zaun antippen, dann **Streichen**. Streichen kostet nichts und lässt sich rückgängig machen.
- **Farmhaus (alle Stufen):** Dach, Wände, Haustür, Fensterläden. **Scheune, Hühnerstall, Weidestall:** Dach und Wände. **Hofladen:** Markise. **Zaun, Tor, Bank, Blumenkarren:** Holz. **Schaukel, Picknicktisch:** Holz und Stoff.
- Zäune werden als ganzer Zug gestrichen oder Stück für Stück. Neue Zäune lassen sich gleich in Farbe ziehen.
- Der Anstrich bleibt beim Verschieben und beim Hausausbau. Im Dekolager geht er verloren, „Rückgängig“ bringt ihn zurück.
- **Neu im Katalog:** Steinmauer, Hecke, Sonnenblumen, Lavendel, Rosen, Holzstapel, Windrad, Vogeltränke, Rosenbogen, Blumenkarren, Picknicktisch, Hollywoodschaukel (ab Stufe 3, zum Hinsetzen), Goldener Hahn (ab Stufe 6).

## Technik
- `packages/shared/src/paint.ts` kennt Farbtöpfe (`PAINTS`) und streichbare Flächen (`COATS`). Gespeichert werden nur Namen, etwa `{ roof: 'blue' }`, in der Spalte `objects.look` (Migration `0011_paint`).
- Gestrichen wird über die Aktion `design` mit `paint`. Der Server lehnt unbekannte Farben und falsche Flächen ab.
- Es gibt keine zusätzlichen Bilder je Farbe: `repaint` im Client tauscht die sieben Stufen der alten Farbrampe gegen die der neuen, einmal je Anstrich. Ein Test prüft, dass jede Ausgangsfarbe im Bild vorkommt. Wer ein Modell umfärbt, muss `COATS` anpassen.
- Neue Modelle stehen in `tools/assets/src/models/garden.ts` und liegen im Bildblatt `land.png`.

## Danach
Verwilderte Ecken freiräumen, Werkzeuge verbessern, Sprinkler, tiefere Freundschaften.
