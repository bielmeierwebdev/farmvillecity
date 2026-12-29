import type Phaser from 'phaser';
import type { Avatar as Look, Face } from '@fl/shared';
import { ANIMS, AVATAR_FRAME as F, AVATAR_ROWS, FRAMES_PER_DIR, type AnimName } from '@fl/shared/pixel';
import { composeAvatar, NO_TONES, type Tones } from './assets';
import { ART, DEPTH, isoX, isoY } from './iso';

const SPEED: Record<AnimName, number> = { idle: 320, walk: 75, hoe: 85, water: 120, harvest: 95, wave: 130, sit: 1000, use: 120, fish: 420, hammer: 170 };
let serial = 0;
/** Figur in der Welt: die eigene und die der Dorfbewohner. */
export class AvatarSprite {
  x = 0; y = 0; dir = 1;
  /** Verschiebung in der Tiefensortierung, z. B. auf einer Bank */ bias = 0; lift = 0; /** Sitzhöhe auf dem Pferd, 0 heißt zu Fuß */ saddle = 0; /** Größe, Kinder sind kleiner */ size = 1; /** Hüpfer beim Tanzen, der Schatten bleibt am Boden */ hop = 0; /** Nur den Oberkörper zeigen, etwa unter der Bettdecke */ half = false;
  /** Dehnt Dauerbewegungen, damit Arbeit ruhig aussieht */ tempo = 1; private shown = true; private base: Face | null = null;
  private anim: AnimName = 'idle'; private t = 0; private once: (() => void) | null = null; private tex = '';
  private look: Look | null = null; private tones: Tones = NO_TONES; private faces = new Map<Face, string>(); private mood: Face = 'neutral'; private moodLeft = 0; private retired: string[] = [];
  readonly sprite: Phaser.GameObjects.Image; private shadow: Phaser.GameObjects.Image; private label: Phaser.GameObjects.Text;
  /** `lean` behält nur die gerade gezeigte Mimik im Speicher. Für Mitspieler, davon kann es viele geben. */
  constructor(private scene: Phaser.Scene, name: string, private lean = false) {
    this.sprite = scene.add.image(0, 0, '__DEFAULT').setOrigin(F.ox / F.w, F.oy / F.h).setScale(ART).setVisible(false);
    this.shadow = scene.add.image(0, 0, 'blob').setScale(1.3).setDepth(DEPTH.shadow + 1);
    this.label = scene.add.text(0, 0, name, { fontFamily: '"Jersey 10"', fontSize: '40px', color: '#fffaf0', stroke: '#4a2c2a', strokeThickness: 8 }).setOrigin(0.5, 1).setDepth(DEPTH.ui).setScale(0.25);
  }
  /** Zieht die Figur um. Je Mimik entsteht bei Bedarf eine eigene Textur. */
  async dress(look: Look, tones = NO_TONES) {
    // Serverantworten bringen denselben Avatar als neues Objekt mit: dann bleibt alles, wie es ist.
    if (this.look && JSON.stringify(this.look) === JSON.stringify(look) && JSON.stringify(this.tones) === JSON.stringify(tones)) return;
    this.retired.push(...this.faces.values());
    this.look = { ...look }; this.tones = tones; this.faces = new Map(); this.mood = look.face; this.moodLeft = 0;
    await this.show(look.face);
  }
  /** Zeigt eine Mimik für `ms` Millisekunden, danach wieder das gewohnte Gesicht. */
  feel(face: Face, ms: number) { if (!this.look) return; this.mood = face; this.moodLeft = ms; void this.show(face); }
  /** Gesicht, das die Figur ohne besonderen Anlass macht */
  rest(face: Face | undefined) { const f = face ?? null; if (f === this.base) return; this.base = f; if (this.moodLeft <= 0 && this.look) this.feel(f ?? this.look.face, 0); }
  get visible() { return this.shown; }
  get current() { return this.anim; }
  tint(color: string) { this.label.setColor(color); }
  setShown(on: boolean) { if (on === this.shown) return; this.shown = on; this.sprite.setVisible(on && !!this.tex); this.shadow.setVisible(on); this.label.setVisible(on); }
  private gone = false;
  destroy() { this.gone = true; this.sprite.destroy(); this.shadow.destroy(); this.label.destroy(); for (const k of [...this.faces.values(), ...this.retired]) this.scene.textures.remove(k); }
  private async show(face: Face) {
    const look = this.look!, faces = this.faces;
    if (!faces.has(face)) {
      const canvas = await composeAvatar(look, 0, FRAMES_PER_DIR, 0, AVATAR_ROWS, face, this.tones);
      if (this.gone || this.look !== look || !this.scene.sys.isActive()) return;
      if (!faces.has(face)) {
        const key = `avatar:${++serial}`, t = this.scene.textures.addCanvas(key, canvas)!;
        for (let d = 0; d < AVATAR_ROWS; d++) for (let c = 0; c < FRAMES_PER_DIR; c++) t.add(d * FRAMES_PER_DIR + c, 0, c * F.w, d * F.h, F.w, F.h);
        faces.set(face, key);
      }
    }
    if (this.gone) { for (const k of faces.values()) this.scene.textures.remove(k); return; }
    if (this.mood !== face || this.look !== look) return;
    this.tex = faces.get(face)!; this.sprite.setTexture(this.tex, 0).setVisible(this.shown); this.update(0);
    // Erst jetzt zeigt nichts mehr auf die alten Texturen.
    if (this.lean) for (const [f, k] of faces) if (f !== face) { faces.delete(f); this.retired.push(k); }
    for (const k of this.retired.splice(0)) this.scene.textures.remove(k);
  }
  play(a: AnimName) { if (this.anim !== a && !this.once) { this.anim = a; this.t = 0; } }
  /** Spielt eine Bewegung einmal ab. */
  perform(a: AnimName, loops = 1): Promise<void> { return new Promise((r) => { this.anim = a; this.t = 0; const end = ANIMS[a][1] * SPEED[a] * loops; this.once = r; this.end = end; }); }
  private end = 0;
  get busy() { return !!this.once; }
  face(dx: number, dy: number) { if (dx || dy) this.dir = (Math.round((Math.atan2(dy, dx) / Math.PI) * 4) + 8) % 8; }
  setScaleFor(zoom: number) { this.label.setScale(0.5 / Math.max(1, zoom) * (zoom < 1.5 ? 0.9 : 1)); }
  update(dt: number) {
    this.t += dt;
    if (this.moodLeft > 0 && (this.moodLeft -= dt) <= 0) this.feel(this.base ?? this.look!.face, 0);
    if (this.once && this.t >= this.end) { const f = this.once; this.once = null; this.anim = 'idle'; this.t = 0; f(); }
    const [start, n] = ANIMS[this.saddle && !this.once ? 'sit' : this.anim];
    let i = Math.floor(this.t / (SPEED[this.anim] * (this.once ? 1 : this.tempo)));
    if (this.anim === 'idle') i = i % 14 === 13 ? 3 : [0, 1, 2, 1][i % 4]; // selten blinzeln
    if (this.tex) this.sprite.setFrame(this.dir * FRAMES_PER_DIR + start + (i % n));
    const sx = Math.round(isoX(this.x, this.y)), sy = Math.round(isoY(this.x, this.y));
    if (this.half !== this.sprite.isCropped) { if (this.half) this.sprite.setCrop(0, 0, F.w, F.oy - 13); else this.sprite.setCrop(); }
    this.sprite.setPosition(sx, sy - this.lift - this.saddle - this.hop).setScale(ART * this.size).setDepth(this.x + this.y + this.bias);
    this.shadow.setPosition(sx, sy).setVisible(this.shown && !this.lift && !this.saddle);
    this.label.setPosition(sx, sy - 76 * this.size - this.lift - this.saddle);
  }
}
