import { feastNow, feastRunning, type SaveState } from '@fc/rules';
import { useUi } from '../state/ui';
import type { Season, Weather } from '@fc/content';
import { at } from './ground';

/**
 * Musik und Geräusche entstehen beim Spielen, es gibt keine Tondateien. Gezupfte Töne, Glocken und Flöte,
 * dazu gefiltertes Rauschen für Erde, Wasser und Laub. Browser erlauben Ton erst nach dem ersten Klick.
 */
type Note = [freq: number, at: number, len: number, vol?: number];
interface Hiss { at: number; len: number; from: number; to?: number; vol: number; q?: number; /** dumpf: lässt nur die Tiefen durch */ low?: boolean }
interface Thud { at: number; from: number; to: number; len: number; vol: number }
/** Stimme eines Tiers: Tonverlauf f in Hertz über die Länge, band formt den Klang, trem und vib = [Schwingungen je Sekunde, Stärke] */
interface Cry { at: number; len: number; f: number[]; vol: number; wave?: OscillatorType; band?: [number, number]; q?: number; trem?: [number, number]; vib?: [number, number] }
interface Voice { notes?: Note[]; hiss?: Hiss[]; thud?: Thud[]; cry?: Cry[] }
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
  // Schritte
  'schritt-gras': { hiss: [{ at: 0, len: 0.09, from: 1500, to: 900, vol: 0.05, q: 0.7 }] }, 'schritt-erde': { thud: [{ at: 0, from: 120, to: 70, len: 0.07, vol: 0.12 }], hiss: [{ at: 0, len: 0.06, from: 800, to: 500, vol: 0.05 }] },
  'schritt-sand': { hiss: [{ at: 0, len: 0.13, from: 2400, to: 1400, vol: 0.05, q: 0.5 }] }, 'schritt-stein': { thud: [{ at: 0, from: 260, to: 170, len: 0.04, vol: 0.1 }], hiss: [{ at: 0, len: 0.03, from: 2000, vol: 0.05 }] },
  'schritt-holz': { thud: [{ at: 0, from: 190, to: 120, len: 0.08, vol: 0.15 }], hiss: [{ at: 0, len: 0.03, from: 700, vol: 0.04 }] }, 'schritt-schnee': { hiss: [{ at: 0, len: 0.1, from: 3000, to: 1800, vol: 0.06, q: 1.4 }, { at: 0.05, len: 0.08, from: 2200, to: 1300, vol: 0.04, q: 1.4 }] },
  huf: { thud: [{ at: 0, from: 170, to: 90, len: 0.06, vol: 0.2 }, { at: 0.09, from: 150, to: 80, len: 0.06, vol: 0.15 }] },
  // Tiere vom Hof
  huhn: { cry: [{ at: 0, len: 0.07, f: [520, 390], vol: 0.13, wave: 'sawtooth', band: [1100, 900] }, { at: 0.14, len: 0.07, f: [500, 380], vol: 0.13, wave: 'sawtooth', band: [1100, 900] }, { at: 0.28, len: 0.07, f: [530, 400], vol: 0.14, wave: 'sawtooth', band: [1150, 900] }, { at: 0.43, len: 0.3, f: [560, 800, 620], vol: 0.16, wave: 'sawtooth', band: [1300, 1700] }] },
  wachtel: { cry: [{ at: 0, len: 0.07, f: [1500, 1750], vol: 0.13 }, { at: 0.13, len: 0.16, f: [1900, 2250, 1800], vol: 0.15 }] }, ente: { cry: [0, 0.21, 0.4].map((at, i) => ({ at, len: 0.15, f: [300 - i * 14, 235 - i * 12], vol: 0.42 - i * 0.08, wave: 'sawtooth' as const, band: [1250, 950] as [number, number], q: 2.4 })) },
  strauss: { cry: [0, 0.3, 0.6].map((at, i) => ({ at, len: i === 2 ? 0.6 : 0.2, f: [112, i === 2 ? 84 : 98], vol: 0.28, wave: 'triangle' as const })) }, kaninchen: { cry: [{ at: 0, len: 0.06, f: [900, 1150], vol: 0.07, wave: 'triangle' }, { at: 0.11, len: 0.06, f: [950, 1200], vol: 0.07, wave: 'triangle' }], thud: [{ at: 0.28, from: 130, to: 70, len: 0.08, vol: 0.25 }] },
  kuh: { cry: [{ at: 0, len: 1.25, f: [128, 158, 150, 112], vol: 0.36, wave: 'sawtooth', band: [260, 620], q: 0.9, vib: [5, 2] }] }, ziege: { cry: [{ at: 0, len: 0.62, f: [430, 470, 400], vol: 0.42, wave: 'sawtooth', band: [1100, 1500], q: 1.4, trem: [13, 0.75], vib: [13, 16] }] }, schaf: { cry: [{ at: 0, len: 0.78, f: [310, 335, 285], vol: 0.4, wave: 'sawtooth', band: [750, 1050], q: 1.3, trem: [9, 0.65], vib: [9, 10] }] },
  alpaka: { cry: [{ at: 0, len: 0.85, f: [300, 390, 345], vol: 0.13, wave: 'triangle', vib: [6, 8] }] }, schwein: { cry: [0, 0.2, 0.36].map((at, i) => ({ at, len: 0.14, f: [i === 2 ? 170 : 105, i === 2 ? 120 : 84], vol: 0.5, wave: 'sawtooth' as const, band: [420, 760] as [number, number], q: 1.2, trem: [38, 0.6] as [number, number] })), hiss: [{ at: 0, len: 0.12, from: 700, vol: 0.07 }, { at: 0.2, len: 0.12, from: 800, vol: 0.07 }] },
  hund: { cry: [0, 0.26].map((at) => ({ at, len: 0.12, f: [330, 470, 210], vol: 0.36, wave: 'sawtooth' as const, band: [700, 1000] as [number, number], q: 0.9 })), hiss: [{ at: 0, len: 0.07, from: 900, vol: 0.08 }, { at: 0.26, len: 0.07, from: 900, vol: 0.08 }] }, katze: { cry: [{ at: 0, len: 0.55, f: [560, 800, 740, 460], vol: 0.2, wave: 'sawtooth', band: [900, 1700], q: 1.6, vib: [6, 6] }] },
  pferd: { cry: [{ at: 0, len: 0.95, f: [620, 940, 760, 420], vol: 0.2, wave: 'sawtooth', band: [1100, 1500], q: 1, trem: [11, 0.5], vib: [11, 40] }], hiss: [{ at: 0.95, len: 0.28, from: 500, to: 300, vol: 0.14 }] },
  // Draußen
  frosch: { cry: [0, 0.52].map((at) => ({ at, len: 0.24, f: [190, 260], vol: 0.42, wave: 'sawtooth' as const, band: [700, 1000] as [number, number], q: 2, trem: [34, 0.9] as [number, number] })) }, moewe: { cry: [0, 0.34, 0.62].map((at) => ({ at, len: 0.24, f: [900, 1250, 820], vol: 0.12, wave: 'sawtooth' as const, band: [1500, 1900] as [number, number], q: 1.5 })) },
  kichern: { cry: [0, 0.1, 0.19, 0.3, 0.38].map((at, i) => ({ at, len: 0.075, f: [1250 + i * 60, 1750 - i * 40, 1400], vol: 0.09 })) },
  flattern: { hiss: [0, 0.07, 0.14, 0.22, 0.31].map((at) => ({ at, len: 0.05, from: 900, to: 600, vol: 0.1, q: 0.7 })) }, platsch: { hiss: [{ at: 0, len: 0.24, from: 1500, to: 600, vol: 0.2, q: 0.6 }], thud: [{ at: 0.02, from: 260, to: 560, len: 0.09, vol: 0.14 }] },
  amsel: { cry: [{ at: 0, len: 0.14, f: [1700, 2100], vol: 0.07 }, { at: 0.17, len: 0.18, f: [2300, 1850], vol: 0.07 }, { at: 0.4, len: 0.12, f: [1900, 1950], vol: 0.06 }, { at: 0.55, len: 0.22, f: [2500, 2050, 2350], vol: 0.06, vib: [24, 60] }] }, meise: { cry: [0, 0.3, 0.6].flatMap((at) => [{ at, len: 0.11, f: [3000, 2950], vol: 0.07 }, { at: at + 0.14, len: 0.12, f: [2350, 2320], vol: 0.07 }]) }, spatz: { cry: [0, 0.16, 0.37].map((at) => ({ at, len: 0.08, f: [2300, 3000, 2200], vol: 0.07 })) },
  grille: { cry: [0, 0.075, 0.15, 0.225].map((at) => ({ at, len: 0.05, f: [3300, 3320], vol: 0.055 })) }, eule: { cry: [{ at: 0, len: 0.34, f: [370, 390, 350], vol: 0.16 }, { at: 0.62, len: 0.14, f: [360, 370], vol: 0.12 }, { at: 0.82, len: 0.75, f: [385, 395, 330], vol: 0.17, vib: [7, 8] }] },
  tropfen: { thud: [{ at: 0, from: 900, to: 1500, len: 0.05, vol: 0.12 }, { at: 0.16, from: 900, to: 1500, len: 0.05, vol: 0.04 }] }, donner: { hiss: [{ at: 0, len: 0.5, from: 420, to: 160, vol: 0.4, q: 0.6, low: true }, { at: 0.18, len: 4.2, from: 260, to: 90, vol: 0.85, q: 0.5, low: true }, { at: 0.9, len: 3, from: 180, to: 80, vol: 0.7, q: 0.7, low: true }], thud: [{ at: 0.05, from: 85, to: 40, len: 1.6, vol: 0.4 }] },
} satisfies Record<string, Voice>;
export type Sound = keyof typeof SOUNDS;

