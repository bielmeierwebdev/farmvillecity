import type Phaser from 'phaser';
import { CRITTERS, crittersOf, ROAM, type Area, type Critter, type Pt } from '@fl/shared';
import { get } from '../store';
import { DEPTH, isoX, isoY } from './iso';

type Img = Phaser.GameObjects.Image;
interface One { c: Critter; x: number; y: number; vx: number; vy: number; hp: number; /** erschrocken, bis dahin fliegt es rückwärts */ daze: number; think: number; seed: number; awake: boolean; img: Img; shadow: Img; frame: string }
/** Freche Höhlenwesen. Wo sie wohnen und ob sie noch da sind, weiß der Server, das Herumtoben passiert hier. */
export class Critters {
  private list: One[] = []; private sig = ''; private safe = 0; private last: Pt = { x: 0, y: 0 };
  constructor(private scene: Phaser.Scene, private reframe: (i: Img, name: string) => void, private solid: (x: number, y: number) => boolean, private touch: (o: Critter, from: Pt) => void) {}
  private sync(area: Area) {
    const m = get().state?.player.life.mine, here = area === 'mine' && m ? crittersOf(m) : [], sig = here.length ? `${m!.day}:${m!.floor}:${here.map((c) => c.id).join()}` : ''; if (sig === this.sig) return;
    const same = this.sig.split(':').slice(0, 2).join() === sig.split(':').slice(0, 2).join(); this.sig = sig;
    this.list = this.list.filter((o) => { if (same && here.some((c) => c.id === o.c.id)) return true; o.img.destroy(); o.shadow.destroy(); return false; });
    for (const c of here) if (!this.list.some((o) => o.c.id === c.id)) this.list.push({ c, x: c.home.x + 0.5, y: c.home.y + 0.5, vx: 0, vy: 0, hp: CRITTERS[c.kind].hits, daze: 0, think: 0, seed: this.list.length * 700, awake: false, img: this.scene.add.image(0, 0, 'extra').setVisible(false), shadow: this.scene.add.image(0, 0, 'blob').setDepth(DEPTH.shadow + 1), frame: '' });
  }
  update(dms: number, area: Area, me: Pt, calm: boolean) {
    this.sync(area); if (!this.list.length) { this.safe = this.scene.time.now + 1500; return; }
    const t = this.scene.time.now, dt = Math.min(dms, 60) / 1000; this.last = { x: me.x, y: me.y };
    for (const o of this.list) {
      const def = CRITTERS[o.c.kind], dx = me.x - o.x, dy = me.y - o.y, d = Math.hypot(dx, dy), flies = o.c.kind === 'flutter';
      if (!calm) {
        if (t < o.daze) { o.vx *= 0.9; o.vy *= 0.9; }
        else if ((o.think -= dms) <= 0) {
          const far = Math.hypot(o.x - o.c.home.x - 0.5, o.y - o.c.home.y - 0.5) > ROAM, hunt = d < def.sees && !far && t > this.safe; o.awake = hunt || (o.awake && o.c.kind !== 'pebble');
          o.think = flies ? 260 : o.c.kind === 'gooey' ? 620 : hunt ? 200 : 900;
          let a = hunt ? Math.atan2(dy, dx) + (flies ? (Math.random() - 0.5) * 2.2 : (Math.random() - 0.5) * 0.5) : far ? Math.atan2(o.c.home.y + 0.5 - o.y, o.c.home.x + 0.5 - o.x) : Math.random() * Math.PI * 2;
          const v = hunt || far ? def.speed : o.c.kind === 'pebble' ? 0 : Math.random() < 0.5 ? 0 : def.speed * 0.4; if (!Number.isFinite(a)) a = 0; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v;
        }
        const hop = o.c.kind === 'gooey' && t > o.daze ? Math.max(0, Math.sin((t + o.seed) / 100)) * 1.6 : 1, nx = o.x + o.vx * hop * dt, ny = o.y + o.vy * hop * dt;
        if (!this.solid(nx, o.y)) o.x = nx; else o.vx *= -0.5; if (!this.solid(o.x, ny)) o.y = ny; else o.vy *= -0.5;
        if (d < (flies ? 0.55 : 0.6) && t > this.safe && t > o.daze) { this.safe = t + 2200; o.daze = t + 700; const l = d || 1; o.vx = (-dx / l) * 5; o.vy = (-dy / l) * 5; this.touch(o.c, { x: o.x, y: o.y }); }
      }
      const moving = Math.hypot(o.vx, o.vy) > 0.2, still = o.c.kind === 'pebble' && !o.awake && !moving, dir = moving ? ((Math.round((Math.atan2(o.vy, o.vx) * 4) / Math.PI) % 8) + 8) % 8 : 1, n = `${o.c.kind}.${still ? 0 : Math.floor((t + o.seed) / (flies ? 90 : 150)) % 4}.${dir}`;
      if (n !== o.frame) { o.frame = n; this.reframe(o.img, n); }
      const sx = Math.round(isoX(o.x, o.y)), sy = Math.round(isoY(o.x, o.y)), up = flies ? 18 + Math.sin((t + o.seed) / 170) * 5 : 0;
      o.img.setVisible(true).setPosition(sx, sy - up).setDepth(o.x + o.y).setAlpha(t < o.daze && Math.floor(t / 70) % 2 ? 0.55 : 1); o.shadow.setPosition(sx, sy).setAlpha(flies ? 0.5 : 0.8);
    }
  }
  /** Wesen unter dem Zeiger */
  at(wx: number, wy: number): Critter | null { const o = this.list.find((e) => Math.abs(wx - e.img.x) < 22 && wy < e.img.y + 8 && wy > e.img.y - 40); return o?.c ?? null; }
  where(id: string): Pt | null { const o = this.list.find((e) => e.c.id === id); return o ? { x: o.x, y: o.y } : null; }
  /** Das nächste in Reichweite, fürs Zuschlagen mit der Tastatur */
  near(me: Pt, reach: number): Critter | null { const l = this.list.map((o) => ({ o, d: Math.hypot(o.x - me.x, o.y - me.y) })).filter((e) => e.d < reach).sort((a, b) => a.d - b.d)[0]; return l?.o.c ?? null; }
  /** Ein Treffer. Meldet, ob es jetzt genug hat. */
  hit(id: string, power: number): boolean { const o = this.list.find((e) => e.c.id === id); if (!o) return false; const dx = o.x - this.last.x, dy = o.y - this.last.y, l = Math.hypot(dx, dy) || 1; o.vx = (dx / l) * 6; o.vy = (dy / l) * 6; o.daze = this.scene.time.now + 600; this.safe = Math.max(this.safe, this.scene.time.now + 500); o.hp -= power; return o.hp <= 0; }
}
