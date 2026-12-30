import { boxKey } from './house';
import { key, type FarmState } from './state';
import { fits, isGround, occupancy, put, tillable, } from './map';
import { festAt } from './fests';
import { isLoose, isPath, objectDef, type FarmObject, type ObjectKind } from './objects';
import type { Paintwork } from './paint';
import type { Pt } from './path';
import { isFixed, isWild } from './wild';
import { chestEmpty } from './bag';
import { stallLevel } from './animals';

/** Umbau der Farm in einem Rutsch. Gilt ganz oder gar nicht. */
export interface Design { /** Neu aufstellen, zuerst aus dem Lager, sonst gekauft */ add: { kind: ObjectKind; x: number; y: number; rot: number; look?: Paintwork | null }[]; move: { id: string; x: number; y: number; rot: number }[]; /** Einlagern */ stow: string[]; /** Beete samt Pflanzen versetzen */ plots: { x: number; y: number; tx: number; ty: number }[]; /** Neu streichen, kostet nichts. `null` heißt Farbe ab Werk */ paint: { id: string; look: Paintwork | null }[] }
export const NO_DESIGN: Design = { add: [], move: [], stow: [], plots: [], paint: [] };
export const MAX_DESIGN = 400;
/** Linie von Hand, gefüllte Fläche (bei Zäunen nur der Rand) oder einzeln */
export type Brush = 'one' | 'row' | 'area';
type Ground = Pick<FarmState, 'objects' | 'plots'>;

/** Passt der Umbau auf die Farm? Alles, was sich bewegt, macht zuerst seinen alten Platz frei. */
export function designFits(s: Ground, d: Design): boolean {
  const gone = new Set([...d.stow, ...d.move.map((m) => m.id)]), objects = Object.fromEntries(Object.entries(s.objects).filter(([id]) => !gone.has(id))), occ = occupancy(objects), plots = { ...s.plots };
  for (const p of d.plots) delete plots[key(p.x, p.y)];
  const fresh = [...d.move.map((m) => ({ ...s.objects[m.id], ...m })), ...d.add.map((a) => ({ ...a, id: '' }))], lay = (l: FarmObject[]) => l.every((o) => fits(occ, plots, o) && (put(occ, o), true));
  // Zuerst der Boden, dann Beete und Dinge
  if (!lay(fresh.filter((o) => isGround(o.kind)))) return false;
  for (const p of d.plots) { const k = key(p.tx, p.ty); if (plots[k] || !tillable(occ, p.tx, p.ty)) return false; plots[k] = s.plots[key(p.x, p.y)]; }
  if (!lay(fresh.filter((o) => !isGround(o.kind)))) return false;
  // Unter Brücken und Seerosen muss das Wasser bleiben
  return ![...gone].some((id) => s.objects[id]?.kind === 'water') || Object.values(objects).every((o) => objectDef(o.kind).category !== 'wet' || occ.ground.get(key(o.x, o.y))?.kind === 'water');
}
/** Kann man das einlagern? Gebäude, Grenzsteine, bewohnte oder ausgebaute Ställe und laufende Betriebe bleiben stehen. */
export const canStow = (s: FarmState, o: FarmObject) => (objectDef(o.kind).category !== 'building' || isLoose(o.kind)) && !isFixed(o.kind) && !stallLevel(o) && !(o.id in s.player.life.trees) && !(o.id in s.player.life.sites) && chestEmpty(s, o.id) && !Object.values(s.animals).some((a) => a.home === o.id) && !Object.values(s.jobs).some((j) => j.at === o.id);

