import { cropById, GATES, HOUSES, isPath, PROPS, roomById, TOOL_AREA, workshopById, type Tool } from '@fc/content';
import { berriesOn, canMow, canTill, dateOf, DECOR_INFO, decorAt, done, elfFound, forageOf, gateAt, gone, houseStands, isRipe, isWater, key, liorAwake, mineLayout, placeable, seasonOf, thingReady, tileKey, waterKind, type SaveState, type Spot } from '@fc/rules';
import { act } from '../state/act';
import { clock } from '../state/clock';
import { useGame } from '../state/store';
import { openPanel, toast, useUi } from '../state/ui';
import { sfx } from './sound';
import { tableAt, type Guest } from './feast';
import type { Dir } from './people';
import { furnAt, houseOfRoom, inGreenhouse, outsideOf, roomIdOf, seatAt, type Place } from './places';

/** Was die Szene den Aktionen bereitstellt */
export interface Stage {
  place: Place; dir: Dir;
  go(place: string, x: number, y: number, dir: Dir): Promise<void>;
  /** Werkzeug schwingen, n Schläge */
  swing(tool: Tool, x: number, y: number, n?: number): Promise<void>;
  /** Platz nehmen. Sitzt man dort schon, steht man auf. */
  sit(x: number, y: number, look: Dir): void;
  /** Berührt die Spielfigur diese Kachel? */ touches(x: number, y: number): boolean;
  npcAt(x: number, y: number): string | null; animalAt(x: number, y: number): number | 'pet' | 'horse' | null; foeAt(x: number, y: number): number | null; guestAt(x: number, y: number): Guest | null; kidAt(x: number, y: number): number | null; elfAt(x: number, y: number): number | null; greet(id: number | 'pet' | 'horse'): void;
}
const say = (text: string, title?: string) => openPanel({ id: 'text', text, ...(title ? { title } : {}) });
const state = () => useGame.getState().state!;
const DELTA: Record<Dir, Spot> = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

