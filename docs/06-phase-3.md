# Phase 3: Mitspieler

## Was es gibt
- **Konto:** Eine Farm startet ohne Anmeldung. In den Einstellungen wird sie mit E-Mail und Passwort zum Konto. Anmelden, abmelden, Passwort ändern, Wiederherstellung per Code.
- **Gemeinsames Dorf:** Andere Spielfiguren mit Namen, Bewegung, Mimik und Winken. Bis zu 24 je Dorf, danach öffnet ein weiteres. Wer Freunde hat, landet bevorzugt bei ihnen.
- **Chat:** Umgebung (mit Sprechblasen) und „Alle“ unten links, private Nachrichten zwischen Freunden in der Nachrichten-App.
- **Freunde:** Suche nach Name oder Code, Anfragen, Online-Status, Spielerkarte, Position auf der Karte nach Freigabe.
- **Farmbesuche:** Erlaubt für alle, Freunde oder niemanden (Vorgabe: Freunde), auch wenn die besuchte Person nicht da ist. Freunde dürfen trockene Felder gießen, das bringt für zehn Felder am Tag je 2 EP.
- **Fotos:** Einzelne Albumfotos lassen sich Freunden im Profil zeigen.
- **Schutz:** Blockieren (Chat, Nachrichten, Anfragen, Besuche, Suche) und Melden.

## Sicherheit
| Thema | Umsetzung |
|---|---|
| Passwörter | scrypt mit eigenem Salz je Konto, gleiche Meldung und Rechenzeit bei unbekannter E-Mail |
| Sitzungen | Zufallsschlüssel je Gerät, in `sessions` nur als SHA-256 |
| Raten | Bremsen je Anschluss und je E-Mail, dazu je Verbindung für Aktionen, Schritte, Chat, Suche und Meldungen |
| Bewegung | `step` in `packages/shared/src/move.ts` prüft Tempo und Hindernisse. Abgelehnte Schritte setzen die Figur zurück |
| Nähe | Felder, Gespräche und Hilfe gehen nur, wenn die Figur dort steht, wo der Server sie sieht |
| Besuche | Es gehen nur Name, Objekte und Felder an Gäste, nie Münzen, Lager oder E-Mail |

## Entscheidungen
- **Kein Mailversand.** Dafür fehlt ein Postdienst. Deshalb wird die E-Mail nicht bestätigt, und statt eines Links gibt es einen Wiederherstellungscode, der nur einmal gezeigt wird.
- **Positionen im Arbeitsspeicher.** Der Server sammelt Schritte und schickt sie alle 100 ms je Raum. Der Client zeigt andere 200 ms verzögert und dadurch gleichmäßig. Nach einem Serverneustart beginnt man am Tor.
- **Öffentlicher Chat wird nicht dauerhaft gespeichert**, nur die letzten 30 Zeilen je Raum im Speicher. Private Nachrichten liegen in der Datenbank.
- **Meldungen** landen in der Tabelle `reports` mit den letzten öffentlichen Zeilen der gemeldeten Person. Eine Oberfläche zum Bearbeiten gibt es noch nicht.
- **Ein Serverprozess.** Räume leben in diesem Prozess. Mehrere Instanzen brauchen eine gemeinsame Raumverwaltung.

## Vor einer Veröffentlichung nötig
HTTPS, Mailversand mit Bestätigung, Bearbeitung von Meldungen, Datenschutzerklärung und Kontolöschung. Hinter einem Proxy muss die echte Anschlussadresse für die Bremsen ausgewertet werden.

## Geprüft
Automatische Tests in `apps/server/test/multiplayer.test.ts`. Dazu ein Durchlauf mit zwei Browsern und acht Testfiguren im Dorf: 7 ms je Bild, gleichmäßiges Lauftempo, keine Korrektur durch den Server.

## Bewusst nicht enthalten
Tiere, Marktplatz, Handel und Geschenke zwischen Spielern (Phase 4), Gruppen und Events. Dafür gibt es keine Knöpfe.
