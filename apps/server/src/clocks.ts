import { PACE } from '@fl/shared';

interface Hand { /** Spielzeit zum Zeitpunkt `at` der echten Uhr */ base: number; at: number; paused: boolean }
/** Jede Farm hat ihre eigene Uhr. Sie läuft nur, während die Person spielt, und steht still, wenn ein Fenster offen ist. */
export class Clocks {
  private m = new Map<string, Hand>();
  constructor(private real: () => number, private pace = PACE) {}
  has(id: string) { return this.m.has(id); }
  now(id: string): number { const h = this.m.get(id); return h ? Math.floor(h.base + (h.paused ? 0 : Math.max(0, this.real() - h.at) * this.pace)) : 0; }
  /** Stellt die Uhr, etwa beim Anmelden oder nach dem Schlafen. */
  set(id: string, time: number) { this.m.set(id, { base: time, at: this.real(), paused: this.m.get(id)?.paused ?? false }); }
  pause(id: string, paused: boolean) { const h = this.m.get(id); if (h && h.paused !== paused) this.m.set(id, { base: this.now(id), at: this.real(), paused }); }
  paused(id: string) { return this.m.get(id)?.paused ?? true; }
  drop(id: string) { this.m.delete(id); }
}
