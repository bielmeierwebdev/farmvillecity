import { roomById, sizeOf, type Furn } from './rooms';

/**
 * Einrichten im eigenen Wohnhaus. Fenster und Fußmatte gehören zum Haus, alles andere lässt sich verschieben und einlagern.
 * Ein Möbelstück im Spielstand ist nur Bildname und Ort, alles Weitere folgt aus dem Bildnamen.
 */
export const HOME_ROOMS = ['haus', 'haus2', 'haus3'] as const;
export const isHome = (room: string) => (HOME_ROOMS as readonly string[]).includes(room);
export interface Placed { a: string; x: number; y: number }
/** Wandstücke: Breite in Bildpunkten und Höhe über dem Boden */
const WALL: Record<string, [number, number]> = { 'bild/see': [18, 22], 'bild/kind': [18, 22], 'bild/ahne/kirsch/14/18': [16, 18], 'bild/berg/nuss/20/16': [22, 22], wandlampe: [12, 18], wimpel: [66, 34], pfannen: [32, 26] };
const USES: Record<string, string> = { bett: 'bett', doppelbett: 'bett', schrank: 'kleider', kuehlschrank: 'kueche', zeile: 'kueche', herd: 'kueche', spuele: 'kueche' };
const NAMES: Record<string, string> = {
  bett: 'Bett', doppelbett: 'Doppelbett', nachttisch: 'Nachttisch', schrank: 'Kleiderschrank', kamin: 'Kamin', zimmerpflanze: 'Zimmerpflanze', stuhl: 'Stuhl', sessel: 'Sessel', decktisch: 'Tisch mit Decke', kiste: 'Kiste', teppich: 'Teppich', kuehlschrank: 'Kühlschrank', zeile: 'Küchenschrank', herd: 'Herd', spuele: 'Spüle', tafel: 'Esstisch', decktafel: 'Esstisch mit Decke', sack: 'Mehlsack', regalschmal: 'Schmales Regal', regal: 'Bücherregal', niedrigregal: 'Niedriges Regal', kommode: 'Kommode', spielkiste: 'Spielkiste', korb: 'Korb', klavier: 'Klavier', tischchen: 'Tischchen',
  'bild/see': 'Bild vom See', 'bild/kind': 'Kinderbild', 'bild/ahne': 'Ahnenbild', 'bild/berg': 'Bild vom Berg', wandlampe: 'Wandlampe', wimpel: 'Wimpelkette', pfannen: 'Pfannenleiste',
};
const head = (a: string) => a.split('/')[0]!;
export const furnName = (a: string) => NAMES[a.split('/').slice(0, 2).join('/')] ?? NAMES[head(a).split('-')[0]!] ?? a;
export type FurnKind = 'boden' | 'teppich' | 'wand';
export const furnKind = (a: string): FurnKind => (WALL[a] ? 'wand' : head(a) === 'teppich' ? 'teppich' : 'boden');
export const wallSize = (a: string) => (a.startsWith('fenster-breit') ? [50, 23] : a.startsWith('fenster') ? [34, 24] : WALL[a] ?? [16, 17]) as [number, number];
/** Stellfläche in Kacheln, auch für Teppiche */
export const furnSize = (a: string): [number, number] => { if (furnKind(a) !== 'teppich') return sizeOf(a); const q = a.split('/'); return [Number(q[2]), Number(q[3])]; };
/** Stühle und Sessel lassen sich drehen */
const RING: Record<string, string[]> = { stuhl: ['v', 'l', 'h', 'r'], sessel: ['r', 'l'] };
export function turned(a: string, n = 1): string { const q = /^(stuhl|sessel)-([vhlr])(.*)$/.exec(a); if (!q) return a; const r = RING[q[1]!]!; return `${q[1]}-${r[(r.indexOf(q[2]!) + n) % r.length]}${q[3]}`; }
export const canTurn = (a: string) => turned(a) !== a;
/** Gehört fest zum Haus */
export const isFixed = (f: Furn) => f.art === 'matte' || f.art.startsWith('fenster');
export function furnOfPlaced(p: Placed): Furn {
  const k = furnKind(p.a); if (k === 'wand') return { art: p.a, x: p.x, y: p.y, w: 1, h: 1, flat: true, wall: wallSize(p.a)[1] }; if (k === 'teppich') return { art: p.a, x: p.x, y: p.y, w: 1, h: 1, flat: true };
  const [w, h] = sizeOf(p.a), use = USES[head(p.a)]; return { art: p.a, x: p.x, y: p.y, w, h, ...(use ? { use } : {}) };
}
const standard = new Map<string, readonly Placed[]>();
/** So steht das Haus, wenn man einzieht */
export function defaultHome(room: string): readonly Placed[] { let l = standard.get(room); if (!l) standard.set(room, (l = roomById.get(room)!.furn.filter((f) => !isFixed(f)).map((f) => ({ a: f.art, x: f.x, y: f.y })))); return l; }
/** Alle Bilder, die im Wohnhaus vorkommen können, auch gedreht */
export const homeArts = (): string[] => [...new Set(HOME_ROOMS.flatMap((r) => defaultHome(r).flatMap((p) => [0, 1, 2, 3].map((n) => turned(p.a, n)))))];
