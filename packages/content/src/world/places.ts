/** Feste Orte der Außenkarte. Alle Angaben in Kacheln, Ursprung links oben. */
export const WORLD_W = 256, WORLD_H = 192;

export interface House { id: string; name: string; x: number; y: number; w: number; h: number; /** Bild in der Grafikliste */ art: string; /** Türspalte ab x */ door: number; /** erst nach diesem Stadtprojekt */ after?: string; /** Farmgebäude: steht nur, wenn gebaut */ farm?: string }
const h = (id: string, name: string, x: number, y: number, w: number, hh: number, door: number, o: Partial<House> = {}): House => ({ id, name, x, y, w, h: hh, art: id, door, ...o });
export const HOUSES: readonly House[] = [
  h('haus', 'Wohnhaus', 129, 59, 6, 3, 2), h('rathaus', 'Rathaus', 101, 108, 10, 7, 4), h('kramladen', 'Kramladen', 91, 113, 7, 5, 3), h('baeckerei', 'Bäckerei', 90, 126, 8, 5, 3), h('wirtshaus', 'Zum krummen Löffel', 103, 126, 10, 6, 4), h('post', 'Post', 113, 111, 5, 5, 2), h('schmiede', 'Schmiede', 123, 111, 7, 5, 2), h('bibliothek', 'Bibliothek und Museum', 118, 127, 10, 6, 4),
  h('winterstein', 'Haus Winterstein', 46, 112, 8, 5, 4), h('tierarzt', 'Tierarztpraxis', 74, 112, 8, 5, 3), h('pfeiffer', 'Haus Pfeiffer', 48, 127, 7, 5, 3), h('leeres', 'Leeres Haus', 74, 128, 7, 5, 3), h('zimmerei', 'Zimmerei', 79, 83, 9, 6, 3), h('huette', 'Hütte Grube', 88, 28, 6, 4, 2),
  h('praxis', 'Praxis Okoye', 190, 110, 9, 6, 5, { after: 'bruecke' }), h('theater', 'Theater', 226, 108, 12, 8, 6, { after: 'theater' }), h('gewaechshaus', 'Gewächshaus', 234, 128, 11, 6, 5, { after: 'gewaechshaus' }), h('hafenmeisterei', 'Hafenmeisterei', 107, 149, 9, 5, 5), h('fischhalle', 'Fischhalle', 120, 149, 9, 5, 4), h('werft', 'Werft', 141, 149, 10, 7, 2), h('pfahlhaus', 'Pfahlhaus', 214, 15, 7, 5, 3), h('eiskeller', 'Eiskeller', 191, 57, 6, 4, 2), h('elfenbaum', 'Elfenbaum', 16, 64, 8, 7, 4), h('leuchtturm', 'Leuchtturm', 220, 168, 4, 5, 2),
  h('huehnerhaus', 'Hühnerhaus', 113, 60, 6, 3, 2, { farm: 'huehnerhaus' }), h('stall', 'Stall', 143, 60, 6, 3, 3, { farm: 'stall' }), h('silo', 'Silo', 121, 60, 2, 2, 1, { farm: 'silo' }), h('pferdestall', 'Pferdestall', 136, 69, 5, 3, 1, { farm: 'pferdestall' }),
];
export const houseById = new Map(HOUSES.map((x) => [x.id, x]));
/** Kachel vor der Tür */
export const doorOf = (x: House): [number, number] => [x.x + x.door, x.y + x.h];

/** Gesperrte Gebiete, bis die Bedingung erfüllt ist */
export interface Gate { id: string; name: string; rect: [number, number, number, number]; hint: string }
export const GATES: readonly Gate[] = [
  { id: 'felssturz', name: 'Felssturz', rect: [122, 45, 144, 49], hint: 'Ein Felssturz. Egon sagt: „Ab dem 5. Tag habe ich Sprengpulver. Bring Kraft mit.“' },
  { id: 'bruecke', name: 'Haselbrücke', rect: [169, 112, 179, 132], hint: 'Von der Haselbrücke stehen nur noch Pfeiler. Adele im Rathaus sammelt Material für eine neue.' },
  { id: 'hecke', name: 'Dornenhecke', rect: [38, 66, 43, 86], hint: 'Die Ranken bewegen sich, sobald man hinfasst. Fünf Elfen könnten sie überreden.' },
  { id: 'moorpfad', name: 'Moorpfad', rect: [158, 12, 163, 32], hint: 'Hier verliert sich der Weg im Nebel. Jaro kennt jemanden, der ihn kennt.' },
];
/** Farmgebiet und Teile, die erst nach einem Landkauf nutzbar sind */
export const FARM = { x: 100, y: 52, w: 70, h: 48 } as const;
export const LAND_RECT: Record<'west' | 'ost', [number, number, number, number]> = { west: [100, 52, 111, 100], ost: [153, 52, 170, 100] };
export const START = { x: 131, y: 63 } as const;

