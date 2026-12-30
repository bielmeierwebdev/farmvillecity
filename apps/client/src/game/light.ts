import type { Season, Weather } from '@fc/content';
import type Phaser from 'phaser';

/**
 * Licht als eigene Karte: Zuerst bekommt jede Stelle die Farbe der Tageszeit, dann hellen Lampen sie auf.
 * Nachts nimmt vorher ein blauer Mondton den Farben ihre Kraft, denn im Dunkeln sieht man kaum bunt. Lampen löschen ihn aus.
 * Das Ergebnis wird mit dem Bild malgenommen. Ganz hell heißt also: Man sieht die echten Farben, nichts wird milchig.
 */
export type Rgb = readonly [number, number, number];
const WHITE: Rgb = [255, 255, 255], ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as unknown as Rgb, times = (a: Rgb, b: Rgb): Rgb => [0, 1, 2].map((i) => (a[i]! * b[i]!) / 255) as unknown as Rgb;
/** Beginn der Abendstimmung und Ende der Morgendämmerung, in Minuten ab 6 Uhr */
export const duskOf = (q: Season) => (q === 'winter' ? 630 : q === 'sommer' ? 840 : 750);
const dawnOf = (q: Season) => (q === 'winter' ? 120 : q === 'sommer' ? 50 : 80);
/** Farbe zu festen Zeiten, dazwischen fließend */
const run = (keys: [number, Rgb][], m: number): Rgb => { const i = keys.findIndex(([t]) => m < t); if (i === 0) return keys[0]![1]; if (i < 0) return keys.at(-1)![1]; const [a, A] = keys[i - 1]!, [b, B] = keys[i]!; return mix(A, B, (m - a) / (b - a)); };
const CLOUDS: Record<Weather, Rgb> = { sonnig: WHITE, wind: WHITE, wolkig: [240, 243, 250], regen: [204, 212, 228], gewitter: [168, 178, 206], nebel: [228, 233, 240], schnee: [236, 241, 250] };
/** Licht unter freiem Himmel */
export function daylight(m: number, q: Season, w: Weather): Rgb {
  const d = duskOf(q), a = dawnOf(q);
  return times(run([[0, q === 'sommer' ? [238, 214, 220] : [186, 178, 220]], [a * 0.5, [255, 222, 204]], [a, WHITE], [d - 70, WHITE], [d, [255, 232, 194]], [d + 45, [250, 204, 176]], [d + 85, [206, 164, 184]], [d + 130, [138, 134, 184]], [d + 185, [106, 118, 172]], [1200, [94, 106, 162]]], m), CLOUDS[w]);
}
/** Licht in Häusern ohne Lampen: Es folgt dem Tag, wird aber nie so dunkel wie draußen */
export function roomlight(m: number, q: Season, w: Weather): Rgb {
  const d = duskOf(q); return times(run([[0, [214, 200, 214]], [dawnOf(q), WHITE], [d - 20, WHITE], [d + 45, [244, 220, 202]], [d + 100, [210, 186, 184]], [d + 170, [178, 158, 172]]], m), mix(WHITE, CLOUDS[w], 0.5));
}
/** 0 am hellen Tag, 1 in tiefer Nacht. Danach richten sich Fensterscheiben und Sonnenflecken. */
export const nightness = (m: number, q: Season) => { const [r, g, b] = daylight(m, q, 'sonnig'); return ease((235 - (r + g + b) / 3) / 100); };
export const isNight = (m: number, q: Season) => m > duskOf(q) + 55;

