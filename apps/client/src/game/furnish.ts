import { canTurn, floorOf, furnKind, furnSize, isHome, roomById, turned, type Placed } from '@fc/content';
import { homeFurn, homeItems, homeNear, homeReach, misfit, tilesOf } from '@fc/rules';
import type Phaser from 'phaser';
import { act } from '../state/act';
import { toast, useUi } from '../state/ui';
import { sfx } from './sound';
import type { WorldScene } from './scene';

const U = 32;
/** Was man gerade in der Hand hat: ein Möbel aus dem Raum (i) oder aus dem Lager (k) */
interface Held { i: number; k: number; a: string; turn: number; x: number; y: number; /** Griffpunkt in Kacheln */ gx: number; gy: number; bad: string | null; moved: boolean }

/**
 * Einrichten: Möbel anfassen, ziehen, loslassen. Oder antippen und dann den neuen Platz antippen.
 * Die Zeit steht dabei. Ob etwas passt, prüfen dieselben Regeln wie auf dem Server.
 */
export class Furnisher {
  on = false; held: Held | null = null; /** Bildmitte in Kacheln */ focus = { x: 0, y: 0 };
  private drag: 'item' | 'pan' | null = null; private last = { x: 0, y: 0 }; private ghost: Phaser.GameObjects.Image | null = null; private lines: Phaser.GameObjects.Graphics;
  constructor(private w: WorldScene) { this.lines = w.add.graphics().setVisible(false); }
  private get room() { return this.w.place.id; }
  private get items() { return homeItems(this.w.save, this.room); }

  start() { if (this.on || !isHome(this.room) || this.w.busy) return; this.on = true; this.focus = { x: this.w.px, y: this.w.py }; this.w.standUp(); this.show(); }
  stop() { if (!this.on) return; this.on = false; this.drop(); this.drag = null; useUi.setState({ furnish: null }); this.w.recenter(); }
  /** Meldet der Oberfläche, was ausgewählt ist */
  private show() { const h = this.held; useUi.setState({ furnish: { art: h?.a ?? null, stored: !!h && h.k >= 0, k: h?.k ?? -1, turns: !!h && canTurn(h.a), bad: h?.bad ?? null } }); }
  private drop() { this.held = null; this.ghost?.destroy(); this.ghost = null; this.lines.setVisible(false); this.w.hideItem(-1); if (this.on) this.show(); }
  private check() { const h = this.held!; h.bad = misfit(this.room, this.items, h.i, { a: h.a, x: h.x, y: h.y }); }
  private grab(i: number, px: number, py: number) { const p = this.items[i]!; this.held = { i, k: -1, a: p.a, turn: 0, x: p.x, y: p.y, gx: px - p.x, gy: py - p.y, bad: null, moved: false }; this.w.hideItem(i); this.show(); }
  /** Aus dem Lager holen: Das Stück erscheint am nächsten freien Platz zur Bildmitte */
  take(k: number) {
    const a = this.w.save.farm.home.store[k]; if (!a) return; this.drop(); const r = roomById.get(this.room)!, [w] = furnSize(a), wall = furnKind(a) === 'wand', list: [number, number, number][] = [];
    for (let y = -1; y < r.h; y++) for (let x = 0; x < r.w; x += wall ? 0.5 : 1) if (!misfit(this.room, this.items, -1, { a, x, y })) list.push([Math.hypot(x + (wall ? 0 : (w - 1) / 2) - this.focus.x, y - this.focus.y), x, y]);
    const best = list.sort((p, q) => p[0] - q[0])[0]; this.held = { i: -1, k, a, turn: 0, x: best?.[1] ?? Math.round(this.focus.x), y: best?.[2] ?? Math.round(this.focus.y), gx: w / 2, gy: 0.5, bad: null, moved: true }; this.check(); this.show(); if (!best) toast({ text: 'Dafür ist gerade nirgends Platz. Räum erst etwas weg.', kind: 'fehler' });
  }
  turn() { const h = this.held; if (!h || !canTurn(h.a)) return; h.a = turned(h.a); h.turn = (h.turn + 1) % 4; this.check(); if (h.i >= 0 && !h.bad) void this.commit(); else this.show(); }
  async store() { const h = this.held; if (!h) return; if (h.k >= 0) { this.drop(); return; } if (await act('furnStore', { i: h.i })) { sfx('nehmen'); this.drop(); this.tidy(); } }
  /** Abstellen, wo es gerade ist */
  async commit() {
    const h = this.held; if (!h) return; if (h.bad) { toast({ text: h.bad, kind: 'fehler' }); sfx('fehler'); if (h.i >= 0) this.grab(h.i, 0, 0); return; }
    const ok = h.i >= 0 ? await act('furnMove', { i: h.i, x: h.x, y: h.y, turn: h.turn }) : await act('furnPlace', { k: h.k, x: h.x, y: h.y, turn: h.turn }); if (!ok) { this.drop(); return; }
    sfx('setzen'); if (h.i >= 0) { this.held = null; this.grab(h.i, 0, 0); } else this.drop(); this.tidy();
  }
  /** Wer jetzt im Möbel oder eingesperrt stünde, macht einen Schritt zur Seite */
  private tidy() { const s = this.w.save; for (const q of this.w.standing()) if (!homeReach(s, this.room, Math.round(q.x), Math.round(q.y))) { const [x, y] = homeNear(s, this.room, q.x, q.y); q.to(x, y); } }

