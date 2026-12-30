/** Orte der Außenkarte. Alle Angaben in Kacheln, Ursprung links oben. Was außerhalb des Hofs liegt, kommt aus karten/welt.tmj und lässt sich in Tiled verschieben. */
import { ORTE } from './orte';
export const WORLD_W = 256, WORLD_H = 192;

export interface House { id: string; name: string; x: number; y: number; w: number; h: number; /** Bild in der Grafikliste */ art: string; /** Türspalte ab x */ door: number; /** erst nach diesem Stadtprojekt */ after?: string; /** Farmgebäude: steht nur, wenn gebaut */ farm?: string; /** steht fest auf dem Hof, nicht in der Karte änderbar */ hof?: true }
type Rect = [number, number, number, number];
/** Was der Einlese-Schritt aus der Karte holt */
export interface Orte { haeuser: Record<string, [number, number]>; sperren: Record<string, Rect>; punkte: Record<string, [number, number]>; funde: Record<string, Rect>; dinge: Prop[] }
const h = (id: string, name: string, x: number, y: number, w: number, hh: number, door: number, o: Partial<House> = {}): House => ({ id, name, x, y, w, h: hh, art: id, door, hof: true, ...o });
const d = (id: string, name: string, w: number, hh: number, door: number, o: Partial<House> = {}): House => { const [x, y] = ORTE.haeuser[id]!; return { id, name, x, y, w, h: hh, art: id, door, ...o }; };
export const HOUSES: readonly House[] = [
  h('haus', 'Wohnhaus', 129, 59, 6, 3, 2), d('rathaus', 'Rathaus', 10, 7, 4), d('kramladen', 'Kramladen', 7, 5, 3), d('baeckerei', 'Bäckerei', 8, 5, 3), d('wirtshaus', 'Zum krummen Löffel', 10, 6, 4), d('post', 'Post', 5, 5, 2), d('schmiede', 'Schmiede', 7, 5, 2), d('bibliothek', 'Bibliothek und Museum', 10, 6, 4),
  d('winterstein', 'Haus Winterstein', 8, 5, 4), d('tierarzt', 'Tierarztpraxis', 8, 5, 3), d('pfeiffer', 'Haus Pfeiffer', 7, 5, 3), d('leeres', 'Leeres Haus', 7, 5, 3), d('zimmerei', 'Zimmerei', 9, 6, 3), d('huette', 'Hütte Grube', 6, 4, 2),
  d('praxis', 'Praxis Okoye', 9, 6, 5, { after: 'bruecke' }), d('theater', 'Theater', 12, 8, 6, { after: 'theater' }), d('gewaechshaus', 'Gewächshaus', 11, 6, 5, { after: 'gewaechshaus' }), d('hafenmeisterei', 'Hafenmeisterei', 9, 5, 5), d('fischhalle', 'Fischhalle', 9, 5, 4), d('werft', 'Werft', 10, 7, 2), d('pfahlhaus', 'Pfahlhaus', 7, 5, 3), d('eiskeller', 'Eiskeller', 6, 4, 2), d('elfenbaum', 'Elfenbaum', 8, 7, 4), d('leuchtturm', 'Leuchtturm', 4, 5, 2),
  h('huehnerhaus', 'Hühnerhaus', 113, 60, 6, 3, 2, { farm: 'huehnerhaus' }), h('stall', 'Stall', 143, 60, 6, 3, 3, { farm: 'stall' }), h('silo', 'Silo', 121, 60, 2, 2, 1, { farm: 'silo' }), h('pferdestall', 'Pferdestall', 136, 69, 5, 3, 1, { farm: 'pferdestall' }),
];
export const houseById = new Map(HOUSES.map((x) => [x.id, x]));
/** Kachel vor der Tür */
export const doorOf = (x: House): [number, number] => [x.x + x.door, x.y + x.h];

