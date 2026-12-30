import { feastNow, feastRunning, type SaveState } from '@fc/rules';
import { useUi } from '../state/ui';
import type { Season } from '@fc/content';

/**
 * Musik und Geräusche entstehen beim Spielen, es gibt keine Tondateien. Gezupfte Töne, Glocken und Flöte,
 * dazu gefiltertes Rauschen für Erde, Wasser und Laub. Browser erlauben Ton erst nach dem ersten Klick.
 */
type Note = [freq: number, at: number, len: number, vol?: number];
interface Hiss { at: number; len: number; from: number; to?: number; vol: number; q?: number }
interface Thud { at: number; from: number; to: number; len: number; vol: number }
interface Voice { notes?: Note[]; hiss?: Hiss[]; thud?: Thud[] }
const SOUNDS = {
  klick: { hiss: [{ at: 0, len: 0.03, from: 1500, vol: 0.14, q: 1.5 }], thud: [{ at: 0, from: 330, to: 240, len: 0.05, vol: 0.14 }] },
  hacke: { thud: [{ at: 0, from: 130, to: 62, len: 0.13, vol: 0.5 }], hiss: [{ at: 0.015, len: 0.13, from: 900, to: 320, vol: 0.28 }] },
  giesskanne: { hiss: [{ at: 0, len: 0.42, from: 2100, to: 1100, vol: 0.13, q: 0.8 }], thud: [{ at: 0.1, from: 480, to: 640, len: 0.05, vol: 0.06 }, { at: 0.22, from: 420, to: 590, len: 0.05, vol: 0.05 }] },
  axt: { thud: [{ at: 0, from: 210, to: 90, len: 0.1, vol: 0.5 }], hiss: [{ at: 0, len: 0.06, from: 1100, to: 600, vol: 0.24 }] },
  spitzhacke: { thud: [{ at: 0, from: 240, to: 150, len: 0.07, vol: 0.34 }], hiss: [{ at: 0, len: 0.04, from: 2200, vol: 0.14 }], notes: [[1046, 0, 0.16, 0.08]] },
  sense: { hiss: [{ at: 0, len: 0.18, from: 2600, to: 1300, vol: 0.12, q: 0.6 }] },
  schwert: { hiss: [{ at: 0, len: 0.14, from: 1800, to: 3000, vol: 0.12, q: 0.8 }] },
  angel: { hiss: [{ at: 0, len: 0.25, from: 1400, to: 2600, vol: 0.08 }], thud: [{ at: 0.32, from: 420, to: 260, len: 0.09, vol: 0.2 }] },
  nehmen: { hiss: [{ at: 0, len: 0.08, from: 1600, to: 900, vol: 0.1 }], notes: [[392, 0.04, 0.3, 0.26], [494, 0.11, 0.35, 0.24]] },
  setzen: { thud: [{ at: 0, from: 190, to: 95, len: 0.1, vol: 0.4 }], hiss: [{ at: 0, len: 0.05, from: 800, vol: 0.12 }] },
  muenze: { notes: [[784, 0, 0.22, 0.22], [1175, 0.07, 0.4, 0.2]] }, fehler: { notes: [[220, 0, 0.18, 0.24], [185, 0.11, 0.26, 0.22]] },
  biss: { thud: [{ at: 0, from: 300, to: 520, len: 0.07, vol: 0.3 }], notes: [[659, 0.06, 0.25, 0.3], [880, 0.15, 0.3, 0.3]] },
  treffer: { thud: [{ at: 0, from: 260, to: 80, len: 0.12, vol: 0.5 }], hiss: [{ at: 0, len: 0.07, from: 900, vol: 0.2 }] },
  tuer: { thud: [{ at: 0, from: 150, to: 110, len: 0.09, vol: 0.3 }, { at: 0.12, from: 120, to: 80, len: 0.1, vol: 0.25 }] },
  herz: { notes: [[523, 0, 0.4, 0.24], [659, 0.13, 0.4, 0.24], [784, 0.26, 0.7, 0.24]] },
  stufe: { notes: [[392, 0, 0.5, 0.26], [523, 0.13, 0.5, 0.26], [659, 0.26, 0.5, 0.26], [784, 0.39, 1.1, 0.28], [523, 0.39, 1.1, 0.14]] },
  morgen: { notes: [[523, 0, 0.5, 0.22], [659, 0.18, 0.5, 0.22], [784, 0.36, 0.9, 0.22]] },
} satisfies Record<string, Voice>;
export type Sound = keyof typeof SOUNDS;

