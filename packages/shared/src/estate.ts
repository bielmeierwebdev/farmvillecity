import { maxPlots } from './config';
import type { ItemId } from './goods';
import { objectDef, type FarmObject, type ObjectKind } from './objects';
import type { FarmState } from './state';

/** Bauvorhaben: Grundstück nach Osten erweitern und das Haus ausbauen. */
export interface PlanStep { title: string; text: string; coins: number; level: number; items: Partial<Record<ItemId, number>> }
export const LAND_PLAN: PlanStep[] = [
  { title: 'Ostwiese', text: 'Der Wald weicht zurück: 156 Kacheln mehr Platz und 6 weitere Felder.', coins: 500, level: 3, items: { wood: 12 } },
  { title: 'Hügelweide', text: 'Noch einmal 156 Kacheln und 6 weitere Felder.', coins: 2200, level: 7, items: { wood: 40, stone: 25 } },
  { title: 'Weites Land', text: 'Bis zum Hügelkamm im Osten, mit 6 weiteren Feldern.', coins: 7000, level: 12, items: { wood: 90, stone: 60 } },
  { title: 'Südhang', text: 'Jetzt geht es neben der Straße nach Süden: 180 Kacheln und 6 weitere Felder.', coins: 9000, level: 14, items: { wood: 110, stone: 80 } },
  { title: 'Bachwiesen', text: 'Noch einmal 180 Kacheln, wie gemacht für einen eigenen Bach, und 6 weitere Felder.', coins: 12000, level: 16, items: { wood: 130, stone: 100 } },
  { title: 'Sonnenaue', text: 'Deine Farm in voller Größe, mit 6 weiteren Feldern.', coins: 16000, level: 18, items: { wood: 150, stone: 120, ore: 20 } },
];
export const HOUSE_PLAN: PlanStep[] = [
  { title: 'Haus mit Veranda', text: 'Ein Anbau mit Veranda und 8 weitere Felder.', coins: 1200, level: 5, items: { wood: 30, stone: 20 } },
  { title: 'Gutshaus', text: 'Ein Turm, zwei Giebel und 8 weitere Felder.', coins: 5000, level: 10, items: { wood: 80, stone: 60, ore: 15 } },
];
export const HOUSES: ObjectKind[] = ['house', 'house2', 'house3'];
export const isHouse = (k: ObjectKind) => HOUSES.includes(k);
type Objects = Record<string, FarmObject>;
export const landOf = (o: Objects) => Object.values(o).filter((e) => e.kind === 'marker').length;
export const houseLevel = (o: Objects) => Math.max(0, ...Object.values(o).map((e) => HOUSES.indexOf(e.kind)));
export const fieldLimit = (level: number, o: Objects) => maxPlots(level) + landOf(o) * 6 + houseLevel(o) * 8;

/** Farmbewertung. Zählt nur Sichtbares, damit auch Besuch dasselbe Ergebnis sieht. */
export interface Rating { points: number; stars: number; next: number | null; parts: [name: string, points: number][] }
export const STARS = [0, 160, 380, 700, 1150];
export function rateFarm(s: Pick<FarmState, 'objects' | 'plots' | 'animals'>): Rating {
  const count = new Map<ObjectKind, number>(); for (const o of Object.values(s.objects)) count.set(o.kind, (count.get(o.kind) ?? 0) + 1);
  let green = 0, deco = 0, yard = 0, ways = 0;
  for (const [k, n] of count) {
    const c = objectDef(k).category, v = 8 + Math.min(10, n) * 2;
    if (c === 'plant' || (c === 'wet' && k !== 'bridge')) green += v; else if (c === 'decor' || k === 'bridge') deco += v + (objectDef(k).marks ? 12 : 0); else if (c === 'yard' && !objectDef(k).made) yard += n * 25; else if (c === 'path' || c === 'fence' || (c === 'ground' && k !== 'water')) ways += Math.min(20, Math.floor(n / 4));
  }
  const parts: [string, number][] = [['Pflanzen', green], ['Dekoration', deco], ['Wege, Zäune, Böden', ways], ['Hofgebäude', yard], ['Tiere', Object.keys(s.animals).length * 8], ['Felder', Object.keys(s.plots).length * 2], ['Haus und Land', landOf(s.objects) * 50 + houseLevel(s.objects) * 70]];
  const points = parts.reduce((a, p) => a + p[1], 0), stars = STARS.filter((e) => points >= e).length;
  return { points, stars, next: STARS[stars] ?? null, parts };
}
