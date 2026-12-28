# 23 Freundschaften, Herzszenen und Hochzeit

Wunsch: mehr Herzen, eigene Szenen und am Ende die Hochzeit.

- **Zehn Herzen** (`bonds.ts`). Reden gibt 6 Punkte am Tag, Lieblingsgeschenke 18. Freundschaft allein reicht bis 8 Herzen, 9 und 10 gibt es nur als Paar (`pointCap`).
- **24 Herzszenen** (`scenes.ts`), je Person bei 2, 5, 8 und 9 Herzen (die letzte nur als Paar). Jede hat Ort, Uhrzeit, Plätze, zwei Antworten und eine Erinnerung. Die Person wartet dort mit einem Herz über dem Kopf. Den Hinweis geben Gespräche und Kontakte. Wer eine Szene abbricht, kann sie später ansehen.
- **Werben** (`romance.ts`): Strauß aus dem Hofladen (200 Münzen, 5 Sonnenblumen) ab 8 Herzen. Antrag bei 10 Herzen mit Ring aus der Schmiede (4000 Münzen, 10 Erz) und ausgebautem Haus. Alle sechs sind möglich, unabhängig von der eigenen Figur, aber immer nur eine Person.
- **Hochzeit** zwei Spieltage später, 9 bis 20 Uhr am Dorfbrunnen. Verpassen kann man sie nicht, sie bleibt an den folgenden Tagen möglich.
- **Zusammen wohnen**: morgens und abends auf der Farm, tagsüber bei der Arbeit, nachts im Haus. Beim ersten Gespräch am Tag hilft der Mensch an deiner Seite (Finn gießt, Emma striegelt, die anderen bringen etwas mit).
- **Trennung** über die Kontakte mit Rückfrage. Die Herzen fallen auf 5, schon erhaltene Belohnungen gibt es nicht noch einmal.
- **Server**: prüft Ort, Nähe, Uhrzeit und Voraussetzungen. Jede Szene zählt nur einmal, auch bei gleichzeitigen Anfragen. Neue Felder liegen in `life.love`, eine Migration ist nicht nötig.
