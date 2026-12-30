/** Haltungen der Spielfigur neben Laufen und Stehen: arbeiten, tragen, reiten, essen, tanzen.
 * Punkte sind Spalten und Reihen wie in koerper.mjs (Reihe 14 = Schulterhöhe), jeder Arm eine Linie Schulter, Ellbogen, Hand.
 * `f` wählt das Beinbild, `beine` ersetzt es. links = Blick nach links, rechts wird gespiegelt. */
const L = [3, 16], R = [13, 16], S = [8, 16], m = (P) => P.map(([x, y]) => [16 - x, y]), beide = (P) => [P, m(P)], kurz = beide([L, [3, 19]]);
const SITZ = {
  vorn: ['..KKVOOOOOOOooKK..', '.KVOOOOOOOOOOOooK.', 'KVOOOOKKKKKKOOOooK', 'KVOOOK......KOOooK', 'KooooK......KooooK', 'KRRRrK......KRRRrK', 'KQRRrK......KRRRrK', 'KQRRrK......KRRRrK', '.KKKK........KKKK.', '..................'],
  links: ['...KVVOOOOOOoK....', '..KVOOOOOOOOooK...', '..KVOOOOOOoooK....', '..KVOOOoKKKKK.....', '..KOOOooK.........', '..KooooK..........', '..KRRRrK..........', '.KQRRRrK..........', 'KQRRRRrK..........', 'KKKKKKKK..........'],
};
SITZ.hinten = SITZ.vorn;
const hoch = beide([L, [0, 12], [1, 6]]), stemmt = beide([L, [-1, 11], [1, 3]]), stemmtSeite = [[S, [10, 11], [9, 3]]];
const trag = (f) => ({ f, arme: { vorn: stemmt, hinten: stemmt, links: stemmtSeite } });
const tanz = (f, vorn, links, hinten = vorn) => ({ f, arme: { vorn, hinten, links } });
const auf = [L, [0, 12], [0, 6]], ab = [R, [17, 18], [15, 21]];
/** Bewohner auf Stuhl, Hocker oder Sessel. Von hinten verdeckt der Sitz die Beine. Die Arme bleiben, wie die Figur sie sonst hält. */
export const SITZEND = { f: -1, sitz: true, beine: {
  vorn: ['..KKVOOOOOOOOoKK..', '..KVOOOOOOOOOOoK..', '..KVOOOooKVOOooK..', '..KooooKKKKooooK..', '...KVOoK..KVOoK...', '...KRRrK..KRRrK...', '...KQRrK..KQRrK...', '..KQRRrK..KRRRrK..', '..KKKKKK..KKKKKK..'],
  hinten: ['..KKVOOOOOOOOoKK..', '..KVOOOOOOOOOOoK..', '..KooooooooooooK..', '...KKKKKKKKKKKK...', ...Array(5).fill('.'.repeat(18))],
  links: ['...KVVOOOOOOoK....', '..KVOOOOOOOOooK...', '..KVOOOOOOoooK....', '..KVOOooKKKKK.....', '..KOoooK..........', '..KRRRrK..........', '.KQRRRrK..........', 'KQRRRRrK..........', 'KKKKKKKK..........'],
} };
/** Dieselben Beine für die Spielfigur, mit eigenen Armen */
const sitz = (arme, zu) => ({ ...SITZEND, zu, arme }), schoss = { vorn: beide([L, [3, 19], [5, 21]]), hinten: kurz, links: [[S, [7, 19], [4, 21]]] };
const HALT = { vorn: beide([L, [3, 19], [6, 18]]), hinten: kurz, links: [[S, [6, 19], [2, 18]]] }, MUND = { vorn: beide([L, [2, 18], [6, 14]]), hinten: kurz, links: [[S, [5, 18], [2, 13]]] };
/** Reihenfolge = Spalten im Bogen ab 6 */
export const HALTUNG = {
  hol: { f: -1, arme: { vorn: hoch, hinten: hoch, links: [[S, [3, 15], [-1, 9]]] } },
  mitte: { f: -1, arme: { vorn: beide([L, [4, 19], [7, 19]]), hinten: kurz, links: [[S, [4, 18], [0, 18]]] } },
  schlag: { f: -1, arme: { vorn: beide([L, [4, 20], [7, 23]]), hinten: kurz, links: [[S, [5, 20], [1, 22]]] } },
  trag: trag(-1), trag0: trag(0), trag1: trag(1), trag2: trag(2), trag3: trag(3),
  ritt: { f: -1, beine: SITZ, arme: { vorn: beide([L, [3, 19], [6, 20]]), hinten: kurz, links: [[S, [7, 19], [3, 20]]] } },
  halt: { f: -1, arme: HALT },
  mund: { f: -1, arme: MUND },
  tanz0: tanz(0, [auf, ab], [[S, [3, 15], [-1, 9]]]), tanz1: tanz(-1, beide([L, [-1, 18], [-2, 14]]), [[S, [11, 19], [14, 17]]]), tanz2: tanz(2, [m(ab), m(auf)], [[S, [12, 14], [14, 9]]]), tanz3: tanz(-1, beide([L, [2, 19], [6, 17]]), [[S, [5, 19], [2, 16]]], kurz),
  sitzt: sitz(schoss), sitztzu: sitz(schoss, true), sitzhalt: sitz(HALT), sitzmund: sitz(MUND),
};
export const SPALTEN = ['lauf0', 'lauf1', 'lauf2', 'lauf3', 'steht', 'blinzelt', ...Object.keys(HALTUNG)];