/** Gesperrte Gebiete, bis die Bedingung erfüllt ist */
export interface Gate { id: string; name: string; rect: [number, number, number, number]; hint: string }
export const GATES: readonly Gate[] = [
  { id: 'felssturz', name: 'Felssturz', rect: ORTE.sperren.felssturz!, hint: 'Ein Felssturz. Egon sagt: „Ab dem 5. Tag habe ich Sprengpulver. Bring Kraft mit.“' },
  { id: 'bruecke', name: 'Haselbrücke', rect: ORTE.sperren.bruecke!, hint: 'Von der Haselbrücke stehen nur noch Pfeiler. Adele im Rathaus sammelt Material für eine neue.' },
  { id: 'hecke', name: 'Dornenhecke', rect: ORTE.sperren.hecke!, hint: 'Die Ranken bewegen sich, sobald man hinfasst. Fünf Elfen könnten sie überreden.' },
  { id: 'moorpfad', name: 'Moorpfad', rect: ORTE.sperren.moorpfad!, hint: 'Hier verliert sich der Weg im Nebel. Jaro kennt jemanden, der ihn kennt.' },
];
/** Farmgebiet und Teile, die erst nach einem Landkauf nutzbar sind */
export const FARM = { x: 100, y: 52, w: 70, h: 48 } as const;
export const LAND_RECT: Record<'west' | 'ost', [number, number, number, number]> = { west: [100, 52, 111, 100], ost: [153, 52, 170, 100] };
export const START = { x: 131, y: 63 } as const;

/** Freundschaftsbaum neben dem Haus */
export const TREE = { x: 125, y: 64 } as const;
/** Brunnen vor dem Haus, zwei Kacheln breit. Diese Kacheln sind auf jedem Hof belegt. */
export const WELL = { x: 132, y: 68 } as const;
export const WELL_TILES = [[131, 68], [132, 68]] as const;

/** Dinge mit festem Platz. `solid` in Kacheln breit, tief 1. */
export interface Prop { id: string; art: string; x: number; y: number; solid?: number; after?: string; before?: string; use?: string }
const p = (id: string, art: string, x: number, y: number, o: Partial<Prop> = {}): Prop => ({ id, art, x, y, ...o });
export const HOF_DINGE: readonly Prop[] = [
  p('briefkasten', 'briefkasten', 128, 64, { solid: 1, use: 'post' }), p('versand', 'versandkiste', 137, 64, { solid: 2, use: 'versand' }), p('freundschaftsbaum', 'freundschaftsbaum', TREE.x, TREE.y, { solid: 1, use: 'freundesbaum' }),
  p('hofbrunnen', 'hofbrunnen', WELL.x, WELL.y, { solid: 2, use: 'brunnen' }),
];
export const PROPS: readonly Prop[] = [...HOF_DINGE, ...ORTE.dinge];

/** Benannte Punkte für Tagesabläufe, Feste und Reisen */
export const SPOTS = ORTE.punkte;
/** Hier spawnen wilde Funde: Gegend → Rechteck */
export const FORAGE_AREAS = ORTE.funde;
/** Namen, auf die sich Tagesabläufe, Feste und Regeln verlassen. Die Karte muss jeden davon enthalten. */
export const ORT_NAMEN = {
  punkte: ['dorfplatz', 'markt', 'sockel', 'stand1', 'stand2', 'stand3', 'wohnviertel', 'festwiese', 'strand', 'strand2', 'hafen', 'steg', 'steg2', 'steg3', 'wald', 'waldrand', 'mine', 'berge', 'see', 'seeufer', 'ostufer', 'hain', 'hain2', 'moor', 'moor2', 'insel', 'farm', 'rathausplatz', 'wirtshausgarten', 'bibgarten', 'fluss', 'schleuse'],
  sperren: ['felssturz', 'bruecke', 'hecke', 'moorpfad'],
  funde: ['wald', 'wiese', 'strand', 'berge', 'moor', 'hain', 'insel'],
};
