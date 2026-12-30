# Das Spiel auf Render

Adresse: https://sonnental.onrender.com. Render baut neu, sobald auf GitHub im Zweig `main` etwas Neues liegt.

- **Alte Farmen:** Der Vorgänger „FarmVille Life“ benutzte dieselbe Datenbank. Seine Tabellen bleiben unberührt, dieses Spiel legt alles im eigenen Bereich `farmville_city` an. Zum Zurückkehren den alten Stand auf GitHub wiederherstellen.
- **Neue Umstellungen der Datenbank:** `npm run db:generate` schreibt `"public".` vor manche Tabellennamen. Das muss aus der neuen SQL-Datei heraus, sonst sucht PostgreSQL im falschen Bereich.
- **Einstellungen:** Auf Render schaltet der Server verschlüsselte Cookies und die Erkennung der echten Besucheradresse selbst ein.

## Grenzen des Gratis-Tarifs

- Nach 15 Minuten ohne Besuch schläft der Server ein. Der nächste Aufruf dauert dann etwa eine Minute.
- **Die Gratis-Datenbank läuft 30 Tage nach dem Anlegen ab.** Danach bleiben 14 Tage für den Wechsel auf einen bezahlten Tarif, sonst löscht Render sie mit allen Farmen.
- 5 GB Datenverkehr im Monat sind frei.

Stand der Angaben: 26.12.2026. Maßgeblich ist https://render.com/docs/free.
