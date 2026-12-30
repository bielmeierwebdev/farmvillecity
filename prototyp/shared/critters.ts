import { caveCode, caveOf, isStop } from './cave';
import { hash } from './config';
import type { ItemId } from './goods';
import type { MineLife } from './mine';
import type { Pt } from './path';

/** Freche Bewohner des Alten Stollens. Sie wollen spielen, das tut nur leider weh. */
export const CRITTERS = {
  gooey: { name: 'Glibberling', from: 2, hits: 2, bite: 8, speed: 1.5, sees: 5, text: 'Hüpft dir hinterher und klebt.', items: [['goo', 1, 2]] as [ItemId, number, number][], geode: 0.12 },
  flutter: { name: 'Flatterchen', from: 5, hits: 1, bite: 12, speed: 2.5, sees: 6, text: 'Saust im Zickzack um deinen Kopf.', items: [['glowcap', 0, 1], ['goo', 0, 1]] as [ItemId, number, number][], geode: 0.2 },
  pebble: { name: 'Kullerkiesel', from: 9, hits: 4, bite: 18, speed: 2, sees: 3, text: 'Tut so, als wäre er ein Stein. Bis du daneben stehst.', items: [['stone', 2, 4], ['ore', 0, 2]] as [ItemId, number, number][], geode: 0.45 },
} as const;
export type CritterKind = keyof typeof CRITTERS;
export interface Critter { id: string; kind: CritterKind; home: Pt }
/** So weit entfernen sie sich höchstens von ihrem Lieblingsplatz. */
export const ROAM = 7;
/** Wer auf dieser Ebene wohnt. Folgt wie die Höhle aus Tag und Ebene, vertriebene stehen in `got`. */
export function crittersOf(m: Pick<MineLife, 'day' | 'floor' | 'got'>): Critter[] {
  const { day, floor } = m; if (floor < 2 || isStop(floor)) return [];
  const c = caveOf(caveCode(day, floor)), used = new Set(c.objects.map((o) => `${o.x},${o.y}`)), kinds = (Object.keys(CRITTERS) as CritterKind[]).filter((k) => floor >= CRITTERS[k].from), out: Critter[] = [], got = new Set(m.got[floor] ?? []);
  const free = [...c.floor].filter((k) => !used.has(k)).map((k) => { const [x, y] = k.split(',').map(Number); return { x, y, h: hash(day, floor, x, y, 61) }; }).filter((p) => Math.hypot(p.x - c.start.x, p.y - c.start.y) > 5).sort((a, b) => a.h - b.h);
  const n = Math.min(5, 1 + Math.floor(floor / 5) + (hash(day, floor, 62) > 0.5 ? 1 : 0));
  for (const p of free) { if (out.length >= n) break; if (out.some((e) => Math.hypot(e.home.x - p.x, e.home.y - p.y) < 3)) continue; out.push({ id: `~${out.length}`, kind: kinds[Math.floor(hash(day, floor, out.length, 63) * kinds.length)], home: { x: p.x, y: p.y } }); }
  return out.filter((e) => !got.has(e.id));
}

// ---------- Knollensteine ----------
/** So viel nimmt Quirin fürs Knacken. */
export const CRACK_PRICE = 25;
/** Chance je zerschlagenem Stein, nach Tiefe und Glück */
export const geodeChance = (floor: number, luck: number, keen: boolean) => (0.03 + floor * 0.004) * (1 + luck * 0.4) * (keen ? 2 : 1);
export const INSIDE: [ItemId, number][] = [['quartz', 28], ['fossil_fern', 16], ['topaz', 16], ['jade', 13], ['fossil_fish', 11], ['amethyst', 7], ['opal', 5], ['dragon_tooth', 3], ['starstone', 1]];
export function crack(r: number): ItemId { let n = r * INSIDE.reduce((a, [, w]) => a + w, 0); for (const [i, w] of INSIDE) { n -= w; if (n < 0) return i; } return 'quartz'; }
