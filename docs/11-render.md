# Das Spiel auf Render bringen

Stand der Angaben zu Render: 26.12.2026. Preise und Grenzen können sich ändern, maßgeblich sind [render.com/pricing](https://render.com/pricing) und [die Seite zum Gratis-Tarif](https://render.com/docs/free).

## Deine Schritte
**1. Code zu GitHub bringen (mit GitHub Desktop)**
1. GitHub Desktop öffnen und mit deinem GitHub-Konto anmelden.
2. *File > Add local repository* und den Projektordner wählen. Das Programm meldet, dass dort noch kein Repository ist, und bietet *create a repository* an. Das bestätigen, die Vorgaben passen. Falls es nach einer .gitignore fragt: *None* lassen, es gibt schon eine.
3. *Publish repository* drücken. Das Häkchen bei *Keep this code private* gesetzt lassen.

Spielstände (`.data`) und installierte Pakete werden nicht mit hochgeladen, dafür sorgt `.gitignore`.

**2. Render verbinden**
1. Auf [dashboard.render.com/register](https://dashboard.render.com/register) ein Konto anlegen, am einfachsten über GitHub.
2. *New > Blueprint* wählen, GitHub verbinden und Render Zugriff auf dieses eine Repository geben.
3. Neben dem Repository auf *Connect*, einen Namen eingeben. Render liest `render.yaml` und zeigt, was es anlegt: den Dienst `sonnental` und die Datenbank `sonnental-db`, **beide mit Tarif Free**. Steht dort etwas anderes, nicht bestätigen.
4. *Deploy Blueprint* drücken. Der erste Aufbau dauert einige Minuten.

**3. Spielen**
Die Adresse steht oben auf der Seite des Dienstes und endet auf `.onrender.com`. Dort eine neue Farm anlegen und in den Einstellungen mit E-Mail und Passwort sichern. Den Wiederherstellungscode gut aufheben, denn das Spiel verschickt keine E-Mails. Deine Farm von diesem Rechner ist online nicht dabei.

**Änderungen später:** in GitHub Desktop *Commit* und *Push*. Render baut dann von selbst neu, dabei bricht die Verbindung kurz ab.

## Grenzen des Gratis-Tarifs
- Nach 15 Minuten ohne Besuch schläft der Server ein. Der nächste Aufruf dauert dann etwa eine Minute.
- **Die Gratis-Datenbank läuft 30 Tage nach dem Anlegen ab.** Danach bleiben 14 Tage, um auf einen bezahlten Tarif zu wechseln, sonst löscht Render sie mit allen Farmen. Render schickt vorher eine E-Mail. Sicherungen gibt es im Gratis-Tarif nicht.
- 5 GB Datenverkehr im Monat sind frei. Der erste Besuch lädt gut 6 MB, spätere fast nichts. Ohne hinterlegte Zahlungsart hält Render den Dienst bei Überschreitung bis Monatsende an, mit Zahlungsart kostet es extra.

| Was du willst | Kosten im Monat |
|---|---|
| Ausprobieren | 0 $ |
| Farmen dauerhaft behalten, Server darf schlafen | ab 6 $ (Datenbank), zuzüglich Speicherplatz |
| Zusätzlich immer wach | ab 13 $ (Datenbank 6 $, Server 7 $), zuzüglich Speicherplatz |

## Wenn etwas nicht klappt
| Anzeige | Bedeutung |
|---|---|
| `DATABASE_URL fehlt` im Protokoll | Der Dienst wurde ohne Blueprint angelegt. Die Datenbank fehlt oder ist nicht verbunden |
| Der Dienst wird nicht gesund | Render fragt `/healthz` ab. Die Ursache steht im Protokoll (*Logs*) |
| Name schon vergeben | Render hängt etwas an die Adresse an, das Spiel läuft trotzdem |
| Zweite Gratis-Datenbank | Render erlaubt nur eine je Konto-Bereich |

## Was dafür umgebaut wurde
- `render.yaml`: Bauplan mit Region Frankfurt. Die Datenbank ist nur für den Spielserver erreichbar.
- Der Server wird beim Bauen zu einer Datei gebündelt (`apps/server/dist`) und startet damit in etwa einer Sekunde.
- Hinter Render zählt die echte Adresse der Spielenden (`addressOf` in `server.ts`). Sonst teilten sich alle dieselbe Anmeldebremse.
- Ohne Datenbank startet der Server bei Render nicht, statt Farmen beim nächsten Neustart still zu verlieren.
- Bricht die Datenbankverbindung ab, läuft der Server weiter und verbindet sich neu.
- Grafiken und Skripte werden gepackt und im Browser gespeichert. Suchmaschinen sollen die Seite nicht aufnehmen (`noindex`).
- Node ist auf Version 22 festgelegt, Render nähme sonst eine neuere.

## Geprüft
Alle Servertests gegen echtes PostgreSQL 18. Dazu eine frische Installation mit genau den Befehlen aus `render.yaml`: Neustart mit erhaltener Farm, abgerissene Datenbankverbindung, Anmeldebremse je Adresse, rund 100 MB Speicherbedarf bei 512 MB Grenze, neue Farm im Browser. Die Felder in `render.yaml` sind mit dem Schema von Render abgeglichen.

Nicht geprüft, weil nichts hochgeladen wurde: der Aufbau bei Render selbst (dort läuft Linux, hier Windows), das Tempo mit der kleinen Gratis-Recheneinheit und ob Render die Adresse der Spielenden wie erwartet weitergibt.

## Vor einer echten Veröffentlichung
„FarmVille“ ist eine Marke von Zynga. Für eine private Testrunde fällt das kaum auf, öffentlich sollte das Spiel anders heißen. Der Titel steht in `GAME_TITLE` (`packages/shared/src/config.ts`) und in `apps/client/index.html`. Weil sich Leute mit E-Mail anmelden, gehören dann auch Impressum und Datenschutzerklärung dazu.
