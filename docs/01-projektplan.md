# Projektplan

## Ausgangslage
Das Repository war leer. Es gab keinen Code, keine Assets und keine Vorgaben außer dem Konzept.
„FarmVille Life“ ist ein **Arbeitstitel**: „FarmVille“ ist eine Marke von Zynga. Vor einer Veröffentlichung braucht das Spiel
einen eigenen Namen. Er steht nur an einer Stelle (`GAME_TITLE` in `packages/shared/src/config.ts`).

## Phasen und Fertig-Kriterien
| Phase | Inhalt | Fertig, wenn |
|---|---|---|
| 1 Prototyp (fertig) | Farmkarte, Avatar, Anbau, Werkzeuge, Bauen, HUD, Smartphone v1, Server mit Speicherung | Ein neuer Spieler kann säen, gießen, ernten, verkaufen und dekorieren; alles übersteht einen Neustart |
| 2 NPCs (fertig) | 5 Bewohner, Dialoge, Tagesabläufe, Quests, Freundschaft, Erinnerungen; Dorfkarte | NPCs folgen ihrem Ablauf auch ohne Spieler |
| 3 Multiplayer (fertig) | Konto mit Passwort, Räume, Positionen, Chat, Freunde, Farmbesuche | Zwei Browser sehen sich ruckelfrei im Dorf |
| 4 Wirtschaft (fertig) | Tiere, Produktionsgebäude, Lagergrenzen, Markt, Handel | Handel ist transaktional und nicht duplizierbar |
| 5 Langzeit (fertig) | Erfolge, Events, neue Gebiete, Erweiterungen | Saisoninhalte laufen datengetrieben |
| 6 Gemeinschaft (fertig) | Gruppen, Obstplantage, Tierärztin Emma, sicheres Angeln | Zwei Personen finden sich in einer Gruppe und chatten |

## Regeln
- Was keine Funktion hat, erscheint nicht in der Oberfläche. Apps und Menüs späterer Phasen fehlen, statt ausgegraut zu sein.
- Der Server entscheidet über Zeit, Geld, Waren und Bauplätze. Der Client zeigt an und fragt an.
- Neue Pflanzen, Dekorationen und Aufgaben sind Daten in `packages/shared`, kein neuer Code.
