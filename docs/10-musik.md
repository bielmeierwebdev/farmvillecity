# Musik

Elf fertige Stücke von OpenGameArt, am 30.12.2026 geladen. Jede Seite nennt CC0 (gemeinfrei, Namensnennung freiwillig). Zwei Seiten bieten zusätzlich OGA-BY an, hier gilt die CC0-Freigabe. Die Dateien liegen unverändert in `apps/client/src/musik`.

| Wo | Datei | Stück | Von | Quelle |
|---|---|---|---|---|
| Frühling | fruehling.ogg | Meadow Thoughts | Écrivain | https://opengameart.org/content/meadow-thoughts |
| Sommer | sommer.ogg | Feel good island (auch OGA-BY 3.0) | HaelDB | https://opengameart.org/content/feel-good-island |
| Herbst | herbst.ogg | Apple Cider | Zane Little Music | https://opengameart.org/node/157225 |
| Winter | winter.ogg | Snowfall (Looped ver.) | Kistol | https://opengameart.org/content/snowfall |
| Dorf | dorf.mp3 | Town Theme RPG | cynicmusic, pixelsphere.org | https://opengameart.org/content/town-theme-rpg |
| Wald | wald.ogg | Beautiful Forest | nene | https://opengameart.org/content/beautiful-forest-orchestra |
| Strand | meer.mp3 | Vintage Hawaii | Tarush Singhal | https://opengameart.org/content/vintage-hawaii |
| Mine | mine.mp3 | Crystal Cave (song18) | cynicmusic, pixelsphere.org | https://opengameart.org/content/crystal-cave-song18 |
| Räume | haus.mp3 | JRPG Piano | Joth | https://opengameart.org/content/jrpg-piano |
| Nacht ab 20 Uhr | nacht.mp3 | Happy Lullaby (song17) | cynicmusic, pixelsphere.org | https://opengameart.org/content/happy-lullaby-song17 |
| Feste | fest.ogg | Tavern | yd | https://opengameart.org/content/tavern-0 |

## Wie sie im Spiel laufen

- `apps/client/src/game/tunes.ts` wählt das Stück nach Ort, Uhrzeit und Jahreszeit und lädt es erst dann.
- Alle Stücke sind nach gemessener Lautheit auf -19 LUFS angeglichen, der Regler in den Einstellungen macht sie leiser.
- Wechsel erst nach 2,5 Sekunden am neuen Ort, dann weiches Überblenden. Wer binnen vier Minuten zurückkommt, hört das Stück an der alten Stelle weiter.
- Nach jedem Durchlauf sind 10 bis 25 Sekunden Ruhe. Kurze Stücke laufen vorher zwei- bis viermal.
- Kann ein Browser Ogg nicht abspielen (ältere iPhones), läuft dort das Dorfstück, weil es als MP3 vorliegt.

Ein Stück tauschen: Datei ersetzen, in `TUNES` Lautheit und Länge anpassen, diese Tabelle ergänzen.
