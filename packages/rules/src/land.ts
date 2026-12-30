import { DECOR, FARM, FORAGE, FORAGE_AREAS, GATES, GREENHOUSE, HOUSES, LAND_RECT, PROPS, TERRAIN, WORLD_H, WORLD_W, type House, type Season, type Tool, type Water, isPath } from '@fc/content';
import { done, flag, hash, key, nextSeason, seasonOf } from './core';
import type { SaveState } from './save';

/** Alles, was auf der Außenkarte steht und wächst. Reine Abfragen, gleich auf Server und Client. */
export const ground = (x: number, y: number) => TERRAIN[y]?.[x] ?? '#';
const inside = (r: readonly number[], x: number, y: number) => x >= r[0]! && y >= r[1]! && x <= r[2]! && y <= r[3]!;
export const houseAt = (x: number, y: number): House | undefined => HOUSES.find((h) => x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h);
export const houseStands = (s: SaveState, h: House) => (h.farm ? (s.farm.buildings[h.farm] ?? 0) > 0 : !h.after || done(s, h.after));

export function gateOpen(s: SaveState, id: string): boolean {
  switch (id) {
    case 'bruecke': return done(s, 'bruecke');
    case 'hecke': return flag(s, 'hecke') || Object.keys(s.world.elves).length >= 5;
    default: return flag(s, id);
  }
}
export const frozen = (s: SaveState) => seasonOf(s) === 'winter';
/** Name der Sperre auf dieser Kachel, falls sie den Weg versperrt */
export function gateAt(s: SaveState, x: number, y: number) { const g = GATES.find((q) => inside(q.rect, x, y)); return g && !gateOpen(s, g.id) ? g : undefined; }

export interface Decor { tool?: Tool; /** nötige Werkzeugstufe */ tier: number; hits: number; energy: number; drops: [item: string, min: number, max: number][]; solid: boolean; /** Tage bis es außerhalb der Farm nachwächst, 0 = bleibt weg */ back: number; farmBack?: number; tree?: boolean }
const tree = (o: Partial<Decor> = {}): Decor => ({ tool: 'axt', tier: 0, hits: 6, energy: 10, drops: [['holz', 8, 12]], solid: true, back: 14, tree: true, ...o });
export const DECOR_INFO: Record<string, Decor> = {
  e: tree(), b: tree(), n: tree({ drops: [['holz', 8, 12], ['harz', 0, 1]] }), k: tree(), p: tree({ drops: [['holz', 5, 8], ['kokosnuss', 0, 2]] }),
  s: { tool: 'spitzhacke', tier: 0, hits: 1, energy: 2, drops: [['stein', 1, 3]], solid: true, back: 7 }, S: { tool: 'spitzhacke', tier: 2, hits: 5, energy: 12, drops: [['stein', 14, 22], ['kohle', 0, 2]], solid: true, back: 21 }, l: { tool: 'axt', tier: 1, hits: 5, energy: 10, drops: [['hartholz', 2, 3]], solid: true, back: 7 }, L: { tool: 'axt', tier: 2, hits: 6, energy: 14, drops: [['hartholz', 6, 9]], solid: true, back: 14 },
  z: { tier: 0, hits: 1, energy: 1, drops: [['holz', 1, 1]], solid: false, back: 3 }, a: { tool: 'axt', tier: 0, hits: 2, energy: 3, drops: [['holz', 2, 4]], solid: true, back: 5 }, c: { tool: 'sense', tier: 0, hits: 1, energy: 1, drops: [['faser', 1, 3]], solid: false, back: 4 }, G: { tool: 'sense', tier: 0, hits: 1, energy: 0, drops: [['heu', 1, 1]], solid: false, back: 6, farmBack: 9 },
  u: { tier: 9, hits: 0, energy: 0, drops: [], solid: true, back: 0 }, i: { tier: 0, hits: 1, energy: 1, drops: [['brombeere', 1, 3]], solid: true, back: 4 }, h: { tier: 0, hits: 1, energy: 1, drops: [['haselnuss', 1, 3]], solid: true, back: 7 },
};
/** Auch der Weg über den Hof ist Erde, die man hacken darf: Er sieht genauso aus. */
export const onFarm = (x: number, y: number) => x >= FARM.x && y >= FARM.y && x < FARM.x + FARM.w && y < FARM.y + FARM.h && 'fe.'.includes(ground(x, y));
/** Bewuchs auf dieser Kachel oder leer. Nachwachsendes erscheint nach seiner Frist wieder. */
export function decorAt(s: SaveState, x: number, y: number): string {
  const d = DECOR[y]?.[x] ?? ' '; if (d === ' ') return d;
  const cut = s.world.cut[key(x, y)]; if (cut === undefined) return d;
  const i = DECOR_INFO[d]; if (!i) return d; const back = onFarm(x, y) ? i.farmBack ?? 0 : i.back;
  return back && s.clock.dayIndex - cut >= back && !(onFarm(x, y) && (s.farm.tiles[key(x, y)] || s.farm.things[key(x, y)])) ? d : ' ';
}
export const berriesOn = (d: string, season: Season) => (d === 'i' && (season === 'sommer' || season === 'herbst')) || (d === 'h' && season === 'herbst');
export const landLocked = (s: SaveState, x: number, y: number) => (Object.keys(LAND_RECT) as (keyof typeof LAND_RECT)[]).find((id) => !s.farm.land.includes(id) && inside(LAND_RECT[id], x, y));
/** Der Mineneingang ist drei Reihen hoch gemalt. Fels ist die ganze Front, hinein geht es durch die vier Felder in der Mitte. */
const front = (p: { use?: string; x: number; y: number }, x: number, y: number, half: number) => p.use === 'mine' && y <= p.y && y > p.y - 3 && x >= p.x - half && x < p.x + half;
const MINE = PROPS.find((p) => p.use === 'mine')!;
const stands = (s: SaveState, p: (typeof PROPS)[number]) => (!p.after || done(s, p.after)) && !(p.before && done(s, p.before));
/** Was man an dieser Stelle benutzen kann: Brunnen, Stände, Briefkasten, Mineneingang */
export const propAt = (s: SaveState, x: number, y: number) => PROPS.find((p) => { if (!p.use || !stands(s, p)) return false; const n = p.solid || 1, a = p.x - Math.floor(n / 2); return front(p, x, y, 2) || (y === p.y && x >= a && x < a + n); });
/** Türen sind höher als eine Kachel. Ein Klick auf den oberen Teil meint das Feld, vor dem man stehen kann. */
export function doorstep(s: SaveState, x: number, y: number): [number, number] { if (front(MINE, x, y, 2)) return [x, MINE.y]; const h = HOUSES.find((q) => x === q.x + q.door && y === q.y + q.h - 2 && houseStands(s, q)); return h ? [x, y + 1] : [x, y]; }
const propHere = (s: SaveState, x: number, y: number) => front(MINE, x, y, 3) || PROPS.some((p) => (!p.after || done(s, p.after)) && p.solid && y === p.y && x >= p.x - Math.floor(p.solid / 2) && x < p.x - Math.floor(p.solid / 2) + p.solid);

