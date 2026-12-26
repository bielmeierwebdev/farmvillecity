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
  level: [[523, 0, 0.12, 'triangle'], [659, 0.12, 0.12, 'triangle'], [784, 0.24, 0.12, 'triangle'], [1047, 0.36, 0.35, 'triangle']],
} satisfies Record<string, Note[]>;
let ctx: AudioContext | null = null;
export function sfx(name: keyof typeof SOUNDS) {
  const vol = get().settings.volume;
  if (!vol) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  for (const [f, at, len, type = 'sine', v = 0.6] of SOUNDS[name] as Note[]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v * vol * 0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  }
}
