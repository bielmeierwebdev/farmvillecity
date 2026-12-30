import { cropById, FARM, findItem, item, TOOL_AREA, treeById, isLaid, isPath, type Crop } from '@fc/content';
import { canSize, count, effort, emit, gainXp, give, isRain, key, lastOfSeason, need, nextSeason, note, power, rollQuality, seasonOf, see, setFlag, skill, slot, take, tire, unkey, useSlot, type Ctx } from './core';
import { berriesOn, blocked, DECOR_INFO, decorAt, farmable, forageOf, frozen, gateAt, ground, houseAt, inBeds, isWater, landLocked, onFarm } from './land';
import type { SaveState, Tile } from './save';

export type Spot = [number, number];
const G = 'g:';
export const tileKey = (x: number, y: number, green: boolean) => (green ? G : '') + key(x, y);
export const inGreen = (k: string) => k.startsWith(G);
/** Prüft Kacheln eines Werkzeugs gegen dessen Reichweite */
function area(c: Ctx, tool: 'hacke' | 'giesskanne' | 'sense', tiles: Spot[]) { const [l, b] = TOOL_AREA[c.s.player.tools[tool]] ?? [1, 1]; need(tiles.length > 0 && tiles.length <= l * b, 'Dafür ist dein Werkzeug zu klein.'); const xs = tiles.map((t) => t[0]), ys = tiles.map((t) => t[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1; need(Math.max(w, h) <= Math.max(l, b) && Math.min(w, h) <= Math.min(l, b), 'So weit reicht das nicht.'); }
export const usable = (s: SaveState, x: number, y: number, green: boolean) => (green ? s.world.done.includes('gewaechshaus') && inBeds(x, y) : farmable(s, x, y));
export const canTill = (s: SaveState, x: number, y: number, green: boolean) => usable(s, x, y, green) && !s.farm.tiles[tileKey(x, y, green)] && (green || !s.farm.things[key(x, y)]);

export function till(c: Ctx, tiles: Spot[], green: boolean) {
  area(c, 'hacke', tiles); const ok = tiles.filter(([x, y]) => canTill(c.s, x, y, green));
  if (!ok.length) { const [x, y] = tiles[0]!, zu = !green && landLocked(c.s, x, y); need(!zu, 'Dieser Teil der Farm gehört dir noch nicht. Adele verkauft ihn im Rathaus.'); need(false, 'Hier kann man nicht hacken.'); }
  tire(c, effort(c.s, 'landwirtschaft') * (1 + (ok.length - 1) * 0.25));
  const rain = !green && isRain(c.s.clock.weather);
  for (const [x, y] of ok) { c.s.farm.tiles[tileKey(x, y, green)] = { w: rain }; if (!green && c.random() < 0.035) give(c, 'ton'); }
  gainXp(c, 'landwirtschaft', ok.length);
}
export function untill(c: Ctx, x: number, y: number, green: boolean) { const k = tileKey(x, y, green), t = c.s.farm.tiles[k]; need(t, 'Hier ist kein Beet.'); delete c.s.farm.tiles[k]; }
export function water(c: Ctx, tiles: Spot[], green: boolean) {
  area(c, 'giesskanne', tiles); need(c.s.player.water > 0, 'Die Gießkanne ist leer. Füll sie am Brunnen auf.');
  const dry = tiles.map(([x, y]) => c.s.farm.tiles[tileKey(x, y, green)]).filter((t): t is Tile => !!t && !t.w).slice(0, c.s.player.water); need(dry.length, 'Hier gibt es nichts zu gießen.');
  tire(c, effort(c.s, 'landwirtschaft', 1.6) * (1 + (dry.length - 1) * 0.2)); for (const t of dry) t.w = true; c.s.player.water -= dry.length; count(c, 'gegossen', dry.length);
}
export function refill(c: Ctx) { c.s.player.water = canSize(c.s); }
export function plant(c: Ctx, tiles: Spot[], i: number, green: boolean) {
  const st = slot(c, i), crop = cropById.get(st.id.replace(/^saat-/, '')); need(st.id.startsWith('saat-') && crop, 'Das ist kein Saatgut.');
  need(green || crop.seasons.includes(seasonOf(c.s)), `${crop.name} wächst nicht zu dieser Jahreszeit.`); let n = 0;
  for (const [x, y] of tiles.slice(0, 15)) { const t = c.s.farm.tiles[tileKey(x, y, green)]; if (!t || t.crop || !c.s.bag.slots[i]) continue; useSlot(c, i); t.crop = { id: crop.id, age: 0 }; n++; } need(n, 'Dafür brauchst du ein freies, gehacktes Feld.'); count(c, 'gesaet', n);
}
export function fertilize(c: Ctx, tiles: Spot[], i: number, green: boolean) {
  const st = slot(c, i); need(findItem(st.id)?.cat === 'duenger', 'Das ist kein Dünger.'); let n = 0;
  for (const [x, y] of tiles.slice(0, 15)) { const t = c.s.farm.tiles[tileKey(x, y, green)]; if (!t || t.f || (t.crop && t.crop.age > 0) || !c.s.bag.slots[i]) continue; useSlot(c, i); t.f = st.id; n++; } need(n, 'Dünger kommt aufs leere oder frisch gesäte Feld.');
}
export const needDays = (crop: Crop, t: Tile) => (t.f === 'wachstumsduenger' ? Math.max(1, Math.ceil(crop.days * 0.75)) : crop.days);
export const isRipe = (t: Tile) => { const c = t.crop && cropById.get(t.crop.id); return !!c && t.crop!.age >= needDays(c, t); };
/** Bildnummer: 0 Saat, 1 Keim, 2 jung, 3 fast reif, 4 reif, 5 abgeerntet */
export function stageOf(t: Tile): number { const c = t.crop && cropById.get(t.crop.id); if (!c) return 0; const d = needDays(c, t), a = t.crop!.age; return a >= d ? 4 : t.crop!.cut ? 5 : a === 0 ? 0 : a < d * 0.4 ? 1 : a < d * 0.75 ? 2 : 3; }
/** Nimmt eine reife Pflanze vom Feld. Wohin sie kommt, entscheidet `put`. */
export function reap(c: Ctx, t: Tile, bonus: number, put: (id: string, n: number, q: number) => void): Crop {
  const crop = cropById.get(t.crop!.id)!;
  const f = t.f === 'guter-duenger' ? 6 : t.f === 'duenger' ? 3 : 0, q = rollQuality(c, bonus, f), n = (crop.yield ?? 1) + (c.random() < 0.05 ? 1 : 0);
  put(crop.id, 1, q); if (n > 1) put(crop.id, n - 1, 0);
  if (crop.regrow) t.crop = { id: crop.id, age: needDays(crop, t) - crop.regrow, cut: true }; else delete t.crop;
  see(c, 'sorten', crop.id); return crop;
}
export function harvest(c: Ctx, x: number, y: number, green: boolean) {
  const t = c.s.farm.tiles[tileKey(x, y, green)]; need(t && isRipe(t), 'Hier ist noch nichts reif.'); const crop = reap(c, t, power(c.s, 'landwirtschaft'), (id, n, q) => give(c, id, n, q));
  count(c, 'geerntet'); gainXp(c, 'landwirtschaft', Math.max(4, Math.round(6 + crop.price / 12)));
}

/** Räumt Bäume, Steine und Unkraut. Ein Befehl steht für alle Schläge zusammen. */
export function clear(c: Ctx, x: number, y: number, rested = false) {
  const d = decorAt(c.s, x, y), i = DECOR_INFO[d]; need(i && i.tier < 9, 'Hier gibt es nichts zu räumen.'); const farm = onFarm(x, y), zu = farm && landLocked(c.s, x, y);
  need(!zu, 'Dieser Teil der Farm gehört dir noch nicht. Adele verkauft ihn im Rathaus.');
  if (d === 'i' || d === 'h') need(berriesOn(d, seasonOf(c.s)), 'Gerade hängt nichts dran.');
  if (i.tool) need(c.s.player.tools[i.tool] >= i.tier, `Dafür brauchst du ein besseres Werkzeug (${['', 'Kupfer', 'Eisen'][i.tier]}).`);
  if (!rested) tire(c, i.energy ? Math.max(1, i.energy - skill(c.s, i.tool === 'spitzhacke' ? 'bergbau' : 'sammeln') * 0.5) : 0); c.s.world.cut[key(x, y)] = c.s.clock.dayIndex;
  for (const [id, a, b] of i.drops) { const n = a + Math.floor(c.random() * (b - a + 1)); if (!n) continue; if (id === 'heu') { const cap = (c.s.farm.buildings.silo ?? 0) * 240; if (c.s.farm.hay < cap) c.s.farm.hay++; else if (c.random() < 0.25) give(c, 'faser'); } else give(c, id, n); }
  if (i.tree) { count(c, 'baeume'); if (c.s.farm.things[key(x, y)]?.k === 'zapfhahn') { delete c.s.farm.things[key(x, y)]; give(c, 'zapfhahn'); } } if (d === 'c' && farm && c.random() < 0.02) give(c, 'saat-' + (['spinat', 'gurke', 'aster', 'winterrettich'][Math.floor(c.s.clock.dayIndex / 28) % 4]!));
  if (d === 'S' && x === 146 && y === 91 && !c.s.world.flags.includes('zeitkapsel')) { setFlag(c.s, 'zeitkapsel'); give(c, 'zeitkapsel'); note(c, 'Unter dem Findling liegt der Grundstein des ersten Bauernhauses, und darin eine Zeitkapsel. Noor würde sie gern sehen.'); }
  gainXp(c, i.tool === 'spitzhacke' ? 'bergbau' : 'sammeln', Math.max(1, i.hits * 2));
}
/** Kacheln, auf denen die Sense etwas zu mähen findet */
export const canMow = (s: SaveState, x: number, y: number) => DECOR_INFO[decorAt(s, x, y)]?.tool === 'sense' && !(onFarm(x, y) && landLocked(s, x, y));
/** Mäht Unkraut und hohes Gras. Bessere Sensen erfassen mehr Kacheln und kosten dabei kaum mehr Kraft. */
export function mow(c: Ctx, tiles: Spot[]) {
  area(c, 'sense', tiles); const ok = tiles.filter(([x, y]) => canMow(c.s, x, y)); need(ok.length, 'Hier gibt es nichts zu mähen.');
  const weeds = ok.filter(([x, y]) => DECOR_INFO[decorAt(c.s, x, y)]!.energy).length; tire(c, Math.ceil(weeds / 5)); for (const [x, y] of ok) clear(c, x, y, true);
}
export function pick(c: Ctx, x: number, y: number) {
  const f = forageOf(c.s).find((o) => o.x === x && o.y === y); need(f, 'Hier liegt nichts mehr.'); const l = power(c.s, 'sammeln');
  const q = item(f.id).cat === 'rohstoff' ? 0 : rollQuality(c, l), n = c.random() < l * 0.04 ? 2 : 1; give(c, f.id, n, q); c.s.world.taken.push(key(x, y)); count(c, 'gesammelt'); gainXp(c, 'sammeln', 8);
}

/** Aufstellen, Abbauen, Versetzen */
export const placeable = (id: string) => findItem(id)?.cat === 'geraet' || id.startsWith('setzling-');
export function place(c: Ctx, x: number, y: number, i: number) {
  const st = slot(c, i); need(placeable(st.id), 'Das kann man nicht aufstellen.'); const k = key(x, y), day = c.s.clock.dayIndex;
  if (st.id === 'zapfhahn') { const d = decorAt(c.s, x, y); need(DECOR_INFO[d]?.tree && d !== 'p', 'Der Zapfhahn gehört an einen Laub- oder Nadelbaum.'); need(!c.s.farm.things[k], 'Hier hängt schon einer.'); useSlot(c, i); c.s.farm.things[k] = { k: 'zapfhahn', since: day, tree: d === 'n' ? 'harz' : 'ahornsaft' }; return; }
  if (isLaid(st.id)) { lay(c, [[x, y]], i); return; }
  need(farmable(c.s, x, y) && !c.s.farm.things[k] && !c.s.farm.tiles[k]?.crop, 'Hier ist kein Platz dafür.');
  if (st.id.startsWith('setzling-')) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) need(!c.s.farm.things[key(x + a, y + b)] && !blocked(c.s, x + a, y + b), 'Ein Obstbaum braucht ringsum ein Feld Platz.'); useSlot(c, i); delete c.s.farm.tiles[k]; c.s.farm.things[k] = { k: 'baum', tree: st.id.slice(9), since: day, n: 0 }; return; }
  useSlot(c, i); if (st.id !== 'sprenger' && st.id !== 'guter-sprenger' && st.id !== 'mondsprenger') delete c.s.farm.tiles[k]; c.s.farm.things[k] = { k: st.id, since: day, ...(st.id === 'truhe' ? { items: Array(36).fill(null) } : {}) };
}
/** Passt ein Stück Weg oder Zaun hierher? Ein Weg darf einen anderen ersetzen. */
export function canLay(s: SaveState, x: number, y: number, id: string) { const k = key(x, y), t = s.farm.things[k]; return farmable(s, x, y) && !s.farm.tiles[k]?.crop && (!t || (isPath(id) && isPath(t.k) && t.k !== id)); }
/** Verlegt Wege oder Zäune am Stück, bis der Stapel leer ist. Ersetzte Wegstücke kommen zurück in den Rucksack. */
export function lay(c: Ctx, tiles: readonly Spot[], i: number) {
  const { id } = slot(c, i), back: string[] = []; need(isLaid(id), 'Das kann man nicht verlegen.'); let n = 0;
  for (const [x, y] of tiles) { if (!c.s.bag.slots[i]) break; if (!canLay(c.s, x, y, id)) continue; const k = key(x, y), old = c.s.farm.things[k]; if (old) back.push(old.k); useSlot(c, i); delete c.s.farm.tiles[k]; c.s.farm.things[k] = { k: id, since: c.s.clock.dayIndex }; n++; }
  need(n, 'Hier ist kein Platz dafür.'); for (const q of back) give(c, q);
}
/** Nimmt verlegte Stücke wieder auf */
export function lift(c: Ctx, tiles: readonly Spot[]) { let n = 0; for (const [x, y] of tiles) { const k = key(x, y), t = c.s.farm.things[k]; if (!t || !isLaid(t.k)) continue; delete c.s.farm.things[k]; give(c, t.k); n++; } need(n, 'Hier liegt nichts Verlegtes.'); }
export function swingGate(c: Ctx, x: number, y: number) { const t = c.s.farm.things[key(x, y)]; need(t?.k === 'gartentor', 'Hier ist kein Tor.'); if (t.n) delete t.n; else t.n = 1; }
export function unplace(c: Ctx, x: number, y: number) {
  const k = key(x, y), t = c.s.farm.things[k]; need(t, 'Hier steht nichts.'); need(!t.job, 'Darin wird noch gearbeitet.'); need(!t.items?.some(Boolean), 'Räum die Truhe erst leer.'); need(t.t === undefined, 'Werkstätten kann man nur versetzen.');
  if (t.k === 'baum') { tire(c, 8); give(c, 'holz', 8); } else give(c, t.k); delete c.s.farm.things[k];
}
export function move(c: Ctx, x: number, y: number, X: number, Y: number) { const a = key(x, y), b = key(X, Y), t = c.s.farm.things[a]; need(t && t.k !== 'baum' && t.k !== 'zapfhahn', 'Das lässt sich nicht versetzen.'); need(farmable(c.s, X, Y) && !c.s.farm.things[b] && !c.s.farm.tiles[b], 'Dort ist kein Platz.'); delete c.s.farm.things[a]; c.s.farm.things[b] = t; }

