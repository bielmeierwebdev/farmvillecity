/** Innenräume. Koordinaten in Kacheln ab der linken oberen Bodenkachel; die Wand steht darüber. Möbel stehen mit dem Fuß auf (x, y). */
export interface Furn { art: string; x: number; y: number; w?: number; use?: string; /** hängt an der Wand oder liegt flach */ flat?: boolean }
export interface Room { id: string; w: number; h: number; floor: string; wall: string; door: number; furn: Furn[]; /** Plätze für Bewohner */ spots: [number, number][]; shop?: string }
const m = (art: string, x: number, y: number, w = 1, use?: string): Furn => ({ art, x, y, ...(w !== 1 ? { w } : {}), ...(use ? { use } : {}) }), flach = (art: string, x: number, y: number): Furn => ({ art, x, y, flat: true });
const r = (id: string, w: number, h: number, floor: string, wall: string, door: number, spots: [number, number][], furn: Furn[], shop?: string): Room => ({ id, w, h, floor, wall, door, spots, furn, ...(shop ? { shop } : {}) });
const theke = (x: number, y: number, n: number, use: string) => Array.from({ length: n }, (_, k) => m('theke', x + k, y, 1, use));
export const ROOMS: readonly Room[] = [
  r('haus', 9, 6, 'dielen', 'gelb', 4, [[6, 3]], [flach('teppich', 4, 4), m('bett', 1, 2, 2, 'bett'), m('kamin', 6, 0, 2), flach('fensterbank', 3, -1), m('tisch', 7, 4, 2), m('stuhl', 6, 4), m('pflanze', 0, 5)]),
  r('haus2', 13, 7, 'dielen', 'gelb', 4, [[6, 4], [10, 4]], [flach('teppich', 4, 5), m('bett', 1, 2, 2, 'bett'), m('kamin', 6, 0, 2), flach('fensterbank', 8, -1), m('kuehlschrank', 9, 0, 1, 'kueche'), m('herd', 10, 0, 1, 'kueche'), m('spuele', 12, 0, 2, 'kueche'), m('tisch', 9, 5, 2), m('stuhl', 8, 5), m('stuhl', 11, 5), m('pflanze', 0, 6), m('schrank', 4, 0, 2)]),
  r('haus3', 17, 9, 'parkett', 'gruen', 4, [[7, 5], [13, 4]], [flach('teppich', 5, 6), m('doppelbett', 1, 3, 3, 'bett'), m('kamin', 7, 0, 2), flach('fensterbank', 3, -1), flach('fensterbank', 14, -1), m('kuehlschrank', 10, 0, 1, 'kueche'), m('herd', 11, 0, 1, 'kueche'), m('spuele', 13, 0, 2, 'kueche'), m('rundtisch', 12, 6, 2), m('stuhl', 10, 6), m('stuhl', 14, 6), m('pflanze', 0, 8), m('pflanze', 16, 8), m('schrank', 5, 0, 2), m('regal', 16, 0, 2), flach('bild', 9, -1)]),
  r('rathaus', 13, 8, 'parkett', 'rot', 6, [[6, 2], [9, 5]], [m('regal', 1, 0, 2), m('regal', 3, 0, 2), m('regal', 11, 0, 2), flach('bild', 6, -1), m('tisch', 6, 3, 2, 'projekte'), m('tisch', 2, 5, 2), m('stuhl', 1, 5), m('zeichentisch', 10, 3, 2, 'projekte'), m('pflanze', 0, 7), m('pflanze', 12, 7), m('kamin', 8, 0, 2)]),
  r('kramladen', 11, 7, 'dielen', 'gelb', 5, [[8, 1], [4, 4]], [...theke(6, 2, 5, 'laden'), m('waren', 1, 0, 2), m('waren', 3, 0, 2), m('waren', 5, 0, 2), m('fass', 0, 4), m('fass', 0, 5), m('kiste', 10, 5), m('waren', 2, 4, 2)], 'kramladen'),
  r('baeckerei', 11, 7, 'fliesen', 'rosa', 5, [[3, 1], [7, 4]], [...theke(1, 2, 5, 'laden'), m('ofen', 8, 0, 2), m('waren', 1, 0, 2), m('tisch', 8, 4, 2), m('fass', 10, 2), m('fass', 0, 6)], 'baeckerei'),
  r('wirtshaus', 16, 9, 'dunkel', 'holz', 8, [[3, 1], [8, 4], [11, 4], [7, 6], [12, 6], [5, 5], [10, 7], [14, 3]], [...theke(1, 2, 6, 'laden'), m('fass', 0, 0), m('fass', 1, 0), m('regal', 4, 0, 2), m('kamin', 9, 0, 2), m('klavier', 14, 1, 2), m('rundtisch', 9, 5, 2), m('stuhl', 10, 5), m('rundtisch', 3, 6, 2), m('stuhl', 1, 6), m('rundtisch', 13, 7, 2), m('stuhl', 14, 7), m('schachbrett', 6, 8)], 'wirtshaus'),
  r('post', 8, 6, 'dielen', 'blau', 4, [[5, 1]], [...theke(3, 2, 4, 'freunde'), m('regal', 1, 0, 2), m('regal', 6, 0, 2), m('kiste', 0, 4), m('kiste', 1, 4), m('kiste', 0, 5)]),
  r('schmiede', 11, 7, 'stein', 'stein', 5, [[3, 3], [8, 2]], [m('schmiedefeuer', 3, 1, 2), m('amboss', 5, 3, 1, 'schmiede'), ...theke(7, 3, 4, 'schmiede'), m('fass', 0, 5), m('kiste', 10, 5), m('kiste', 0, 1), m('regal', 9, 0, 2)], 'schmiede'),
  r('bibliothek', 16, 9, 'parkett', 'gruen', 8, [[8, 2], [5, 5], [6, 6], [9, 6], [11, 5], [7, 4]], [m('regal', 1, 0, 2), m('regal', 3, 0, 2), m('regal', 5, 0, 2), m('regal', 11, 0, 2), m('regal', 13, 0, 2), m('regal', 15, 0, 2), ...theke(7, 3, 2, 'museum'), m('museumsstuecke', 1, 4, 2, 'museum'), m('museumsstuecke', 1, 6, 2, 'museum'), m('museumsstuecke', 14, 4, 2, 'museum'), m('vitrine', 14, 6, 2, 'museum'), flach('teppich', 8, 6), m('notenpult', 12, 7)]),
  r('winterstein', 10, 6, 'parkett', 'flieder', 5, [[4, 3], [6, 3]], [m('schrank', 1, 0, 2), m('kamin', 5, 0, 2), m('rundtisch', 5, 4, 2), m('stuhl', 3, 4), m('stuhl', 7, 4), m('regal', 8, 0, 2), m('pflanze', 9, 5), m('bett', 1, 4, 2)]),
  r('tierarzt', 11, 7, 'fliesen', 'gruen', 5, [[7, 3], [3, 4]], [...theke(1, 2, 3, 'tiere'), m('liege', 8, 2, 2), m('schrank', 5, 0, 2), m('waren', 1, 0, 2), m('nest', 10, 5), m('regal', 9, 0, 2), m('pflanze', 0, 6)], 'tierarzt'),
  r('pfeiffer', 9, 6, 'dielen', 'blau', 4, [[5, 3]], [m('bett', 1, 2, 2), m('schrank', 4, 0, 2), m('tisch', 7, 3, 2), m('kiste', 0, 5), m('kiste', 1, 5), m('regal', 7, 0, 2)]),
  r('leeres', 8, 5, 'dunkel', 'weiss', 4, [], [m('kiste', 1, 1), m('kiste', 6, 0), m('fass', 7, 3)]),
  r('zimmerei', 12, 7, 'dielen', 'holz', 4, [[6, 3], [9, 4]], [m('zeichentisch', 3, 2, 2, 'bauen'), ...theke(8, 3, 3, 'bauen'), m('regal', 1, 0, 2), m('kiste', 0, 5), m('kiste', 1, 5), m('kiste', 0, 4), m('bett', 10, 2, 2), m('tisch', 6, 1, 2)], 'zimmerei'),
  r('huette', 8, 6, 'dunkel', 'holz', 4, [[3, 2], [5, 4]], [m('kamin', 2, 0, 2), ...theke(5, 2, 3, 'laden'), m('schachbrett', 1, 4), m('bett', 7, 5, 2), m('fass', 0, 0)], 'huette'),
  r('praxis', 13, 7, 'fliesen', 'blau', 6, [[4, 3], [9, 4], [10, 5]], [...theke(1, 2, 3, 'laden'), m('liege', 6, 2, 2), m('schrank', 4, 0, 2), m('regal', 1, 0, 2), m('bett', 10, 2, 2), m('bett', 12, 2, 2), m('tisch', 8, 6, 2), m('pflanze', 0, 6)], 'praxis'),
  r('theater', 15, 9, 'dunkel', 'rot', 7, [[7, 2], [10, 4]], [m('klavier', 3, 1, 2), m('schrank', 12, 0, 2, 'kostueme'), m('notenpult', 6, 2), flach('teppich', 7, 4), ...[3, 5, 9, 11].flatMap((x) => [m('stuhl', x, 5), m('stuhl', x, 7)])]),
  r('gewaechshaus', 14, 9, 'stein', 'weiss', 7, [], [m('fass', 0, 0), m('pflanze', 13, 0), m('pflanze', 0, 8), m('pflanze', 13, 8)]),
  r('hafenmeisterei', 11, 6, 'dielen', 'blau', 5, [[4, 3], [7, 3]], [m('bett', 1, 2, 2), m('bett', 10, 2, 2), m('kamin', 5, 0, 2), flach('fensterbank', 3, -1), m('tisch', 5, 4, 2), m('fass', 0, 5), m('schrank', 8, 0, 2)]),
  r('fischhalle', 11, 6, 'stein', 'blau', 5, [[3, 1], [8, 3]], [...theke(1, 2, 4, 'laden'), m('fass', 6, 0), m('fass', 7, 0), m('kiste', 9, 0), m('kiste', 10, 0), m('waren', 2, 0, 2), m('kiste', 10, 5)], 'angelladen'),
  r('werft', 13, 7, 'dielen', 'holz', 3, [[5, 3]], [m('zeichentisch', 9, 2, 2), m('kiste', 0, 0), m('kiste', 1, 0), m('fass', 12, 5), m('fass', 11, 5), m('regal', 5, 0, 2)]),
  r('pfahlhaus', 9, 6, 'dielen', 'gruen', 4, [[5, 3]], [m('zeichentisch', 5, 1, 2), m('bett', 1, 2, 2), m('regal', 8, 0, 2), m('pflanze', 8, 5), m('fass', 0, 5)]),
  r('eiskeller', 7, 5, 'eis', 'eis', 3, [[4, 2]], [m('kiste', 0, 0), m('kiste', 6, 0), m('fass', 6, 3)]),
  r('elfenbaum', 11, 7, 'moos', 'wurzel', 5, [[6, 3]], [m('pflanze', 1, 0), m('pflanze', 9, 0), m('pflanze', 0, 4), m('pflanze', 10, 5), m('nest', 4, 2), m('nest', 8, 4), m('rundtisch', 3, 5, 2)]),
  r('leuchtturm', 7, 6, 'stein', 'stein', 3, [[3, 2]], [m('regal', 1, 0, 2), m('bett', 5, 2, 2), m('tisch', 2, 3, 2, 'tagebuch'), m('fass', 6, 5)]),
  r('huehnerhaus', 11, 7, 'stroh', 'holz', 5, [], [m('heuraufe', 3, 0, 2, 'futter'), m('heuraufe', 7, 0, 2, 'futter'), m('nest', 0, 2), m('nest', 0, 4), m('nest', 10, 2), m('nest', 10, 4)]),
  r('stall', 13, 8, 'stroh', 'holz', 6, [], [m('heuraufe', 2, 0, 2, 'futter'), m('heuraufe', 6, 0, 2, 'futter'), m('heuraufe', 10, 0, 2, 'futter'), m('fass', 0, 7), m('kiste', 12, 7)]),
  r('pferdestall', 7, 6, 'stroh', 'holz', 3, [], [m('heuraufe', 3, 0, 2)]),
];
export const roomById = new Map(ROOMS.map((x) => [x.id, x]));
/** Beete im Gewächshaus: 10 x 4 */
export const GREENHOUSE = { x: 2, y: 3, w: 10, h: 4 } as const;
/** Kleidung und Aussehen der Spielfigur */
export const LOOKS = {
  hair: [['kurz', 'Kurz'], ['wuschel', 'Wuschelig'], ['bob', 'Bob'], ['zopf', 'Pferdeschwanz'], ['lang', 'Lang'], ['locken', 'Locken']], cut: [['latzhose', 'Latzhose'], ['hemd', 'Hemd und Hose'], ['rock', 'Rock']],
  skin: ['#ffdcc0', '#f4bc94', '#dc9c70', '#b87848', '#8c5434', '#5c3424'], hairColor: ['#b4723c', '#5c3424', '#2c2430', '#e8c060', '#d8602c', '#a83428', '#c8c4d4', '#4c78b8', '#d878a8', '#5c9c5c'], top: ['#e05c50', '#4c88c8', '#58a858', '#e8b03c', '#a868c0', '#e8e0d0', '#54505c', '#e888a8'], pants: ['#4c7cb8', '#6c5040', '#54505c', '#5c8c50', '#a04c50', '#c8b080'],
} as const;
