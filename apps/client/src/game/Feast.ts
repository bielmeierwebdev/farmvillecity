import type Phaser from 'phaser';
import { arrived, dayIndexOf, feastFinds, feastOn, feastPart, feastSpots, OCCS, parcelSpot, areaBlocked, type Area, type Feast, type Pt } from '@fl/shared';
import { get } from '../store';
import { DEPTH, isoX, isoY } from './iso';

type Img = Phaser.GameObjects.Image;
interface Hidden { n: number; at: Pt; img: Img; glow: Img }
/** Stadtfeste in der Spielwelt: Lampions rund ums Geschehen, versteckte Dinge und die Pakete vor der eigenen Haustür. */
export class FeastView {
  private sig = ''; private lamps: Img[] = []; private glows: Img[] = []; private finds: Hidden[] = []; private parcel: { at: Pt; img: Img; shadow: Img; mark: Img } | null = null; private slow = 0; private box = '';
  constructor(private scene: Phaser.Scene, private make: (name: string, x: number, y: number) => Img, private lights: (name: string) => number[][]) {}
  private clear() { for (const i of [...this.lamps, ...this.glows, ...this.finds.flatMap((f) => [f.img, f.glow])]) i.destroy(); this.lamps = []; this.glows = []; this.finds = []; }
  /** Sofort neu nachsehen, etwa nach einem Ortswechsel oder einem Fund */
  refresh() { this.slow = 0; }
  private rebuild(e: Feast, open: boolean, got: number[]) {
    this.clear(); const { at, area } = e.def, taken = Object.values(feastSpots(e)).flat(), wall = areaBlocked(area), free = (x: number, y: number) => !wall(x, y) && !OCCS[area].get(`${x},${y}`) && !taken.some((t) => Math.hypot(t.x - x, t.y - y) < 1.2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2; let p: Pt | null = null;
      for (let r = 4; r < 6.5 && !p; r += 0.5) { const x = Math.round(at.x + Math.cos(a) * r), y = Math.round(at.y + Math.sin(a) * r); if (free(x, y)) p = { x, y }; }
      if (!p) continue; const n = `feast_lamp.${i % 4}`, sx = isoX(p.x + 0.5, p.y + 0.5), sy = isoY(p.x + 0.5, p.y + 0.5);
      this.lamps.push(this.make(n, sx, sy).setDepth(p.x + p.y + 1), this.make(`${n}#s`, sx, sy).setDepth(DEPTH.shadow));
      for (const [lx, ly, r] of this.lights(n)) this.glows.push(this.scene.add.image(sx + lx, sy + ly, 'glow').setScale(r / 64).setDepth(DEPTH.glow).setBlendMode(1));
    }
    if (open) feastFinds(e).forEach((p, n) => {
      if (got.includes(n)) return; const sx = isoX(p.x + 0.5, p.y + 0.5), sy = isoY(p.x + 0.5, p.y + 0.5);
      this.finds.push({ n, at: p, img: this.make(`feast_find.${e.season}`, sx, sy).setDepth(p.x + p.y + 1), glow: this.scene.add.image(sx, sy - 10, 'glow').setScale(0.55).setDepth(DEPTH.glow).setBlendMode(1) });
    });
  }
  private look(now: number, area: Area, home: boolean) {
    const s = get().state!, e = get().visit ? null : feastOn(dayIndexOf(now)), here = e && e.def.area === area && now < e.end + 60_000 ? e : null, open = !!here && now >= here.start && now < here.end, got = here ? feastPart(s.player, here.key).got : [];
    const sig = here ? `${here.key}${open}${got.join()}` : ''; if (sig !== this.sig) { this.sig = sig; if (here) this.rebuild(here, open, got); else this.clear(); }
    const n = home ? arrived(s.player.life.orders, now).length : 0, at = n ? parcelSpot(s.objects) : null, box = at ? `${at.x},${at.y},${n}` : '';
    if (box === this.box) return; this.box = box; if (this.parcel) for (const i of [this.parcel.img, this.parcel.shadow, this.parcel.mark]) i.destroy(); this.parcel = null;
    if (at) { const f = `parcel.${n > 1 ? 2 : 1}`, sx = isoX(at.x + 0.5, at.y + 0.5), sy = isoY(at.x + 0.5, at.y + 0.5); this.parcel = { at, img: this.make(f, sx, sy).setDepth(at.x + at.y + 1), shadow: this.make(`${f}#s`, sx, sy).setDepth(DEPTH.shadow), mark: this.scene.add.image(sx, sy - 40, 'i_parcel').setOrigin(0.5, 1).setDepth(DEPTH.ui) }; }
  }
  update(dms: number, now: number, area: Area, home: boolean, dark: number, zoom: number) {
    if (!get().state) return; if ((this.slow -= dms) <= 0) { this.slow = 500; this.look(now, area, home); }
    const t = this.scene.time.now; this.glows.forEach((g, i) => g.setAlpha(dark * (0.9 + Math.sin(t / 300 + i) * 0.1)));
    for (const f of this.finds) { const y = isoY(f.at.x + 0.5, f.at.y + 0.5), k = (t / 1000 + f.n * 0.7) % 3.2; f.img.y = y - (k < 0.5 ? Math.round(Math.sin(k * 2 * Math.PI) ** 2 * 5) : 0); f.glow.setAlpha(0.28 + Math.sin(t / 420 + f.n) * 0.16); }
    if (this.parcel) this.parcel.mark.setScale(zoom > 2 ? 2 / zoom : 1).setY(isoY(this.parcel.at.x + 0.5, this.parcel.at.y + 0.5) - 44 - Math.abs(Math.sin(t / 380)) * 4);
  }
  /** Verstecktes unter dem Zeiger */
  at(wx: number, wy: number): { n: number; at: Pt } | null { return this.finds.find((f) => Math.abs(wx - f.img.x) < 20 && wy < f.img.y + 10 && wy > f.img.y - 36) ?? null; }
  parcelAt(wx: number, wy: number): Pt | null { const p = this.parcel; return p && Math.abs(wx - p.img.x) < 24 && wy < p.img.y + 12 && wy > p.img.y - 72 ? p.at : null; }
}
