import type { Season } from './time';

export const CROP_IDS = ['wheat', 'carrot', 'potato', 'strawberry', 'corn', 'tomato', 'sunflower', 'radish', 'cauliflower', 'beans', 'tulip', 'melon', 'blueberry', 'chili', 'poppy', 'pumpkin', 'eggplant', 'beet', 'grapes', 'onion', 'kale'] as const;
export type CropId = (typeof CROP_IDS)[number];
export interface CropDef { name: string; /** Nächte bis zur Ernte */ days: number; seasons: Season[]; /** Trägt nach so vielen Nächten wieder */ again?: number; seedPrice: number; sellPrice: number; yield: number; text: string }

export const CROPS: Record<CropId, CropDef> = {
  wheat: { name: 'Weizen', days: 4, seasons: ['spring', 'summer', 'autumn'], seedPrice: 5, sellPrice: 6, yield: 2, text: 'Anspruchslos, wächst fast das ganze Jahr.' },
  carrot: { name: 'Karotten', days: 3, seasons: ['spring', 'autumn'], seedPrice: 10, sellPrice: 10, yield: 2, text: 'Knackig und süß.' },
  potato: { name: 'Kartoffeln', days: 6, seasons: ['spring'], seedPrice: 24, sellPrice: 18, yield: 3, text: 'Unter jeder Pflanze liegt ein kleiner Schatz.' },
  strawberry: { name: 'Erdbeeren', days: 8, seasons: ['spring'], again: 4, seedPrice: 60, sellPrice: 14, yield: 3, text: 'Duften bis zum Gartentor.' },
  corn: { name: 'Mais', days: 11, seasons: ['summer', 'autumn'], again: 4, seedPrice: 80, sellPrice: 24, yield: 2, text: 'Wächst dir über den Kopf.' },
  tomato: { name: 'Tomaten', days: 10, seasons: ['summer'], again: 4, seedPrice: 55, sellPrice: 18, yield: 3, text: 'Rot, rund, reichlich.' },
  sunflower: { name: 'Sonnenblumen', days: 8, seasons: ['summer', 'autumn'], seedPrice: 45, sellPrice: 55, yield: 2, text: 'Der Stolz jeder Farm.' },
  radish: { name: 'Radieschen', days: 4, seasons: ['spring', 'summer'], seedPrice: 15, sellPrice: 13, yield: 3, text: 'Klein, rot und frech im Abgang.' },
  cauliflower: { name: 'Blumenkohl', days: 12, seasons: ['spring'], seedPrice: 70, sellPrice: 175, yield: 1, text: 'Eine Wolke, die im Beet gelandet ist.' },
  beans: { name: 'Bohnen', days: 9, seasons: ['spring', 'summer'], again: 3, seedPrice: 60, sellPrice: 20, yield: 2, text: 'Klettern, sobald man wegschaut.' },
  tulip: { name: 'Tulpen', days: 6, seasons: ['spring'], seedPrice: 20, sellPrice: 38, yield: 1, text: 'Die ersten Farben nach dem Winter.' },
  melon: { name: 'Melonen', days: 12, seasons: ['summer'], seedPrice: 80, sellPrice: 240, yield: 1, text: 'So schwer wie ein kleiner Hund.' },
  blueberry: { name: 'Heidelbeeren', days: 13, seasons: ['summer'], again: 4, seedPrice: 85, sellPrice: 17, yield: 4, text: 'Eine für den Korb, eine für dich.' },
  chili: { name: 'Chilis', days: 5, seasons: ['summer'], again: 3, seedPrice: 40, sellPrice: 26, yield: 1, text: 'Vorsicht, die beißen zurück.' },
  poppy: { name: 'Klatschmohn', days: 7, seasons: ['summer'], seedPrice: 40, sellPrice: 78, yield: 1, text: 'Leuchtet bis zum Dorf hinunter.' },
  pumpkin: { name: 'Kürbisse', days: 13, seasons: ['autumn'], seedPrice: 95, sellPrice: 300, yield: 1, text: 'Ohne ihn ist kein Herbst komplett.' },
  eggplant: { name: 'Auberginen', days: 5, seasons: ['autumn'], again: 5, seedPrice: 25, sellPrice: 34, yield: 1, text: 'Glänzt, als hätte sie jemand poliert.' },
  beet: { name: 'Rote Bete', days: 6, seasons: ['autumn'], seedPrice: 20, sellPrice: 28, yield: 2, text: 'Färbt Suppe, Finger und Tischdecke.' },
  grapes: { name: 'Trauben', days: 10, seasons: ['autumn'], again: 3, seedPrice: 65, sellPrice: 26, yield: 2, text: 'Süß bis zum letzten Sonnentag.' },
  onion: { name: 'Zwiebeln', days: 5, seasons: ['autumn', 'spring'], seedPrice: 14, sellPrice: 15, yield: 2, text: 'Zum Weinen gut.' },
  kale: { name: 'Winterkohl', days: 7, seasons: ['winter'], seedPrice: 30, sellPrice: 44, yield: 2, text: 'Der Einzige, der sich über Frost freut.' },
};
/** 0 gesät, 1 Keim, 2 jung, 3 groß, 4 reif */
export const STAGES = 5;
export const seedId = (c: CropId) => `seed_${c}`;
export const isCrop = (s: string): s is CropId => (CROP_IDS as readonly string[]).includes(s);
