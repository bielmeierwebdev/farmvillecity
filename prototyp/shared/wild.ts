import { hash } from './config';
import { landOf } from './estate';
import type { ItemId } from './goods';
import { FIELD, occupancy, put, terrainAt } from './map';
import { footprint, isPath, objectDef, type FarmObject, type ObjectKind } from './objects';
import { key, type FarmState, type Patch } from './state';
import { dayIndexOf } from './time';
import type { ToolId } from './tools';

/** Was auf verwilderten Ecken liegt: womit es weggeht und was es bringt. */
export interface WildDef { verb: string; tool: ToolId; /** ab dieser Werkzeugstufe */ tier: number; /** Schläge mit dem einfachsten passenden Werkzeug */ hits: number; items: [item: ItemId, lo: number, hi: number][] }
export const WILDS = {
  tallgrass: { verb: 'Gras mähen', tool: 'sickle', tier: 1, hits: 1, items: [['feed', 1, 1]] },
  wild_oak: { verb: 'Fällen', tool: 'axe', tier: 1, hits: 5, items: [['wood', 3, 4]] }, wild_pine: { verb: 'Fällen', tool: 'axe', tier: 1, hits: 5, items: [['wood', 3, 4]] }, wild_birch: { verb: 'Fällen', tool: 'axe', tier: 1, hits: 5, items: [['wood', 2, 3]] },
  wild_rock: { verb: 'Zerschlagen', tool: 'pick', tier: 1, hits: 4, items: [['stone', 2, 3]] },
  weeds: { verb: 'Unkraut mähen', tool: 'sickle', tier: 1, hits: 1, items: [['feed', 1, 2]] },
  bramble: { verb: 'Dornen schneiden', tool: 'sickle', tier: 1, hits: 2, items: [['berry', 1, 2]] },
  twigs: { verb: 'Äste zerhacken', tool: 'axe', tier: 1, hits: 1, items: [['wood', 1, 2]] },
  old_stump: { verb: 'Baumstumpf ausgraben', tool: 'axe', tier: 1, hits: 3, items: [['wood', 2, 4]] },
  trunk: { verb: 'Stamm zersägen', tool: 'axe', tier: 2, hits: 4, items: [['wood', 6, 9]] },
  rubble: { verb: 'Geröll wegräumen', tool: 'pick', tier: 1, hits: 2, items: [['stone', 1, 2]] },
  crag: { verb: 'Felsen zerschlagen', tool: 'pick', tier: 2, hits: 4, items: [['stone', 6, 9], ['ore', 1, 2]] },
  meteorite: { verb: 'Meteorit zerlegen', tool: 'pick', tier: 1, hits: 8, items: [['meteor', 2, 3], ['geode', 1, 2], ['ore', 3, 5]] },
  giant_pumpkin: { verb: 'Riesenkürbis zerteilen', tool: 'axe', tier: 1, hits: 6, items: [['pumpkin', 15, 21]] }, giant_melon: { verb: 'Riesenmelone zerteilen', tool: 'axe', tier: 1, hits: 6, items: [['melon', 15, 21]] }, giant_kale: { verb: 'Riesenkohl zerteilen', tool: 'axe', tier: 1, hits: 6, items: [['kale', 15, 21]] },
} satisfies Partial<Record<ObjectKind, WildDef>>;
export type WildKind = keyof typeof WILDS;
export const isWild = (k: ObjectKind): k is WildKind => k in WILDS;
/** Wildes sieht aus wie sein gepflanztes Gegenstück, lässt sich aber nicht einlagern oder verkaufen. */
export const TWIN: Partial<Record<ObjectKind, ObjectKind>> = { wild_oak: 'oak', wild_pine: 'pine', wild_birch: 'birch', wild_rock: 'rock' };
/** So breit mäht schon die einfachste Sichel im hohen Gras. */
export const SWATH = 3;
export const wildDef = (k: WildKind): WildDef => WILDS[k];
/** Gehört nicht zum Gestalten: Grenzsteine und Wildwuchs lassen sich weder verschieben noch einlagern. */
export const isFixed = (k: ObjectKind) => k === 'marker' || isWild(k);