let ctx: AudioContext | null = null, out: GainNode, noise: AudioBuffer; const last = new Map<Sound, number>();
/** Alles läuft durch einen warmen Tiefpass und bekommt einen Hauch Raum. */
function setup(): AudioContext {
  const c = new AudioContext(), warm = c.createBiquadFilter(), delay = c.createDelay(0.5), back = c.createGain(), wet = c.createGain(); out = c.createGain(); out.gain.value = 0.55;
  warm.type = 'lowpass'; warm.frequency.value = 3600; warm.Q.value = 0.3; delay.delayTime.value = 0.11; back.gain.value = 0.22; wet.gain.value = 0.12; out.connect(warm); warm.connect(c.destination); warm.connect(delay); delay.connect(back); back.connect(delay); delay.connect(wet); wet.connect(c.destination);
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return c;
}
/** Beim ersten Tastendruck oder Klick aufrufen */
export function wakeSound() { ctx ??= setup(); if (ctx.state === 'suspended') void ctx.resume(); }
export function sfx(name: Sound) {
  const vol = useUi.getState().sound, t0 = performance.now(), v: Voice = SOUNDS[name]; if (!ctx || ctx.state !== 'running' || !vol || t0 - (last.get(name) ?? -1e9) < 70) return; last.set(name, t0);
  // Jeder Klang fällt ein klein wenig anders aus, sonst klingt Hacken wie ein Metronom
  const c = ctx, pitch = 1 + (Math.random() - 0.5) * 0.06, loud = vol * (0.85 + Math.random() * 0.15), now = c.currentTime + 0.005;
  const env = (t: number, len: number, peak: number, attack: number) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * loud), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(len, attack + 0.01)); g.connect(out); return g; };
  const tone = (a: number, b: number, t: number, len: number, peak: number, attack: number) => { const o = c.createOscillator(); o.frequency.setValueAtTime(a * pitch, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b * pitch, t + len); o.connect(env(t, len, peak, attack)); o.start(t); o.stop(t + len + 0.02); };
  for (const [f, at, len, p = 0.25] of v.notes ?? []) { tone(f, f, now + at, len, p, 0.006); tone(f * 3, f * 3, now + at, Math.min(0.09, len * 0.4), p * 0.16, 0.003); }
  for (const h of v.thud ?? []) tone(h.from, h.to, now + h.at, h.len, h.vol, 0.004);
  for (const h of v.hiss ?? []) { const n = c.createBufferSource(), f = c.createBiquadFilter(), t = now + h.at; n.buffer = noise; f.type = 'bandpass'; f.Q.value = h.q ?? 0.9; f.frequency.setValueAtTime(h.from * pitch, t); if (h.to) f.frequency.exponentialRampToValueAtTime(h.to * pitch, t + h.len); n.connect(f); f.connect(env(t, h.len, h.vol * 2.6, Math.min(0.02, h.len * 0.25))); n.start(t, Math.random() * 0.4); n.stop(t + h.len + 0.02); }
}

