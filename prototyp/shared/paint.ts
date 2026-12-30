import type { FarmObject, ObjectKind } from './objects';

/** Farbtöpfe je Fläche. Gespeichert wird nur der Name, gezeichnet wird mit getauschter Farbrampe. */
export const PAINTS = {
  roof: { brick: ['Ziegelrot', '#d4694a'], red: ['Scheunenrot', '#b9483c'], slate: ['Schiefer', '#6d7488'], blue: ['Taubenblau', '#5a7fa8'], green: ['Moosgrün', '#5f8f5c'], teal: ['Petrol', '#4f938d'], plum: ['Pflaume', '#8a628f'], brown: ['Nussbraun', '#8a6248'], sun: ['Honig', '#dba548'], pink: ['Altrosa', '#d98aa5'] },
  wall: { cream: ['Creme', '#f7e8c9'], white: ['Weiß', '#f4f1ea'], yellow: ['Butterblume', '#f3d48a'], peach: ['Pfirsich', '#f2bd97'], rose: ['Rosenholz', '#efb6bd'], mint: ['Minze', '#b9dcc0'], sky: ['Himmelblau', '#b3d3e6'], lilac: ['Flieder', '#cfc0e4'], red: ['Schwedenrot', '#b9483c'], green: ['Salbei', '#7fa67a'], teal: ['Meerblau', '#6f9fa8'], grey: ['Nebelgrau', '#b4b8c2'] },
  accent: { red: ['Mohnrot', '#d2574c'], orange: ['Kürbis', '#e5924a'], yellow: ['Sonnengelb', '#eec04e'], green: ['Blattgrün', '#6fa35a'], teal: ['Petrol', '#4d9a8c'], blue: ['Kornblau', '#4f83b8'], navy: ['Nachtblau', '#46587f'], violet: ['Veilchen', '#8a6cae'], pink: ['Rosa', '#e58aae'], brown: ['Nussbraun', '#8a6248'], white: ['Weiß', '#f4f1ea'] },
  wood: { white: ['Weiß', '#f1ede4'], grey: ['Silbergrau', '#a9adb5'], brown: ['Nussbraun', '#8f5f3f'], dark: ['Räuchereiche', '#5f4a44'], red: ['Schwedenrot', '#b9544a'], green: ['Salbei', '#7fa67a'], blue: ['Taubenblau', '#6b93b8'], rose: ['Altrosa', '#e3a5b4'], yellow: ['Honig', '#e6c46a'] },
} as const satisfies Record<string, Record<string, readonly [name: string, color: string]>>;
export type PaintSet = keyof typeof PAINTS;
/** Was wo gestrichen ist, etwa `{ roof: 'blue' }`. Fehlt etwas, bleibt die Farbe ab Werk. */
export type Paintwork = Partial<Record<string, string>>;
/** Eine streichbare Fläche. `from` sind die Farben im Bild, jede weitere wird etwas dunkler gestrichen. */
export interface Coat { id: string; name: string; set: PaintSet; from: string[] }
const c = (id: string, name: string, set: PaintSet, ...from: string[]): Coat => ({ id, name, set, from });
const HOME = [c('roof', 'Dach', 'roof', '#d4694a'), c('wall', 'Wände', 'wall', '#f7e8c9'), c('door', 'Haustür', 'accent', '#4d9a8c'), c('shutter', 'Fensterläden', 'accent', '#6fa35a')];
const COATS: Partial<Record<ObjectKind, Coat[]>> = {
  house: HOME, house2: HOME, house3: [c('roof', 'Dach', 'roof', '#5a7fa8'), HOME[1], HOME[2], c('shutter', 'Fensterläden', 'accent', '#4f7f9c')],
  barn: [c('roof', 'Dach', 'roof', '#7a6a78'), c('wall', 'Wände', 'wall', '#b9483c', '#a63f35')], stall: [c('awning', 'Markise', 'accent', '#dd5f52')],
  coop: [c('roof', 'Dach', 'roof', '#d4694a', '#5f8f5c', '#5a7fa8'), c('wall', 'Wände', 'wall', '#f2c879')], shed: [c('roof', 'Dach', 'roof', '#b9483c', '#8a6248', '#6d7488'), c('wall', 'Wände', 'wall', '#6f9fa8')],
  fence: [c('wood', 'Holz', 'wood', '#d8b083', '#c49566')], gate: [c('wood', 'Holz', 'wood', '#d8b083', '#c99a68')], bench: [c('wood', 'Holz', 'wood', '#a87850')],
  swing: [c('wood', 'Holz', 'wood', '#c08a56'), c('cloth', 'Dach', 'accent', '#ef8a4e')], picnic: [c('wood', 'Holz', 'wood', '#c08a56'), c('cloth', 'Tischdecke', 'accent', '#d9544a')], flower_cart: [c('wood', 'Holz', 'wood', '#c08a56')],
};
export const coatsOf = (k: ObjectKind): Coat[] => COATS[k] ?? [];
export const paintName = (set: PaintSet, id: string) => (PAINTS[set] as Record<string, readonly [string, string]>)[id];
export const lookFits = (k: ObjectKind, look: Paintwork | null | undefined) => Object.entries(look ?? {}).every(([slot, id]) => { const e = coatsOf(k).find((q) => q.id === slot); return !!e && !!id && Object.hasOwn(PAINTS[e.set], id); });
/** Kurzname eines Anstrichs, leer für die Farben ab Werk. */
export const lookSig = (k: ObjectKind, look: Paintwork | null | undefined) => (look ? coatsOf(k).filter((e) => look[e.id]).map((e) => `${e.id}-${look[e.id]}`).join('~') : '');
const darker = (hex: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
/** Welche Farbe im Bild wird durch welche ersetzt? */
export const swapsOf = (k: ObjectKind, look: Paintwork | null | undefined): [from: string, to: string][] => coatsOf(k).flatMap((e) => { const p = look?.[e.id] ? paintName(e.set, look[e.id]!) : undefined; return p ? e.from.map((f, i): [string, string] => [f, i ? darker(p[1], 0.9) : p[1]]) : []; });
/** Alle zusammenhängenden Teile eines Zauns, die sich genauso streichen lassen. */
export function fenceRun(objects: Record<string, FarmObject>, start: FarmObject): FarmObject[] {
  const at = new Map(Object.values(objects).filter((o) => o.kind === 'fence' || o.kind === 'gate').map((o) => [`${o.x},${o.y}`, o])), seen = new Set([start]), todo = [start];
  for (let o = todo.pop(); o; o = todo.pop()) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at.get(`${o.x + a},${o.y + b}`); if (n && !seen.has(n)) { seen.add(n); todo.push(n); } }
  return [...seen];
}
