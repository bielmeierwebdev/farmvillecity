import type Phaser from 'phaser';
import { ANIMALS, animalAt, gameTime, moodOf, yardOf, type Animal, type AnimalPose, type FarmObject, type Occupancy, type Plot, type Pt } from '@fl/shared';
import { DEPTH, isoX, isoY } from './iso';

type Img = Phaser.GameObjects.Image;
export interface Beast { a: Animal; img: Img; shadow: Img; mark: Img; icon: string; from: AnimalPose | null; to: AnimalPose | null; x: number; y: number; frame: string }
const STEP = 120;
/** Die Tiere einer Farm. Ihr Weg folgt aus der Serverzeit, hier wird nur zwischen zwei Stellen geglättet. */
export class Herd {
  readonly beasts = new Map<string, Beast>(); private yards = new Map<string, Pt[]>(); private timer = STEP; private slow = 0;
  /** Dieses Tier ist gerade auf dem Arm */ carried: string | null = null;
  constructor(private scene: Phaser.Scene, private reframe: (i: Img, name: string) => void) {}
  clear() { for (const b of this.beasts.values()) this.drop(b); this.beasts.clear(); }
  private drop(b: Beast) { b.img.destroy(); b.shadow.destroy(); b.mark.destroy(); }
  sync(animals: Record<string, Animal>, objects: Record<string, FarmObject>, occ: Occupancy, plots: Record<string, Plot>) {
    this.yards.clear();
    for (const [id, b] of this.beasts) if (!animals[id]) { this.drop(b); this.beasts.delete(id); }
    for (const a of Object.values(animals)) {
      if (!this.yards.has(a.home) && objects[a.home]) this.yards.set(a.home, yardOf(occ, objects[a.home], plots));
      const b = this.beasts.get(a.id);
      if (b) { b.a = a; continue; }
      const small = a.kind === 'chicken', img = this.scene.add.image(0, 0, 'world').setVisible(false), shadow = this.scene.add.image(0, 0, 'blob').setDepth(DEPTH.shadow + 1).setScale(small ? 0.7 : a.kind === 'cow' ? 1.6 : 1.3).setVisible(false);
      this.beasts.set(a.id, { a, img, shadow, mark: this.scene.add.image(0, 0, 'i_feed').setDepth(DEPTH.ui).setOrigin(0.5, 1).setVisible(false), icon: '', from: null, to: null, x: 0, y: 0, frame: '' });
    }
    this.timer = STEP; this.slow = 0;
  }
  update(dms: number, now: number, own: boolean, zoom: number) {
    const time = this.scene.time.now;
    if ((this.timer += dms) >= STEP) {
      this.timer %= STEP; const h = gameTime(now).hour, night = h >= 21 || h < 6;
      for (const b of this.beasts.values()) { const p = animalAt(b.a, now + STEP, this.yards.get(b.a.home) ?? [], night); b.from = b.to; b.to = p; }
    }
    if ((this.slow -= dms) <= 0) {
      this.slow = 700;
      for (const b of this.beasts.values()) { const m = moodOf(b.a, now); b.icon = !own ? '' : m.ready ? ANIMALS[b.a.kind].product : m.food <= 0 ? 'feed' : ''; if (b.icon) b.mark.setTexture(`i_${b.icon}`); }
    }
    const k = this.timer / STEP, s = zoom > 2 ? 2 / zoom : 1;
    for (const b of this.beasts.values()) {
      const p = b.to, on = !!p && b.a.id !== this.carried;
      b.img.setVisible(on); b.shadow.setVisible(on); b.mark.setVisible(on && !!b.icon);
      if (!p) continue;
      // Nach einem Umbau oder bei Sonnenaufgang springt die Stelle: dann nicht quer über den Hof gleiten
      const q = b.from && Math.hypot(b.from.x - p.x, b.from.y - p.y) < 1 ? b.from : p;
      b.x = q.x + (p.x - q.x) * k; b.y = q.y + (p.y - q.y) * k;
      const beat = Math.floor((time + b.a.at % 997) / (p.anim === 'walk' ? 130 : 340)), frame = `${b.a.kind}.${p.anim === 'walk' ? `walk${beat % 4}` : p.anim === 'eat' && beat % 5 === 4 ? 'stand' : p.anim}.${p.dir}`;
      if (frame !== b.frame) { b.frame = frame; this.reframe(b.img.setTexture('world'), frame); }
      const sx = isoX(b.x, b.y), sy = isoY(b.x, b.y);
      b.img.setPosition(Math.round(sx), Math.round(sy)).setDepth(b.x + b.y); b.shadow.setPosition(Math.round(sx), Math.round(sy));
      if (b.icon) b.mark.setPosition(Math.round(sx), Math.round(sy - (b.a.kind === 'chicken' ? 30 : 44) - Math.abs(Math.sin(time / 380 + b.x)) * 4)).setScale(s * 0.8);
    }
  }
  /** Tier unter dem Zeiger. */
  at(wx: number, wy: number): Beast | null {
    let best: Beast | null = null;
    for (const b of this.beasts.values()) { if (!b.to || b.a.id === this.carried) continue; const r = b.a.kind === 'chicken' ? [10, 26] : [20, 40], dx = wx - isoX(b.x, b.y), dy = wy - isoY(b.x, b.y); if (Math.abs(dx) < r[0] && dy > -r[1] && dy < 6 && (!best || b.x + b.y > best.x + best.y)) best = b; }
    return best;
  }
}
