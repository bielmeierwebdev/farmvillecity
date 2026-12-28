/** Kleine, zur Laufzeit erzeugte Klänge. */
import { get } from '../store';

type Note = [freq: number, at: number, len: number, type?: OscillatorType, vol?: number];
const SOUNDS = {
  click: [[520, 0, 0.05, 'square', 0.25]], hoe: [[110, 0, 0.09, 'triangle', 1], [70, 0.03, 0.1, 'square', 0.4]], plant: [[300, 0, 0.06, 'triangle'], [420, 0.06, 0.07, 'triangle']],
  water: [[900, 0, 0.05, 'sine', 0.4], [700, 0.07, 0.05, 'sine', 0.4], [1000, 0.14, 0.06, 'sine', 0.4]], harvest: [[523, 0, 0.07, 'triangle'], [659, 0.06, 0.07, 'triangle'], [784, 0.12, 0.1, 'triangle']],
  coin: [[988, 0, 0.06, 'square', 0.35], [1319, 0.06, 0.16, 'square', 0.35]], place: [[200, 0, 0.07, 'triangle', 1], [260, 0.05, 0.08, 'triangle', 0.8]], bad: [[220, 0, 0.09, 'square', 0.3], [180, 0.09, 0.12, 'square', 0.3]],
  bite: [[880, 0, 0.06, 'square', 0.4], [1175, 0.08, 0.06, 'square', 0.4], [880, 0.16, 0.08, 'square', 0.4]],
  phone: [[660, 0, 0.05, 'sine'], [880, 0.05, 0.08, 'sine']], shutter: [[1500, 0, 0.02, 'square', 0.4], [700, 0.05, 0.03, 'square', 0.4]],
  msg: [[784, 0, 0.07, 'triangle', 0.6], [1047, 0.08, 0.14, 'triangle', 0.6]],
  talk: [[440, 0, 0.05, 'triangle', 0.5], [554, 0.05, 0.06, 'triangle', 0.5]], heart: [[659, 0, 0.1, 'triangle'], [880, 0.1, 0.1, 'triangle'], [1175, 0.2, 0.28, 'triangle']],
  rustle: [[1400, 0, 0.04, 'sawtooth', 0.12], [900, 0.05, 0.05, 'sawtooth', 0.12], [1700, 0.12, 0.04, 'sawtooth', 0.1], [1100, 0.18, 0.05, 'sawtooth', 0.1]], clang: [[1760, 0, 0.18, 'square', 0.25], [1320, 0.24, 0.16, 'square', 0.2], [1760, 0.48, 0.2, 'square', 0.22]],
  horn: [[147, 0, 0.9, 'sawtooth', 0.8], [110, 0, 0.9, 'square', 0.4]], echo: [[587, 0, 0.2, 'triangle', 0.7], [494, 0.35, 0.2, 'triangle', 0.35], [494, 0.7, 0.2, 'triangle', 0.16]], bubble: [[420, 0, 0.05, 'sine', 0.5], [620, 0.08, 0.05, 'sine', 0.5], [520, 0.18, 0.06, 'sine', 0.4], [760, 0.27, 0.05, 'sine', 0.4]],
  tune: [[523, 0, 0.2, 'triangle'], [659, 0.18, 0.2, 'triangle'], [784, 0.36, 0.2, 'triangle'], [659, 0.54, 0.2, 'triangle'], [880, 0.72, 0.2, 'triangle'], [784, 0.9, 0.4, 'triangle'], [262, 0, 0.4, 'triangle', 0.4], [349, 0.72, 0.5, 'triangle', 0.4]], sing: [[784, 0, 0.16, 'triangle', 0.5], [880, 0.17, 0.16, 'triangle', 0.5], [988, 0.34, 0.16, 'triangle', 0.5], [784, 0.52, 0.3, 'triangle', 0.5]],
  lamp: [[700, 0, 0.03, 'square', 0.3], [980, 0.03, 0.04, 'square', 0.25]], snore: [[98, 0, 0.35, 'triangle', 0.4], [82, 0.5, 0.4, 'triangle', 0.35]],
  giggle: [[1175, 0, 0.05, 'sine', 0.35], [1480, 0.08, 0.05, 'sine', 0.35], [1245, 0.16, 0.05, 'sine', 0.35], [1568, 0.24, 0.05, 'sine', 0.35], [1319, 0.32, 0.08, 'sine', 0.3]],
  level: [[523, 0, 0.12, 'triangle'], [659, 0.12, 0.12, 'triangle'], [784, 0.24, 0.12, 'triangle'], [1047, 0.36, 0.35, 'triangle']],
} satisfies Record<string, Note[]>;
let ctx: AudioContext | null = null;
export type Sound = keyof typeof SOUNDS;
export const sfx = (name: Sound) => play(SOUNDS[name] as Note[]);
/** Walzer vom Grammofon, ein Takt je Aufruf. */
const WALTZ: [bass: number, ...melody: number[]][] = [[262, 659, 784, 1047], [262, 988, 880, 784], [349, 880, 0, 698], [349, 880, 1047, 0], [392, 988, 880, 784], [392, 698, 784, 880], [262, 784, 659, 523], [262, 784, 0, 0]];
export const BAR_MS = 1140;
export function waltz(bar: number) { const [b, ...m] = WALTZ[bar % WALTZ.length]; play([[b / 2, 0, 0.3, 'triangle', 0.5], [b, 0.38, 0.14, 'triangle', 0.22], [b, 0.76, 0.14, 'triangle', 0.22], ...m.flatMap((f, i): Note[] => (f ? [[f, i * 0.38, 0.34, 'triangle', 0.36]] : []))]); }
function play(notes: Note[]) {
  const vol = get().settings.volume;
  if (!vol) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  for (const [f, at, len, type = 'sine', v = 0.6] of notes) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v * vol * 0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  }
}
