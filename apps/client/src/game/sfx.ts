/** Kleine, zur Laufzeit erzeugte Klänge: gezupfte Töne wie von Kalimba und Holz, dazu gefiltertes Rauschen für Erde, Wasser und Laub. */
import { get } from '../store';

/** Gezupfter Ton */ type Note = [freq: number, at: number, len: number, vol?: number];
/** Rauschen durch einen Filter, `to` ist die Filterfrequenz am Ende */ type Hiss = { at: number; len: number; from: number; to?: number; vol: number; q?: number };
/** Dumpfer Schlag, der in der Tonhöhe fällt */ type Thud = { at: number; from: number; to: number; len: number; vol: number };
interface Voice { notes?: Note[]; hiss?: Hiss[]; thud?: Thud[]; /** frühestens nach so vielen Millisekunden noch einmal */ gap?: number }
const SOUNDS = {
  click: { hiss: [{ at: 0, len: 0.03, from: 1500, vol: 0.16, q: 1.5 }], thud: [{ at: 0, from: 330, to: 240, len: 0.05, vol: 0.16 }], gap: 40 },
  hoe: { thud: [{ at: 0, from: 130, to: 62, len: 0.13, vol: 0.55 }], hiss: [{ at: 0.015, len: 0.13, from: 900, to: 320, vol: 0.3 }] },
  plant: { thud: [{ at: 0, from: 170, to: 110, len: 0.07, vol: 0.25 }], hiss: [{ at: 0.03, len: 0.09, from: 1300, to: 600, vol: 0.12 }] },
  water: { hiss: [{ at: 0, len: 0.42, from: 2100, to: 1100, vol: 0.13, q: 0.8 }], thud: [{ at: 0.1, from: 480, to: 640, len: 0.05, vol: 0.06 }, { at: 0.22, from: 420, to: 590, len: 0.05, vol: 0.05 }] },
  harvest: { hiss: [{ at: 0, len: 0.08, from: 1600, to: 900, vol: 0.12 }], notes: [[392, 0.04, 0.3, 0.3], [494, 0.11, 0.35, 0.28]] },
  coin: { notes: [[784, 0, 0.22, 0.24], [1175, 0.07, 0.4, 0.22]], gap: 60 },
  place: { thud: [{ at: 0, from: 190, to: 95, len: 0.1, vol: 0.45 }], hiss: [{ at: 0, len: 0.05, from: 800, vol: 0.14 }] },
  bad: { notes: [[220, 0, 0.18, 0.3], [185, 0.11, 0.26, 0.28]], gap: 250 },
  bite: { thud: [{ at: 0, from: 300, to: 520, len: 0.07, vol: 0.3 }], notes: [[659, 0.06, 0.25, 0.32], [880, 0.15, 0.3, 0.32]] },
  reel: { hiss: [{ at: 0, len: 0.018, from: 1700, vol: 0.09, q: 2 }], gap: 55 },
  snap: { thud: [{ at: 0, from: 420, to: 120, len: 0.09, vol: 0.35 }], hiss: [{ at: 0, len: 0.05, from: 2400, vol: 0.16 }] },
  phone: { notes: [[523, 0, 0.18, 0.2], [659, 0.06, 0.24, 0.18]] },
  shutter: { hiss: [{ at: 0, len: 0.025, from: 2600, vol: 0.16 }, { at: 0.07, len: 0.04, from: 1500, vol: 0.14 }] },
  msg: { notes: [[587, 0, 0.3, 0.24], [784, 0.1, 0.45, 0.22]], gap: 400 },
  talk: { notes: [[330, 0, 0.13, 0.2], [392, 0.06, 0.16, 0.18]] },
  heart: { notes: [[523, 0, 0.4, 0.26], [659, 0.13, 0.4, 0.26], [784, 0.26, 0.7, 0.26]] },
  rustle: { hiss: [{ at: 0, len: 0.12, from: 2400, to: 1500, vol: 0.09, q: 0.6 }, { at: 0.1, len: 0.16, from: 1900, to: 1200, vol: 0.08, q: 0.6 }] },
  clang: { thud: [{ at: 0, from: 240, to: 150, len: 0.07, vol: 0.32 }], hiss: [{ at: 0, len: 0.04, from: 2200, vol: 0.14 }], notes: [[1046, 0, 0.16, 0.09]] },
  horn: { notes: [[147, 0, 1.3, 0.55], [220, 0.02, 1.2, 0.3], [147, 0.25, 1.2, 0.4]] },
  echo: { notes: [[587, 0, 0.4, 0.3], [494, 0.4, 0.4, 0.15], [494, 0.8, 0.4, 0.07]] },
  bubble: { thud: [{ at: 0, from: 300, to: 480, len: 0.06, vol: 0.18 }, { at: 0.1, from: 380, to: 600, len: 0.06, vol: 0.16 }, { at: 0.23, from: 330, to: 540, len: 0.06, vol: 0.14 }] },
  tune: { notes: [[523, 0, 0.5, 0.26], [659, 0.18, 0.5, 0.26], [784, 0.36, 0.5, 0.26], [659, 0.54, 0.5, 0.26], [880, 0.72, 0.5, 0.26], [784, 0.9, 0.8, 0.26], [262, 0, 0.8, 0.2], [349, 0.72, 0.9, 0.2]] },
  sing: { notes: [[587, 0, 0.3, 0.22], [659, 0.17, 0.3, 0.22], [784, 0.34, 0.3, 0.22], [587, 0.52, 0.6, 0.22]] },
  lamp: { hiss: [{ at: 0, len: 0.02, from: 1800, vol: 0.14 }], thud: [{ at: 0.02, from: 260, to: 210, len: 0.05, vol: 0.14 }] },
  snore: { hiss: [{ at: 0, len: 0.5, from: 260, to: 420, vol: 0.6, q: 1.4 }, { at: 0.65, len: 0.6, from: 420, to: 220, vol: 0.45, q: 1.4 }] },
  giggle: { notes: [[784, 0, 0.1, 0.2], [988, 0.08, 0.1, 0.2], [831, 0.16, 0.1, 0.18], [1047, 0.24, 0.1, 0.18], [880, 0.32, 0.2, 0.16]] },
  level: { notes: [[392, 0, 0.5, 0.28], [523, 0.13, 0.5, 0.28], [659, 0.26, 0.5, 0.28], [784, 0.39, 1.1, 0.3], [523, 0.39, 1.1, 0.16]] },
} satisfies Record<string, Voice>;
export type Sound = keyof typeof SOUNDS;
const last = new Map<Sound, number>();
export function sfx(name: Sound) {
  const v: Voice = SOUNDS[name], t = performance.now(); if (t - (last.get(name) ?? -1e9) < (v.gap ?? 70)) return; last.set(name, t);
  // Jeder Klang fällt ein klein wenig anders aus, sonst klingt Hacken wie ein Metronom
  play(v, 1 + (Math.random() - 0.5) * 0.06, 0.85 + Math.random() * 0.15);
}
/** Walzer vom Grammofon, ein Takt je Aufruf. */
const WALTZ: [bass: number, ...melody: number[]][] = [[262, 659, 784, 1047], [262, 988, 880, 784], [349, 880, 0, 698], [349, 880, 1047, 0], [392, 988, 880, 784], [392, 698, 784, 880], [262, 784, 659, 523], [262, 784, 0, 0]];
export const BAR_MS = 1140;
export function waltz(bar: number) { const [b, ...m] = WALTZ[bar % WALTZ.length]; play({ notes: [[b / 2, 0, 0.6, 0.26], [b, 0.38, 0.3, 0.12], [b, 0.76, 0.3, 0.12], ...m.flatMap((f, i): Note[] => (f ? [[f / 2, i * 0.38, 0.6, 0.2]] : []))] }); }

