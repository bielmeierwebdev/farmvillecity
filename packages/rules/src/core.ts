import { BACKPACKS, CAN_SIZE, cropById, DAYS_PER_SEASON, findItem, item, ITEMS, SEASONS, type Cost, type Season, type Skill } from '@fc/content';
import { dateOf } from './calendar';
import type { SaveState, Stack } from './save';
import type { Random } from './weather';

/** Regelverstoß mit einer Meldung, die man der Spielerin oder dem Spieler zeigen kann */
export class RuleError extends Error {}
export function need(ok: unknown, message: string): asserts ok { if (!ok) throw new RuleError(message); }

/** Was dabei passiert ist. Der Client zeigt es an, die Statistik zählt mit. */
export type GameEvent = { type: 'dayStarted'; dayIndex: number; weather: SaveState['clock']['weather']; earned: number; sold: Stack[]; notes: string[] } | { type: 'got'; id: string; q: number; n: number } | { type: 'coins'; n: number } | { type: 'xp'; skill: Skill; n: number; level?: number } | { type: 'note'; text: string } | { type: 'achievement'; id: string } | { type: 'friend'; npc: string; n: number; mood: 'freude' | 'ruhig' | 'traurig' | 'veraergert' | 'ueberrascht' | 'verlegen' } | { type: 'bite'; hard: number } | { type: 'hit'; target: string; damage: number; dead: boolean } | { type: 'fainted' } | { type: 'ate'; id: string };

/** Arbeitskopie während eines Befehls. Systeme ändern `s` direkt, der alte Stand bleibt unberührt. */
export interface Ctx { s: SaveState; random: Random; events: GameEvent[] }
export const emit = (c: Ctx, e: GameEvent) => { c.events.push(e); };
export const note = (c: Ctx, text: string) => emit(c, { type: 'note', text });

export const seasonOf = (s: SaveState): Season => dateOf(s.clock.dayIndex).season;
export const weekdayOf = (s: SaveState) => s.clock.dayIndex % 7;
export const weekOf = (s: SaveState) => Math.floor(s.clock.dayIndex / 7);
export const nextSeason = (x: Season): Season => SEASONS[(SEASONS.indexOf(x) + 1) % 4]!;
export const lastOfSeason = (day: number) => day % DAYS_PER_SEASON === DAYS_PER_SEASON - 1;
export const isRain = (w: string) => w === 'regen' || w === 'gewitter';
/** Fortlaufende Spielminute über alle Tage, für Werkstätten */
export const absMinute = (s: SaveState) => s.clock.dayIndex * 1200 + s.clock.minute;

/** Öffentliche Streufunktion: gleiche Eingabe, gleiches Ergebnis auf Server und Client */
export function hash(...v: number[]): number { let h = 2166136261; for (const x of v) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return (h >>> 0) / 4294967296; }
export const textHash = (t: string) => { let h = 7; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) | 0; return h; };

// ---- Erfahrung ----
export const MAX_LEVEL = 10;
export const xpFor = (level: number) => 60 * level * (level + 1);
export function levelAt(xp: number, max = MAX_LEVEL) { let l = 0; while (l < max && xp >= xpFor(l + 1)) l++; return l; }
export const skill = (s: SaveState, k: Skill) => levelAt(s.player.xp[k]);
/** Wirksame Stufe mit Essen */
export const power = (s: SaveState, k: string) => (k in s.player.xp ? skill(s, k as Skill) : 0) + (buffOf(s, k));
export const buffOf = (s: SaveState, k: string) => { const b = s.player.buff; return b && b.kind === k && b.until > absMinute(s) ? b.power : 0; };
export function gainXp(c: Ctx, k: Skill, n: number) { const before = skill(c.s, k); c.s.player.xp[k] += n; const after = skill(c.s, k); emit(c, { type: 'xp', skill: k, n, ...(after > before ? { level: after } : {}) }); }
export const playerLevel = (s: SaveState) => 1 + Object.keys(s.player.xp).reduce((a, k) => a + skill(s, k as Skill), 0);
export const farmPoints = (s: SaveState) => Math.floor((s.stats.counts.verdient ?? 0) / 40) + (s.stats.counts.geerntet ?? 0) * 2 + Object.values(s.farm.buildings).reduce((a, t) => a + t * 120, 0) - 120 + s.farm.land.length * 200 + Object.values(s.farm.things).reduce((a, t) => a + (t.t ?? 0) * 40, 0);
export const farmLevel = (s: SaveState) => 1 + levelAt(farmPoints(s), 24);