let ctx: AudioContext | null = null, out: GainNode, noise: AudioBuffer, long: AudioBuffer; const last = new Map<Sound, number>();
/** Alles läuft durch einen warmen Tiefpass und bekommt einen Hauch Raum. */
function setup(): AudioContext {
  const c = new AudioContext(), warm = c.createBiquadFilter(), delay = c.createDelay(0.5), back = c.createGain(), wet = c.createGain(); out = c.createGain(); out.gain.value = 0.55;
  warm.type = 'lowpass'; warm.frequency.value = 3600; warm.Q.value = 0.3; delay.delayTime.value = 0.11; back.gain.value = 0.22; wet.gain.value = 0.12; out.connect(warm); warm.connect(c.destination); warm.connect(delay); delay.connect(back); back.connect(delay); delay.connect(wet); wet.connect(c.destination);
  noise = hissBuffer(c, 1); long = hissBuffer(c, 7); return c;
}
export function hissBuffer(c: BaseAudioContext, seconds: number) { const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
/** Beim ersten Tastendruck oder Klick aufrufen */
export function wakeSound() { ctx ??= setup(); if (ctx.state === 'suspended') void ctx.resume(); }
/** vol und pitch verändern Lautstärke und Tonhöhe, etwa für entfernte oder junge Tiere */
export function sfx(name: Sound, { vol = 1, pitch = 1 }: { vol?: number; pitch?: number } = {}) {
  const v = useUi.getState().sound * vol, t0 = performance.now(); if (!ctx || ctx.state !== 'running' || v < 0.01 || t0 - (last.get(name) ?? -1e9) < 70) return; last.set(name, t0);
  // Jeder Klang fällt ein klein wenig anders aus, sonst klingt Hacken wie ein Metronom
  play(ctx, out, noise, SOUNDS[name], ctx.currentTime + 0.005, v * (0.85 + Math.random() * 0.15), pitch * (1 + (Math.random() - 0.5) * 0.06));
}
export const voiceOf = (name: Sound): Voice => SOUNDS[name];
export const SOUND_NAMES = Object.keys(SOUNDS) as Sound[];
/** Baut einen Klang auf. Unabhängig vom laufenden Spiel, damit sich Lautstärke und Länge messen lassen. */
export function play(c: BaseAudioContext, out: AudioNode, noise: AudioBuffer, v: Voice, now: number, loud: number, pitch: number) {
  const env = (t: number, len: number, peak: number, attack: number) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * loud), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(len, attack + 0.01)); g.connect(out); return g; };
  const tone = (a: number, b: number, t: number, len: number, peak: number, attack: number) => { const o = c.createOscillator(); o.frequency.setValueAtTime(a * pitch, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b * pitch, t + len); o.connect(env(t, len, peak, attack)); o.start(t); o.stop(t + len + 0.02); };
  for (const [f, at, len, p = 0.25] of v.notes ?? []) { tone(f, f, now + at, len, p, 0.006); tone(f * 3, f * 3, now + at, Math.min(0.09, len * 0.4), p * 0.16, 0.003); }
  for (const h of v.thud ?? []) tone(h.from, h.to, now + h.at, h.len, h.vol, 0.004);
  for (const h of v.hiss ?? []) { const n = c.createBufferSource(), f = c.createBiquadFilter(), t = now + h.at; n.buffer = noise; f.type = h.low ? 'lowpass' : 'bandpass'; f.Q.value = h.q ?? 0.9; f.frequency.setValueAtTime(h.from * pitch, t); if (h.to) f.frequency.exponentialRampToValueAtTime(h.to * pitch, t + h.len); n.loop = true; n.connect(f); f.connect(env(t, h.len, h.vol * 2.6, Math.min(0.02, h.len * 0.25))); n.start(t, Math.random() * 0.4); n.stop(t + h.len + 0.02); }
  for (const y of v.cry ?? []) {
    const o = c.createOscillator(), t = now + y.at, g = c.createGain(), top = y.vol * loud, sway = ([hz, by]: [number, number], to: AudioParam) => { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = hz; a.gain.value = by; l.connect(a); a.connect(to); l.start(t); l.stop(t + y.len + 0.05); };
    o.type = y.wave ?? 'sine'; y.f.forEach((f, i) => { const at = t + (y.len * i) / (y.f.length - 1); if (i) o.frequency.linearRampToValueAtTime(f * pitch, at); else o.frequency.setValueAtTime(f * pitch, at); }); if (y.vib) sway(y.vib, o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(top, t + Math.min(0.05, y.len * 0.2)); g.gain.setValueAtTime(top, t + y.len * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + y.len);
    let from: AudioNode = o; if (y.band) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = y.q ?? 1; f.frequency.setValueAtTime(y.band[0] * pitch, t); f.frequency.linearRampToValueAtTime(y.band[1] * pitch, t + y.len * 0.6); from.connect(f); from = f; }
    if (y.trem) { const m = c.createGain(); m.gain.value = 1 - y.trem[1] / 2; sway([y.trem[0], y.trem[1] / 2], m.gain); from.connect(m); from = m; } from.connect(g); g.connect(out); o.start(t); o.stop(t + y.len + 0.05);
  }
}

