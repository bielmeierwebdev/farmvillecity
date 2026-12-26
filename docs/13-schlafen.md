# Schlafen bis zum Morgen

- Wer zwischen 21 und 6 Uhr Spielzeit in einem Bett liegt, kann schlafen, auch im Bett bei Freunden.
- Die Spielzeit gilt für alle gemeinsam. Deshalb springt sie erst auf 6 Uhr, wenn alle schlafen, die gerade spielen. Wer drei Minuten nichts getan hat, zählt nicht mit. Ist noch jemand wach, schläft man weiter, bis alle liegen oder es von selbst Morgen wird.
- Die übersprungene Zeit vergeht wirklich: Pflanzen wachsen, Betriebe arbeiten weiter, Marktangebote laufen entsprechend früher ab.
- Tages- und Wochenaufgaben sowie die Uhrzeiten von Nachrichten richten sich weiter nach der echten Uhr.

## Technik
- Der Server führt die verschlafene Zeit (`slept`) und speichert sie in der neuen Tabelle `world_state` (Migration `0008_sleep.sql`), damit die Uhr nach einem Neustart nicht zurückläuft. Weltzeit = echte Zeit + `slept`.
- `world:sleep` prüft Uhrzeit und Bett auf dem Server. `world:clock` teilt allen die neue Zeit mit.
- Regeln in `packages/shared/src/time.ts`, Ansicht in `apps/client/src/ui/Sleep.tsx`, Tests in `apps/server/test/sleep.test.ts`.