/** Weiches Rauschen zwischen 0 und 1, damit Gestrüpp in Gruppen wächst. */
function patchy(x: number, y: number): number {
  const N = 5, gx = Math.floor(x / N), gy = Math.floor(y / N), s = (t: number) => t * t * (3 - 2 * t), u = s(x / N - gx), v = s(y / N - gy), c = (a: number, b: number) => hash(gx + a, gy + b, 407);
  return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v;
}
const MIX: [WildKind, number][] = [['weeds', 0.4], ['twigs', 0.16], ['rubble', 0.16], ['bramble', 0.12], ['old_stump', 0.1], ['trunk', 0.03], ['crag', 0.03]];
const MOST = [55, 45];
/** Feste Ecken der Farm, in denen jeden Morgen etwas nachwächst. `most` ist die Obergrenze, `daily` der Zuwachs je Tag. */
export interface Zone { name: string; x: number; y: number; w: number; h: number; kinds: WildKind[]; most: number; daily: number }
export const ZONES: Zone[] = [
  { name: 'Feld', ...FIELD, kinds: ['tallgrass', 'tallgrass', 'tallgrass', 'tallgrass', 'weeds', 'weeds', 'twigs', 'twigs', 'rubble', 'wild_rock', 'wild_rock', 'old_stump', 'wild_oak', 'wild_birch'], most: 190, daily: 14 },
  { name: 'Wäldchen', x: 20, y: 3, w: 21, h: 5, kinds: ['wild_oak', 'wild_pine', 'wild_birch', 'wild_oak'], most: 20, daily: 4 },
  { name: 'Steinecke', x: 3, y: 3, w: 6, h: 6, kinds: ['wild_rock', 'wild_rock', 'rubble'], most: 8, daily: 3 },
];
export const zoneAt = (x: number, y: number) => ZONES.find((z) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h);
/**
 * Was am Morgen in den Ecken nachgewachsen ist. Beim ersten Mal stehen sie gleich voll.
 * Neben Gebautem und Gepflanztem wächst nichts, wer eine Ecke bebaut, hat sie also für sich. Bäume und Steine stehen nie Ecke an Ecke, deshalb bleibt überall ein Weg.
 */
export function sprout(s: Pick<FarmState, 'objects' | 'plots' | 'player'>, now: number, newId: () => string): Patch | null {
  const day = dayIndexOf(now), last = s.player.life.grown; if (last >= day) return null;
  const occ = occupancy(s.objects), objects: Record<string, FarmObject> = {}, solid = (x: number, y: number) => { const o = occ.get(key(x, y)); return !!o && objectDef(o.kind).solid; };
  const near = (x: number, y: number, f: (a: number, b: number) => boolean) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (f(x + i, y + j)) return true; return false; };
  for (const z of ZONES) {
    const has = Object.values(s.objects).filter((o) => z.kinds.includes(o.kind as WildKind) && zoneAt(o.x, o.y) === z).length; let left = Math.min(z.most - has, last < 0 ? z.most : z.daily * (day - last));
    const cells: { x: number; y: number; h: number }[] = []; for (let x = z.x; x < z.x + z.w; x++) for (let y = z.y; y < z.y + z.h; y++) cells.push({ x, y, h: hash(x, y, day, 421) });
    for (const { x, y } of cells.sort((a, b) => a.h - b.h)) {
      if (left <= 0) break; if (terrainAt(x, y, 'farm', occ.land) !== 'grass' || occ.has(key(x, y))) continue;
      if (z.w === FIELD.w && occ.ground.get(key(x, y))?.kind !== 'soil_earth') continue;
      if (near(x, y, (a, b) => { const k = key(a, b), o = occ.get(k); return !!s.plots[k] || (occ.ground.has(k) && occ.ground.get(k)!.kind !== 'soil_earth') || (!!o && !isWild(o.kind)); })) continue;
      const kind = z.kinds[Math.floor(hash(x, y, day, 422) * z.kinds.length)]; if (objectDef(kind).solid && near(x, y, solid)) continue;
      const o: FarmObject = { id: newId(), kind, x, y, rot: 0 }; objects[o.id] = o; put(occ, o); left--;
    }
  }
  return { player: { ...s.player, life: { ...s.player.life, grown: day } }, objects };
}
/**
 * Lässt neues Land einmalig verwildern. `life.wild` zählt, wie viele Landstücke das schon hinter sich haben (1 = Grundstück).
 * Rund um alles, was jemand gebaut, gepflanzt oder umzäunt hat, bleibt Platz.
 */
