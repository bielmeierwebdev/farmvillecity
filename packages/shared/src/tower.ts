import { hash } from './config';
import type { ItemId } from './goods';
import { canPlace, occupancy, terrainAt } from './map';
import { isWild } from './wild';
import { footprint, type FarmObject } from './objects';
import type { FarmState } from './state';
import type { Pt } from './path';
import { dayIndexOf, gameTime, weatherOf } from './time';

/** Die alte Sternwarte auf dem Hof. Mit Quirin Blitz wird sie Schritt für Schritt wieder aufgebaut. */
export interface TowerStep { title: string; text: string; /** Was Quirin dazu sagt */ say: string; coins: number; items: Partial<Record<ItemId, number>>; /** So viele Herzen braucht es bei Quirin */ hearts: number; reward: string }
export const TOWER: TowerStep[] = [
  { title: 'Schutt wegräumen', text: 'Efeu, Balken und zwei Generationen Vogelnester. Darunter steckt ein Turm.', say: 'Siehst du das Zahnrad da? Das ist kein Müll, das ist ein Hinweis! Hier oben habe ich mit zwanzig meinen Kometen gefunden!', coins: 200, items: { wood: 20, stone: 20 }, hearts: 0, reward: 'Quirin richtet sich eine Ecke ein und schaut öfter vorbei.' },
  { title: 'Mauern hochziehen', text: 'Der Turm bekommt wieder gerade Wände und eine Tür, die schließt.', say: 'Drei Grad schief, wie auf dem Plan! Der Turm muss schief sein. Sonst sieht man den Mond nicht. Vertrau mir, ich habe es ausgerechnet. Zweimal. Mit zwei Ergebnissen.', coins: 1200, items: { stone: 90, wood: 50, ore: 6 }, hearts: 1, reward: 'Die frische Luft auf dem Turm gibt dir 10 Ausdauer dazu.' },
  { title: 'Kuppel aufsetzen', text: 'Ein Dach aus Holz und Silber, das sich drehen lässt.', say: 'Sie dreht sich! Sie dreht sich in die falsche Richtung, aber SIE DREHT SICH!', coins: 3000, items: { wood: 90, silver: 6, cloth: 2 }, hearts: 2, reward: 'Noch einmal 10 Ausdauer, und unter der Kuppel zieht jemand Kleines ein.' },
  { title: 'Fernrohr einbauen', text: 'Die Linse fehlt noch. Amethyst für die Farben, Sternenstein für die Ferne.', say: 'Schau durch. Nein, andersherum. So. Und jetzt sag nichts. Der kleine Stern da links, der so hüpft: Den hat Wilma immer ihren genannt.', coins: 6000, items: { amethyst: 5, starstone: 2, ore: 15 }, hearts: 4, reward: '20 Ausdauer dazu, und jede Nacht wartet eine Sternschnuppe.' },
];
export const TOWER_VIGOR = [0, 10, 10, 20];
/** Nächte, bis ein Abschnitt fertig ist */
export const TOWER_DAYS = 1;
export const canGaze = (now: number) => { const { clock } = gameTime(now); return clock >= 19 || clock < 2; };
export interface Star { text: string; item?: ItemId; qty?: number; coins?: number; gems?: number; energy?: number }
/** Was die Sternschnuppe heute bringt. Steht für jede Nacht fest. */
export function starOf(now: number, seed: number): Star {
  const night = dayIndexOf(now - 3 * 120_000), r = hash(night, seed, 611);
  if (r < 0.08) return { text: 'Etwas fällt vom Himmel und landet zischend im Gras: ein Sternenstein!', item: 'starstone', qty: 1 };
  if (r < 0.25) return { text: 'Eine Sternschnuppe mit langem Schweif. Im Gras glitzert Silber.', item: 'silver', qty: 2 };
  if (r < 0.4) return { text: 'Ein warmer Schimmer bleibt in deiner Hand zurück.', gems: 1 };
  if (r < 0.7) return { text: 'Du zählst elf Sternschnuppen und verschenkst zehn Wünsche. Der elfte klimpert.', coins: 120 + Math.floor(r * 300) };
  return { text: 'Du schaust so lange hinauf, bis alle Müdigkeit davongeflogen ist.', energy: 80 };
}
export const forecast = (now: number) => weatherOf(dayIndexOf(now - 3 * 120_000) + 1);
/** Freier Platz für die Ruine, möglichst weit oben rechts. Wildwuchs zählt als frei. */
export function towerSite(s: Pick<FarmState, 'objects' | 'plots'>): Pt | null {
  const objects: Record<string, FarmObject> = Object.fromEntries(Object.entries(s.objects).filter(([, o]) => !isWild(o.kind))), land = occupancy(s.objects).land, [w, h] = footprint('observatory', 0), cells: (Pt & { d: number })[] = [];
  for (let x = 4; x < 38; x++) for (let y = 4; y < 27; y++) cells.push({ x, y, d: Math.hypot(x - 26, y - 6) });
  for (const p of cells.sort((a, b) => a.d - b.d)) {
    if (!canPlace({ objects, plots: s.plots }, 'observatory', p.x, p.y, 0)) continue;
    let ok = true; for (let i = -1; i <= w && ok; i++) for (let j = -1; j <= h; j++) if (terrainAt(p.x + i, p.y + j, 'farm', land) !== 'grass' || s.plots[`${p.x + i},${p.y + j}`] || Object.values(objects).some((o) => { const [a, b] = footprint(o.kind, o.rot); return o.kind !== 'soil_earth' && p.x + i >= o.x && p.x + i < o.x + a && p.y + j >= o.y && p.y + j < o.y + b; })) { ok = false; break; }
    if (ok) return { x: p.x, y: p.y };
  }
  return null;
}
