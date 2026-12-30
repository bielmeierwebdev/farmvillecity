# Farmville City

Farm-Rollenspiel für den Browser in HD-Pixelart. Man bewirtschaftet einen Hof, freundet sich mit 20 Bewohnern an und baut ein halb verlassenes Dorf wieder zur Stadt auf.

## Starten

Voraussetzung ist Node.js ab Version 22.12. Einmalig die Pakete laden:

```powershell
npm install
```

Spiel starten und http://localhost:5180 öffnen:

```powershell
npm run dev
```

Beenden mit Strg+C. Gesteuert wird mit WASD oder Pfeiltasten und Leertaste, per Mausklick oder am Touchgerät mit Daumenfeld. Alle Tasten stehen im Spiel unter Einstellungen.

Konten und Farmen liegen im Ordner `.data` auf diesem Rechner. Wer ihn löscht, löscht alle Farmen.

## Prüfen

| Befehl | Was er tut |
|---|---|
| `npm test` | alle automatischen Tests |
| `npm run typecheck` | Typprüfung |
| `npm run build` | fertige Fassung in `apps/*/dist` bauen |
| `node landschaft/pruefen.mjs` | Nähte, Farben und Maße der Landschaft |

## Wo steht was?

| Ordner | Inhalt |
|---|---|
| `apps/client` | Spielwelt (`src/game`) und Oberfläche (`src/ui`) im Browser |
| `apps/server` | Konten, Spielstände, Befehle, Freunde |
| `packages/content` | Daten: Karte, Pflanzen, Tiere, Rezepte, Bewohner, Texte, Feste |
| `packages/rules` | reine Spielregeln und Format des Spielstands |
| `packages/protocol` | Nachrichten zwischen Client und Server |
| `tools/assets` | legt die Grafiken für den Client bereit |
| `landschaft` | Zeichenprogramme für Boden, Häuser, Tiere, Möbel und Symbole |
| `figuren` | Zeichenprogramme und fertige Bilder der Bewohner |
| `docs` | Plan, Konzept, Architektur, offene Punkte |

Online-Betrieb: [docs/08-render.md](docs/08-render.md). Mehr dazu in [docs/06-architektur.md](docs/06-architektur.md). Der aktuelle Stand steht in [docs/nachtbericht.md](docs/nachtbericht.md), was noch fehlt in [docs/offen.md](docs/offen.md).
