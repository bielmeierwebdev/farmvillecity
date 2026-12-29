# 31 Zehn Verbesserungen

Runde vom 29.12.2026: alle zehn Punkte der Vorschlagsliste, damit sich das Spiel mehr nach Stardew Valley und Harvest Moon anfühlt. Neue Felder liegen in `life`, deshalb braucht es keine Migration.

| Thema | Regeln | Oberfläche |
| --- | --- | --- |
| Häuser betreten: 13 Innenräume mit Tresen und Öffnungszeiten. Ab 4 Herzen darf man immer hinein. | `inner.ts` | `Counter.tsx` |
| Qualität: Silber (1,25-facher Preis) und Gold (1,5-fach) bei Ernte, Tieren und Fischen, dazu Dünger | `goods.ts`, `cook.ts` | `Kitchen.tsx`, `Bag.tsx` |
| Kochen: 16 Gerichte, viele wirken einige Stunden nach. Rezepte kommen von Freunden, aus dem Fernsehen und durch Entdeckungen. | `cook.ts` | `Kitchen.tsx` |
| Angeln als Kampf, jeder Fisch zieht anders. Vier sagenhafte Fische. Die Einstellung „ruhige Hand“ macht es leichter. | `fishing.ts` | `Fight.tsx` |
| Höhlenwesen und Knollensteine. Quirin knackt die Steine für 25 Münzen. | `critters.ts` | `Critters.ts`, `Counter.tsx` |
| Nächte: Sturm, Meteorit, Elfenstaub, Riesenpflanzen | `nightly.ts` | `Sleep.tsx` |
| Fahrender Händler am 5., 12., 19. und 26. jeder Jahreszeit | `nightly.ts` | `Trader.tsx` |
| Hund oder Katze, Pferd (1,6-faches Tempo im Freien, Taste F) | `family.ts`, `move.ts` | `Kin.ts`, `Family.tsx` |
| Kind ab 5 Tagen nach der Hochzeit, der Partnermensch hilft jeden Morgen | `family.ts` | `Kin.ts`, `Family.tsx` |
| Museum mit 14 Vitrinen, 42 Stücken und 6 Belohnungen | `museum.ts` | `Museum.tsx` |
| Elf eigene Musikstücke | – | `music.ts` |

## Entscheidungen

- **Nachts geht nichts kaputt.** Der Sturm bringt nur Äste. Die ersten drei Nächte sind ruhig. „Alles wegräumen“ lässt Meteorit und Riesenpflanzen stehen.
- **Der Morgen läuft auf dem Server**, direkt nach dem Schlafen (`dawn`). So stehen die Neuigkeiten schon im Morgenfenster.
- **Das Pferd zählt nur draußen.** Der Server erlaubt das höhere Tempo nur in diesen Gebieten. Drinnen, im Stollen und auf dem Boot wartet es.
- **Das Kind ist neutral beschrieben**: Es sucht ein Zuhause. Clara schickt einen Brief mit der Wiege, danach entscheidet man selbst. Nach 7 Tagen läuft es über den Hof.
- **Höhlenwesen bewegen sich im Client.** Der Server weiß, wo sie wohnen, prüft Ebene und Abstand und zählt jedes nur einmal.
- **Musik entsteht beim Spielen** aus eigenen Melodien, ohne Dateien. Nach jedem Stück ist etwa eine halbe bis eine Minute Ruhe. Es gibt einen eigenen Regler, 0 schaltet sie aus.

## Grenzen

- Andere Leute sehen beim Besuch weder Pferd noch Haustier oder Kind.
- Der Händler steht als Wagen im Dorf, hat aber keine eigene Figur.
