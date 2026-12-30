import { hash } from './config';
import { MAPS, OCCS } from './areas';
import { EXITS, gate, isBlocked, terrainAt, type SharedArea } from './map';
import type { FarmObject, ObjectKind } from './objects';
import type { Pt } from './path';
import { CART, traderOn } from './nightly';
import { dayIndexOf } from './time';
import { SEEDLINGS, TREE_SEEDS } from './trees';
import { wildDef, type WildDef, type WildKind } from './wild';

/** Bäume fällen und Findlinge zerschlagen, auf der Farm und in allen Gebieten. */
const tree = (lo: number, hi: number): WildDef => ({ verb: 'Fällen', tool: 'axe', tier: 1, hits: 5, items: [['wood', lo, hi]] });
export const CHOPS: Partial<Record<ObjectKind, WildDef>> = {
  oak: tree(3, 4), pine: tree(3, 4), apple: tree(3, 4), birch: tree(2, 3),
  tallgrass: { verb: 'Gras mähen', tool: 'sickle', tier: 1, hits: 1, items: [['feed', 1, 1]] },
  farm_apple: tree(3, 4), farm_cherry: tree(3, 4), farm_plum: tree(3, 4),
  ...(Object.fromEntries(TREE_SEEDS.map((i) => [SEEDLINGS[i].kind, { verb: 'Ausgraben', tool: 'hoe', tier: 1, hits: 1, items: [[i, 1, 1]] }])) as Partial<Record<ObjectKind, WildDef>>),
  rock: { verb: 'Zerschlagen', tool: 'pick', tier: 1, hits: 4, items: [['stone', 2, 3]] },
};
export const chopDef = (k: ObjectKind): WildDef | undefined => CHOPS[k];
/** So viele Tage dauert es, bis ein Baum oder Findling wieder da ist. */
export const REGROW = 3;
/** Wann etwas abgeholzt oder aufgesammelt wurde, als Tag */
export type Cut = Record<string, number>;
/** Tage, bis es nachgewachsen ist. 0 heißt: steht da. */
export const regrowIn = (id: string, cut: Cut, now: number) => (id in cut ? Math.max(0, cut[id] + REGROW - dayIndexOf(now)) : 0);
/** Alte Einträge fallen weg, damit der Spielstand klein bleibt. */
export const keepCut = (cut: Cut, now: number): Cut => Object.fromEntries(Object.entries(cut).filter(([, d]) => d + REGROW > dayIndexOf(now)));

// ---------- Was jeden Morgen neu herumliegt ----------
const LITTER: Partial<Record<SharedArea, [n: number, kinds: WildKind[]]>> = {
  village: [5, ['twigs', 'weeds', 'weeds']], forest: [16, ['twigs', 'twigs', 'old_stump', 'weeds', 'bramble', 'rubble']], lake: [10, ['twigs', 'weeds', 'rubble']], orchard: [10, ['twigs', 'weeds', 'weeds', 'bramble']],
  quarry: [14, ['rubble', 'rubble', 'rubble', 'twigs']], fair: [8, ['twigs', 'weeds']], beach: [10, ['twigs', 'rubble', 'twigs']], sea: [0, []],
};
const spots = new Map<SharedArea, Pt[]>();
/** Freie, erreichbare Kacheln mit Platz ringsum. Nichts davon kann einen Weg versperren. */
function open(area: SharedArea): Pt[] {
  let l = spots.get(area); if (l) return l;
  const occ = OCCS[area], bad = (x: number, y: number) => isBlocked(occ, x, y, area), start = gate(EXITS[area][0]).inner, seen = new Set([`${start.x},${start.y}`]), todo: Pt[] = [start];
  for (const p of todo) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + a, y = p.y + b, k = `${x},${y}`; if (!seen.has(k) && !bad(x, y)) { seen.add(k); todo.push({ x, y }); } }
  l = todo.filter(({ x, y }) => {
    if (occ.has(`${x},${y}`) || !['grass', 'sand'].includes(terrainAt(x, y, area))) return false;
    if (area === 'village' && x > CART.x - 2 && x < CART.x + 4 && y > CART.y - 2 && y < CART.y + 3) return false;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (!seen.has(`${x + i},${y + j}`)) return false;
    return !EXITS[area].some((e) => { const g = gate(e).inner; return Math.hypot(g.x - x, g.y - y) < 3; });
  }).sort((a, b) => a.x - b.x || a.y - b.y);
  spots.set(area, l); return l;
}
const days = new Map<string, Record<string, FarmObject>>();
export function litter(area: SharedArea, now: number): Record<string, FarmObject> {
  const day = dayIndexOf(now), at = `${area}:${day}`; let m = days.get(at); if (m) return m;
  const [n, kinds] = LITTER[area] ?? [0, []], salt = area.length * 31 + area.charCodeAt(0), took: Pt[] = []; m = {};
  if (n) for (const p of open(area).map((c) => ({ ...c, h: hash(c.x, c.y, day, salt) })).sort((a, b) => a.h - b.h)) {
    if (took.length >= n) break; if (took.some((q) => Math.abs(q.x - p.x) < 3 && Math.abs(q.y - p.y) < 3)) continue; took.push(p);
    const id = `${area}:${day}:${p.x},${p.y}`; m[id] = { id, kind: kinds[Math.floor(hash(p.x, p.y, day, salt + 1) * kinds.length)], x: p.x, y: p.y, rot: 0 };
  }
  if (days.size > 60) days.clear(); days.set(at, m); return m;
}
/** Alles, was für eine Person gerade in einem Gebiet steht. Gefälltes bleibt als Stumpf auf der Karte. */
export function areaObjects(area: SharedArea, cut: Cut, now: number): Record<string, FarmObject> {
  return { ...MAPS[area], ...(area === 'village' && traderOn(dayIndexOf(now)) ? { [CART.id]: CART } : {}), ...Object.fromEntries(Object.entries(litter(area, now)).filter(([id]) => !(id in cut))) };
}
/** Was man in einem Gebiet unter dieser Kennung hacken kann. */
export function chopAt(area: SharedArea, id: string, now: number): { o: FarmObject; def: WildDef; wild: boolean } | null {
  const o = MAPS[area][id], l = litter(area, now)[id]; if (l) return { o: l, def: wildDef(l.kind as WildKind), wild: true };
  const def = o && chopDef(o.kind); return def ? { o, def, wild: false } : null;
}