/** Darf man hier graben, pflanzen und aufstellen? */
export function farmable(s: SaveState, x: number, y: number) { return onFarm(x, y) && !landLocked(s, x, y) && !houseAt(x, y) && !propHere(s, x, y) && decorAt(s, x, y) === ' ' && !HOUSES.some((h) => x === h.x + h.door && y === h.y + h.h); }
export const inBeds = (x: number, y: number) => x >= GREENHOUSE.x && y >= GREENHOUSE.y && x < GREENHOUSE.x + GREENHOUSE.w && y < GREENHOUSE.y + GREENHOUSE.h;
export const isWater = (x: number, y: number) => '~a'.includes(ground(x, y));
/** Über Wege und durch offene Tore kann man gehen */
const flat = (t: { k: string; n?: number | undefined }) => isPath(t.k) || (t.k === 'gartentor' && !!t.n);
/** Kann man hier nicht gehen? */
export function blocked(s: SaveState, x: number, y: number): boolean {
  const g = ground(x, y); if (g === '#' || g === '^' || g === '~') return true;
  const gate = gateAt(s, x, y), ice = frozen(s); if (g === 'a') return !ice; if (gate && !(gate.id === 'bruecke' && (ice || g !== '='))) return true;
  const h = houseAt(x, y); if (h && houseStands(s, h)) return true; if (propHere(s, x, y)) return true;
  const d = decorAt(s, x, y); if (d !== ' ' && DECOR_INFO[d]?.solid) return true;
  const t = s.farm.things[key(x, y)]; if (t && !flat(t) && t.k !== 'zapfhahn') return true;
  const c = s.farm.tiles[key(x, y)]?.crop; return c?.id === 'hopfen' || c?.id === 'traube' || c?.id === 'erbse';
}
export function waterKind(x: number, y: number): Water | null {
  const g = ground(x, y); if (g !== '~' && g !== 'a') return null;
  if (g === 'a') return x >= 168 && y < 44 ? 'moor' : x > 180 && y > 40 ? 'see' : 'fluss';
  return x > 200 ? 'insel' : x >= 104 && x <= 162 ? 'hafen' : 'strand';
}

export interface Forage { x: number; y: number; id: string; area: string }
/** Wilde Funde eines Tages. Der Hain ist der Welt eine Jahreszeit voraus. */
export function forageOf(s: SaveState): Forage[] {
  const day = s.clock.dayIndex, season = seasonOf(s), out: Forage[] = [], storm = s.clock.weather === 'gewitter';
  Object.entries(FORAGE_AREAS).forEach(([area, r], a) => {
    const list = FORAGE[area]![area === 'hain' ? nextSeason(season) : season], many = { wald: 12, wiese: 8, strand: 8, berge: 7, moor: 7, hain: 6, insel: 4 }[area] ?? 5;
    // Funde bleiben bis zu drei Tage liegen: Jeder dritte Teil erneuert sich täglich.
    for (let i = 0; i < many * 6 && out.filter((o) => o.area === area).length < many; i++) { const born = Math.floor((day + (i % 3)) / 3), x = r[0]! + Math.floor(hash(born, a, i, 1) * (r[2]! - r[0]! + 1)), y = r[1]! + Math.floor(hash(born, a, i, 2) * (r[3]! - r[1]! + 1)); if ('#^~a.='.includes(ground(x, y)) || (DECOR[y]?.[x] ?? ' ') !== ' ' || houseAt(x, y) || out.some((o) => o.x === x && o.y === y)) continue; out.push({ x, y, area, id: storm && area === 'strand' && i % 2 ? 'bernstein' : list[Math.floor(hash(born, a, i, 3) * list.length)]! }); }
  });
  // Goldkörner nach Regen am Fluss
  if (s.clock.weather === 'regen') for (let i = 0; i < 3; i++) { const y = 60 + Math.floor(hash(day, i, 9) * 38); for (let x = 176; x > 150; x--) if (ground(x, y) === 'a' && 'fe'.includes(ground(x - 1, y)) && decorAt(s, x - 1, y) === ' ') { out.push({ x: x - 1, y, id: 'goldkorn', area: 'fluss' }); break; } }
  return out.filter((o) => !s.world.taken.includes(key(o.x, o.y)));
}
export { WORLD_H, WORLD_W };