// ---- Musik ----
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], MIXO = [0, 2, 4, 5, 7, 9, 10];
type Tone = 'pluck' | 'bell' | 'flute';
/** Vier Takte je Teil. In der Melodie steht je Achtel eine Tonstufe, der Strich hält den Ton. busy: wie dicht die Begleitung zupft */
interface Piece { bpm: number; root: number; scale: number[]; tone: Tone; a: string; ac: number[]; b: string; bc: number[]; end: string; busy: 0 | 1 | 2 }
export const PIECES: Record<Season | 'dorf' | 'wald' | 'meer' | 'mine' | 'haus' | 'nacht' | 'fest', Piece> = {
  fruehling: { bpm: 92, root: 262, scale: MAJOR, tone: 'pluck', a: '5-35--8- 7-5-2--- 6-8-6-5- 4-6-5---', ac: [1, 5, 6, 4], b: '6-7-8-6- 5-7-9-7- 5-3-5-7- 6-5-3---', bc: [4, 5, 3, 6], end: '3-2-1---', busy: 2 },
  sommer: { bpm: 102, root: 196, scale: MAJOR, tone: 'pluck', a: '1-3-5-6- 8-6-5--- 3-5-3-1- 2---5---', ac: [1, 4, 1, 5], b: '8-8-6-8- 6-5-4-6- 5-3-5-8- 7-5-2---', bc: [6, 4, 1, 5], end: '3-5-8---', busy: 2 },
  herbst: { bpm: 80, root: 220, scale: DORIAN, tone: 'flute', a: '5--4-3-- 4-6--5-- 2-4-7-6- 5-------', ac: [1, 4, 7, 1], b: '7--8-7-- 6-4-2--- 4-6-8-6- 5---2---', bc: [3, 7, 4, 5], end: '3-2-1---', busy: 1 },
  winter: { bpm: 68, root: 262, scale: MAJOR, tone: 'bell', a: '5-----8- --6---5- 3---2--- 5-------', ac: [1, 6, 4, 1], b: '8---9--- 7---5--- 6-4---2- 5-------', bc: [4, 3, 2, 5], end: '5---8---', busy: 1 },
  dorf: { bpm: 106, root: 175, scale: MAJOR, tone: 'pluck', a: '3-4-5-3- 6-8-6--- 5-4-2-4- 3---1---', ac: [1, 4, 5, 1], b: '8-6-8-6- 4-6-4-2- 5-7-5-4- 3-5-3---', bc: [6, 2, 5, 1], end: '3-2-1---', busy: 2 },
  wald: { bpm: 72, root: 196, scale: MIXO, tone: 'flute', a: '1---5--- 4-2---2- 3-4-6--- 5-------', ac: [1, 7, 4, 1], b: '6---8--- 5-3---1- 2-4-7--- 5-------', bc: [4, 1, 7, 5], end: '3---1---', busy: 1 },
  meer: { bpm: 84, root: 147, scale: MAJOR, tone: 'flute', a: '5---6-5- 3------- 4---6-8- 5-------', ac: [1, 1, 4, 5], b: '8---7-6- 5---3--- 2-3-4-6- 5-------', bc: [6, 3, 2, 5], end: '3---1---', busy: 2 },
  mine: { bpm: 60, root: 147, scale: MINOR, tone: 'bell', a: '1-----5- -------- 3-----2- --------', ac: [1, 1, 6, 1], b: '6-----5- -------- 4---3--- 2-------', bc: [4, 1, 6, 5], end: '1-------', busy: 0 },
  haus: { bpm: 76, root: 196, scale: MAJOR, tone: 'pluck', a: '3-5-8--- 7-6-5--- 4-6-5-3- 2-------', ac: [1, 3, 4, 5], b: '5-6-7-8- 6---4--- 3-5-2-3- 1-------', bc: [6, 4, 5, 1], end: '3-2-1---', busy: 1 },
  nacht: { bpm: 58, root: 175, scale: MAJOR, tone: 'bell', a: '8-----5- 6------- 5-----3- 2-------', ac: [1, 4, 1, 5], b: '1---3--- 5---6--- 8---6--- 5-------', bc: [6, 4, 2, 5], end: '3---1---', busy: 1 },
  fest: { bpm: 118, root: 196, scale: MAJOR, tone: 'pluck', a: '5-6-5-3- 1-3-5--- 6-5-4-2- 5-2-1---', ac: [1, 1, 4, 1], b: '8-8-7-5- 6-6-5-3- 4-5-6-4- 5---7---', bc: [6, 3, 4, 5], end: '5-7-8---', busy: 2 },
};
export type PieceId = keyof typeof PIECES;
/** Was gerade zu Ort, Tageszeit und Jahreszeit passt */
export function pieceFor(s: SaveState, season: Season, minute: number, place: string, x: number, y: number): PieceId {
  if (place.startsWith('mine')) return 'mine'; if (place !== 'welt') return 'haus'; if (feastNow(s) && feastRunning(s, minute)) return 'fest'; if (minute >= 840) return 'nacht';
  if (y > 148) return 'meer'; if (x < 97 && y > 50 && y < 104) return 'wald'; if (y > 104 && x < 160) return 'dorf'; return season;
}
type Beat = [freq: number, at: number, len: number, vol: number, tone: Tone | 'bass'];
export function barOf(p: Piece, bar: number): Beat[] {
  const part = Math.floor(bar / 4), i = bar % 4, b = part === 2, tune = bar === 15 ? p.end : (b ? p.b : p.a).split(' ')[i]!, chord = bar === 15 ? 1 : (b ? p.bc : p.ac)[i]!, list: Beat[] = [], f = (deg: number, oct = 0) => p.root * 2 ** (oct + Math.floor((deg - 1) / 7) + p.scale[(((deg - 1) % 7) + 7) % 7]! / 12);
  // Die Melodie setzt erst nach zwei Takten Vorspiel ein
  if (bar > 1) for (let k = 0; k < 8; k++) if (/\d/.test(tune[k]!)) { let n = 1; while (tune[k + n] === '-') n++; list.push([f(Number(tune[k]), 1), k, Math.min(n, 5), 0.2, p.tone]); }
  list.push([f(chord, -1), 0, 6, 0.2, 'bass']); if (p.busy > 1) list.push([f(chord + 4, -1), 4, 3, 0.12, 'bass']);
  const arp = p.busy === 2 ? [[2, 1], [3, 2], [5, 1], [6, 2], [7, 0]] : p.busy ? [[2, 1], [4, 2], [6, 1]] : [[4, 2]]; for (const [k, step] of arp as [number, number][]) list.push([f(chord + step * 2), k, 3, 0.065, 'pluck']); return list;
}
const BARS = 16; let piece: PieceId | null = null, bar = BARS, next = 0, gain: GainNode | null = null, rest = 0, level = -1;
function strike(c: AudioContext, to: AudioNode, [freq, , , vol, tone]: Beat, t: number, len: number) {
  const g = c.createGain(), attack = tone === 'flute' ? 0.07 : tone === 'bass' ? 0.03 : 0.008, tail = len + (tone === 'bell' ? 1.6 : tone === 'flute' ? 0.25 : 0.7); g.connect(to); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); if (tone === 'flute') g.gain.setValueAtTime(vol * 0.8, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
  const over: [number, number][] = tone === 'bell' ? [[1, 1], [2.76, 0.14], [5.4, 0.04]] : tone === 'flute' ? [[1, 1], [2, 0.12]] : tone === 'bass' ? [[1, 1]] : [[1, 1], [2, 0.2], [3, 0.07]]; for (const [m, v] of over) { const o = c.createOscillator(), h = c.createGain(); o.frequency.value = freq * m; h.gain.value = v; o.connect(h); h.connect(g); o.start(t); o.stop(t + tail + 0.05); }
}
function hush(c: AudioContext, s: number) { const g = gain; if (!g) return; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, s / 4); setTimeout(() => g.disconnect(), s * 1500); gain = null; }
/** Alle 120 ms aufrufen. want = null hält die Musik an. Nach jedem Stück ist eine Weile Ruhe. */
export function music(want: PieceId | null) {
  const c = ctx, vol = want ? useUi.getState().music : 0; if (!c || c.state !== 'running') return; const now = c.currentTime; if (!vol) { if (gain) { hush(c, 1.2); rest = now + 4; } piece = null; return; }
  if (want !== piece) { const first = piece === null; hush(c, 2); piece = want; bar = BARS; rest = Math.max(first ? 0 : rest, now + (first ? 1 : 3.5)); if (!first) rest = now + 3.5; }
  if (bar >= BARS) { if (now < rest) return; bar = 0; next = now + 0.1; gain = c.createGain(); gain.gain.value = 0; gain.connect(out); level = -1; }
  if (gain && level !== vol) { gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(vol * 0.7, now, 0.5); level = vol; } if (next < now - 0.2) next = now + 0.1;
  const p = PIECES[piece!], step = 30 / p.bpm; if (gain && next - now < 0.4) { for (const b of barOf(p, bar)) strike(c, gain, b, next + b[1] * step, b[2] * step); next += step * 8; if (++bar >= BARS) rest = next + 24 + Math.random() * 30; }
}
/** Beim Verlassen des Spiels */
export function silence() { if (ctx) hush(ctx, 0.5); piece = null; bar = BARS; }
