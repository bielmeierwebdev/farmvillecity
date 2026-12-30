import { create } from 'zustand';

/** Eine Spielminute dauert 0,7 Sekunden, ein Spieltag also höchstens 14 Minuten. In Menüs und Gesprächen steht die Uhr. */
export const MS_PER_MINUTE = 700;
export const DAY_END = 1200;
/** Anzeige in Schritten von zehn Minuten, damit nicht jede Minute alles neu gezeichnet wird */
export const useClock = create<{ shown: number }>(() => ({ shown: 0 }));
let minute = 0;
const show = () => { const s = Math.floor(minute / 10) * 10; if (s !== useClock.getState().shown) useClock.setState({ shown: s }); };
export const clock = {
  get minute() { return minute; },
  /** Die Zeit läuft nur vorwärts, außer ein neuer Tag beginnt (`force`). */
  set(m: number, force = false) { minute = force ? m : Math.max(minute, m); show(); },
  tick(ms: number) { minute = Math.min(DAY_END, minute + ms / MS_PER_MINUTE); show(); },
};
export const timeText = (m: number) => { const t = 360 + m, h = Math.floor(t / 60) % 24; return `${h}:${String(Math.floor(t % 60)).padStart(2, '0')}`; };
