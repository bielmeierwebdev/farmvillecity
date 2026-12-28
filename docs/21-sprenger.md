# 21 Sprenger

Vierter Schritt des Umbaus, dritter Teil.

## Bedienung
- Oskar baut in der Schmiede drei Sprenger. Kaufen lassen sie sich nicht.

| Sprenger | Gießt | Kosten | Ab Stufe |
| --- | --- | --- | --- |
| Kupfer | die 4 Felder daneben | 150 Münzen, 4 Holz, 8 Stein | 3 |
| Stahl | die 8 Felder ringsum | 500 Münzen, 15 Stein, 3 Erz | 6 |
| Gold | die 24 Felder ringsum | 1500 Münzen, 30 Stein, 8 Erz | 9 |

- Fertige Sprenger liegen im Lager. Aufgestellt werden sie beim Gestalten unter „Hof“. Blaue Kacheln zeigen, wie weit sie reichen, auch beim Draufzeigen mit der Hand.
- Steht schon ein Beet an der Stelle, muss es zuerst mit der Sichel weg.
- Die Felder sind jeden Tag von 6 bis 16 Uhr nass und wachsen in dieser Zeit doppelt so schnell. Das gilt auch, wenn niemand spielt. Gießen von Hand lohnt sich weiter am Abend und in der Nacht.

## Technik
- `packages/shared/src/sprinkler.ts`: Kosten, Reichweite und `respray`. Nach jeder Aktion wird festgehalten, welche Felder ein Sprenger erreicht (`plot.spray`), und das bisher Gewachsene abgerechnet. Das Wachstum bleibt dadurch eine reine Rechnung aus dem Feld, ohne Zeitgeber auf dem Server.
- `growth.ts` teilt die Zeit an 6 und 16 Uhr auf. `ripeAt` berücksichtigt den Sprenger, die Reifezeit in der Anzeige stimmt also.
- Datenbank: Spalte `plots.spray` (`0012_sprinkler.sql`), alte Felder starten mit `false`.
- Aktion `forge`. `world.ts` verlangt wie beim Verbessern die Schmiede oder ein Gespräch mit Oskar. `made` in `objects.ts` sperrt den Kauf.
- Sprenger zählen nicht für die Farmbewertung.

## Danach
Tiefere Freundschaften bis zur Hochzeit.
