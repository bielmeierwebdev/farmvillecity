import { NPCS, SPOTS } from '@fc/content';
import type { FriendsView } from '@fc/protocol';
import { around, blocked, feastNow, type Look, type SaveState } from '@fc/rules';
import symbols from './symbole.json';
import type { Deco, Sprite } from './objects';

/** Festschmuck: Mittelstück, zwei Stände und Laternen rund um den Treffpunkt. Steht nur am Festtag. */
const MIDDLE: Record<string, string> = { eierfestival: 'maibaum', blumenfest: 'maibaum', fruehlingsfest: 'maibaum', strandfest: 'boot', angelwettbewerb: 'boot', schneefestival: 'tanne', weihnachtsmarkt: 'tanne', winterfest: 'tanne', neujahrsfest: 'buehne' };
const WIDTH: Record<string, number> = { maibaum: 1, tanne: 2, buehne: 5, boot: 3, laterne: 1, festtafel: 6 };
interface Piece { art: string; x: number; y: number; w: number }
let sign = '', pieces: Piece[] = [], solid = new Set<string>();
function plan(s: SaveState): Piece[] {
  const f = feastNow(s), now = `${s.clock.dayIndex}`; if (now === sign) return pieces; sign = now; pieces = []; solid = new Set(); if (!f) return pieces;
  const [x, y] = SPOTS[f.spot]!, add = (art: string, a: number, b: number) => { const w = WIDTH[art] ?? 3, l = x + a - Math.floor(w / 2), cells = Array.from({ length: w }, (_, i) => [l + i, y + b] as const); if (cells.some(([p, q]) => blocked(s, p, q) || solid.has(`${p},${q}`))) return false; cells.forEach(([p, q]) => solid.add(`${p},${q}`)); pieces.push({ art, x: x + a, y: y + b, w }); return true; };
  add(MIDDLE[f.id] ?? 'buehne', 0, -4); for (const [a, b] of [[0, 2], [0, 3], [0, -2], [-1, 5], [5, 5], [-5, 5], [0, 7]] as const) if (add('festtafel', a, b)) break; add('stand-rot', -6, -3); add('stand-gelb', 6, -3); add('stand-blau', -7, 1); add('stand-gruen', 7, 1); for (const [a, b] of [[-3, -3], [3, -3], [-4, 4], [4, 4]] as const) add('laterne', a, b); return pieces;
}
export const feastBlocked = (s: SaveState, x: number, y: number) => { plan(s); return solid.has(`${x},${y}`); };
export const feastSprites = (s: SaveState, night: boolean): Sprite[] => plan(s).map((p) => ({ sheet: 'dinge', frame: p.art === 'laterne' && night ? 'laterne-an' : p.art, x: (p.x - Math.floor(p.w / 2) + p.w / 2) * 16, y: p.y * 16 + 13, shadow: true, ...(p.art === 'laterne' && night ? { light: 80 } : {}), ...(p.art === 'festtafel' ? { deco: buffet(s, p) } : p.w > 1 || p.art === 'maibaum' ? { tall: true } : {}) }));
/** Zehn Plätze auf der Tafel, hinten fünf und vorn fünf: erst die Freunde, dann die Gerichte aus dem Dorf */
const buffet = (s: SaveState, p: Piece): Deco[] => [...seated(s).map((g) => g.snack), ...NPCS.filter((n) => around(s, n.id)).map((n) => n.dish)].filter((id) => id in symbols.ids).slice(0, 10).map((id, i) => ({ sheet: 'symbole', frame: id, x: (p.x - Math.floor(p.w / 2) + p.w / 2) * 16 + ((i % 5) - 2) * 17 + (i < 5 ? 3 : -3), y: p.y * 16 + (i < 5 ? -11 : -5) }));
export const tableAt = (s: SaveState, x: number, y: number) => plan(s).some((p) => p.art === 'festtafel' && y === p.y && x >= p.x - Math.floor(p.w / 2) && x < p.x - Math.floor(p.w / 2) + p.w);

/** Befreundete Spieler kommen als Gäste, auch wenn sie gerade nicht spielen */
export interface Guest { id: string; name: string; farm: string; look: Look; /** Mitbringsel */ snack: string; /** hat in den letzten Tagen gespielt */ active: boolean }
export const guests = { list: [] as Guest[], day: -1, rev: 0 };
export function setFriends(v: FriendsView, day?: number) { guests.list = v.friends.map((f) => ({ id: f.id, name: f.playerName, farm: f.farmName, look: f.look, snack: f.brings in symbols.ids ? f.brings : 'pastinake', active: f.active })); if (day !== undefined) guests.day = day; guests.rev++; }
/** Wer heute zum Fest gekommen ist, höchstens zehn */
export const seated = (s: SaveState): Guest[] => (feastNow(s) && guests.day === s.clock.dayIndex ? guests.list.slice(0, 10) : []);
const PLACES = [[-2, 3], [2, 3], [-5, 2], [5, 2], [0, 5], [-3, 6], [3, 6], [-6, 5], [6, 5], [0, 7]] as const;
export function guestStands(s: SaveState): (Guest & { x: number; y: number })[] { const f = feastNow(s); if (!f || guests.day !== s.clock.dayIndex) return []; const [x, y] = SPOTS[f.spot]!, free = PLACES.map(([a, b]) => [x + a, y + b] as const).filter(([a, b]) => !blocked(s, a, b) && !feastBlocked(s, a, b)); return seated(s).slice(0, free.length).map((g, i) => ({ ...g, x: free[i]![0], y: free[i]![1] })); }
