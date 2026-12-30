import type { Season } from '@fc/content';
import { feastNow, feastRunning, type SaveState } from '@fc/rules';
import { useUi } from '../state/ui';
import { audio } from './sound';
import dorf from '../musik/dorf.mp3';
import fest from '../musik/fest.ogg';
import fruehling from '../musik/fruehling.ogg';
import haus from '../musik/haus.mp3';
import herbst from '../musik/herbst.ogg';
import meer from '../musik/meer.mp3';
import mine from '../musik/mine.mp3';
import nacht from '../musik/nacht.mp3';
import sommer from '../musik/sommer.ogg';
import wald from '../musik/wald.ogg';
import winter from '../musik/winter.ogg';

/**
 * Hintergrundmusik aus fertigen Stücken, Herkunft in docs/10-musik.md. Ein Stück lädt erst, wenn es gebraucht wird,
 * blendet weich ein und aus und macht an der alten Stelle weiter, wenn man nur kurz woanders war.
 */
export type PieceId = Season | 'dorf' | 'wald' | 'meer' | 'mine' | 'haus' | 'nacht' | 'fest';
/** lufs: gemessene Lautheit, daraus folgt die Angleichung. len: Länge in Sekunden ohne Stille am Ende. runs: so oft hintereinander. fade: Ausklang */
export interface Tune { url: string; lufs: number; len: number; runs: number; fade: number }
export const TUNES: Record<PieceId, Tune> = {
  fruehling: { url: fruehling, lufs: -14.8, len: 149.6, runs: 1, fade: 0.5 }, sommer: { url: sommer, lufs: -17.1, len: 109.6, runs: 1, fade: 0.5 },
  herbst: { url: herbst, lufs: -14.8, len: 196.5, runs: 1, fade: 0.5 }, winter: { url: winter, lufs: -20.2, len: 49.5, runs: 2, fade: 1 },
  dorf: { url: dorf, lufs: -13, len: 97.5, runs: 1, fade: 1 }, wald: { url: wald, lufs: -15.1, len: 68.5, runs: 2, fade: 0.5 },
  meer: { url: meer, lufs: -15.9, len: 113.4, runs: 1, fade: 4 }, mine: { url: mine, lufs: -14.6, len: 49.6, runs: 2, fade: 0.5 },
  haus: { url: haus, lufs: -23.1, len: 24.8, runs: 4, fade: 1 }, nacht: { url: nacht, lufs: -12.6, len: 39.5, runs: 3, fade: 1 },
  fest: { url: fest, lufs: -21.4, len: 61.9, runs: 2, fade: 0.5 },
};
const LOUD = -19, RATE = 32000, SETTLE = 2.5, KEEP = 240;
/** Verstärkung, mit der alle Stücke gleich laut klingen */
export const evenOut = (t: Tune) => 10 ** ((LOUD - t.lufs) / 20);

/** Was gerade zu Ort, Tageszeit und Jahreszeit passt */
export function pieceFor(s: SaveState, season: Season, minute: number, place: string, x: number, y: number): PieceId {
  if (place.startsWith('mine')) return 'mine'; if (place !== 'welt') return 'haus'; if (feastNow(s) && feastRunning(s, minute)) return 'fest'; if (minute >= 840) return 'nacht';
  if (y > 148) return 'meer'; if (x < 97 && y > 50 && y < 104) return 'wald'; if (y > 104 && x < 160) return 'dorf'; return season;
}

interface Playing { id: PieceId; src: AudioBufferSourceNode; vol: GainNode; level: number; from: number; end: number }
let now: Playing | null = null, wish: PieceId | null = null, since = 0, loading: PieceId | null = null, retry = 0;
/** left: hier ging es zuletzt weiter. quiet: bis dahin ist Ruhe. mute: der Browser kann die Datei nicht abspielen, etwa Ogg auf alten iPhones */
const left = new Map<PieceId, { pos: number; at: number }>(), quiet = new Map<PieceId, number>(), mute = new Set<PieceId>(), store = new Map<PieceId, AudioBuffer>();

async function load(id: PieceId): Promise<AudioBuffer | null> {
  const have = store.get(id); if (have) { store.delete(id); store.set(id, have); return have; }
  const r = await fetch(TUNES[id].url); if (!r.ok) throw new Error(`Musik ${id}: ${r.status}`); const data = await r.arrayBuffer();
  // Nur zwei Stücke bleiben entpackt im Speicher, sonst wird es auf Handys eng
  try { const b = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(data); store.set(id, b); while (store.size > 2) store.delete(store.keys().next().value!); return b; } catch { mute.add(id); return null; }
}
function begin(c: AudioContext, id: PieceId, b: AudioBuffer) {
  const t = TUNES[id], len = Math.min(t.len, b.duration), all = len * t.runs, old = left.get(id), pos = old && c.currentTime - old.at < KEEP && old.pos < all - 12 ? old.pos : 0, at = c.currentTime + 0.05, end = at + all - pos;
  const src = c.createBufferSource(), shape = c.createGain(), vol = c.createGain(); src.buffer = b; src.loop = true; src.loopEnd = len; src.connect(shape); shape.connect(vol); vol.connect(c.destination); vol.gain.value = useUi.getState().music * evenOut(t);
  shape.gain.setValueAtTime(0, at); shape.gain.linearRampToValueAtTime(1, at + (pos ? 2.5 : 0.4)); shape.gain.setValueAtTime(1, end - t.fade); shape.gain.linearRampToValueAtTime(0, end);
  src.onended = () => vol.disconnect(); src.start(at, pos % len); src.stop(end + 0.05); left.delete(id); now = { id, src, vol, level: useUi.getState().music, from: at - pos, end };
}
function stop(c: AudioContext, s: number) {
  const p = now; if (!p) return; now = null; const t = c.currentTime; if (t < p.end) left.set(p.id, { pos: Math.max(0, t - p.from), at: t });
  p.vol.gain.setTargetAtTime(0, t, s / 4); try { p.src.stop(Math.min(t + s * 1.5, p.end + 0.05)); } catch { /* schon zu Ende */ }
}
/** Mehrmals je Sekunde aufrufen. want = null hält die Musik an */
export function music(want: PieceId | null) {
  const c = audio(); if (!c || c.state !== 'running') return; const t = c.currentTime, level = useUi.getState().music;
  if (!want || !level) { stop(c, 1.2); wish = null; return; }
  if (want !== wish) { wish = want; since = t; }
  if (now && t >= now.end) { quiet.set(now.id, t + 10 + Math.random() * 15); now = null; }
  if (now && now.level !== level) { now.level = level; now.vol.gain.setTargetAtTime(level * evenOut(TUNES[now.id]), t, 0.15); }
  const id = mute.has(want) ? 'dorf' : want; if (now?.id === id || mute.has(id)) return;
  // Wer nur kurz über eine Grenze läuft, hört keinen Wechsel
  if (now && t - since < SETTLE) return; stop(c, 3); if (t < (quiet.get(id) ?? 0) || loading || t < retry) return;
  loading = id; load(id).then((b) => { loading = null; const w = wish && (mute.has(wish) ? 'dorf' : wish); if (b && w === id && !now) begin(c, id, b); }, () => { loading = null; retry = c.currentTime + 20; });
}
/** Beim Verlassen des Spiels */
export function endMusic() { const c = audio(); if (c) stop(c, 0.5); wish = null; }
/** Für Tests im Browser */
export const nowPlaying = () => now && { id: now.id, pos: (audio()?.currentTime ?? 0) - now.from, end: now.end - now.from };
