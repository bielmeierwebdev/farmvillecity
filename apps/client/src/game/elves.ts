import { ELVES, HOUSES } from '@fc/content';
import { crewOf, elfFound, elfHere, elvesOnFarm, hash, houseStands, type SaveState } from '@fc/rules';
import type Phaser from 'phaser';
import { sfx } from './sound';

const U = 32, HOP = 4200;
/** Elfen in der Außenwelt: im Versteck, als Glitzern oder als Hilfe auf dem Hof */
export class ElfFolk {
  private shown = new Map<number, Phaser.GameObjects.Image>(); private spots = new Map<number, [number, number]>(); private giggle = 3000; private farm: unknown = null; private fields: [number, number][] = [];
  constructor(private scene: Phaser.Scene) {}
  clear() { for (const o of this.shown.values()) o.destroy(); this.shown.clear(); this.spots.clear(); }
  /** Welche Elfe ist auf dieser Kachel? */
  at(x: number, y: number): number | null { for (const [id, [a, b]] of this.spots) if (Math.abs(a - x) < 0.9 && Math.abs(b - y) < 0.9) return id; return null; }
  update(s: SaveState, minute: number, step: number, px: number, py: number, stop: boolean) {
    this.spots.clear(); const flap = Math.floor(step / 160) % 2; let near = 99;
    for (const e of ELVES) {
      if (e.level) continue; const d = Math.hypot(e.x - px, e.y - py), found = elfFound(s, e.id); if (d > 9 || !elfHere(s, e, minute)) continue; if (!found) near = Math.min(near, d); if (d > (found ? 9 : e.sly ? 3.2 : 4.5)) continue;
      const hidden = !found && (e.sly || e.wants); this.put(e.id, hidden ? `glitzer-${Math.floor(step / 170 + e.id) % 6}` : `elfe-${e.id}-${Math.floor(step / 400) % 2}`, e.x, e.y, hidden ? 0 : Math.round(Math.sin(step / 420 + e.id)) * 2);
    }
    if (minute < 780) for (const e of elvesOnFarm(s)) { const [x, y] = this.work(s, e.id, step); if (Math.hypot(x - px, y - py) < 22) this.put(e.id, `elfe-${e.id}-${flap}`, x, y, Math.round(Math.sin(step / 260 + e.id) * 3) - 8); }
    for (const [id, o] of this.shown) if (!this.spots.has(id)) { o.destroy(); this.shown.delete(id); }
    if (!stop && near < 9 && step > this.giggle) { this.giggle = step + 5000 + Math.random() * 7000; sfx('kichern', { vol: 1.1 - near / 10, pitch: 0.9 + Math.random() * 0.25 }); }
  }
  private put(id: number, frame: string, x: number, y: number, lift: number) {
    let o = this.shown.get(id); if (!o) { o = this.scene.add.image(0, 0, 'fest', frame).setScale(2).setAlpha(0); this.scene.tweens.add({ targets: o, alpha: 1, duration: 400 }); this.shown.set(id, o); }
    o.setFrame(frame).setPosition((x + 0.5) * U, (y + 1) * U - 6 + lift).setDepth((y + 1) * U + (lift < -4 ? 6 : -4)); this.spots.set(id, [x, y]);
  }
  /** Wo eine Helferin gerade arbeitet: alle paar Sekunden ein anderes Feld oder ein anderes Tierhaus */
  private work(s: SaveState, id: number, step: number): [number, number] {
    if (this.farm !== s.farm) { this.farm = s.farm; this.fields = Object.entries(s.farm.tiles).filter(([k, t]) => t.crop && !k.startsWith('g:')).map(([k]) => k.split(',').map(Number) as [number, number]); }
    const barns = HOUSES.filter((h) => (h.id === 'huehnerhaus' || h.id === 'stall') && houseStands(s, h)).map((h): [number, number] => [h.x + h.door, h.y + h.h + 1]), list = crewOf(s, id).job === 'tiere' ? (barns.length ? barns : [[140, 66] as [number, number]]) : this.fields.length ? this.fields : [[129, 66] as [number, number]];
    const wide = crewOf(s, id).job === 'tiere' ? 5 : 1, t = step + id * 977, n = Math.floor(t / HOP), spot = (k: number): [number, number] => { const [x, y] = list[Math.floor(hash(id, k, 41) * list.length)]!; return [x + (wide > 1 ? Math.floor(hash(id, k, 42) * wide) - 2 : 0), y + (wide > 1 ? Math.floor(hash(id, k, 43) * 2) : 0)]; };
    const [a, b] = spot(n - 1), [x, y] = spot(n), q = Math.min(1, ((t % HOP) / HOP) * 2.2), f = q * q * (3 - 2 * q); return [a + (x - a) * f, b + (y - b) * f];
  }
}
