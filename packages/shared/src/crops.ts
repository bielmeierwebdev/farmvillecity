export const CROP_IDS = ['wheat', 'carrot', 'potato', 'strawberry', 'corn', 'tomato', 'sunflower'] as const;
export type CropId = (typeof CROP_IDS)[number];
export interface CropDef { name: string; minutes: number; seedPrice: number; sellPrice: number; yield: number; xp: number; level: number; text: string }

export const CROPS: Record<CropId, CropDef> = {
  wheat: { name: 'Weizen', minutes: 2, seedPrice: 4, sellPrice: 4, yield: 2, xp: 2, level: 1, text: 'Anspruchslos und schnell.' },
  carrot: { name: 'Karotten', minutes: 5, seedPrice: 8, sellPrice: 8, yield: 2, xp: 4, level: 1, text: 'Knackig und süß.' },
  potato: { name: 'Kartoffeln', minutes: 10, seedPrice: 12, sellPrice: 8, yield: 3, xp: 6, level: 2, text: 'Gut für eine Kaffeepause.' },
  strawberry: { name: 'Erdbeeren', minutes: 15, seedPrice: 20, sellPrice: 10, yield: 4, xp: 9, level: 3, text: 'Duften bis zum Gartentor.' },
  corn: { name: 'Mais', minutes: 30, seedPrice: 28, sellPrice: 20, yield: 3, xp: 14, level: 4, text: 'Wächst dir über den Kopf.' },
  tomato: { name: 'Tomaten', minutes: 45, seedPrice: 35, sellPrice: 16, yield: 5, xp: 19, level: 5, text: 'Rot, rund, reichlich.' },
  sunflower: { name: 'Sonnenblumen', minutes: 60, seedPrice: 45, sellPrice: 55, yield: 2, xp: 25, level: 6, text: 'Der Stolz jeder Farm.' },
};
/** 0 gesät, 1 Keim, 2 jung, 3 groß, 4 reif */
export const STAGES = 5;
export const seedId = (c: CropId) => `seed_${c}`;
export const isCrop = (s: string): s is CropId => (CROP_IDS as readonly string[]).includes(s);
