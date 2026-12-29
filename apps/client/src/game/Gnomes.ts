import type Phaser from 'phaser';
import { animalAt, dayIndexOf, GNOME_IDS, hash, HELPER_IDS, gnomeDef, gnomeSpot, gameTime, yardOf, type AnimalPose, type Area, type FarmObject, type GnomeId, type Hideout, type Occupancy, type Plot, type Pt } from '@fl/shared';
import { get } from '../store';
import { DEPTH, isoX, isoY } from './iso';
import { sfx } from './sfx';

type Img = Phaser.GameObjects.Image;
interface One { id: GnomeId; img: Img; shadow: Img; mark: Img; x: number; y: number; from: AnimalPose | null; to: AnimalPose | null; frame: string }
const STEP = 120, WALK = ['walk0', 'stand', 'walk2', 'stand'], TUCK = 5, PEEK = 7000;
/** So viele Elfen sind gleichzeitig draußen unterwegs, jeden Tag andere. Die Helfer sind immer dabei. */ const OUT = 16;
/** Elfen: gefundene spazieren über die eigene Farm, die übrigen stecken irgendwo dahinter und kichern. */
export class Gnomes {
  private all = new Map<GnomeId, One>(); private yard: Pt[] = []; private timer = STEP; private slow = 0; private giggled = 0;
  /** Die Elfe, die sich im aktuellen Gebiet versteckt */ hidden: { id: GnomeId; spot: Hideout } | null = null; private hop = 0; private out = new Set<GnomeId>();
  constructor(private scene: Phaser.Scene, private reframe: (i: Img, name: string) => void) {
    for (const id of GNOME_IDS) this.all.set(id, { id, img: scene.add.image(0, 0, 'world').setVisible(false), shadow: scene.add.image(0, 0, 'blob').setDepth(DEPTH.shadow + 1).setScale(0.75).setVisible(false), mark: scene.add.image(0, 0, 'i_heart').setDepth(DEPTH.ui).setOrigin(0.5, 1).setVisible(false), x: 0, y: 0, from: null, to: null, frame: '' });
  }
  sync(objects: Record<string, FarmObject>, occ: Occupancy, plots: Record<string, Plot>, home: boolean) {
    const h = home ? Object.values(objects).find((o) => o.kind === 'gnome_home') ?? Object.values(objects).find((o) => o.kind.startsWith('house')) : null;
    this.yard = h ? yardOf(occ, h, plots, 110) : []; this.timer = STEP; this.slow = 0;
  }
  private look(o: One, frame: string) { const n = `gnome.${gnomeDef(o.id).look}.${frame}`; if (n !== o.frame) { o.frame = n; this.reframe(o.img.setTexture('world'), n); } }
  /** Sucht neu, wer sich hier gerade versteckt. */
  seek(area: Area, now: number) {
    const s = get().state!, mine = s.player.life.gnomes; this.hidden = null; if (area === 'farm' && get().visit) return;
    for (const id of GNOME_IDS) if (mine[id] === undefined && gnomeDef(id).area === area) { const spot = gnomeSpot(id, now, s.objects); if (spot) this.hidden = { id, spot }; }
  }
  update(dms: number, now: number, area: Area, home: boolean, me: Pt, zoom: number) {
    const s = get().state; if (!s) return;
    const mine = s.player.life.gnomes, time = this.scene.time.now, g = gameTime(now), night = g.hour >= 21 || g.hour < 6, today = dayIndexOf(now);
    if ((this.slow -= dms) <= 0) { this.slow = 500; this.seek(area, now); this.out = new Set(home ? [...HELPER_IDS, ...GNOME_IDS.filter((id) => !HELPER_IDS.includes(id) && mine[id] !== undefined).sort((a, b) => hash(today, GNOME_IDS.indexOf(a), 77) - hash(today, GNOME_IDS.indexOf(b), 77))].filter((id) => mine[id] !== undefined).slice(0, OUT) : []); }
    if ((this.timer += dms) >= STEP) { this.timer %= STEP; for (const o of this.all.values()) { o.from = o.to; o.to = home && this.out.has(o.id) ? animalAt({ id: `gnome_${o.id}`, kind: 'chicken' }, now + STEP, this.yard, night) : null; } }
    const k = this.timer / STEP, big = zoom > 2 ? 2 / zoom : 1;
    for (const o of this.all.values()) {
      const p = o.to, h = this.hidden?.id === o.id ? this.hidden.spot : null; o.img.setVisible(!!p || !!h); o.shadow.setVisible(!!p); o.mark.setVisible(!!p && !night && !!gnomeDef(o.id).job && mine[o.id] !== today);
      if (h) { this.peek(o, h, time, me); continue; } if (!p) continue;
      const q = o.from && Math.hypot(o.from.x - p.x, o.from.y - p.y) < 1 ? o.from : p; o.x = q.x + (p.x - q.x) * k; o.y = q.y + (p.y - q.y) * k;
      this.look(o, p.anim === 'sleep' ? 'sleep.1' : `${p.anim === 'walk' ? WALK[Math.floor(time / 130) % 4] : 'stand'}.${p.dir}`);
      // Beim Stehen wippen sie ab und zu fröhlich auf und ab
      const sx = Math.round(isoX(o.x, o.y)), sy = Math.round(isoY(o.x, o.y)), up = p.anim === 'eat' ? Math.abs(Math.sin(time / 170)) * 3 : 0;
      o.img.setPosition(sx, sy - Math.round(up)).setDepth(o.x + o.y); o.shadow.setPosition(sx, sy); if (o.mark.visible) o.mark.setTexture('i_favor').setPosition(sx, sy - 44 - Math.abs(Math.sin(time / 380 + o.x)) * 3).setScale(big * 0.8);
    }
  }
  /** Meistens sieht man nur ein Stück Hut. Ab und zu schaut sie weiter heraus, und in der Nähe hört man sie kichern. */
  private peek(o: One, h: Hideout, time: number, me: Pt) {
    const t = time % PEEK, near = Math.hypot(me.x - h.x, me.y - h.y) < 7, out = t < 1500 ? Math.sin((t / 1500) * Math.PI) : 0, d = Math.round(h.side * (out * 2 - (1 - out) * TUCK)), jump = t < 1500 ? Math.round(Math.abs(Math.sin((t / 1500) * Math.PI * 3)) * 3) : 0;
    o.x = h.x; o.y = h.y; this.look(o, `stand.${h.side > 0 ? 0 : 2}`);
    o.img.setPosition(Math.round(isoX(h.x, h.y)) + d, Math.round(isoY(h.x, h.y)) - jump).setDepth(h.x + h.y);
    if (near && t < 1500 && time - this.giggled > PEEK - 1000) { this.giggled = time; sfx('giggle'); }
  }
  /** Freudenhüpfer beim Entdecken. */
  cheer(id: GnomeId) { const o = this.all.get(id)!; for (let i = 0; i < 7; i++) { const p = this.scene.add.image(o.img.x, o.img.y - 24, i % 3 ? 'dot' : 'i_heart').setTint(i % 3 ? [0xffe59a, 0xf7b3cf][i % 2] : 0xffffff).setScale(i % 3 ? 1 : 0.6).setDepth(DEPTH.weather - 1); this.scene.tweens.add({ targets: p, x: p.x + (Math.random() - 0.5) * 70, y: p.y - 14 - Math.random() * 30, alpha: 0, duration: 700 + Math.random() * 400, onComplete: () => p.destroy() }); } this.hop++; }
  /** Elfe unter dem Zeiger. Versteckte zählen nur, wo man sie wirklich sieht. */
  at(wx: number, wy: number): { id: GnomeId; spot: Hideout | null } | null {
    let best: One | null = null;
    for (const o of this.all.values()) { if (!o.img.visible) continue; const dx = wx - o.img.x, dy = wy - o.img.y, spot = this.hidden?.id === o.id ? this.hidden.spot : null; if (Math.abs(dx) > 11 || dy < -40 || dy > 4 || (spot && dx * spot.side < -5)) continue; if (!best || o.x + o.y > best.x + best.y) best = o; }
    return best && { id: best.id, spot: this.hidden?.id === best.id ? this.hidden.spot : null };
  }
}
