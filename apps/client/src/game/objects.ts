import { FRUIT_TREES, HOUSES, isFence, isLaid, isPath, LOOKS, PROPS, workshopById } from '@fc/content';
import { berriesOn, blocked, dateOf, decorAt, done, forageOf, gateOpen, hash, houseStands, isRipe, key, liorAwake, stageOf, thingReady, treeStage, workshopReady, type SaveState } from '@fc/rules';
import { feastSprites, guests } from './feast';
import { CHUNK, turf } from './ground';
import { clock } from '../state/clock';

/** Kleines Bild, das an einem Sprite hängt: Blüten im Baum, Speisen auf der Tafel. x und y wie dort */
export interface Deco { sheet: 'fest' | 'symbole'; frame: string; x: number; y: number }
/** Ein stehendes Bild auf der Karte. x und y sind der Fußpunkt in Grafikpixeln (16 je Kachel). */
export interface Sprite { sheet: 'dinge' | 'fest' | 'symbole'; frame: string; x: number; y: number; /** Tiefe in Pixeln, sonst y */ z?: number; shadow?: boolean; /** Kachel, die das Bild verdecken kann: wird durchsichtig, wenn die Figur dahinter steht */ tall?: boolean; light?: number; /** Fenster sind erleuchtet */ lit?: boolean; bubble?: string | undefined; deco?: Deco[] }
const TREE: Record<string, string> = { e: 'eiche', b: 'birke', n: 'fichte', k: 'kirsche', p: 'palme' };
const SMALL: Record<string, string> = { u: 'busch', s: 'stein', S: 'findling', l: 'stumpf', L: 'stamm', a: 'ast', z: 'zweig' };
const FLOWERS = ['margerite', 'butterblume', 'nelke', 'klee', 'loewenzahn', 'margerite'], WEEDS = ['kraut', 'loewenzahn', 'brennnessel'], GRASSES = ['hochgras', 'hochgras2', 'hochgras3'];
const at = (frame: string, x: number, y: number, o: Partial<Sprite> = {}): Sprite => ({ sheet: 'dinge', frame, x: x * 16 + 8, y: y * 16 + 13, shadow: true, ...o });