/** Felder, die ein ausgebautes Werkzeug in Blickrichtung erfasst */
function area(tool: 'hacke' | 'giesskanne' | 'sense', s: SaveState, x: number, y: number, dir: Dir): Spot[] {
  const [l, b] = TOOL_AREA[s.player.tools[tool]] ?? [1, 1], [dx, dy] = DELTA[dir], out: Spot[] = []; for (let i = 0; i < l; i++) for (let j = 0; j < b; j++) { const k = j - Math.floor(b / 2); out.push([x + dx * i + dy * k, y + dy * i + dx * k]); } return out;
}
const PANELS: Record<string, () => void> = {
  bett: () => openPanel({ id: 'schlafen' }), kueche: () => openPanel({ id: 'kueche' }), projekte: () => openPanel({ id: 'projekte' }), freunde: () => openPanel({ id: 'freunde' }), schmiede: () => openPanel({ id: 'schmiede' }), museum: () => openPanel({ id: 'museum' }), tiere: () => openPanel({ id: 'tiere' }), bauen: () => openPanel({ id: 'bauen' }), kostueme: () => openPanel({ id: 'aussehen' }), freundesbaum: () => openPanel({ id: 'freundesbaum' }), kleider: () => openPanel({ id: 'aussehen', home: true }),
  post: () => openPanel({ id: 'post' }), versand: () => openPanel({ id: 'versand' }), brett: () => openPanel({ id: 'kalender' }), marktstand: () => openPanel({ id: 'laden', shop: 'marktstand' }), eigenstand: () => openPanel({ id: 'versand' }), faehre: () => openPanel({ id: 'faehre' }), tagebuch: () => { void act('diary'); },
};
/** Eine Elfe finden oder besuchen */
async function meet(id: number) { const s = state(), first = !elfFound(s, id); if (first || s.world.elves[id] !== s.clock.dayIndex) { if (!(await act('elf', { id }))) return; if (first) sfx('kichern'); } openPanel({ id: 'elfe', elf: id, here: true, first }); }
const fill = async (st: Stage, x: number, y: number) => { await st.swing('giesskanne', x, y); sfx('platsch'); if (await act('refill')) toast({ text: 'Die Gießkanne ist voll.' }); };
/** Anfassen, ansprechen, ernten: alles, was ohne Werkzeug geht. Gibt zurück, ob etwas geschah. */
export async function touch(st: Stage, x: number, y: number): Promise<boolean> {
  const s = state(), { place } = st, npc = st.npcAt(x, y); if (npc) { openPanel({ id: 'gespraech', npc }); return true; }
  const guest = st.guestAt(x, y); if (guest) { openPanel({ id: 'gast', guest: guest.id }); return true; }
  const kid = st.kidAt(x, y); if (kid !== null) { openPanel({ id: 'kind', kid }); return true; }
  const a = st.animalAt(x, y); if (a !== null) st.greet(a); if (a === 'horse') { useUi.setState((u) => ({ riding: !u.riding })); return true; } if (a === 'pet') { await act('petPet'); return true; } if (a !== null) { openPanel({ id: 'tier', animal: a }); return true; }
  if (place.kind === 'raum') {
    const f = furnAt(s, place.room!, x, y); if (f?.use?.startsWith('kind')) { const k = s.social.kids[Number(f.use.slice(4))]; openPanel(k ? { id: 'kind', kid: k.id } : { id: 'taufe' }); return true; } if (f?.use) { if (f.use === 'laden') openPanel({ id: 'laden', shop: place.room!.shop! }); else if (f.use === 'futter') await act('feed', { home: place.id as 'stall' | 'huehnerhaus' }); else PANELS[f.use]?.(); return true; } const look = seatAt(s, place.room!, x, y); if (look) { st.sit(x, y, look); return true; }
    if (inGreenhouse(place, x, y)) { const t = s.farm.tiles[tileKey(x, y, true)]; if (t && isRipe(t)) { await act('harvest', { x, y, green: true }); return true; } } return false;
  }
  if (place.kind === 'mine') {
    const l = mineLayout(place.seed!, place.level!); if (l.start[0] === x && l.start[1] === y) { openPanel({ id: 'aufzug' }); return true; }
    const g = s.mine.gone.find((k) => k === `${place.level}:s${x},${y}`); if (g) { const next = place.level! + 1; if (await act('mine', { level: next })) { const n = mineLayout(state().mine.seed, next); await st.go(`mine:${next}`, n.start[0], n.start[1] + 1, 'down'); } return true; }
    if (l.chest?.[0] === x && l.chest[1] === y) { await act('mineChest'); return true; }
    const e = st.elfAt(x, y); if (e !== null) { await meet(e); return true; } return false;
  }
  if (tableAt(s, x, y)) { openPanel({ id: 'festtafel' }); return true; }
  const elf = st.elfAt(x, y); if (elf !== null) { await meet(elf); return true; }
  if (forageOf(s).some((f) => f.x === x && f.y === y)) { await act('pick', { x, y }); return true; }
  const t = s.farm.tiles[key(x, y)]; if (t && isRipe(t)) { await act('harvest', { x, y, green: false }); return true; }
  const thing = s.farm.things[key(x, y)];
  if (thing?.k === 'gartentor') { const { hand } = useUi.getState(); if ('tool' in hand && (hand.tool === 'axt' || hand.tool === 'spitzhacke')) return false; if (thing.n && st.touches(x, y)) return false; if (await act('swingGate', { x, y })) sfx('tuer'); return true; }
  if (thing) { if (thing.k === 'truhe') { openPanel({ id: 'truhe', x, y }); return true; } if (workshopById.has(thing.k)) { openPanel({ id: 'werkstatt', x, y }); return true; } if (thingReady(s, key(x, y))) { await act('collect', { x, y }); return true; } }
  const prop = PROPS.find((p) => { const n = p.solid ?? 1, l = p.x - Math.floor(n / 2); return p.use && (!p.after || done(s, p.after)) && !(p.before && done(s, p.before)) && y === p.y && x >= l && x < l + n; });
  if (prop?.use === 'mine') { if (!s.world.flags.includes('felssturz')) { say('Der Eingang ist verschüttet.'); return true; } openPanel({ id: 'aufzug' }); return true; }
  if (prop?.use === 'sockel') { if (!s.world.flags.includes('lior')) await act('wakeLior'); else say(liorAwake(s, clock.minute) ? 'Der Sockel ist leer. Lior ist unterwegs.' : 'Lior schläft als Stein. Bei Dämmerung wacht er auf.'); return true; }
  if (prop?.use === 'brunnen') { await fill(st, x, y); return true; }
  if (prop) { PANELS[prop.use!]?.(); return true; }
  const d = decorAt(s, x, y); if ((d === 'i' || d === 'h') && berriesOn(d, seasonOf(s))) { await act('clear', { x, y }); return true; } if (d === 'z') { await act('clear', { x, y }); return true; }
  const g = gateAt(s, x, y); if (g) { if (g.id === 'felssturz' && s.clock.dayIndex >= 4) await act('gate', { id: g.id }); else say(GATES.find((q) => q.id === g.id)!.hint, g.name); return true; }
  const h = HOUSES.find((q) => q.x + q.door === x && q.y + q.h - 1 === y && houseStands(s, q)); if (h) { await enter(st, h.id); return true; }
  return false;
}
/** Haus durch die Tür betreten */
export async function enter(st: Stage, house: string) { const s = state(); if (house === 'silo') { openPanel({ id: 'tiere' }); return; } const id = roomIdOf(s, house), r = roomById.get(id); if (r) await st.go(id, r.door, r.h - 1, 'up'); }
export async function leaveRoom(st: Stage) { const [x, y] = outsideOf(houseOfRoom(st.place.id)); await st.go('welt', x, y, 'down'); }