// ---- Zähler ----
export const count = (c: Ctx, k: string, n = 1) => { c.s.stats.counts[k] = (c.s.stats.counts[k] ?? 0) + n; };
export const atLeast = (c: Ctx, k: string, n: number) => { c.s.stats.counts[k] = Math.max(c.s.stats.counts[k] ?? 0, n); };
/** Merkt sich Verschiedenes und zählt es, etwa Fischarten */
export function see(c: Ctx, k: string, id: string) { const l = (c.s.stats.seen[k] ??= []); if (!l.includes(id)) l.push(id); c.s.stats.counts[k] = l.length; }

// ---- Energie ----
export const maxEnergy = (s: SaveState) => 270 + 6 * Object.keys(s.player.xp).reduce((a, k) => a + skill(s, k as Skill), 0);
export const maxHealth = (s: SaveState) => 100 + 10 * skill(s, 'kampf');
export function tire(c: Ctx, n: number) { need(c.s.player.energy > 0, 'Du bist völlig erschöpft. Iss etwas oder geh schlafen.'); c.s.player.energy = Math.max(0, Math.round(c.s.player.energy - n)); }
export const effort = (s: SaveState, k: Skill, base = 2) => Math.max(1, Math.round(base - skill(s, k) * 0.1));

// ---- Rucksack ----
export const STACK = 999;
export const matches = (want: string, id: string) => (want.startsWith('*') ? findItem(id)?.cat === want.slice(1) || (want === '*obst' && ['brombeere', 'gluehbeere', 'kokosnuss'].includes(id)) : want === id);
export const wantName = (want: string) => (want.startsWith('*') ? ({ '*ernte': 'beliebige Feldfrucht', '*obst': 'beliebiges Obst', '*fisch': 'beliebiger Fisch' }[want] ?? want.slice(1)) : item(want).name);
export const has = (s: SaveState, want: string) => s.bag.slots.reduce((a, x) => a + (x && matches(want, x.id) ? x.n : 0), 0);
export const hasAll = (s: SaveState, cost: Cost, times = 1) => Object.entries(cost).every(([k, n]) => has(s, k) >= n * times);
/** Legt in den Rucksack. Gibt zurück, wie viel nicht hineinpasst. */
export function stash(list: (Stack | null)[], id: string, q: number, n: number): number {
  for (const x of list) if (n && x && x.id === id && x.q === q && x.n < STACK) { const m = Math.min(n, STACK - x.n); x.n += m; n -= m; }
  for (let i = 0; i < list.length && n; i++) if (!list[i]) { const m = Math.min(n, STACK); list[i] = { id, q, n: m }; n -= m; }
  return n;
}
export const roomFor = (s: SaveState, id: string, q = 0) => s.bag.slots.some((x) => !x || (x.id === id && x.q === q && x.n < STACK));
export function give(c: Ctx, id: string, n = 1, q = 0) { item(id); need(stash(c.s.bag.slots, id, q, n) === 0, 'Dein Rucksack ist voll.'); emit(c, { type: 'got', id, q, n }); }
/** Wie give, legt Überzähliges aber als Paket in den Briefkasten. Für Belohnungen, die nicht verloren gehen dürfen. */
export function reward(c: Ctx, id: string, n = 1, q = 0) { const left = stash(c.s.bag.slots, id, q, n); emit(c, { type: 'got', id, q, n }); if (left) mail(c.s, { id: `rest-${c.s.clock.dayIndex}-${id}-${c.s.mail.length}`, from: 'Gundula Pfeiffer', title: 'Lag vor deiner Tür', text: 'Dein Rucksack war voll. Ich habe es für dich eingepackt.', items: [{ id, q, n: left }], coins: 0 }); }
/** Nimmt aus dem Rucksack, zuerst niedrige Güte. Gibt die beste entnommene Güte zurück. */
export function take(c: Ctx, want: string, n: number): number {
  need(has(c.s, want) >= n, `Dir fehlt: ${wantName(want)}.`); let best = 0;
  for (const q of [0, 1, 2, 3]) c.s.bag.slots.forEach((x, i) => { if (!n || !x || x.q !== q || !matches(want, x.id)) return; const m = Math.min(n, x.n); x.n -= m; n -= m; best = Math.max(best, q); if (!x.n) c.s.bag.slots[i] = null; });
  return best;
}
export function takeAll(c: Ctx, cost: Cost, times = 1) { for (const [k, n] of Object.entries(cost)) need(has(c.s, k) >= n * times, `Dir fehlt: ${n * times} ${wantName(k)}.`); let q = 0; for (const [k, n] of Object.entries(cost).sort(([a], [b]) => Number(a.startsWith('*')) - Number(b.startsWith('*')))) q = Math.max(q, take(c, k, n * times)); return q; }
export function slot(c: Ctx, i: number): Stack { const x = c.s.bag.slots[i]; need(x, 'Dieses Fach ist leer.'); return x; }
export function useSlot(c: Ctx, i: number, n = 1): Stack { const x = slot(c, i); need(x.n >= n, 'So viel hast du nicht.'); x.n -= n; if (!x.n) c.s.bag.slots[i] = null; return { id: x.id, q: x.q, n }; }
export function pay(c: Ctx, coins: number) { need(c.s.wallet.coins >= coins, `Dafür brauchst du ${coins} Münzen.`); c.s.wallet.coins -= coins; if (coins) emit(c, { type: 'coins', n: -coins }); }
export function earn(c: Ctx, coins: number) { c.s.wallet.coins += coins; if (coins) emit(c, { type: 'coins', n: coins }); }
export function mail(s: SaveState, l: Omit<SaveState['mail'][number], 'day' | 'read'>) { if (!s.mail.some((m) => m.id === l.id)) s.mail.unshift({ ...l, day: s.clock.dayIndex, read: false }); if (s.mail.length > 60) { const i = s.mail.findLastIndex((m) => m.read && !m.items.length && !m.coins); if (i > 0) s.mail.splice(i, 1); } }
export const slotsFor = (s: SaveState) => BACKPACKS.findIndex((b) => b.slots === s.bag.slots.length);
export const canSize = (s: SaveState) => CAN_SIZE[s.player.tools.giesskanne] ?? 20;
export const flag = (s: SaveState, f: string) => s.world.flags.includes(f);
export const setFlag = (s: SaveState, f: string) => { if (!flag(s, f)) s.world.flags.push(f); };
export const done = (s: SaveState, project: string) => s.world.done.includes(project);
export const isCrop = (id: string) => cropById.has(id);
export const allItems = ITEMS;
export const key = (x: number, y: number) => `${x},${y}`;
export const unkey = (k: string): [number, number] => { const [a, b] = k.replace(/^g:/, '').split(','); return [Number(a), Number(b)]; };
/** Güte aus Stufe, Dünger und Glück */
export function rollQuality(c: Ctx, level: number, bonus = 0) { const l = level + bonus + c.s.player.luck * 0.5 + buffOf(c.s, 'glueck'), r = c.random(), gold = 0.01 + l * 0.024, silver = gold + 0.05 + l * 0.045; return r < (l >= 9 ? gold * 0.3 : 0) ? 3 : r < gold ? 2 : r < silver ? 1 : 0; }
