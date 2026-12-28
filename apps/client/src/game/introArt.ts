/** Malt die Bilder der Anfangsszene aus Rechtecken und den Bildern des Spiels. */
import { hash, NPCS, type Avatar, type IntroBeat } from '@fl/shared';
import { AVATAR_FRAME as F } from '@fl/shared/pixel';
import { composeAvatar, loadAtlas } from './assets';

type G = CanvasRenderingContext2D;
export type Painter = (g: G, w: number, h: number, beat: IntroBeat, t: number, since: number) => void;
const ease = (v: number) => { const k = Math.max(0, Math.min(1, v)); return 1 - (1 - k) ** 3; };

export async function introPainter(avatar: Avatar): Promise<Painter> {
  const [{ json, sheet }, ben, ...mine] = await Promise.all([loadAtlas(), composeAvatar(NPCS.ben.look), ...(['neutral', 'surprised', 'smile', 'sad'] as const).map((f) => composeAvatar(avatar, undefined, undefined, undefined, undefined, f))]);
  const faces = { neutral: mine[0], surprised: mine[1], smile: mine[2], sad: mine[3], laugh: mine[2] };
  const rect = (g: G, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const img = (g: G, n: string, x: number, y: number) => { const f = json.frames[n]; if (f) g.drawImage(sheet(n), f[0], f[1], f[2], f[3], Math.round(x - f[4]), Math.round(y - f[5]), f[2], f[3]); };
  const who = (g: G, s: CanvasImageSource, dir: number, frame: number, x: number, y: number) => g.drawImage(s, frame * F.w, dir * F.h, F.w, F.h, Math.round(x - F.ox), Math.round(y - F.oy), F.w, F.h);
  const blink = (t: number) => (t % 3600 < 140 ? 3 : 0);

  // ---------- Zimmer in der Stadt, doppelt so groß gemalt ----------
  const tower = (g: G, i: number, x: number, w: number, top: number, base: number, wall: string, lit: string, t: number) => {
    rect(g, wall, x, top, w, base - top);
    for (let a = 2; a < w - 2; a += 4) for (let b = 4; b < base - top - 2; b += 5) { const r = hash(i * 31 + a, b); if (r > 0.52 && !(r > 0.97 && Math.floor(t / 1400 + r * 40) % 3 === 0)) rect(g, lit, x + a, top + b, 2, 2); }
  };
  const city: Painter = (g, W, H, beat, t, since) => {
    g.save(); g.scale(2, 2); const w = W / 2, h = H / 2, c = Math.round(w / 2), L = c - 36, T = 12, ww = 72, wh = 72;
    rect(g, '#4a3d63', 0, 0, w, h); for (let x = (c % 12) - 12; x < w; x += 12) rect(g, '#453959', x, 0, 5, h);
    rect(g, '#3a2f4e', 0, 106, w, 3); rect(g, '#5b4038', 0, 109, w, h - 109); for (let y = 109; y < h; y += 7) { rect(g, '#4c342f', 0, y, w, 1); for (let x = ((y * 13) % 40) - 40 + (c % 40); x < w; x += 40) rect(g, '#4c342f', x, y, 1, 7); }
    // Blick nach draußen
    g.save(); g.beginPath(); g.rect(L, T, ww, wh); g.clip();
    ['#232a4a', '#2a3356', '#333d63', '#3e4a70', '#4b587d'].forEach((s, i) => rect(g, s, L, T + i * 15, ww, 15));
    for (let i = 0; i < 9; i++) tower(g, i, L - 4 + i * 9, 10, T + 20 + hash(i, 4) * 22, T + wh, '#38436a', '#8f8d8c', t);
    for (let i = 0; i < 6; i++) tower(g, i + 20, L - 6 + i * 15, 13, T + 34 + hash(i, 9) * 22, T + wh, '#222846', i % 2 ? '#f5c86a' : '#e6a356', t);
    for (let i = 0; i < 46; i++) { const v = 0.09 + hash(i, 5) * 0.05, y = (hash(i, 6) * 90 + t * v) % 90; rect(g, i % 3 ? '#8fa3cc' : '#c3d0ea', L + ((hash(i, 7) * 90 - y * 0.18 + 90) % 90) - 6, T + y - 8, 1, 4); }
    g.restore();
    // Rahmen, Fensterbank, Vorhänge
    const wood = '#8a5a3c', edge = '#2b1f3a'; for (const [x, y, a, b] of [[L - 4, T - 4, ww + 8, 4], [L - 4, T + wh, ww + 8, 4], [L - 4, T, 4, wh], [L + ww, T, 4, wh], [c - 1, T, 3, wh], [L, T + 30, ww, 3]]) rect(g, wood, x, y, a, b);
    rect(g, edge, L - 5, T - 5, ww + 10, 1); rect(g, edge, L - 5, T - 5, 1, wh + 10); rect(g, edge, L + ww + 4, T - 5, 1, wh + 10); rect(g, '#a87350', L - 8, T + wh + 3, ww + 16, 4); rect(g, edge, L - 8, T + wh + 7, ww + 16, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rect(g, i % 2 ? '#8c4a63' : '#a55a74', s < 0 ? L - 13 + i * 4 : L + ww + 9 - i * 4, T - 7, 4, wh + 4 + (i % 2) * 2);
    rect(g, '#6d4a35', L - 18, T - 9, ww + 36, 3);
    // Plastikpflanze mit hängenden Blättern
    const px = L + 17, py = T + wh + 3; rect(g, edge, px - 5, py - 9, 11, 9); rect(g, '#c8674a', px - 4, py - 8, 9, 8); rect(g, '#e08a63', px - 4, py - 8, 9, 2);
    for (const [x, y, a, b] of [[0, -18, 1, 10], [-4, -18, 4, 2], [-6, -16, 2, 7], [1, -20, 5, 2], [6, -18, 2, 8], [-3, -14, 2, 5]]) rect(g, '#5f8a5a', px + x, py + y, a, b);
    // Lichtkegel der Stehlampe
    const lx = c + Math.min(62, w / 2 - 12); g.globalAlpha = 0.05; g.fillStyle = '#ffd98a'; for (const r of [50, 44, 38, 32, 26, 20]) { g.beginPath(); g.arc(lx, 78, r, 0, 7); g.fill(); } g.globalAlpha = 1;
    img(g, `floor_lamp.0.on${Math.floor(t / 900) % 2}`, lx, 118); if (w > 170) { img(g, 'bed.0', c - 92, 116); img(g, 'side_table.0', c + 92, 118); }
    const slip = beat.slip ? ease(since / 900) : 0, bob = Math.floor(t / 900) % 2;
    if (beat.slip) { const x = c + 60 - slip * 36, y = 125; rect(g, '#00000040', x - 1, y + 1, 15, 8); rect(g, edge, x - 1, y - 1, 15, 9); rect(g, '#fff3dc', x, y, 13, 7); rect(g, '#d8604f', x + 9, y + 1, 3, 3); rect(g, '#9a8a76', x + 1, y + 2, 6, 1); rect(g, '#9a8a76', x + 1, y + 4, 5, 1); }
    g.globalAlpha = 0.25; rect(g, '#1d1430', c - 12, 122, 24, 5); g.globalAlpha = 1;
    who(g, faces[beat.face ?? 'neutral'], beat.dir ?? 5, beat.dir === 5 ? bob : blink(t), c, 125);
    g.restore();
  };

  // ---------- Tisch unter der Postkarte ----------
  const table: Painter = (g, w, h) => {
    for (let y = 0; y < h; y += 34) { rect(g, (y / 34) % 2 ? '#7d5239' : '#875a3f', 0, y, w, 34); rect(g, '#5e3b2b', 0, y + 32, w, 2); for (let i = 0; i < 14; i++) rect(g, '#6f4833', (hash(i, y) * 760) | 0, y + 5 + ((hash(y, i) * 22) | 0), 12 + ((hash(i, y + 3) * 34) | 0), 1); }
  };

  // ---------- Überfahrt ----------
  const hill = (g: G, c: string, x: number, y: number, r: number, k: number) => { g.fillStyle = c; for (let i = -r; i <= r; i += 2) { const b = Math.round(Math.sqrt(r * r - i * i) * k); g.fillRect(Math.round(x + i), y - b, 2, b); } };
  const sea: Painter = (g, w, h, beat, t, since) => {
    const c = Math.round(w / 2), hz = 112;
    ['#8fc7ea', '#a6d3ea', '#c1dde4', '#dfe3d3', '#f6dfba', '#fbd09c'].forEach((s, i) => rect(g, s, 0, i * 19, w, i === 5 ? 30 : 20));
    const sx = c - Math.min(70, w / 2 - 34); g.fillStyle = '#fff0c4'; g.beginPath(); g.arc(sx, hz - 14, 22, 0, 7); g.fill(); g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(sx, hz - 14, 17, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { const x = ((hash(i, 2) * 800 + t * (0.003 + hash(i, 3) * 0.003)) % (w + 120)) - 60, y = 14 + hash(i, 8) * 52; rect(g, '#fffaf0', x, y, 44, 6); rect(g, '#fffaf0', x + 8, y - 5, 24, 5); rect(g, '#e8ecec', x + 4, y + 6, 34, 2); }
    // Das Tal schiebt sich ins Bild
    const slide = beat.land ? (beat.title ? 0 : (1 - ease(since / 3200)) * (w / 2 + 190)) : 0, ix = c + 22 + slide;
    if (beat.land) {
      hill(g, '#8fb7a4', ix - 60, hz, 80, 0.62); hill(g, '#7fae93', ix + 64, hz, 92, 0.7); hill(g, '#6cab5c', ix - 6, hz + 2, 120, 0.3); hill(g, '#5b9a4e', ix + 80, hz + 2, 70, 0.34); rect(g, '#f0d9a0', ix - 122, hz, 280, 5); rect(g, '#d9ba7c', ix - 118, hz + 5, 270, 2);
      // In der Ferne halb so groß
      g.save(); g.translate(Math.round(ix), hz); g.scale(0.5, 0.5);
      for (const [n, x, y] of [['pine.spring.0', -170, -42], ['oak.spring.0', -120, -46], ['pine.spring.1', 150, -58], ['birch.spring.0', 196, -40], ['birch.spring.2', -214, -10], ['oak.spring.2', 236, -14], ['house', 20, -26], ['oak.spring.0', -84, -14], ['cherry_tree.spring', -140, -8], ['stall', 116, -14], ['oak.spring.2', 180, -4], ['palm', -186, 4], ['palm', 258, 6], ['birch.spring.0', -46, 0]] as const) img(g, n, x, y);
      g.restore();
    }
    ['#6fb4dc', '#58a0d2', '#4a8fc8', '#3f7fbc', '#3873b0', '#3268a4'].forEach((s, i) => rect(g, s, 0, hz + 6 + i * i * 4 + i * 6, w, h));
    for (let i = 0; i < 90; i++) { const y = hz + 10 + hash(i, 11) * (h - hz - 12), k = (y - hz) / (h - hz), x = ((hash(i, 12) * 900 - t * (0.006 + k * 0.03)) % (w + 40) + w + 40) % (w + 40) - 20; rect(g, i % 4 ? '#8cc6e8' : '#d8f0fa', x, y, 4 + k * 12, 1); }
    for (let i = 0; i < 12; i++) { const y = hz + 9 + i * 4; rect(g, '#ffe6ae', sx - 14 + hash(i, 13) * 14 + Math.sin(t / 500 + i) * 3, y, 14 - i, 1); }
    // Kutter mit Bugwelle
    const by = 214 + Math.round(Math.sin(t / 620) * 2), f = json.frames.cutter, bx = c + (f ? f[4] - f[2] / 2 : 0);
    for (let i = 0; i < 9; i++) { const a = ((t / 26 + i * 13) % 110); rect(g, '#d8f0fa', c - 44 - a, 216 - a * 0.32 + (i % 3) * 6, 9 - a / 16, 2); }
    img(g, 'cutter', bx, by); const top = by - (f ? f[5] : 0), left = bx - (f ? f[4] : 0), bob = Math.floor(t / 700) % 2;
    who(g, ben, 1, bob, left + 42, top + 74); who(g, faces[beat.face ?? 'neutral'], beat.dir ?? 1, beat.dir === 1 ? blink(t) : bob, left + 104, top + 88);
    // Möwen
    for (let i = 0; i < 4; i++) { const x = ((hash(i, 15) * 700 + t * 0.018) % (w + 60)) - 30, y = 40 + hash(i, 16) * 40 + Math.sin(t / 700 + i * 2) * 5, up = Math.floor(t / 180 + i) % 4 < 2 ? -2 : 1; rect(g, '#fffaf0', x, y, 5, 2); rect(g, '#5a6172', x - 5, y + up, 5, 1); rect(g, '#5a6172', x + 5, y + up, 5, 1); }
  };
  return (g, w, h, beat, t, since) => { g.imageSmoothingEnabled = false; ({ city, card: table, sea })[beat.pic](g, w, h, beat, t, since); };
}