  // ---- Maus und Finger ----
  private aim(px: number, py: number) {
    const h = this.held!, r = roomById.get(this.room)!; let x: number, y: number;
    if (furnKind(h.a) === 'wand') { x = Math.round((px - h.gx) * 2) / 2; const c = Math.floor(x); let best = h.y, d = Infinity; for (let q = -1; q < r.h - 1; q++) if (floorOf(r, c, q + 1) && !floorOf(r, c, q)) { const e = Math.abs(q - 0.6 - (py - (h.i >= 0 ? h.gy + 0.6 : 0))); if (e < d) { d = e; best = q; } } y = best; } else { x = Math.round(px - h.gx); y = Math.round(py - h.gy); }
    x = Math.min(r.w, Math.max(0, x)); y = Math.min(r.h - 1, Math.max(-1, y)); if (x === h.x && y === h.y) return; h.x = x; h.y = y; h.moved = true; this.check(); this.show();
  }
  down(p: Phaser.Input.Pointer) {
    const w = this.w.cameras.main.getWorldPoint(p.x, p.y), px = w.x / U, py = w.y / U; this.last = { x: p.x, y: p.y }; const h = this.held;
    if (h && h.k >= 0) { this.drag = 'item'; h.gx = furnKind(h.a) === 'wand' ? 0 : furnSize(h.a)[0] / 2; h.gy = 0.5; this.aim(px, py); h.moved = true; return; }
    const i = this.w.itemAt(w.x, w.y); if (i >= 0 && !(h && h.i !== i && furnKind(this.items[i]!.a) === 'teppich' && furnKind(h.a) !== 'teppich')) { this.drag = 'item'; this.grab(i, px, py); return; }
    if (h) { const inside = px > -0.5 && py > -4 && px < this.w.place.w + 0.5 && py < this.w.place.h + 0.5; if (inside) { this.drag = 'item'; h.gx = furnKind(h.a) === 'wand' ? 0 : furnSize(h.a)[0] / 2; h.gy = furnKind(h.a) === 'wand' ? -0.6 : 0.5; this.aim(px, py); return; } this.drop(); }
    this.drag = 'pan';
  }
  move(p: Phaser.Input.Pointer) {
    const z = this.w.cameras.main.zoom * U; if (this.drag === 'pan') { this.pan((this.last.x - p.x) / z, (this.last.y - p.y) / z); this.last = { x: p.x, y: p.y }; return; }
    // Mit der Maus folgt ein Stück aus dem Lager dem Zeiger, auch ohne gedrückte Taste
    const h = this.held; if (!h || (this.drag !== 'item' && !(h.k >= 0 && !p.wasTouch))) return; const w = this.w.cameras.main.getWorldPoint(p.x, p.y); this.aim(w.x / U, w.y / U);
  }
  up() { const was = this.drag; this.drag = null; if (was === 'item' && this.held?.moved) void this.commit(); }
  pan(dx: number, dy: number) { const { w, h } = this.w.place; this.focus = { x: Math.min(w, Math.max(-1, this.focus.x + dx)), y: Math.min(h, Math.max(-4, this.focus.y + dy)) }; }

  // ---- Zeichnen ----
  /** Nach einer Antwort des Servers kann sich die Liste geändert haben */
  draw(step: number) {
    if (!this.on) return; const h = this.held; if (h && h.i >= 0 && !this.items[h.i]) this.drop(); if (h && h.k >= 0 && !this.w.save.farm.home.store[h.k]) this.drop(); this.lines.setVisible(!!this.held); if (!this.held) return; const q = this.held;
    const p: Placed = { a: q.a, x: q.x, y: q.y }, wall = furnKind(q.a) === 'wand', o = (this.ghost ??= this.w.add.image(0, 0, 'raeume', `m-${q.a}`).setScale(2)); if (o.frame.name !== `m-${q.a}`) o.setFrame(`m-${q.a}`); this.w.fit1(o, p); o.setDepth(furnKind(q.a) === 'teppich' ? -9e5 + 1 : 2.9e6).setAlpha(q.moved && (this.drag || q.k >= 0) ? 0.88 : 1); if (q.bad) o.setTint(0xff9c8c); else o.clearTint();
    const c = q.bad ? 0xe04830 : 0x5cc848, g = this.lines.clear().setDepth(2.89e6), a = 0.75 + Math.sin(step / 160) * 0.2; if (wall) { const b = o.getBounds(); g.lineStyle(2, c, a).strokeRect(b.x - 2, b.y - 2, b.width + 4, b.height + 4); return; }
    const t = tilesOf(p), x = Math.min(...t.map((k) => k[0])), y = Math.min(...t.map((k) => k[1])), [w, d] = furnSize(q.a); g.fillStyle(c, 0.3).fillRect(x * U, y * U, w * U, d * U).lineStyle(2, c, a).strokeRect(x * U + 1, y * U + 1, w * U - 2, d * U - 2);
  }
}
/** Möbel des Hauses mit ihrer Nummer im Spielstand. Fenster und Matte haben keine. */
export const numbered = (w: WorldScene) => { const all = homeFurn(w.save, w.place.id), fixed = all.length - homeItems(w.save, w.place.id).length; return all.map((f, n) => ({ f, i: n - fixed })); };
