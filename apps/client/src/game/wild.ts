import { WORLD_H, WORLD_W, type Season, type Weather } from '@fc/content';
import type Phaser from 'phaser';
import { at } from './ground';
import { sfx } from './sound';
import { still } from './wind';

/**
 * Kleine Wildtiere der Außenkarte. Sie sind reine Zierde: Nur der Browser kennt sie, im Spielstand stehen sie nicht.
 * Welche Art lebt, hängt von Jahreszeit, Wetter und Uhrzeit ab (`wanted`), wo sie lebt, vom Boden (`lives`).
 */
export const WILD = ['falter', 'libelle', 'spatz', 'rotkehlchen', 'blaumeise', 'moewe', 'frosch', 'eichhorn', 'gluehwurm'] as const;
export type Wild = (typeof WILD)[number];
const BIRDS = new Set<Wild>(['spatz', 'rotkehlchen', 'blaumeise', 'moewe']);
/** Wie viele je Art gleichzeitig in der Nähe sein sollen. minute zählt ab 6 Uhr. */
export function wanted(season: Season, weather: Weather, minute: number, night: boolean): Record<Wild, number> {
  const storm = weather === 'gewitter', rain = storm || weather === 'regen', fair = weather === 'sonnig' || weather === 'wolkig', day = !night && minute > 15, warm = season === 'fruehling' || season === 'sommer';
  return {
    falter: day && fair && minute > 60 ? { fruehling: 5, sommer: 6, herbst: 2, winter: 0 }[season] : 0, libelle: day && fair && season === 'sommer' ? 2 : 0,
    spatz: day && !storm ? 3 : 0, rotkehlchen: day && !storm && season !== 'sommer' ? 2 : 0, blaumeise: day && !storm && (season === 'winter' || season === 'fruehling') ? 2 : 0, moewe: day && !storm ? 3 : 0,
    frosch: warm ? (rain ? 4 : 2) : 0, eichhorn: day && !rain && season !== 'winter' ? (season === 'herbst' ? 3 : 2) : 0, gluehwurm: season === 'sommer' && !rain && minute > 820 ? 22 : 0,
  };
}
const GROUND: Record<Wild, string> = { falter: 'fgtbz', libelle: 'a', spatz: 'fgtbe.p', rotkehlchen: 'fgtbw', blaumeise: 'fgtbwz', moewe: 's=', frosch: 'fgtbwmzr', eichhorn: 'wgtbz', gluehwurm: 'fgtbwzm' };
const around = (x: number, y: number, r: number, set: string) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (set.includes(at(x + i, y + j))) return true; return false; };
/** Passt der Boden zu dieser Art? */
export function lives(k: Wild, x: number, y: number): boolean {
  if (x < 1 || y < 1 || x >= WORLD_W - 1 || y >= WORLD_H - 1 || !GROUND[k].includes(at(x, y))) return false;
  if (k === 'moewe') return y > 148; if (k === 'frosch') return at(x, y) === 'm' || around(x, y, 1, 'a'); if (k === 'eichhorn') return around(x, y, 3, 'w'); return true;
}

const U = 32, HIGH = 2.9e6;
type Mood = 'ruht' | 'pickt' | 'geht' | 'flieht' | 'landet' | 'taucht';
interface Being { k: Wild; id: string; o: Phaser.GameObjects.Image; shade: Phaser.GameObjects.Image | null; /** Fußpunkt in Kacheln, Höhe darüber in Bildpunkten */ x: number; y: number; z: number; mood: Mood; /** Zeit in dieser Stimmung und ihre Dauer */ t: number; len: number; fx: number; fy: number; tx: number; ty: number; left: boolean; turn: number; seed: number }
export interface Around { season: Season; weather: Weather; minute: number; night: boolean; px: number; py: number; riding: boolean; blocked(x: number, y: number): boolean }