export const thingReady = (s: SaveState, k: string): string | null => {
  const t = s.farm.things[k]; if (!t) return null; const alt = s.clock.dayIndex - (t.since ?? 0);
  if (t.k === 'baum') return (t.n ?? 0) > 0 ? t.tree! : null; if (t.k === 'zapfhahn') return alt >= (t.tree === 'harz' ? 5 : 4) ? t.tree! : null; if (t.k === 'bienenkasten') return alt >= 4 && seasonOf(s) !== 'winter' ? 'honig' : null; return null;
};
export function collect(c: Ctx, x: number, y: number) {
  const k = key(x, y), id = thingReady(c.s, k), t = c.s.farm.things[k]; need(id && t, 'Hier ist noch nichts fertig.');
  if (t.k === 'baum') { const alt = Math.floor((c.s.clock.dayIndex - (t.since ?? 0)) / 112); give(c, id, t.n ?? 1, Math.min(3, alt)); t.n = 0; } else { give(c, id, 1); t.since = c.s.clock.dayIndex; } gainXp(c, t.k === 'bienenkasten' ? 'landwirtschaft' : 'sammeln', 10);
}
export const treeStage = (s: SaveState, since: number) => Math.min(3, Math.floor((s.clock.dayIndex - since) / 9));

/** Nachts wächst alles einen Tag weiter. Gibt Meldungen für den Morgen zurück. */
export function growNight(c: Ctx, notes: string[]) {
  const { s } = c, last = lastOfSeason(s.clock.dayIndex), season = seasonOf(s), next = last ? nextSeason(season) : season; let dead = 0;
  for (const [k, t] of Object.entries(s.farm.tiles)) {
    const crop = t.crop && cropById.get(t.crop.id); if (crop && t.crop && t.w && t.crop.age < needDays(crop, t)) t.crop.age++;
    if (crop && last && !inGreen(k) && !crop.seasons.includes(next)) { delete t.crop; dead++; } if (last && !inGreen(k)) delete t.f;
    if (!t.crop && !t.f && c.random() < 0.12 && !inGreen(k)) { delete s.farm.tiles[k]; continue; } t.w = false;
  }
  if (dead) notes.push(`Mit der Jahreszeit sind ${dead} Pflanzen verwelkt.`);
  // Krähen kommen ab zwölf Pflanzen und meiden Vogelscheuchen
  const out = Object.entries(s.farm.tiles).filter(([k, t]) => t.crop && t.crop.age > 0 && !inGreen(k)); if (out.length >= 12 && season !== 'winter') { const crows = Object.entries(s.farm.things).filter(([, t]) => t.k === 'vogelscheuche').map(([k]) => unkey(k)); let n = 0; for (let i = 0; i < Math.min(3, Math.floor(out.length / 16) + 1); i++) if (c.random() < 0.3) { const [k, t] = out[Math.floor(c.random() * out.length)]!, [x, y] = unkey(k); if (t.crop && !crows.some(([a, b]) => Math.hypot(a - x, b - y) <= 8)) { delete t.crop; n++; } } if (n) notes.push(n === 1 ? 'Eine Krähe hat eine Pflanze gefressen. Eine Vogelscheuche würde helfen.' : `Krähen haben ${n} Pflanzen gefressen. Eine Vogelscheuche würde helfen.`); }
  for (const t of Object.values(s.farm.things)) if (t.k === 'baum' && s.clock.dayIndex + 1 - (t.since ?? 0) >= 27 && treeById.get(t.tree!)?.season === next) t.n = last ? 1 : Math.min(3, (t.n ?? 0) + 1); else if (t.k === 'baum' && last) t.n = 0;
}
/** Regen und Sprenger am neuen Morgen */
export function waterMorning(s: SaveState) {
  if (isRain(s.clock.weather)) for (const [k, t] of Object.entries(s.farm.tiles)) if (!inGreen(k)) t.w = true;
  for (const [k, t] of Object.entries(s.farm.things)) { const r = { sprenger: 1, 'guter-sprenger': 1, mondsprenger: 2 }[t.k]; if (!r) continue; const [x, y] = unkey(k); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (t.k === 'sprenger' && a && b) continue; const f = s.farm.tiles[key(x + a, y + b)]; if (f) f.w = true; } }
}
/** Sperren, die man selbst wegräumt */
export function openGate(c: Ctx, id: string) {
  const { s } = c; if (id === 'felssturz') { need(!s.world.flags.includes('felssturz'), 'Der Weg ist frei.'); need(s.clock.dayIndex >= 4, 'Egon bringt das Sprengpulver erst am 5. Frühling.'); tire(c, 30); setFlag(s, 'felssturz'); give(c, 'stein', 25); note(c, 'Rumms! Ines und Egon haben gesprengt, du hast geräumt. Der Weg zu den Bergen und zur Mine ist frei.'); return; }
  if (id === 'hecke') { need(Object.keys(s.world.elves).length >= 5, 'Die Ranken schließen sich wieder. Fünf Elfen könnten sie überreden.'); setFlag(s, 'hecke'); note(c, 'Die Dornen ziehen sich zurück wie ein Vorhang. Der Zauberhain ist offen.'); return; }
  need(false, 'Hier kommst du so nicht weiter.');
}
export { FARM, frozen, gateAt, ground, houseAt, isWater, take, emit };
