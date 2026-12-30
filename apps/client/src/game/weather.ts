import type { Season, Weather } from '@fc/content';
import type Phaser from 'phaser';

/** Regen, Schnee, Blüten und Blätter. Alles in Bildschirmpunkten und auf dem Pixelraster der Grafik. */
interface Bit { x: number; y: number; vx: number; vy: number; c: number; r: number }
const LEAF: Partial<Record<Season, number[]>> = { fruehling: [0xffd0e4, 0xffffff], herbst: [0xe88c30, 0xc84c28, 0xf0c040] };
export class Sky {
  /** Meldet jeden Blitz */
  onFlash: () => void = () => {};
  private bits: Bit[] = []; private flash = 0; private kind = '';
  constructor(private g: Phaser.GameObjects.Graphics) {}
  draw(w: number, h: number, px: number, dt: number, weather: Weather, season: Season, outside: boolean, dx: number, dy: number) {
    const { g } = this; g.clear(); if (!outside) { this.bits = []; return; }
    const rain = weather === 'regen' || weather === 'gewitter', kind = rain ? 'r' : weather === 'schnee' ? 's' : LEAF[season] && weather !== 'nebel' ? 'l' : '', want = kind === 'r' ? 150 : kind === 's' ? 110 : kind === 'l' ? (weather === 'wind' ? 34 : 9) : 0;
    if (kind !== this.kind) { this.bits = []; this.kind = kind; }
    while (this.bits.length < want) this.bits.push(this.make(kind, season, Math.random() * w, Math.random() * h, px, weather));
    for (const b of this.bits) { b.x += (b.vx * dt) / 1000 - dx; b.y += (b.vy * dt) / 1000 - dy; if (b.y > h || b.y < -40) b.y = ((b.y % h) + h) % h; if (b.x > w || b.x < 0) b.x = ((b.x % w) + w) % w; const x = Math.round(b.x / px) * px, y = Math.round(b.y / px) * px; if (kind === 'r') { g.fillStyle(b.c, 0.55); g.fillRect(x, y, px, px * 4); g.fillRect(x + px, y - px * 3, px, px * 3); } else { g.fillStyle(b.c, 0.92); g.fillRect(x, y, px * b.r, px * (kind === 'l' ? 1 : b.r)); } }
    if (weather === 'nebel') { g.fillStyle(0xe4ecf0, 0.3); g.fillRect(0, 0, w, h); }
    if (weather === 'gewitter') { if (Math.random() < dt / 11000) { this.flash = 180; this.onFlash(); } if (this.flash > 0) { this.flash -= dt; g.fillStyle(0xf4f8ff, Math.max(0, this.flash / 360)); g.fillRect(0, 0, w, h); } }
  }
  private make(kind: string, season: Season, x: number, y: number, px: number, w: Weather): Bit { const c = LEAF[season] ?? [0xffffff], q = Math.random(); return kind === 'r' ? { x, y, vx: -90 * px, vy: 330 * px, c: 0xa8d0f0, r: 1 } : kind === 's' ? { x, y, vx: (q - 0.5) * 14 * px, vy: (16 + q * 22) * px, c: 0xffffff, r: q > 0.7 ? 2 : 1 } : { x, y, vx: (w === 'wind' ? 120 : 16) * px * (0.6 + q), vy: (12 + q * 14) * px, c: c[Math.floor(q * c.length)]!, r: 2 }; }
}
/** Farbe und Stärke der Dunkelheit zur Spielminute (ab 6 Uhr) */
export function darkness(minute: number, season: Season, rain: boolean): { color: number; alpha: number } {
  const dusk = season === 'winter' ? 630 : season === 'sommer' ? 840 : 750, t = Math.min(1, Math.max(0, (minute - dusk) / 150)), dawn = Math.max(0, 1 - minute / 60);
  if (t > 0) return { color: t < 0.4 ? 0x6c3450 : 0x141c50, alpha: t < 0.4 ? t * 0.55 : 0.22 + (t - 0.4) * 0.62 }; if (dawn > 0) return { color: 0x3c4884, alpha: dawn * 0.2 }; return { color: 0x24385c, alpha: rain ? 0.2 : 0 };
}
export const isNight = (minute: number, season: Season) => darkness(minute, season, false).alpha > 0.2;
