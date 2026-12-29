# 32 Aushacken und Elfenhaus

- **Aushacken:** Die Hacke holt eine Pflanze wieder aus dem Beet (Aktion `uproot`). Am Farmtag der Aussaat kommt das Saatgut zurück, dafür merkt sich `life.sown` die Beete des Tages. Später fragt das Spiel nach (`ui/Uproot.tsx`), und der Server verlangt `sure`. Reife Pflanzen bleiben stehen. Beim Ziehen über mehrere Felder wird nie etwas ausgehackt, nur beim Antippen.
- **Elfenhaus:** Ein Klick öffnet die Liste der Elfen, die mit anpacken können (`ElfHouse` in `ui/Gnomes.tsx`). Wer hilft, erledigt die Arbeit sofort und läuft bis Mitternacht über die Farm. Alle anderen gefundenen Elfen bleiben im Haus. Um Hilfe bitten geht weiterhin auch im Elfenbuch, weil nicht jede Farm ein Elfenhaus hat.
- Elfen, die man noch nicht gefunden hat, verstecken sich wie bisher auch auf der eigenen Farm.
