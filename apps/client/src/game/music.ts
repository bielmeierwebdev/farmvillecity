/** Eigene Musik, beim Spielen erzeugt: kleine Stücke für jede Jahreszeit und jeden Ort. Nach jedem Stück ist eine Weile Ruhe. */
import { feastAt, gameTime, isInner, type Area } from '@fl/shared';
import { get } from '../store';
import { audio } from './sfx';

const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], MIXO = [0, 2, 4, 5, 7, 9, 10];
type Tone = 'pluck' | 'bell' | 'flute';
/** Vier Takte je Teil. In der Melodie steht je Achtel eine Tonstufe, Strich hält den Ton. */
interface Piece { bpm: number; root: number; scale: number[]; tone: Tone; a: string; ac: number[]; b: string; bc: number[]; /** Letzter Takt, damit das Stück zur Ruhe kommt */ end: string; /** Begleitung: wie dicht sie zupft */ busy: 0 | 1 | 2 }
export const PIECES = {
  spring: { bpm: 92, root: 262, scale: MAJOR, tone: 'pluck', a: '5-35--8- 7-5-2--- 6-8-6-5- 4-6-5---', ac: [1, 5, 6, 4], b: '6-7-8-6- 5-7-9-7- 5-3-5-7- 6-5-3---', bc: [4, 5, 3, 6], end: '3-2-1---', busy: 2 },
  summer: { bpm: 102, root: 196, scale: MAJOR, tone: 'pluck', a: '1-3-5-6- 8-6-5--- 3-5-3-1- 2---5---', ac: [1, 4, 1, 5], b: '8-8-6-8- 6-5-4-6- 5-3-5-8- 7-5-2---', bc: [6, 4, 1, 5], end: '3-5-8---', busy: 2 },
  autumn: { bpm: 80, root: 220, scale: DORIAN, tone: 'flute', a: '5--4-3-- 4-6--5-- 2-4-7-6- 5-------', ac: [1, 4, 7, 1], b: '7--8-7-- 6-4-2--- 4-6-8-6- 5---2---', bc: [3, 7, 4, 5], end: '3-2-1---', busy: 1 },
  winter: { bpm: 68, root: 262, scale: MAJOR, tone: 'bell', a: '5-----8- --6---5- 3---2--- 5-------', ac: [1, 6, 4, 1], b: '8---9--- 7---5--- 6-4---2- 5-------', bc: [4, 3, 2, 5], end: '5---8---', busy: 1 },
  village: { bpm: 106, root: 175, scale: MAJOR, tone: 'pluck', a: '3-4-5-3- 6-8-6--- 5-4-2-4- 3---1---', ac: [1, 4, 5, 1], b: '8-6-8-6- 4-6-4-2- 5-7-5-4- 3-5-3---', bc: [6, 2, 5, 1], end: '3-2-1---', busy: 2 },
  forest: { bpm: 72, root: 196, scale: MIXO, tone: 'flute', a: '1---5--- 4-2---2- 3-4-6--- 5-------', ac: [1, 7, 4, 1], b: '6---8--- 5-3---1- 2-4-7--- 5-------', bc: [4, 1, 7, 5], end: '3---1---', busy: 1 },
  sea: { bpm: 84, root: 147, scale: MAJOR, tone: 'flute', a: '5---6-5- 3------- 4---6-8- 5-------', ac: [1, 1, 4, 5], b: '8---7-6- 5---3--- 2-3-4-6- 5-------', bc: [6, 3, 2, 5], end: '3---1---', busy: 2 },
  mine: { bpm: 60, root: 147, scale: MINOR, tone: 'bell', a: '1-----5- -------- 3-----2- --------', ac: [1, 1, 6, 1], b: '6-----5- -------- 4---3--- 2-------', bc: [4, 1, 6, 5], end: '1-------', busy: 0 },
  home: { bpm: 76, root: 196, scale: MAJOR, tone: 'pluck', a: '3-5-8--- 7-6-5--- 4-6-5-3- 2-------', ac: [1, 3, 4, 5], b: '5-6-7-8- 6---4--- 3-5-2-3- 1-------', bc: [6, 4, 5, 1], end: '3-2-1---', busy: 1 },
  night: { bpm: 58, root: 175, scale: MAJOR, tone: 'bell', a: '8-----5- 6------- 5-----3- 2-------', ac: [1, 4, 1, 5], b: '1---3--- 5---6--- 8---6--- 5-------', bc: [6, 4, 2, 5], end: '3---1---', busy: 1 },
  feast: { bpm: 118, root: 196, scale: MAJOR, tone: 'pluck', a: '5-6-5-3- 1-3-5--- 6-5-4-2- 5-2-1---', ac: [1, 1, 4, 1], b: '8-8-7-5- 6-6-5-3- 4-5-6-4- 5---7---', bc: [6, 3, 4, 5], end: '5-7-8---', busy: 2 },
} satisfies Record<string, Piece>;
export type PieceId = keyof typeof PIECES;
/** Was gerade zu Ort, Tageszeit und Jahreszeit passt */
export function pieceFor(area: Area, t: number): PieceId {
  const { season, hour } = gameTime(t); if (area === 'mine') return 'mine'; if (area === 'house' || isInner(area)) return 'home'; if (feastAt(t)?.def.area === area) return 'feast'; if (hour >= 20 || hour < 6) return 'night';
  return area === 'sea' || area === 'beach' ? 'sea' : area === 'forest' ? 'forest' : area === 'village' ? 'village' : season;
}
/** [Tonhöhe, Beginn in Achteln, Länge in Achteln, Lautstärke, Stimme] */
export type Beat = [freq: number, at: number, len: number, vol: number, tone: Tone | 'bass'];
export function barOf(p: Piece, bar: number): Beat[] {
  const part = Math.floor(bar / 4), i = bar % 4, b = part === 2, tune = bar === 15 ? p.end : (b ? p.b : p.a).split(' ')[i], chord = bar === 15 ? 1 : (b ? p.bc : p.ac)[i], out: Beat[] = [];
  const f = (deg: number, oct = 0) => p.root * 2 ** (oct + Math.floor((deg - 1) / 7) + p.scale[(((deg - 1) % 7) + 7) % 7] / 12);
  // Die Melodie setzt erst nach zwei Takten Vorspiel ein
  if (bar > 1) for (let k = 0; k < 8; k++) if (/\d/.test(tune[k])) { let n = 1; while (tune[k + n] === '-') n++; out.push([f(Number(tune[k]), 1), k, Math.min(n, 5), 0.2, p.tone]); }
  out.push([f(chord, -1), 0, 6, 0.2, 'bass']); if (p.busy > 1) out.push([f(chord + 4, -1), 4, 3, 0.12, 'bass']);
  const arp = p.busy === 2 ? [[2, 1], [3, 2], [5, 1], [6, 2], [7, 0]] : p.busy ? [[2, 1], [4, 2], [6, 1]] : [[4, 2]]; for (const [k, step] of arp) out.push([f(chord + step * 2), k, 3, 0.065, 'pluck']);
  return out;
}
const BARS = 16;
let piece: PieceId | null = null, bar = 0, next = 0, gain: GainNode | null = null, rest = 0, level = -1;
function strike(c: AudioContext, out: AudioNode, [freq, , , vol, tone]: Beat, t: number, len: number) {
  const g = c.createGain(), attack = tone === 'flute' ? 0.07 : tone === 'bass' ? 0.03 : 0.008, tail = tone === 'bell' ? len + 1.6 : tone === 'flute' ? len + 0.25 : len + 0.7; g.connect(out);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); if (tone === 'flute') g.gain.setValueAtTime(vol * 0.8, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
  const over: [number, number][] = tone === 'bell' ? [[1, 1], [2.76, 0.14], [5.4, 0.04]] : tone === 'flute' ? [[1, 1], [2, 0.12]] : tone === 'bass' ? [[1, 1]] : [[1, 1], [2, 0.2], [3, 0.07]];
  for (const [m, v] of over) { const o = c.createOscillator(), h = c.createGain(); o.type = 'sine'; o.frequency.value = freq * m; h.gain.value = v; o.connect(h); h.connect(g); o.start(t); o.stop(t + tail + 0.05); }
}
const hush = (c: AudioContext, s: number) => { const g = gain; if (!g) return; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, s / 4); setTimeout(() => g.disconnect(), s * 1500); gain = null; };
/** Läuft mit jedem Bild mit. `quiet` macht Platz für anderes, etwa das Grammofon. */
export function music(area: Area, t: number, quiet: boolean) {
  const s = get().settings, vol = quiet || !s.volume ? 0 : s.music, a = vol || gain ? audio() : null; if (!a || a.c.state !== 'running') return; const { c, out } = a, now = c.currentTime;
  if (!vol) { if (gain) { hush(c, 1.2); rest = now + 6; } piece = null; return; }
  const want = pieceFor(area, t); if (want !== piece) { const first = piece === null; hush(c, 2); piece = want; bar = BARS; rest = Math.max(rest, now + (first ? 2 : 3.5)); }
  if (bar >= BARS) { if (now < rest) return; bar = 0; next = now + 0.1; gain = c.createGain(); gain.gain.value = 0; gain.connect(out); level = -1; }
  if (gain && level !== vol) { gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(vol * 0.7, now, 0.5); level = vol; }
  // Nach einer Pause im Hintergrund nicht alles auf einmal nachholen
  if (next < now - 0.2) next = now + 0.1;
  const p: Piece = PIECES[piece!], step = 30 / p.bpm; if (gain && next - now < 0.4) { for (const b of barOf(p, bar)) strike(c, gain, b, next + b[1] * step, b[2] * step); next += step * 8; if (++bar >= BARS) rest = next + 28 + Math.random() * 40; }
}
