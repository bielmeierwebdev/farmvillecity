# 28 Neu anfangen

- Einstellungen → Spielstand → „Neu anfangen“ löscht den Spielstand nach einer Rückfrage und legt die Startfarm neu an (`farm:restart`, `Game.restart`).
- Gelöscht: Farm, Haus, Tiere, Aufträge, Lager, Münzen, Werkzeuge, Beziehungen im Dorf, Wichtel, Wesen, Geschichte, eigene offene Marktangebote. Es bleiben Name, Aussehen, Konto, Freunde, Gruppe und Fotos.
- Die Uhr gehört der ganzen Welt. Sie springt nur dann auf den nächsten 1. Frühling, wenn niemand sonst online ist und seit einem Tag niemand sonst länger gespielt hat. Sonst beginnt die neue Farm am aktuellen Spieltag.
- Die Jahreszahl zählt ab dem Beginn der eigenen Farm (`farmYear`).
- Tests: `apps/server/test/restart.test.ts`.