export function overgrow(s: Pick<FarmState, 'objects' | 'plots' | 'player'>, newId: () => string): Patch | null {
  const land = landOf(s.objects), done = s.player.life.wild; if (done > land) return null;
  const occ = occupancy(s.objects), shut = new Set<string>(), grass = (x: number, y: number, n = land) => terrainAt(x, y, 'farm', n) === 'grass';
  const keep = (x: number, y: number, w: number, h: number, r: number) => { for (let i = -r; i < w + r; i++) for (let j = -r; j < h + r; j++) shut.add(key(x + i, y + j)); };
  for (const o of Object.values(s.objects)) { const [w, h] = footprint(o.kind, o.rot), c = objectDef(o.kind).category; if (o.kind !== 'marker') keep(o.x, o.y, w, h, isWild(o.kind) || c === 'plant' ? 0 : isPath(o.kind) || c === 'ground' || c === 'wet' ? 1 : 2); }
  for (const p of Object.values(s.plots)) keep(p.x, p.y, 1, 1, 2);
  // Nur was von der Einfahrt aus zu erreichen ist, ohne durch einen Zaun zu gehen
  const seen = new Set([key(13, 28)]), todo = [{ x: 13, y: 28 }];
  for (const p of todo) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + a, y = p.y + b, k = key(x, y), o = occ.get(k); if (!seen.has(k) && grass(x, y) && !(o && objectDef(o.kind).category === 'fence')) { seen.add(k); todo.push({ x, y }); } }
  const objects: Record<string, FarmObject> = {};
  for (let n = done; n <= land; n++) {
    let left = MOST[n ? 1 : 0];
    // Vom Rand nach innen, damit bei einer Obergrenze die Ecken gewinnen
    const cells = todo.filter(({ x, y }) => grass(x, y, n) && (!n || !grass(x, y, n - 1)) && Math.abs(x - 13) > 2).map((c) => ({ ...c, v: patchy(c.x, c.y) + (n ? 0.12 : c.x > 7 && c.x < 24 && c.y > 7 && c.y < 25 ? -0.2 : 0.05) })).sort((a, b) => b.v - a.v || a.x - b.x || a.y - b.y);
    for (const { x, y, v } of cells) {
      if (!left || v < 0.5) break; if (hash(x, y, 411) > 0.66) continue;
      let r = hash(x, y, 412), kind: WildKind = 'weeds'; for (const [k, p] of MIX) { kind = k; if ((r -= p) < 0) break; }
      const free = (k: WildKind) => { const [w, h] = footprint(k, 0); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const c = key(x + i, y + j); if (shut.has(c) || occ.has(c) || !seen.has(c) || !grass(x + i, y + j, n)) return false; } return true; };
      if (!free(kind)) { if (!free('weeds')) continue; kind = 'weeds'; }
      const o: FarmObject = { id: newId(), kind, x, y, rot: 0 }; objects[o.id] = o; put(occ, o); left--;
    }
  }
  return { player: { ...s.player, life: { ...s.player.life, wild: land + 1 } }, objects };
}
