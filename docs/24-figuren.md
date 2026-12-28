# 24 Neuer Look

Wunsch: niedliche Figuren und eine Grafik im Geist klassischer Farmspiele, aber in der schrägen Ansicht. Alles ist selbst gezeichnet, nichts übernommen.

- **Figuren**: großer weicher Kopf ohne spitzes Kinn, große Augen, klare dunkle Kontur, kräftige Farben (`tools/assets/src/models/avatar.ts`).
- **Welt**: dieselbe Kontur und Farbwelt für Häuser, Bäume, Steine, Möbel und Symbole.
- Gespeicherte Figuren bleiben gültig.
- Neu zeichnen in `tools/assets`: `tsx src/build.ts world|house|land|cave|spirits|ui|avatar:i/n`.

**Handy**: Der Aufgabenkasten ist auf kleinen Bildschirmen eingeklappt, auch nach dem Drehen (`phoneSize` in `apps/client/src/ui/Hud.tsx`).