export class Wildlife {
  private all: Being[] = []; private next = 0; private fresh = true; private clock = 0;
  constructor(private scene: Phaser.Scene) {}
  get list(): readonly Being[] { return this.all; }
  clear() { this.all.forEach((b) => this.drop(b)); this.all = []; this.fresh = true; this.next = 0; }
  private drop(b: Being) { b.o.destroy(); b.shade?.destroy(); }
  update(dt: number, e: Around) {
    this.clock += dt; const v = this.scene.cameras.main.worldView; if ((this.next -= dt) <= 0) { this.next = 450; this.settle(e, v); }
    const keep: Being[] = []; for (const b of this.all) { b.t += dt; const gone = this.live(b, dt, e), X = (b.x + 0.5) * U, Y = (b.y + 0.5) * U + 10; if (gone || X < v.x - 260 || X > v.right + 260 || Y < v.y - 260 || Y - b.z > v.bottom + 300) { this.drop(b); continue; } keep.push(b); this.place(b, X, Y); } this.all = keep;
  }
  /** Füllt auf, was fehlt. Beim Betreten der Karte auch im Bild, später nur am Rand. Vögel kommen angeflogen. */
  private settle(e: Around, v: Phaser.Geom.Rectangle) {
    const want = wanted(e.season, e.weather, e.minute, e.night), x0 = v.x / U, y0 = v.y / U, w = v.width / U, h = v.height / U;
    for (const k of WILD) {
      let have = this.all.filter((b) => b.k === k).length; if (have > want[k] && k === 'gluehwurm') { const b = this.all.find((q) => q.k === k)!; this.drop(b); this.all.splice(this.all.indexOf(b), 1); }
      for (let n = 0; n < (this.fresh ? 40 : 8) && have < want[k]; n++) {
        const fly = !this.fresh && BIRDS.has(k) && Math.random() < 0.3, inside = this.fresh || fly || k === 'gluehwurm', M = 5, x = Math.round(inside ? x0 + Math.random() * w : x0 - M + Math.random() * (w + 2 * M)), y = Math.round(inside ? y0 + Math.random() * h : y0 - M + Math.random() * (h + 2 * M));
        if (!inside && x > x0 - 1.5 && x < x0 + w + 0.5 && y > y0 - 1.5 && y < y0 + h + 0.5) continue; if (!lives(k, x, y) || (k !== 'libelle' && e.blocked(x, y)) || Math.hypot(x - e.px, y - e.py) < 4.5) continue;
        this.all.push(this.make(k, x, y, fly)); have++;
      }
    }
    this.fresh = false;
  }
  private make(k: Wild, x: number, y: number, fly: boolean): Being {
    const seed = Math.random() * 1000, id = k === 'falter' ? `falter-${Math.floor(Math.random() * 4)}` : k, glow = k === 'gluehwurm', o = glow ? this.scene.add.image(0, 0, this.spark()).setBlendMode('ADD') : this.scene.add.image(0, 0, 'fest', `wild-${id}-0`).setScale(2);
    const side = Math.random() < 0.5 ? -1 : 1, shade = glow ? null : this.scene.add.image(0, 0, 'fleck').setDepth(-8e5 + 1).setScale(k === 'moewe' ? 0.8 : k === 'falter' || k === 'libelle' ? 0.3 : k === 'eichhorn' ? 0.65 : 0.5, 0.6);
    return { k, id, o, shade, x: fly ? x - side * 6 : x, y, z: fly ? 190 : 0, mood: fly ? 'landet' : 'ruht', t: 0, len: fly ? 1700 : 300 + Math.random() * 2500, fx: x - side * 6, fy: y, tx: x, ty: y, left: side < 0, turn: Math.random() * 6.3, seed };
  }
  /** Glühwürmchen: heller Kern, darum ein gerasterter Schein */
  private spark() { const t = this.scene.textures; if (!t.exists('glut')) { const c = t.createCanvas('glut', 16, 16)!; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5), a = d < 1.5 ? 1 : d < 2.6 ? 0.55 : d < 5 ? 0.24 : d < 7.6 && (x + y) % 2 ? 0.13 : 0; if (a) { c.context.fillStyle = `rgba(${d < 1.5 ? '255,255,190' : '190,240,80'},${a})`; c.context.fillRect(x, y, 1, 1); } } c.refresh(); } return 'glut'; }
  private frame(b: Being, n: number) { b.o.setFrame(`wild-${b.id}-${n}`); }
  private place(b: Being, X: number, Y: number) {
    if (b.k === 'gluehwurm') { const p = still ? 0.6 : Math.max(0, Math.sin(this.clock / 620 + b.seed)) ** 0.8; b.o.setPosition(Math.round(X), Math.round(Y - 16 - Math.sin(this.clock / 900 + b.seed) * 8)).setDepth(3e6 + 1).setScale(2).setAlpha(p); return; }
    const high = b.mood === 'flieht' || b.mood === 'landet'; b.o.setPosition(Math.round(X / 2) * 2, Math.round((Y - b.z) / 2) * 2).setFlipX(b.left).setDepth(BIRDS.has(b.k) && high ? HIGH : Y); b.shade?.setPosition(Math.round(X), Math.round(Y) - 2).setAlpha(Math.max(0.15, 1 - b.z / 200));
  }
  private set(b: Being, m: Mood, len: number, tx = b.x, ty = b.y) { b.mood = m; b.t = 0; b.len = len; b.fx = b.x; b.fy = b.y; b.tx = tx; b.ty = ty; if (Math.abs(tx - b.x) > 0.05) b.left = tx < b.x; }
  /** Schiebt entlang des Wegs, arc ist die Höhe des Sprungs. Gibt zurück, ob das Ziel erreicht ist. */
  private glide(b: Being, arc = 0) { const p = Math.min(1, b.t / b.len); b.x = b.fx + (b.tx - b.fx) * p; b.y = b.fy + (b.ty - b.fy) * p; b.z = Math.sin(p * Math.PI) * arc; return p >= 1; }
  /** Freies Feld in der Nähe, das zur Art passt */
  private spot(b: Being, e: Around, far: number, away = false): [number, number] | null {
    for (let n = 0; n < 12; n++) { const a = away ? Math.atan2(b.y - e.py, b.x - e.px) + (Math.random() - 0.5) * 2 : Math.random() * 6.3, x = b.x + Math.cos(a) * far, y = b.y + Math.sin(a) * far * 0.8; let ok = true; for (let i = 1; i <= Math.ceil(far * 2) && ok; i++) { const q = i / Math.ceil(far * 2), X = Math.round(b.x + (x - b.x) * q), Y = Math.round(b.y + (y - b.y) * q); ok = !e.blocked(X, Y); } if (ok && lives(b.k, Math.round(x), Math.round(y))) return [x, y]; } return null;
  }
  /** Ein Schritt im Leben. Gibt zurück, ob das Tier fort ist. */
  private live(b: Being, dt: number, e: Around): boolean {
    const d = Math.hypot(b.x - e.px, b.y - e.py), shy = d < (e.riding ? 4.2 : 2.7), s = dt / 1000, loud = Math.max(0, 1 - d / 11);
    if (b.k === 'gluehwurm') { b.turn += (Math.random() - 0.5) * s * 5; b.x += Math.cos(b.turn) * s * 0.35; b.y += Math.sin(b.turn) * s * 0.25; return false; }
    if (b.k === 'falter') return this.flutter(b, s, e, d); if (b.k === 'libelle') return this.dart(b, e, d);
    if (BIRDS.has(b.k)) {
      if (b.mood === 'flieht') { b.x += (b.left ? -1 : 1) * s * 5.5; b.y -= s * 0.5; b.z += s * 105; this.frame(b, 3 + (Math.floor(b.t / (b.k === 'moewe' ? 150 : 75)) % 2)); return b.z > 420; }
      if (b.mood === 'landet') { const p = Math.min(1, b.t / b.len); b.x = b.fx + (b.tx - b.fx) * p; b.z = 190 * (1 - p) ** 1.4; this.frame(b, p > 0.82 && b.k !== 'moewe' ? 4 : 3 + (Math.floor(b.t / (b.k === 'moewe' ? 170 : 85)) % 2)); if (p >= 1) { b.z = 0; this.set(b, 'ruht', 900); } else if (shy && p > 0.7) { b.left = b.x < e.px; b.mood = 'flieht'; } return false; }
      if (shy) { b.left = b.x < e.px; b.mood = 'flieht'; b.t = 0; sfx('flattern', { vol: loud, pitch: b.k === 'moewe' ? 0.6 : 1 }); if (b.k === 'moewe') sfx('moewe', { vol: loud }); return false; }
      if (b.mood === 'pickt') { this.frame(b, Math.floor(b.t / 170) % 2 ? 0 : 1); if (b.t > b.len) this.set(b, 'ruht', 400 + Math.random() * 2200); return false; }
      if (b.mood === 'geht') { const walk = b.k === 'moewe'; this.frame(b, walk ? (Math.floor(b.t / 150) % 2 ? 2 : 0) : 2); if (this.glide(b, walk ? 0 : 9)) this.set(b, 'ruht', 180 + Math.random() * 1700); return false; }
      this.frame(b, 0); if (b.t > b.len) { const r = Math.random(); if (r < 0.42) this.set(b, 'pickt', 340 * (1 + Math.floor(Math.random() * 3))); else if (r < 0.88) { const far = b.k === 'moewe' ? 1.2 : 0.55, q = this.spot(b, e, far); if (q) this.set(b, 'geht', b.k === 'moewe' ? 900 : 230, ...q); else this.set(b, 'ruht', 800); } else { b.left = !b.left; this.set(b, 'ruht', 700 + Math.random() * 1500); } } return false;
    }
    if (b.k === 'frosch') {
      if (b.mood === 'taucht') { this.frame(b, 2); if (!this.glide(b, 16)) return false; this.splash(b); sfx('platsch', { vol: loud * 0.7 }); return true; }
      if (b.mood === 'geht') { this.frame(b, 2); if (this.glide(b, 15)) this.set(b, 'ruht', shy ? 120 : 1200 + Math.random() * 4500); return false; }
      if (shy && b.t > 120) { const X = Math.round(b.x), Y = Math.round(b.y); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]] as const) if (at(X + i, Y + j) === 'a') { this.set(b, 'taucht', 420, X + i * 1.2, Y + j * 1.2); return false; } const q = this.spot(b, e, 1.3, true); if (q) this.set(b, 'geht', 360, ...q); return false; }
      if (b.mood === 'pickt') { this.frame(b, Math.floor(b.t / 260) % 2 ? 0 : 1); if (b.t > b.len) this.set(b, 'ruht', 1500 + Math.random() * 5000); return false; }
      this.frame(b, 0); if (b.t > b.len) { if (Math.random() < 0.5) { this.set(b, 'pickt', 1040); sfx('frosch', { vol: loud }); } else { const q = this.spot(b, e, 1.1); if (q) this.set(b, 'geht', 380, ...q); else this.set(b, 'ruht', 1500); } } return false;
    }
    // Eichhörnchen
    if (b.mood === 'flieht' || b.mood === 'geht') { this.frame(b, 2 + (Math.floor(b.t / 95) % 2)); if (this.glide(b, 0)) this.set(b, 'ruht', b.mood === 'flieht' ? 60 : 500 + Math.random() * 2500); return false; }
    if (b.mood === 'taucht') { this.frame(b, 2); b.o.setAlpha(Math.max(0, 1 - b.t / 220)); b.z += s * 90; return b.t > 220; }
    if (d < (e.riding ? 5 : 3.4)) { const q = this.spot(b, e, 5, true) ?? this.spot(b, e, 2.5, true); if (q) this.set(b, 'flieht', Math.hypot(q[0] - b.x, q[1] - b.y) * 165, ...q); else this.set(b, 'taucht', 220); return false; }
    if (b.mood === 'pickt') { this.frame(b, Math.floor(b.t / 190) % 2); if (b.t > b.len) this.set(b, 'ruht', 500 + Math.random() * 1500); return false; }
    this.frame(b, 0); if (b.t > b.len) { if (Math.random() < 0.55) this.set(b, 'pickt', 1500 + Math.random() * 1500); else { const q = this.spot(b, e, 1.5 + Math.random() * 2.5); if (q) this.set(b, 'geht', Math.hypot(q[0] - b.x, q[1] - b.y) * 230, ...q); else this.set(b, 'ruht', 900); } } return false;
  }
  /** Schmetterling: taumelt um seinen Platz und setzt sich ab und zu */
  private flutter(b: Being, s: number, e: Around, d: number) {
    if (b.mood === 'ruht') { b.z = Math.max(0, b.z - s * 30); this.frame(b, b.z > 0 ? [0, 1, 2, 1][Math.floor(b.t / 85) % 4]! : Math.floor(b.t / 700) % 3 === 2 ? 1 : 2); if (b.t > b.len || d < 1.6) { b.fx = b.tx; b.fy = b.ty; b.mood = 'geht'; b.t = 0; b.len = 5000 + Math.random() * 7000; } return false; }
    b.turn += (Math.random() - 0.5) * s * 16; if (Math.hypot(b.x - b.tx, b.y - b.ty) > 3.5) b.turn = Math.atan2(b.ty - b.y, b.tx - b.x) + (Math.random() - 0.5); if (d < 1.5) b.turn = Math.atan2(b.y - e.py, b.x - e.px);
    b.x += Math.cos(b.turn) * s * 1.25; b.y += Math.sin(b.turn) * s * 0.9; b.left = Math.cos(b.turn) < 0; b.z += (20 + Math.sin(this.clock / 260 + b.seed) * 8 - b.z) * Math.min(1, s * 4); this.frame(b, [0, 1, 2, 1][Math.floor((this.clock + b.seed) / 80) % 4]!);
    if (b.t > b.len && !e.blocked(Math.round(b.x), Math.round(b.y)) && lives('falter', Math.round(b.x), Math.round(b.y))) { b.tx = b.x; b.ty = b.y; b.mood = 'ruht'; b.t = 0; b.len = 1500 + Math.random() * 4000; } return false;
  }
  /** Libelle: steht in der Luft und schießt dann ein Stück weiter */
  private dart(b: Being, e: Around, d: number) { b.z = 18 + Math.sin(this.clock / 200 + b.seed) * 2; this.frame(b, Math.floor(this.clock / 45) % 2); if (b.mood === 'geht') { const p = Math.min(1, b.t / b.len); b.x = b.fx + (b.tx - b.fx) * p; b.y = b.fy + (b.ty - b.fy) * p; if (p >= 1) this.set(b, 'ruht', 500 + Math.random() * 1600); return false; } if (b.t > b.len || d < 1.8) for (let n = 0; n < 8; n++) { const x = b.x + (Math.random() - 0.5) * 6, y = b.y + (Math.random() - 0.5) * 4; if (!lives('libelle', Math.round(x), Math.round(y)) || Math.hypot(x - e.px, y - e.py) < 2) continue; this.set(b, 'geht', Math.hypot(x - b.x, y - b.y) * 150, x, y); break; } return false; }
  private splash(b: Being) { for (let i = 0; i < 6; i++) { const o = this.scene.add.rectangle((b.x + 0.5) * U, (b.y + 0.5) * U, 4, 4, i % 2 ? 0xffffff : 0x8cd4f4).setDepth(HIGH), a = Math.PI + (i / 5) * Math.PI; this.scene.tweens.add({ targets: o, x: o.x + Math.cos(a) * 18, y: o.y + Math.sin(a) * 14, alpha: 0, duration: 340, onComplete: () => o.destroy() }); } }
}
