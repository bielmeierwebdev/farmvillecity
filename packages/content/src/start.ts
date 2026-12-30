/** Womit eine neue Farm beginnt */
export const START_COINS = 500;

/** Die ersten Schritte auf der Farm, in dieser Reihenfolge. Wann ein Schritt geschafft ist, steht in packages/rules/src/intro.ts. */
export const INTRO = [
  { id: 'hacken', title: 'Hacke ein Beet', text: 'Nimm die Hacke aus der Leiste und bearbeite freie Erde vor deinem Haus. Unkraut räumt die Sense weg.' },
  { id: 'saeen', title: 'Säe Pastinaken', text: 'Die Samen liegen im ersten Taschenfach. Wähle sie aus und benutze sie auf dem Beet.' },
  { id: 'giessen', title: 'Gieße die Saat', text: 'Nimm die Gießkanne. Jede Pflanze braucht jeden Tag Wasser, außer es regnet. Ist sie leer, füllst du sie am Brunnen vor deinem Haus.' },
  { id: 'reden', title: 'Sag jemandem Guten Tag', text: 'Das Dorf liegt südlich von deinem Hof. Stell dich vor jemanden und sprich die Person an.' },
  { id: 'schlafen', title: 'Geh schlafen', text: 'Dein Bett steht im Haus. Über Nacht wächst alles, und dein Spiel wird gesichert. Sei vor zwei Uhr nachts daheim.' },
  { id: 'ernten', title: 'Ernte deine Pastinaken', text: 'Nach vier Tagen mit Wasser sind sie reif. Stell dich davor und nimm sie einfach mit, ganz ohne Werkzeug.' },
  { id: 'verkaufen', title: 'Verkaufe deine Ernte', text: 'Leg sie in die Kiste rechts neben dem Haus. Am nächsten Morgen sind die Münzen da.' },
] as const;
export type IntroId = (typeof INTRO)[number]['id'];