/** Wege liegen über dem Acker und unter den Schatten */
const PAVED = -4.2e5;
/** Weg oder Zaun in der Form, die zu den Nachbarn passt. Wege schließen nur an die eigene Art an, Zäune und Tore an alle Zäune. */
export function laid(s: SaveState, x: number, y: number, t: { k: string; n?: number | undefined }): Sprite {
  const near = (a: number, b: number) => { const q = s.farm.things[key(x + a, y + b)]?.k; return !!q && (isPath(t.k) ? q === t.k : isFence(q)); }, m = (near(0, -1) ? 1 : 0) | (near(1, 0) ? 2 : 0) | (near(0, 1) ? 4 : 0) | (near(-1, 0) ? 8 : 0);
  if (isPath(t.k)) { const e = ((m & 3) === 3 && near(1, -1) ? 16 : 0) | ((m & 6) === 6 && near(1, 1) ? 32 : 0) | ((m & 12) === 12 && near(-1, 1) ? 64 : 0) | ((m & 9) === 9 && near(-1, -1) ? 128 : 0); return at(`${t.k}-${m | e}`, x, y, { shadow: false, z: PAVED }); }
  return at(t.k === 'gartentor' ? `gartentor-${m & 10 || !m ? 'q' : 'l'}-${t.n ? 1 : 0}` : t.k === 'holzzaun' ? `holzzaun-${m}-${Math.floor(hash(x, y, 17) * 4)}` : `${t.k}-${m}`, x, y, { shadow: false });
}
/** In den Häusern gehen die Lichter zwischen 23 und 1 Uhr nacheinander aus. Auf dem eigenen Hof bleibt Licht an. */
const awake = (id: string) => id === 'haus' || id === 'leuchtturm' || clock.minute < 1020 + (([...id].reduce((n, c) => n * 7 + c.charCodeAt(0), 0) % 12) * 10);
/** Alles, was im Kartenstück (cx, cy) steht, in Zeichenreihenfolge egal: Die Tiefe entscheidet. */
export function spritesIn(s: SaveState, cx: number, cy: number, night: boolean): Sprite[] {
  const out: Sprite[] = [], X = cx * CHUNK, Y = cy * CHUNK, { season } = dateOf(s.clock.dayIndex), inside = (x: number, y: number) => x >= X && y >= Y && x < X + CHUNK && y < Y + CHUNK, winter = season === 'winter';
  for (let y = Y; y < Y + CHUNK; y++) for (let x = X; x < X + CHUNK; x++) {
    const d = decorAt(s, x, y), v = hash(x, y, 3); if (d === ' ') { const g = turf(x, y) && !s.farm.tiles[key(x, y)] && !s.farm.things[key(x, y)] && !blocked(s, x, y) ? hash(x, y, 63) : 1; if (g < 0.3 && !(winter && g < 0.18)) out.push(at(g < 0.06 ? 'margerite' : g < 0.11 ? 'butterblume' : g < 0.18 ? 'klee' : GRASSES[Math.floor(g * 100) % 3]!, x, y, { shadow: false })); continue; }
    if (TREE[d]) out.push(at(`${TREE[d]}-${v > 0.5 ? 1 : 0}`, x, y, { tall: true }));
    else if (d === 'i') out.push(at(berriesOn(d, season) ? 'beerenbusch' : 'busch', x, y)); else if (d === 'h') out.push(at('hasel', x, y));
    else if (SMALL[d]) out.push(at(SMALL[d]!, x, y)); else if (d === 'c') out.push(at(WEEDS[Math.floor(v * 3)]!, x, y)); else if (d === 'G') out.push(at(GRASSES[Math.floor(v * 3)]!, x, y, { shadow: false }));
    else if (!winter && d === 'q') out.push(at('klee', x, y, { shadow: false })); else if (!winter && FLOWERS[Number(d) - 1]) out.push(at(FLOWERS[Number(d) - 1]!, x, y, { shadow: false }));
  }
  for (const h of HOUSES) { if (!inside(h.x, h.y) || !houseStands(s, h)) continue; const art = h.id === 'huehnerhaus' ? `huehnerhaus-${Math.min(2, (s.farm.buildings.huehnerhaus ?? 1) - 1)}` : h.id === 'leuchtturm' && (done(s, 'leuchtturm') && night) ? 'leuchtturm-an' : h.art; out.push({ sheet: 'dinge', frame: art, ...(night && awake(h.id) ? { lit: true } : {}), x: (h.x + h.w / 2) * 16, y: (h.y + h.h) * 16, shadow: true, tall: true, z: (h.y + h.h) * 16 - 2 }); }
  /** Eine Blüte je Freund, der gerade spielt, in der Farbe seines Oberteils. Von der Mitte der Krone spiralförmig nach außen. */
  const blossoms = (x: number, y: number): Deco[] => guests.list.filter((g) => g.active).slice(0, 30).map((g, i, all) => { const d = Math.sqrt((i + 0.6) / Math.max(12, all.length)), a = i * 2.4 + 0.5; return { sheet: 'fest', frame: `bluete-${Math.max(0, (LOOKS.top as readonly string[]).indexOf(g.look.top))}`, x: Math.round(x + Math.cos(a) * d * 23), y: Math.round(y - 45 + Math.sin(a) * d * 18) }; });
  for (const p of PROPS) {
    if (!inside(p.x, p.y) || (p.after && !done(s, p.after)) || (p.before && done(s, p.before))) continue; const n = p.solid ?? 1, x = (p.x - Math.floor(n / 2) + n / 2) * 16, lit = night && p.art === 'strassenlaterne'; if (p.art === 'freundschaftsbaum') { const b = at('freundschaftsbaum-0', p.x, p.y, { tall: true }); out.push({ ...b, deco: blossoms(b.x, b.y) }); continue; }
    out.push({ sheet: 'dinge', frame: lit ? `${p.art}-an` : p.id === 'briefkasten' && s.mail.some((m) => !m.read) ? 'briefkasten-an' : p.id === 'versand' && s.bag.bin.length > 0 ? 'versandkiste-an' : p.art, x, y: p.y * 16 + 13, shadow: true, ...(lit ? { light: 92 } : {}), ...(p.art === 'mine' || p.art === 'hofbrunnen' ? { tall: true } : {}) });
    if (p.id === 'sockel' && !(liorAwake(s, s.clock.minute) && s.world.flags.includes('lior'))) out.push({ sheet: 'fest', frame: 'steinfigur', x, y: p.y * 16 - 4, z: p.y * 16 + 14 });
  }
  for (const [k, t] of Object.entries(s.farm.things)) {
    const [x, y] = k.split(',').map(Number) as [number, number]; if (!inside(x, y)) continue;
    if (t.k === 'baum') { const st = treeStage(s, t.since ?? 0), nr = FRUIT_TREES.findIndex((f) => f.id === t.tree); out.push(st < 1 ? at('setzling', x, y) : st < 3 ? at(`jung-${st === 1 ? 0 : 2}`, x, y) : at(`obst-${nr * 2 + ((t.n ?? 0) > 0 ? 1 : 0)}`, x, y, { tall: true })); continue; }
    const on = !!t.job || (t.k === 'zapfhahn' && !!thingReady(s, k)) || ((t.k === 'laterne') && night), ready = workshopReady(s, t) ? workshopById.get(t.k)?.recipes.find((r) => r.id === t.job!.r)?.out : thingReady(s, k) ?? undefined;
    if (t.k === 'zapfhahn') { out.push({ ...at('zapfhahn', x, y), y: y * 16 + 14, bubble: ready, shadow: false }); continue; }
    if (isLaid(t.k) && t.k !== 'weg') { out.push(laid(s, x, y, t)); continue; }
    out.push(at(on ? `${t.k}-an` : t.k, x, y, { bubble: ready, shadow: t.k !== 'weg', ...(t.k === 'weg' ? { z: PAVED } : {}), ...(t.k === 'laterne' && night ? { light: 70 } : {}) }));
  }
  for (const [k, t] of Object.entries(s.farm.tiles)) { if (!t.crop || k.startsWith('g:')) continue; const [x, y] = k.split(',').map(Number) as [number, number]; if (inside(x, y)) out.push({ sheet: 'fest', frame: `p-${t.crop.id}-${stageOf(t)}`, x: x * 16 + 8, y: y * 16 + 14}); }
  for (const p of feastSprites(s, night)) if (inside(Math.floor(p.x / 16), Math.floor(p.y / 16))) out.push(p);
  for (const f of forageOf(s)) if (inside(f.x, f.y)) out.push({ sheet: 'symbole', frame: f.id, x: f.x * 16 + 8, y: f.y * 16 + 14 });
  for (const g of ['felssturz', 'hecke'] as const) if (!gateOpen(s, g)) for (const [x, y] of GATE_TILES[g]) if (inside(x, y)) out.push(at(g === 'hecke' ? 'busch' : hash(x, y, 8) > 0.6 ? 'findling' : 'stein', x, y));
  return out;
}
const GATE_TILES = { felssturz: [] as [number, number][], hecke: [] as [number, number][] };
for (let x = 122; x <= 144; x++) for (let y = 45; y <= 49; y++) if (hash(x, y, 6) > 0.35) GATE_TILES.felssturz.push([x, y]);
for (let x = 38; x <= 43; x++) for (let y = 66; y <= 86; y++) if (hash(x, y, 6) > 0.3) GATE_TILES.hecke.push([x, y]);
export const keyOf = key;
export { isRipe };