/** Dinge mit festem Platz. `solid` in Kacheln breit, tief 1. */
export interface Prop { id: string; art: string; x: number; y: number; solid?: number; after?: string; before?: string; use?: string }
const p = (id: string, art: string, x: number, y: number, o: Partial<Prop> = {}): Prop => ({ id, art, x, y, ...o });
export const PROPS: readonly Prop[] = [
  p('briefkasten', 'briefkasten', 128, 64, { solid: 1, use: 'post' }), p('versand', 'versandkiste', 137, 64, { solid: 2, use: 'versand' }), p('ortsschild', 'ortsschild', 164, 119, { solid: 3 }),
  p('sockel', 'sockel', 144, 117, { solid: 2, use: 'sockel' }), p('brunnen', 'brunnen', 150, 124, { solid: 4, after: 'markt' }), p('brett', 'wegweiser', 99, 117, { solid: 1, use: 'brett' }), p('stand1', 'stand-rot', 135, 114, { solid: 3, after: 'markt', use: 'marktstand' }), p('stand2', 'stand-blau', 140, 131, { solid: 3, after: 'markt', use: 'marktstand' }), p('stand3', 'stand-gelb', 154, 115, { solid: 3, after: 'markt', use: 'marktstand' }), p('stand4', 'stand-gruen', 154, 131, { solid: 3, after: 'markt', use: 'eigenstand' }),
  p('bank1', 'bank', 139, 119, { solid: 2 }), p('bank2', 'bank', 147, 131, { solid: 2 }), p('bank3', 'bank', 114, 120, { solid: 2 }), p('bank4', 'bank', 66, 118, { solid: 2 }), p('bank5', 'bank', 208, 95, { solid: 2 }), p('schild1', 'wegweiser', 122, 119, { solid: 1 }), p('schild2', 'wegweiser', 73, 80, { solid: 1 }), p('schild3', 'wegweiser', 59, 124, { solid: 1 }), p('schild4', 'wegweiser', 131, 124, { solid: 1 }),
  p('boot1', 'boot', 118, 178), p('boot2', 'boot', 153, 176, { after: 'hafen' }), p('faehre', 'faehre', 128, 180, { after: 'hafen' }), p('fahrplan', 'wegweiser', 122, 170, { solid: 1, after: 'hafen', use: 'faehre' }), p('fahrplan2', 'wegweiser', 215, 179, { solid: 1, after: 'hafen', use: 'faehre' }), p('mine', 'mine', 104, 16, { solid: 0, use: 'mine' }),
  ...[[96, 120], [108, 120], [118, 119], [128, 120], [139, 125], [152, 121], [63, 120], [49, 120], [80, 120], [135, 143], [131, 158], [115, 158], [148, 158], [188, 120], [204, 120], [222, 120], [240, 120], [95, 133], [115, 135], [130, 133]].map(([x, y], i) => p(`laterne${i}`, 'strassenlaterne', x!, y!, { solid: 1, after: 'laternen' })),
];

/** Benannte Punkte für Tagesabläufe, Feste und Reisen */
export const SPOTS: Record<string, [number, number]> = {
  dorfplatz: [108, 122], markt: [144, 122], sockel: [146, 119], stand1: [135, 112], stand2: [140, 129], stand3: [154, 113], wohnviertel: [62, 121], festwiese: [66, 155], strand: [62, 172], strand2: [40, 174], hafen: [134, 165], steg: [124, 176], steg2: [112, 176], steg3: [148, 176], wald: [70, 82], waldrand: [72, 98], mine: [104, 19], berge: [112, 27], see: [212, 94], seeufer: [196, 66], ostufer: [212, 121], hain: [24, 78], hain2: [31, 73], moor: [206, 24], moor2: [190, 20], insel: [217, 177], farm: [127, 68], rathausplatz: [106, 118], wirtshausgarten: [116, 134], bibgarten: [126, 135], fluss: [164, 90], schleuse: [164, 96],
};
/** Hier spawnen wilde Funde: Gegend → Rechteck */
export const FORAGE_AREAS: Record<string, [number, number, number, number]> = { wald: [46, 52, 95, 101], wiese: [43, 109, 91, 167], strand: [8, 168, 101, 176], berge: [64, 12, 146, 42], moor: [170, 8, 246, 40], hain: [9, 54, 36, 92], insel: [209, 168, 234, 182] };