// ---- Umgebung ----
/** Wie laut es um die Figur herum rauscht (0 bis 1) und welche Stimmen zu hören sind */
export interface Climate { regen: number; wind: number; meer: number; bach: number; innen: boolean; voegel: number; grillen: boolean; hoehle: boolean }
/** Abstand zum nächsten Wasser dieser Art, 1 direkt daneben, 0 ab `far` Kacheln */
export function nearness(x: number, y: number, set: string, far: number) { const X = Math.round(x), Y = Math.round(y); let best = far; for (let j = -far; j <= far; j++) for (let i = -far; i <= far; i++) { const d = Math.hypot(i, j); if (d < best && set.includes(at(X + i, Y + j))) best = d; } return 1 - best / far; }
export function climateFor(weather: Weather, season: Season, minute: number, night: boolean, place: string, x: number, y: number): Climate {
  const hoehle = place.startsWith('mine'), innen = !hoehle && place !== 'welt', out = !hoehle && !innen, rain = weather === 'gewitter' ? 1 : weather === 'regen' ? 0.7 : 0;
  return { regen: hoehle ? 0 : rain, wind: out ? { wind: 1, gewitter: 0.7, schnee: 0.3, nebel: 0.1, regen: 0.15, wolkig: 0.12, sonnig: 0 }[weather] : 0, meer: out ? nearness(x, y, '~', 15) : 0, bach: out ? nearness(x, y, 'a', 7) : 0, innen, hoehle,
    voegel: out && !rain && !night && weather !== 'schnee' ? (season === 'winter' ? 0.25 : minute < 180 ? 1 : 0.55) : 0, grillen: out && !rain && season === 'sommer' && minute > 780 };
}
/** Bodenklang unter den Füßen */
export function stepOn(place: string, x: number, y: number, winter: boolean): Sound { if (place.startsWith('mine')) return 'schritt-stein'; if (place !== 'welt') return place === 'gewaechshaus' ? 'schritt-erde' : 'schritt-holz'; const c = at(Math.round(x), Math.round(y)); return c === '=' ? 'schritt-holz' : c === 's' ? 'schritt-sand' : c === 'p' || c === '^' ? 'schritt-stein' : winter ? 'schritt-schnee' : 'e.'.includes(c) ? 'schritt-erde' : 'schritt-gras'; }
type Layer = 'regen' | 'wind' | 'meer' | 'bach'; const beds = new Map<Layer, { gain: GainNode; filter: BiquadFilterNode }>();
/** Dauerrauschen: Filter, Güte, Grundlautstärke, langsame Schwingung [Hertz, Stärke] auf Lautstärke oder Tonhöhe */
const BEDS: Record<Layer, { type: BiquadFilterType; freq: number; q: number; vol: number; swell?: [number, number]; drift?: [number, number] }> = { regen: { type: 'lowpass', freq: 3400, q: 0.3, vol: 0.13 }, wind: { type: 'bandpass', freq: 380, q: 1.1, vol: 0.5, swell: [0.09, 0.35], drift: [0.13, 130] }, meer: { type: 'lowpass', freq: 560, q: 0.4, vol: 0.34, swell: [0.12, 0.6], drift: [0.12, 160] }, bach: { type: 'bandpass', freq: 1250, q: 1.4, vol: 0.09, drift: [0.7, 170] } };
export function bed(c: BaseAudioContext, out: AudioNode, noise: AudioBuffer, k: Layer) {
  const p = BEDS[k], n = c.createBufferSource(), filter = c.createBiquadFilter(), gain = c.createGain(), swell = c.createGain(), sway = ([hz, by]: [number, number], to: AudioParam) => { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = hz; a.gain.value = by; l.connect(a); a.connect(to); l.start(); };
  n.buffer = noise; n.loop = true; filter.type = p.type; filter.frequency.value = p.freq; filter.Q.value = p.q; gain.gain.value = 0; swell.gain.value = p.swell ? 1 - p.swell[1] : 1; if (p.swell) sway(p.swell, swell.gain); if (p.drift) sway(p.drift, filter.frequency); n.connect(filter); filter.connect(swell); swell.connect(gain); gain.connect(out); n.start(); return { gain, filter };
}
export const bedVolume = (k: Layer, q: Climate) => q[k] * BEDS[k].vol * (q.innen ? 0.55 : 1);
const due = { vogel: 0, grille: 0, eule: 0, tropfen: 0 };
/** Etwa zweimal je Sekunde aufrufen. null lässt alles verstummen. */
export function ambience(q: Climate | null) {
  if (!ctx || ctx.state !== 'running') return; const vol = q ? useUi.getState().sound : 0, now = ctx.currentTime;
  for (const k of Object.keys(BEDS) as Layer[]) { const v = q ? bedVolume(k, q) * vol : 0; let b = beds.get(k); if (!b) { if (!v) continue; beds.set(k, (b = bed(ctx, out, long, k))); } b.gain.gain.setTargetAtTime(v, now, 0.5); if (k === 'regen') b.filter.frequency.setTargetAtTime(q?.innen ? 650 : 3400, now, 0.2); }
  if (!q || !vol) return; const later = (k: keyof typeof due, min: number, more: number) => { if (now < due[k]) return false; const first = !due[k]; due[k] = now + min + Math.random() * more; return !first; };
  if (q.voegel && later('vogel', 1.6 / q.voegel, 5 / q.voegel)) sfx((['amsel', 'meise', 'spatz'] as const)[Math.floor(Math.random() * 3)]!, { vol: 0.35 + Math.random() * 0.65, pitch: 0.92 + Math.random() * 0.2 });
  if (q.grillen && later('grille', 0.55, 0.5)) sfx('grille', { vol: 0.5 + Math.random() * 0.5 }); if (q.grillen && later('eule', 18, 40)) sfx('eule', { vol: 0.6 }); if (q.hoehle && later('tropfen', 2, 7)) sfx('tropfen', { vol: 0.4 + Math.random() * 0.6, pitch: 0.8 + Math.random() * 0.5 });
}
/** Donner nach dem Blitz. Der Schall braucht einen Moment. */
export function thunder() { const wait = 350 + Math.random() * 1600; setTimeout(() => sfx('donner', { vol: 1.15 - wait / 2600, pitch: 0.85 + Math.random() * 0.3 }), wait); }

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
export function silence() { if (ctx) hush(ctx, 0.5); ambience(null); piece = null; bar = BARS; }
