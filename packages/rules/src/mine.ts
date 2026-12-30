import { LIFT_EVERY, MINE_LEVELS, monsterById, SWORDS, zoneOf } from '@fc/content';
import { atLeast, count, effort, emit, flag, gainXp, hash, maxHealth, need, note, power, reward, setFlag, skill, tire, type Ctx } from './core';
import type { SaveState } from './save';

export interface Rock { i: number; x: number; y: number; ore: string; v: number }
export interface Foe { i: number; id: string; x: number; y: number }
export interface Layout { w: number; h: number; open: boolean[][]; start: [number, number]; rocks: Rock[]; foes: Foe[]; pond: [number, number][]; chest: [number, number] | null }
export const M_W = 30, M_H = 22;
const cache = new Map<string, Layout>();
/** Ebene aus Tageszahl und Nummer. Gleiche Eingabe, gleiche Höhle. Beute wird erst beim Abbauen gewürfelt. */
export function mineLayout(seed: number, level: number): Layout {
  const id = `${seed}:${level}`, old = cache.get(id); if (old) return old; const zone = zoneOf(level), R = (...v: number[]) => hash(seed, level, ...v);
  let g = Array.from({ length: M_H }, (_, y) => Array.from({ length: M_W }, (_, x) => x > 1 && y > 2 && x < M_W - 2 && y < M_H - 2 && R(x, y, 1) > 0.4)); const near = (a: boolean[][], x: number, y: number) => { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (a[y + j]?.[x + i]) n++; return n; };
  for (let k = 0; k < 4; k++) g = g.map((r, y) => r.map((_, x) => x > 1 && y > 2 && x < M_W - 2 && y < M_H - 2 && near(g, x, y) >= 5));
  // größte zusammenhängende Fläche behalten
  const lab = g.map((r) => r.map(() => 0)); let best = 0, size = 0, n = 0; g.forEach((r, y) => r.forEach((o, x) => { if (!o || lab[y]![x]) return; n++; const Q: [number, number][] = [[x, y]]; lab[y]![x] = n; for (let i = 0; i < Q.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const X = Q[i]![0] + a, Y = Q[i]![1] + b; if (g[Y]?.[X] && !lab[Y]![X]) { lab[Y]![X] = n; Q.push([X, Y]); } } if (Q.length > size) { size = Q.length; best = n; } }));
  const open = lab.map((r) => r.map((v) => v === best)); if (size < 90) for (let y = 6; y < 16; y++) for (let x = 6; x < 24; x++) open[y]![x] = true;
  const free: [number, number][] = []; open.forEach((r, y) => r.forEach((o, x) => { if (o) free.push([x, y]); })); const start = free.filter(([x, y]) => near(open, x, y) === 9).sort((a, b) => R(a[0], a[1], 5) - R(b[0], b[1], 5))[0] ?? free[0]!;
  const pond: [number, number][] = []; if (level % 10 === 0) for (const [x, y] of free) if (Math.hypot(x - (start[0] > 15 ? 8 : 21), (y - 11) * 1.4) < 3) pond.push([x, y]);
  const wet = new Set(pond.map((p) => p.join())), rest = free.filter(([x, y]) => Math.hypot(x - start[0], y - start[1]) > 2.2 && !wet.has(`${x},${y}`)).sort((a, b) => R(a[0], a[1], 7) - R(b[0], b[1], 7)); const total = zone.ores.reduce((a, o) => a + o[1], 0);
  const rocks = rest.splice(0, 24 + Math.floor(R(8) * 14)).map(([x, y], i): Rock => { let r = R(i, 9) * total, ore = 'stein'; for (const [o, w] of zone.ores) { r -= w; if (r < 0) { ore = o; break; } } if (R(i, 10) < 0.035 + (level - zone.from) * 0.002) ore = zone.gems[Math.floor(R(i, 11) * zone.gems.length)]!; return { i, x, y, ore, v: i % 2 }; });
  const foes = rest.splice(0, level < 3 ? 1 : 2 + Math.floor(R(12) * (2 + level / 14))).map(([x, y], i): Foe => ({ i, x, y, id: zone.monsters[Math.floor(R(i, 13) * zone.monsters.length)]! })); const chest = level % 10 === 0 ? rest.pop() ?? null : null;
  const out = { w: M_W, h: M_H, open, start, rocks, foes, pond, chest }; if (cache.size > 30) cache.clear(); cache.set(id, out); return out;
}
export const gone = (s: SaveState, what: string, level = s.mine.level) => s.mine.gone.includes(`${level}:${what}`);
export const shaftAt = (s: SaveState): [number, number] | null => { const g = s.mine.gone.find((k) => k.startsWith(`${s.mine.level}:s`)); if (!g) return null; const [x, y] = g.split(':s')[1]!.split(','); return [Number(x), Number(y)]; };
export function enter(c: Ctx, level: number) {
  const { mine } = c.s; if (level === 0) { mine.level = 0; return; } need(flag(c.s, 'felssturz'), 'Der Weg zur Mine ist verschüttet.'); need(level >= 1 && level <= MINE_LEVELS, 'Tiefer geht es nicht.');
  need(level === 1 || (level % LIFT_EVERY === 0 && level <= mine.deepest) || (level === mine.level + 1 && shaftAt(c.s)), 'So weit fährt der Aufzug noch nicht.'); mine.level = level; mine.deepest = Math.max(mine.deepest, level); atLeast(c, 'minentiefe', mine.deepest);
  if (level === MINE_LEVELS && !flag(c.s, 'tiefe')) { setFlag(c.s, 'tiefe'); note(c, 'Ganz unten sind die Wände aus Wurzeln. Über dir steht der Elfenbaum. Jemand summt.'); }
}
const here = (c: Ctx) => { need(c.s.mine.level > 0, 'Du bist nicht in der Mine.'); return mineLayout(c.s.mine.seed, c.s.mine.level); };
export function breakRock(c: Ctx, i: number) {
  const l = here(c), r = l.rocks[i], z = zoneOf(c.s.mine.level); need(r && !gone(c.s, `r${i}`), 'Hier ist kein Stein mehr.'); const t = c.s.player.tools.spitzhacke, hart = z.id === 'wurzel' ? 2 : z.id === 'kristall' ? 1 : 0; need(t >= hart, `Dieser Stein ist zu hart. Du brauchst eine bessere Spitzhacke (${['', 'Kupfer', 'Eisen'][hart]}).`);
  tire(c, effort(c.s, 'bergbau', 3 + hart - Math.min(2, t) * 0.5)); c.s.mine.gone.push(`${c.s.mine.level}:r${i}`); const p = power(c.s, 'bergbau'), gem = (z.gems as string[]).includes(r.ore), n = r.ore === 'stein' ? 1 + Math.floor(c.random() * 2) : gem ? 1 : 1 + Math.floor(c.random() * (2 + p * 0.25)); reward(c, r.ore, n); if (r.ore === 'stein' && c.random() < 0.06 + p * 0.005) reward(c, 'kohle'); if (c.random() < 0.004 + c.s.player.luck * 0.002) reward(c, 'diamant'); count(c, 'abgebaut'); gainXp(c, 'bergbau', r.ore === 'stein' ? 3 : gem ? 20 : 8);
  if (!shaftAt(c.s) && c.s.mine.level < MINE_LEVELS) { const left = l.rocks.filter((q) => !gone(c.s, `r${q.i}`)).length; if (c.random() < 0.07 + 1 / (left + 1) + c.s.player.luck * 0.01) c.s.mine.gone.push(`${c.s.mine.level}:s${r.x},${r.y}`); }
}
export function swing(c: Ctx, i: number) {
  const l = here(c), f = l.foes[i], m = f && monsterById.get(f.id); need(m && !gone(c.s, `m${i}`), 'Da ist niemand mehr.'); const [a, b] = SWORDS[c.s.player.tools.schwert]!.damage, k = power(c.s, 'kampf'), crit = c.random() < 0.05 + k * 0.01, d = Math.round((a + c.random() * (b - a)) * (1 + k * 0.05) * (crit ? 2 : 1)), key = `${c.s.mine.level}:${i}`, sum = (c.s.mine.hurt[key] ?? 0) + d, dead = sum >= m.hp; c.s.mine.hurt[key] = sum; emit(c, { type: 'hit', target: `m${i}`, damage: d, dead });
  if (!dead) return; c.s.mine.gone.push(`${c.s.mine.level}:m${i}`); delete c.s.mine.hurt[key]; for (const [id, p] of m.loot) if (c.random() < p) reward(c, id); count(c, 'besiegt'); gainXp(c, 'kampf', m.xp); if (!shaftAt(c.s) && c.s.mine.level < MINE_LEVELS && c.random() < 0.12) c.s.mine.gone.push(`${c.s.mine.level}:s${l.start[0] + 1},${l.start[1]}`);
}
/** Ein Wesen trifft. Dass es trifft, meldet der Client; wie stark, rechnet der Server. */
export function hurt(c: Ctx, i: number) {
  const f = here(c).foes[i], m = f && monsterById.get(f.id); need(m && !gone(c.s, `m${i}`), 'Da ist niemand mehr.'); const p = c.s.player, d = Math.max(1, Math.round(m.damage * (0.85 + c.random() * 0.3) - skill(c.s, 'kampf') * 0.6)); p.health = Math.max(0, p.health - d); emit(c, { type: 'hit', target: 'du', damage: d, dead: p.health === 0 });
  if (p.health > 0) return; const lost = Math.min(500, Math.floor(c.s.wallet.coins * 0.08)); c.s.wallet.coins -= lost; p.health = Math.floor(maxHealth(c.s) / 2); p.energy = Math.min(p.energy, 80); c.s.mine.level = 0; c.s.clock.minute = Math.min(1190, c.s.clock.minute + 90); emit(c, { type: 'fainted' });
  note(c, c.s.world.done.includes('bruecke') ? `Du wachst bei Doktor Okoye auf. „Der Stein lässt ausrichten, es geht ihm gut.“${lost ? ` Unterwegs sind ${lost} Münzen verloren gegangen.` : ''}` : `Egon hat dich nach draußen getragen. „Der Berg gibt dir, was du tragen kannst.“${lost ? ` Unterwegs sind ${lost} Münzen verloren gegangen.` : ''}`);
}
export function mineChest(c: Ctx) { const l = here(c), lv = c.s.mine.level; need(l.chest && !flag(c.s, `kiste${lv}`), 'Die Kiste ist leer.'); setFlag(c.s, `kiste${lv}`); const g: Record<number, [string, number]> = { 10: ['kupferbarren', 5], 20: ['eisenbarren', 5], 30: ['smaragd', 2], 40: ['goldbarren', 5], 50: ['diamant', 2], 60: ['mondbarren', 5] }; const [id, n] = g[lv]!; reward(c, id, n); }
