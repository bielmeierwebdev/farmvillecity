import type Phaser from 'phaser';
import { SPIRIT_IDS, spiritDef, spiritSpot, type Area, type Pt, type SpiritId } from '@fl/shared';
import { get } from '../store';
import { DEPTH, isoX, isoY } from './iso';

type Img = Phaser.GameObjects.Image;
const GLOW: Record<SpiritId, number> = { mirabel: 0xd8c4ff, quilla: 0xc4f0f4, glimma: 0xf2a8ff, nox: 0xffe08a };
/** Geheimnisvolle Wesen: schweben an ihrem Platz, leuchten und schauen dich an, wenn du näher kommst. */
export class Spirits {
  here: { id: SpiritId; at: Pt } | null = null; private img: Img; private shadow: Img; private glow: Img; private mark: Img; private slow = 0; private puff = 0; private frame = ''; private fade = 0;
  constructor(private scene: Phaser.Scene, private reframe: (i: Img, name: string) => void) {
    this.shadow = scene.add.image(0, 0, 'blob').setDepth(DEPTH.shadow + 1).setVisible(false); this.img = scene.add.image(0, 0, 'spirits').setVisible(false);
    this.glow = scene.add.image(0, 0, 'glow').setBlendMode(1).setDepth(DEPTH.glow).setVisible(false); this.mark = scene.add.image(0, 0, 'i_talk').setDepth(DEPTH.ui).setOrigin(0.5, 1).setVisible(false);
  }
  seek(area: Area, now: number) {
    const s = get().state!, old = this.here; this.here = null; if (get().visit) return;
    for (const id of SPIRIT_IDS) if (spiritDef(id).area === area) { const at = spiritSpot(id, now, area === 'mine' ? s.player.life.mine : null); if (at) this.here = { id, at }; }
    if (this.here && this.here.id !== old?.id) this.fade = 0;
  }
  update(dms: number, now: number, area: Area, me: Pt, zoom: number) {
    if (!get().state) return; if ((this.slow -= dms) <= 0) { this.slow = 500; this.seek(area, now); }
    const h = this.here; for (const i of [this.img, this.shadow, this.glow]) i.setVisible(!!h); this.mark.setVisible(!!h && !get().state!.player.life.spirits[h.id]); if (!h) return;
    const x = h.at.x + 0.5, y = h.at.y + 0.5, t = this.scene.time.now, near = Math.hypot(me.x - x, me.y - y) < 6, d = near ? ((Math.round((Math.atan2(me.y - y, me.x - x) * 4) / Math.PI) % 8) + 8) % 8 : 1, n = `spirit.${h.id}.${Math.floor(t / 210) % 4}.${d}`;
    if (n !== this.frame) { this.frame = n; this.reframe(this.img, n); }
    this.fade = Math.min(1, this.fade + dms / 900); const sx = Math.round(isoX(x, y)), sy = Math.round(isoY(x, y)), pulse = 0.5 + Math.sin(t / 700) * 0.12;
    this.img.setPosition(sx, sy).setDepth(x + y).setAlpha(this.fade); this.shadow.setPosition(sx, sy).setAlpha(this.fade * 0.7); this.glow.setPosition(sx, sy - 34).setTint(GLOW[h.id]).setScale(1.9).setAlpha(pulse * this.fade * (area === 'mine' ? 0.45 : 0.75));
    const big = zoom > 2 ? 2 / zoom : 1; this.mark.setPosition(sx, sy - 84 - Math.abs(Math.sin(t / 380)) * 3).setScale(big);
    if ((this.puff -= dms) <= 0) { this.puff = 260; const p = this.scene.add.image(sx + (Math.random() - 0.5) * 60, sy - Math.random() * 60, 'dot').setTint(GLOW[h.id]).setDepth(DEPTH.glow).setAlpha(0.9); this.scene.tweens.add({ targets: p, y: p.y - 26 - Math.random() * 20, x: p.x + (Math.random() - 0.5) * 20, alpha: 0, duration: 1500, onComplete: () => p.destroy() }); }
  }
  at(wx: number, wy: number): SpiritId | null { return this.here && Math.abs(wx - this.img.x) < 26 && wy < this.img.y + 6 && wy > this.img.y - 78 ? this.here.id : null; }
}
