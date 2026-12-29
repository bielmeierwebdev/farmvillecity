import type Phaser from 'phaser';
import { dayIndexOf, gallops, gameTime, isBaby, type Area, type FarmObject, type Pt } from '@fl/shared';
import { get, now } from '../store';
import { AvatarSprite } from './Avatar';
import { DEPTH, isoX, isoY } from './iso';

type Img = Phaser.GameObjects.Image;
const turn = (dx: number, dy: number) => ((Math.round((Math.atan2(dy, dx) * 4) / Math.PI) % 8) + 8) % 8;
/** Höhe des Sattels in Pixeln */ const SADDLE = 17;
/** Wer zu einem gehört: Hund oder Katze, das Pferd und das Kind. */
export class Kin {
  private pet: { img: Img; shadow: Img; x: number; y: number; dir: number; trail: Pt[]; still: number; frame: string } | null = null;
  private horse: { img: Img; shadow: Img; x: number; y: number; dir: number; frame: string; here: boolean } | null = null;
  private kid: { me: AvatarSprite; goal: Pt | null; wait: number; name: string; abed: boolean } | null = null;
  private place = ''; private last: Pt = { x: 0, y: 0 }; riding = false;
  constructor(private scene: Phaser.Scene, private reframe: (i: Img, name: string) => void, private solid: (x: number, y: number) => boolean, private freeNear: (x: number, y: number) => Pt | null) {}
  /** `home` heißt: auf der eigenen Farm, `inside`: im eigenen Haus */
  update(dms: number, w: { area: Area; key: string; home: boolean; inside: boolean; me: AvatarSprite; seated: boolean; still: boolean; objects: Record<string, FarmObject>; door: Pt | null }) {
    const life = get().state?.player.life; if (!life) return; const fresh = this.place !== w.key; this.place = w.key; const dt = Math.min(dms, 60) / 1000, t = this.scene.time.now;
    this.ride(life.horse, w, fresh, t); this.follow(life.buddy, w, fresh, dt, t); this.child(dms, dt, w, fresh); this.last = { x: w.me.x, y: w.me.y };
  }
  private ride(h: { on: boolean } | null, w: Parameters<Kin['update']>[1], fresh: boolean, t: number) {
    const me = w.me, on = !!h?.on && gallops(w.area) && !w.seated && !me.busy && !w.still; this.riding = on; me.saddle = on ? SADDLE + (me.dir === 1 ? 7 : me.dir === 5 ? 6 : 0) : 0;
    if (!h) { if (this.horse) { this.horse.img.destroy(); this.horse.shadow.destroy(); this.horse = null; } return; }
    const o = (this.horse ??= { img: this.scene.add.image(0, 0, 'extra').setVisible(false), shadow: this.scene.add.image(0, 0, 'blob').setDepth(DEPTH.shadow + 1).setScale(2).setVisible(false), x: 0, y: 0, dir: 1, frame: '', here: false });
    if (on) { o.here = true; o.x = me.x; o.y = me.y; o.dir = me.dir; }
    else if (fresh) { o.here = false; if (w.home && w.door) { const p = this.freeNear(w.door.x + 3, w.door.y + 1); if (p) { o.here = true; o.x = p.x + 0.5; o.y = p.y + 0.5; o.dir = 1; } } }
    o.img.setVisible(o.here); o.shadow.setVisible(o.here); if (!o.here) return;
    const moving = on && Math.hypot(me.x - this.last.x, me.y - this.last.y) > 0.004, beat = Math.floor(t / (moving ? 95 : 600)), frame = `horse.${moving ? `walk${beat % 4}` : !on && beat % 9 > 5 ? 'eat' : 'stand'}.${o.dir}`;
    if (frame !== o.frame) { o.frame = frame; this.reframe(o.img, frame); }
    // Kommt das Pferd auf einen zu, ist sein Kopf vor den Reitenden
    const sx = Math.round(isoX(o.x, o.y)), sy = Math.round(isoY(o.x, o.y)), bob = moving && beat % 2 ? 1 : 0; o.img.setPosition(sx, sy - bob).setDepth(o.x + o.y + (on && o.dir === 1 ? 0.02 : -0.02)); o.shadow.setPosition(sx, sy); me.hop = on ? bob : me.hop;
    if (!on && me.hop === 1) me.hop = 0;
  }
  private follow(b: { kind: string } | null, w: Parameters<Kin['update']>[1], fresh: boolean, dt: number, t: number) {
    if (!b || w.area === 'sea') { if (this.pet) { this.pet.img.destroy(); this.pet.shadow.destroy(); this.pet = null; } return; }
    const me = w.me; let p = this.pet;
    if (!p) p = this.pet = { img: this.scene.add.image(0, 0, 'extra'), shadow: this.scene.add.image(0, 0, 'blob').setDepth(DEPTH.shadow + 1).setScale(0.8), x: me.x, y: me.y, dir: 1, trail: [], still: 0, frame: '' };
    const far = Math.hypot(me.x - p.x, me.y - p.y); if (fresh || far > 9) { p.x = me.x; p.y = me.y; p.trail = []; }
    // Läuft genau den Weg nach, den man selbst gegangen ist. So bleibt es nirgends hängen.
    const l = p.trail[p.trail.length - 1] ?? p; if (Math.hypot(me.x - l.x, me.y - l.y) > 0.3) { p.trail.push({ x: me.x, y: me.y }); if (p.trail.length > 60) p.trail.shift(); }
    let moved = false; if (far > 1.25) {
      let left = (far > 3 ? 7 : 3.7) * dt; while (left > 0 && p.trail.length) { const q = p.trail[0], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > 0.01) p.dir = turn(dx, dy); if (d <= left) { p.x = q.x; p.y = q.y; p.trail.shift(); left -= d; } else { p.x += (dx / d) * left; p.y += (dy / d) * left; left = 0; } moved = true; }
    }
    p.still = moved ? 0 : p.still + dt; const pose = moved ? `walk${Math.floor(t / 95) % 4}` : p.still > 22 ? 'sleep' : p.still > 1.6 ? 'sit' : 'stand', frame = `${b.kind}.${pose}.${p.dir}`;
    if (frame !== p.frame) { p.frame = frame; this.reframe(p.img, frame); }
    const sx = Math.round(isoX(p.x, p.y)), sy = Math.round(isoY(p.x, p.y)); p.img.setPosition(sx, sy).setDepth(p.x + p.y - 0.03); p.shadow.setPosition(sx, sy);
  }
  private child(dms: number, dt: number, w: Parameters<Kin['update']>[1], fresh: boolean) {
    const k = get().state!.player.life.kid; if (!k) { this.kid?.me.destroy(); this.kid = null; return; }
    if (this.kid && this.kid.name !== k.name) { this.kid.me.destroy(); this.kid = null; }
    if (!this.kid) { this.kid = { me: new AvatarSprite(this.scene, k.name), goal: null, wait: 0, name: k.name, abed: false }; this.kid.me.size = 0.72; void this.kid.me.dress(k.look); fresh = true; }
    const c = this.kid, me = c.me, h = gameTime(now()).hour, baby = isBaby(k, dayIndexOf(now())), bed = baby || h >= 20 || h < 7, out = !bed && h >= 9 && h < 18, cot = Object.values(w.objects).find((o) => o.kind === 'cradle'), on = out ? w.home && !!w.door : w.inside;
    me.setShown(on); if (!on) return; me.setScaleFor(this.scene.cameras.main.zoom);
    if (bed && cot) { me.x = cot.x + 0.5; me.y = cot.y + 0.5; me.setShown(false); c.abed = true; c.goal = null; return; }
    if (c.abed || fresh) { c.abed = false; const at = out ? w.door! : cot ? { x: cot.x + 1, y: cot.y + 1 } : { x: w.me.x, y: w.me.y }, p = this.freeNear(at.x, at.y); if (p) { me.x = p.x + 0.5; me.y = p.y + 0.5; } c.goal = null; }
    const close = Math.hypot(w.me.x - me.x, w.me.y - me.y);
    if (c.goal) { const dx = c.goal.x - me.x, dy = c.goal.y - me.y, d = Math.hypot(dx, dy), v = 2.1 * dt, nx = me.x + (dx / (d || 1)) * v, ny = me.y + (dy / (d || 1)) * v; if (d < 0.1 || this.solid(nx, ny)) { c.goal = null; c.wait = 900 + Math.random() * 2600; me.play('idle'); } else { me.x = nx; me.y = ny; me.face(dx, dy); me.play('walk'); } }
    else if ((c.wait -= dms) <= 0) { const a = out ? w.door! : { x: me.x, y: me.y }, r = out ? 5 : 2.5, x = a.x + (Math.random() - 0.5) * 2 * r, y = a.y + (out ? Math.random() * r : (Math.random() - 0.5) * 2 * r); c.wait = 300; if (!this.solid(x, y) && close > 1.6) c.goal = { x, y }; else if (close <= 1.6) { me.face(w.me.x - me.x, w.me.y - me.y); if (!me.busy && Math.random() < 0.12) void me.perform('wave'); } }
    me.update(dms);
  }
  at(wx: number, wy: number): 'buddy' | 'horse' | 'kid' | null {
    const hit = (x: number, y: number, r: number, h: number) => { const dx = wx - isoX(x, y), dy = wy - isoY(x, y); return Math.abs(dx) < r && dy < 6 && dy > -h; };
    if (this.kid?.me.visible && hit(this.kid.me.x, this.kid.me.y, 14, 48)) return 'kid'; if (this.pet && hit(this.pet.x, this.pet.y, 15, 28)) return 'buddy'; if (this.horse?.here && !this.riding && hit(this.horse.x, this.horse.y, 26, 50)) return 'horse'; return null;
  }
  where(w: 'buddy' | 'horse' | 'kid'): Pt | null { const o = w === 'buddy' ? this.pet : w === 'horse' ? this.horse : this.kid?.me; return o ? { x: o.x, y: o.y } : null; }
  setZoom(z: number) { this.kid?.me.setScaleFor(z); }
}