let ctx: AudioContext | null = null, out: GainNode, noise: AudioBuffer;
/** Alles läuft durch einen warmen Tiefpass und bekommt einen Hauch Raum. */
function setup(): AudioContext {
  const c = new AudioContext(), warm = c.createBiquadFilter(), delay = c.createDelay(0.5), back = c.createGain(), wet = c.createGain(); out = c.createGain();
  warm.type = 'lowpass'; warm.frequency.value = 3600; warm.Q.value = 0.3; delay.delayTime.value = 0.11; back.gain.value = 0.22; wet.gain.value = 0.12;
  out.connect(warm); warm.connect(c.destination); warm.connect(delay); delay.connect(back); back.connect(delay); delay.connect(wet); wet.connect(c.destination);
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return c;
}
/** Für die Musik: erst da, wenn nach dem ersten Klick schon ein Klang zu hören war */
export const audio = () => (ctx ? { c: ctx, out } : null);
function play(v: Voice, pitch = 1, loud = 1) {
  const vol = get().settings.volume; if (!vol) return;
  const c = (ctx ??= setup()); if (c.state === 'suspended') void c.resume();
  out.gain.value = vol * 0.55;
  const env = (t: number, len: number, peak: number, attack: number) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * loud), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(len, attack + 0.01)); g.connect(out); return g; };
  const tone = (f0: number, f1: number, t: number, len: number, peak: number, attack: number) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0 * pitch, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1 * pitch, t + len); o.connect(env(t, len, peak, attack)); o.start(t); o.stop(t + len + 0.02); };
  const now = c.currentTime + 0.005;
  // Grundton und ein schnell verklingender Oberton, wie bei einer Kalimba
  for (const [f, at, len, p = 0.25] of v.notes ?? []) { tone(f, f, now + at, len, p, 0.006); tone(f * 3, f * 3, now + at, Math.min(0.09, len * 0.4), p * 0.16, 0.003); }
  for (const h of v.thud ?? []) tone(h.from, h.to, now + h.at, h.len, h.vol, 0.004);
  for (const h of v.hiss ?? []) {
    const n = c.createBufferSource(), f = c.createBiquadFilter(), t = now + h.at; n.buffer = noise; f.type = 'bandpass'; f.Q.value = h.q ?? 0.9; f.frequency.setValueAtTime(h.from * pitch, t); if (h.to) f.frequency.exponentialRampToValueAtTime(h.to * pitch, t + h.len);
    n.connect(f); f.connect(env(t, h.len, h.vol * 2.6, Math.min(0.02, h.len * 0.25))); n.start(t, Math.random() * 0.4); n.stop(t + h.len + 0.02);
  }
}