/** Farbton, zu dem das Umgebungslicht zur Lampe hin übergeht. Überlagern statt addieren: So entstehen keine Farbringe, und mehrere Lampen überstrahlen nichts. */
export type Tone = 'lampe' | 'feuer' | 'fenster' | 'nah' | 'grube' | 'geist';
const TONES: Record<Tone, Rgb> = { lampe: [255, 230, 176], feuer: [255, 208, 148], fenster: [255, 228, 172], nah: [236, 228, 224], grube: [255, 234, 204], geist: [176, 228, 255] };
export interface Lamp { x: number; y: number; /** Reichweite in Bildpunkten der Welt */ r: number; tone: Tone; /** 0 bis 1 */ power: number; /** Schimmer um die Flamme selbst */ halo?: number }
/** Runde Scheibe, die nach außen ganz weich ausläuft */
function disc(size: number, c: Rgb): HTMLCanvasElement {
  const e = document.createElement('canvas'); e.width = e.height = size; const g = e.getContext('2d')!, d = g.createImageData(size, size), h = (size - 1) / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const q = Math.min(1, Math.hypot(x - h, y - h) / (size / 2)), i = (y * size + x) * 4; d.data.set([c[0], c[1], c[2], 255 * (1 - q * q) ** 2], i); } g.putImageData(d, 0, 0); return e;
}
/** Ein Bildpunkt der Lichtkarte ist ein Punkt der Pixelgrafik */
const STEP = 2;
export class Light {
  private image: Phaser.GameObjects.Image | null = null; private tex: Phaser.Textures.CanvasTexture | null = null; private moon: Phaser.GameObjects.Image | null = null; private moonTex: Phaser.Textures.CanvasTexture | null = null; private halos: Phaser.GameObjects.Image[] = []; private last = '';
  private readonly discs = Object.fromEntries(Object.entries(TONES).map(([k, c]) => [k, disc(128, c)])) as Record<Tone, HTMLCanvasElement>;
  constructor(private scene: Phaser.Scene, private depth: number) { if (!scene.textures.exists('schimmer')) scene.textures.addCanvas('schimmer', disc(32, [255, 206, 120])); }
  draw(view: { x: number; y: number; w: number; h: number }, base: Rgb, lamps: Lamp[], moon = 0) {
    const x0 = Math.floor(view.x / STEP) * STEP - STEP, y0 = Math.floor(view.y / STEP) * STEP - STEP, w = Math.ceil(view.w / STEP) + 3, h = Math.ceil(view.h / STEP) + 3, near = lamps.filter((l) => l.power > 0.01 && l.x + l.r > view.x && l.y + l.r > view.y && l.x - l.r < view.x + view.w && l.y - l.r < view.y + view.h);
    this.halo(near.filter((l) => l.halo)); const c = base.map(Math.round), /** Bei Tageslicht richten Lampen nichts aus */ dim = Math.min(1, (255 - (c[0]! + c[1]! + c[2]!) / 3) / 70), day = c.every((v) => v >= 254); this.image?.setVisible(!day); this.moon?.setVisible(!day && moon > 0.01); if (day) { this.last = ''; return; }
    if (!this.tex || this.tex.width !== w || this.tex.height !== h) { this.image?.destroy(); this.moon?.destroy(); for (const k of ['lichtkarte', 'mondton']) if (this.scene.textures.exists(k)) this.scene.textures.remove(k); this.moonTex = this.scene.textures.createCanvas('mondton', w, h)!; this.moon = this.scene.add.image(0, 0, 'mondton').setOrigin(0).setScale(STEP).setDepth(this.depth - 0.5).setVisible(moon > 0.01); this.tex = this.scene.textures.createCanvas('lichtkarte', w, h)!; this.image = this.scene.add.image(0, 0, 'lichtkarte').setOrigin(0).setScale(STEP).setDepth(this.depth).setBlendMode('MULTIPLY'); this.last = ''; }
    this.image!.setPosition(x0, y0); this.moon!.setPosition(x0, y0); const sig = `${moon.toFixed(2)},${x0},${y0},${c.join()}|${near.map((l) => [l.x, l.y, l.r, l.power].map((v) => v.toFixed(2)).join()).join('|')}`; if (sig === this.last) return; this.last = sig;
    const spots = (g: CanvasRenderingContext2D, k: number) => { for (const l of near) { g.globalAlpha = Math.min(1, l.power * k * dim); const r = l.r / STEP; g.drawImage(this.discs[l.tone], (l.x - x0) / STEP - r, (l.y - y0) / STEP - r, r * 2, r * 2); } };
    if (moon > 0.01) { const g = this.moonTex!.context; g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.fillStyle = `rgba(62,84,176,${0.36 * moon})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; spots(g, 1.2); this.moonTex!.refresh(); }
    const g = this.tex.context; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = `rgb(${c.join()})`; g.fillRect(0, 0, w, h);
    spots(g, 1); this.tex.refresh();
  }
  private halo(l: Lamp[]) { while (this.halos.length < l.length) this.halos.push(this.scene.add.image(0, 0, 'schimmer').setBlendMode('ADD').setDepth(this.depth + 1)); this.halos.forEach((o, i) => { const p = l[i]; o.setVisible(!!p); if (p) o.setPosition(p.x, p.y).setScale((p.halo! * 2) / 32).setAlpha(0.42 * Math.min(1, p.power)); }); }
}