/** Kacheln zwischen zwei Punkten, ohne Lücken über Eck, damit Zäune geschlossen bleiben. */
export function lineCells(a: Pt, b: Pt): Pt[] {
  const out: Pt[] = [], dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y), sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y); let { x, y } = a, i = 0, j = 0;
  while (i < dx || j < dy) { if ((i + 0.5) * dy < (j + 0.5) * dx) { x += sx; i++; } else { y += sy; j++; } out.push({ x, y }); }
  return out;
}
export function areaCells(a: Pt, b: Pt, rim: boolean): Pt[] {
  const [x0, x1] = [Math.min(a.x, b.x), Math.max(a.x, b.x)], [y0, y1] = [Math.min(a.y, b.y), Math.max(a.y, b.y)], out: Pt[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!rim || x === x0 || x === x1 || y === y0 || y === y1) out.push({ x, y });
  return out;
}
export interface Plan { design: Design; /** Aus dem Lager genommen */ stock: number; coins: number; gems: number; marks: number; /** Warum nicht alles geht */ why: string | null }
/** Belegt die Kacheln mit einer Sorte. Was nicht passt, wird ausgelassen. Wege ersetzen Wege, Zäune ersetzen Zäune, Boden ersetzt Boden, das Alte kommt ins Lager. `lawn` räumt den Boden nur ab. */
export function planCells(s: FarmState, kind: ObjectKind, rot: number, cells: Pt[], now: number): Plan {
  const d = objectDef(kind), occ = occupancy(s.objects), p = s.player, design: Design = { ...NO_DESIGN, add: [], stow: [] }, seen = new Set<string>();
  const out: Plan = { design, stock: 0, coins: 0, gems: 0, marks: 0, why: null }; let box = s.inventory[boxKey(kind)] ?? 0, count = d.max ? Object.values(s.objects).filter((o) => o.kind === kind).length : 0;
  const buyable = !d.made && d.category !== 'building' && (!d.fest || festAt(now)?.season === d.fest);
  for (const c of cells) {
    const k = key(c.x, c.y), ground = isGround(kind), layer = ground ? occ.ground : occ, old = layer.get(k); if (seen.has(k)) continue; seen.add(k);
    if (design.add.length + design.stow.length >= MAX_DESIGN - 1) { out.why = 'Mehr geht nicht auf einmal.'; break; }
    if (kind === 'lawn') { if (!old) continue; if (old.kind === 'water' && occ.has(k)) { out.why = 'Nimm zuerst weg, was im Wasser steht.'; continue; } design.stow.push(old.id); layer.delete(k); continue; }
    const swap = !!old && old.kind !== kind && (ground ? old.kind !== 'water' : isPath(kind) ? isPath(old.kind) : d.category === 'fence' && objectDef(old.kind).category === 'fence');
    if (old?.kind === kind) continue;
    if (swap) layer.delete(k);
    if (!fits(occ, s.plots, { kind, ...c, rot })) { if (swap) layer.set(k, old); out.why ??= s.plots[k] && !occ.has(k) && !ground ? 'Hier ist ein Beet. Nimm es zuerst mit der Sichel weg.' : occ.has(k) && isWild(occ.get(k)!.kind) ? 'Hier wuchert es noch. Räum die Stelle zuerst frei.' : d.category === 'wet' && !occ.has(k) ? 'Das gehört ins Wasser.' : 'Hier ist kein Platz.'; continue; }
    if (d.max && count >= d.max) { out.why = `Mehr davon passt nicht auf deine Farm (höchstens ${d.max}).`; break; }
    if (box > 0) { box--; out.stock++; }
    else {
      if (!buyable) { out.why = 'Davon ist nichts mehr im Lager.'; break; }
      if (p.coins < out.coins + (d.price ?? 0) || p.gems < out.gems + (d.gems ?? 0) || p.life.marks < out.marks + (d.marks ?? 0)) { out.why = d.marks ? 'Dafür reichen deine Festmarken nicht.' : d.gems ? 'Dafür reichen deine Sonnentaler nicht.' : 'Dafür reichen deine Münzen nicht.'; break; }
      out.coins += d.price ?? 0; out.gems += d.gems ?? 0; out.marks += d.marks ?? 0;
    }
    if (swap) design.stow.push(old.id); const o = { kind, ...c, rot: rot % (d.rots ?? 1) }; design.add.push(o); put(occ, { ...o, id: '' }); count++;
  }
  return out;
}
/** Alles, was mit mindestens einer Kachel im Rahmen liegt. */
export function pickArea(s: Ground, a: Pt, b: Pt): { ids: string[]; plots: string[] } {
  const occ = occupancy(s.objects), ids = new Set<string>(), plots: string[] = [];
  for (const { x, y } of areaCells(a, b, false)) { const k = key(x, y), o = occ.get(k); const g = occ.ground.get(k); if (g && g.kind !== 'soil_earth') ids.add(g.id); if (o && !isFixed(o.kind)) ids.add(o.id); if (s.plots[k]) plots.push(k); }
  return { ids: [...ids], plots };
}
/** Verschiebt eine Auswahl um `dx`, `dy`. */
export const shift = (s: Ground, sel: { ids: string[]; plots: string[] }, dx: number, dy: number): Design => ({
  ...NO_DESIGN, move: sel.ids.flatMap((id) => { const o = s.objects[id]; return o ? [{ id, x: o.x + dx, y: o.y + dy, rot: o.rot }] : []; }),
  plots: sel.plots.flatMap((k) => { const p = s.plots[k]; return p ? [{ x: p.x, y: p.y, tx: p.x + dx, ty: p.y + dy }] : []; }),
});
/** Umkehrung eines Umbaus. Gekauftes kommt dabei ins Lager, von dort lässt es sich ohne neue Kosten wieder aufstellen. `made` sind die IDs der neu aufgestellten Dinge. */
export const undoDesign = (before: Ground, d: Design, made: string[]): Design => ({
  add: d.stow.flatMap((id) => { const o = before.objects[id]; return o ? [{ kind: o.kind, x: o.x, y: o.y, rot: o.rot, ...(o.look ? { look: o.look } : {}) }] : []; }),
  paint: d.paint.flatMap(({ id }) => { const o = before.objects[id]; return o ? [{ id, look: o.look ?? null }] : []; }),
  move: d.move.flatMap(({ id }) => { const o = before.objects[id]; return o ? [{ id, x: o.x, y: o.y, rot: o.rot }] : []; }),
  stow: made, plots: d.plots.map((p) => ({ x: p.tx, y: p.ty, tx: p.x, ty: p.y })),
});