/** Was in der Hand liegt, auf eine Kachel anwenden */
export async function useHand(st: Stage, x: number, y: number): Promise<void> {
  const s = state(), { hand } = useUi.getState(), { place } = st, green = inGreenhouse(place, x, y), field = place.kind === 'welt' || green;
  if ('slot' in hand) {
    const i = hand.slot, item = s.bag.slots[i]; if (!item) return;
    if (item.id.startsWith('saat-') && field) { if (!cropById.has(item.id.slice(5))) return; if (await act('plant', { tiles: [[x, y]], i, green })) sfx('setzen'); return; }
    if ((item.id === 'duenger' || item.id === 'guter-duenger' || item.id === 'wachstumsduenger') && field) { await act('fertilize', { tiles: [[x, y]], i, green }); return; }
    if (placeable(item.id) && place.kind === 'welt') { if (!isPath(item.id) && st.touches(x, y)) { toast({ text: 'Da stehst du gerade selbst.', kind: 'fehler' }); return; } if (await act('place', { x, y, i })) sfx('setzen'); }
    return;
  }
  const { tool } = hand;
  if (tool === 'schwert') { const f = st.foeAt(x, y); await st.swing('schwert', x, y); if (f !== null) await act('swing', { i: f }); return; }
  if (tool === 'angel') {
    const pond = place.kind === 'mine' && mineLayout(place.seed!, place.level!).pond.some((p) => p[0] === x && p[1] === y), w = pond ? 'mine' : place.kind === 'welt' ? waterKind(x, y) : null; if (!w) { toast({ text: 'Die Angel braucht Wasser vor sich.', kind: 'fehler' }); return; }
    await st.swing('angel', x, y); const e = await act('cast', { water: w }), b = e?.find((q) => q.type === 'bite'); if (b?.type === 'bite') openPanel({ id: 'angeln', hard: b.hard }); return;
  }
  if (tool === 'giesskanne') { if (place.kind === 'welt' && isWater(x, y)) { await fill(st, x, y); return; } if (!field) return; await st.swing(tool, x, y); const all = area(tool, s, x, y, st.dir).filter(([a, b]) => s.farm.tiles[tileKey(a, b, green)]); await act('water', { tiles: all.length ? all : [[x, y]], green }); return; }
  if (tool === 'hacke') { if (!field) return; await st.swing(tool, x, y); const all = area(tool, s, x, y, st.dir).filter(([a, b]) => canTill(s, a, b, green)); await act('till', { tiles: all.length ? all : [[x, y]], green }); return; }
  if (place.kind === 'mine') { if (tool !== 'spitzhacke') return; const r = mineLayout(place.seed!, place.level!).rocks.find((q) => q.x === x && q.y === y && !gone(s, `r${q.i}`, place.level)); await st.swing(tool, x, y, r && s.player.tools.spitzhacke < 3 ? 2 : 1); if (r) await act('rock', { i: r.i }); return; }
  if (!field) return;
  const d = decorAt(s, x, y), info = DECOR_INFO[d], t = s.farm.things[key(x, y)];
  if (tool === 'sense') { const all = area(tool, s, x, y, st.dir).filter(([a, b]) => canMow(s, a, b)); if (all.length) { await st.swing(tool, x, y); await act('mow', { tiles: all }); return; } }
  if (info && (info.tool === tool || (!info.tool && tool === 'sense' && info.tier < 9))) { await st.swing(tool, x, y, Math.max(1, info.hits - s.player.tools[tool])); await act('clear', { x, y }); return; }
  if (t && (tool === 'axt' || tool === 'spitzhacke') && !(t.k === 'baum' && tool !== 'axt')) { await st.swing(tool, x, y, t.k === 'baum' ? 4 : 1); await act('unplace', { x, y }); return; }
  if (tool === 'spitzhacke' && s.farm.tiles[tileKey(x, y, green)]) { await st.swing(tool, x, y); await act('untill', { x, y, green }); return; }
  await st.swing(tool, x, y); if (info?.tool) toast({ text: `Dafür brauchst du etwas anderes: ${{ axt: 'die Axt', spitzhacke: 'die Spitzhacke', sense: 'die Sense' }[info.tool as string] ?? 'ein anderes Werkzeug'}.`, kind: 'fehler' });
}
export const isWinter = (s: SaveState) => dateOf(s.clock.dayIndex).season === 'winter';
