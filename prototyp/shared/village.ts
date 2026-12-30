import { layout } from './layout';
import { isBlocked, occupancy, type Occupancy } from './map';
import type { FarmObject, ObjectKind } from './objects';

export const VILLAGE_NAME = 'Sonnental';

/** Das Dorf ist für alle gleich und steht deshalb als Daten im Code, nicht in der Datenbank. */
function build(): Record<string, FarmObject> {
  const { out, put, row } = layout('village', 'v');
  put('townhall', 15, 5); put('bakery', 6, 5); put('post', 4, 13); put('smithy', 21, 11); put('cottage', 5, 20); put('fisher_hut', 14, 20); put('vet', 23, 5); put('glasshouse', 26, 11); put('inn', 8, 25); put('museum', 4, 25);
  put('fountain', 14, 14); put('bread_stand', 6, 10); put('anvil', 23, 16); put('forge', 25, 15); put('board', 19, 11); put('kettle', 16, 17);
  for (let x = 20; x <= 22; x++) put('jetty', x, 24);
  put('bench', 11, 12); put('bench', 16, 12); put('bench', 11, 15, 1);
  put('lantern', 10, 11); put('lantern', 18, 17); put('lantern', 10, 18); put('lantern', 12, 8); put('lantern', 19, 22); put('lantern', 9, 13); put('lantern', 20, 16);
  put('planter', 16, 10); put('planter', 19, 10); put('planter', 6, 16); put('planter', 6, 23); put('planter', 8, 23); put('planter', 18, 14); put('planter', 13, 11);
  put('mailbox', 9, 15); put('barrel', 24, 17); put('barrel', 13, 22); put('barrel', 5, 9);
  // Wege
  row('path_brick', 13, 13, 3, 10); row('path_stone', 10, 18, 11, 18); row('path_stone', 17, 18, 10);
  row('path_dirt', 5, 9, 11); row('path_dirt', 9, 9, 9, 10);
  row('path_dirt', 25, 25, 8, 10); row('path_dirt', 20, 24, 10); row('path_dirt', 20, 20, 11, 12); row('path_dirt', 19, 19, 12); put('hay', 27, 7); put('barrel', 22, 7);
  row('path_dirt', 4, 9, 17); row('path_dirt', 7, 7, 16);
  row('path_dirt', 19, 28, 17); row('path_dirt', 3, 3, 17); row('path_dirt', 21, 21, 15, 16);
  row('path_dirt', 13, 13, 19, 23); row('path_dirt', 7, 7, 23); row('path_dirt', 7, 19, 24); row('path_dirt', 16, 16, 23); row('path_dirt', 13, 13, 25, 28); row('path_dirt', 4, 12, 28); put('lantern', 12, 26); put('planter', 12, 27); 
  put('signpost', 4, 18); put('signpost', 27, 16); put('signpost', 14, 28); put('signpost', 12, 4);
  // Gärten und Bäume
  for (const [k, x, y] of [
    ['flowers_red', 5, 24], ['flowers_yellow', 6, 24], ['flowers_blue', 4, 23], ['hydrangea', 4, 21], ['hydrangea', 9, 20], ['bush', 9, 22],
    ['apple', 16, 27], ['pine', 28, 18], ['birch', 24, 8], ['oak', 27, 6], ['pine', 23, 4], ['apple', 3, 6], ['birch', 4, 10], ['oak', 10, 3], ['bush', 11, 6], ['hydrangea', 10, 7], ['hydrangea', 14, 6],
    ['flowers_yellow', 14, 8], ['flowers_red', 14, 9], ['flowers_blue', 12, 6], ['bush', 21, 7], ['hydrangea', 21, 9], ['rock', 25, 5], ['flowers_yellow', 22, 8], ['flowers_red', 23, 9],
    ['bush', 3, 14], ['flowers_red', 8, 14], ['flowers_yellow', 8, 13], ['oak', 3, 18], ['bush', 12, 25], ['flowers_yellow', 14, 26],
    ['fence', 12, 19], ['oak', 21, 19], ['flowers_yellow', 20, 20], ['rock', 19, 27], ['flowers_blue', 11, 20], ['flowers_red', 11, 21], ['flowers_blue', 19, 19], ['flowers_red', 20, 18], ['birch', 25, 19],
  ] as [ObjectKind, number, number][]) if (k !== 'fence') put(k, x, y);
  return out;
}
export const VILLAGE: Record<string, FarmObject> = build();
export const VILLAGE_OCC: Occupancy = occupancy(VILLAGE);
export const villageBlocked = (x: number, y: number) => isBlocked(VILLAGE_OCC, x, y, 'village');

/** Türschilder: Was steht hier, wer arbeitet hier, welche Kachel liegt vor der Tür. */
export const PLACES = {
  bakery: { name: 'Bäckerei', npc: 'martha', area: 'village', door: { x: 9, y: 9 } },
  fisher_hut: { name: 'Fischerhütte', npc: 'ben', area: 'village', door: { x: 16, y: 23 } },
  cottage: { name: 'Claras Haus', npc: 'clara', area: 'village', door: { x: 7, y: 23 } },
  townhall: { name: 'Rathaus', npc: 'clara', area: 'village', door: { x: 17, y: 10 } },
  smithy: { name: 'Schmiede', npc: 'oskar', area: 'village', door: { x: 21, y: 15 } },
  vet: { name: 'Tierarztpraxis', npc: 'emma', area: 'village', door: { x: 25, y: 8 } },
  inn: { name: 'Goldener Schöpflöffel', npc: 'thilda', area: 'village', door: { x: 10, y: 28 } },
  workshop: { name: 'Zimmerei', npc: 'hedda', area: 'forest', door: { x: 24, y: 16 } },
  lab: { name: 'Labor Blitz', npc: 'quirin', area: 'quarry', door: { x: 14, y: 25 } },
  nursery: { name: 'Gärtnerei', npc: 'ayla', area: 'orchard', door: { x: 10, y: 22 } },
  beach_hut: { name: 'Strandhütte', npc: 'jonte', area: 'beach', door: { x: 20, y: 7 } },
  museum: { name: 'Talmuseum', npc: 'clara', area: 'village', door: { x: 6, y: 28 } },
  post: { name: 'Poststelle', npc: 'finn', area: 'village', door: { x: 7, y: 16 } },
} as const;
export type PlaceId = keyof typeof PLACES;
export const isPlace = (k: string): k is PlaceId => k in PLACES;
