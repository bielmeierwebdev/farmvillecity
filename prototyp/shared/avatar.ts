import { z } from 'zod';

export const SKINS = ['#ffdcc2', '#f5c39c', '#dfa074', '#b87a50', '#8a5637', '#5e3826'];
export const HAIR_COLORS = ['#3b2a26', '#6b4128', '#a5673a', '#e0b050', '#d2603a', '#8d8b96', '#e89ab0', '#5f7fb5'];
export const EYE_COLORS = ['#4a2f24', '#3f6fa8', '#4f8a4a', '#6d5a9c'];
export const CLOTH_COLORS = ['#e8604c', '#f0a04b', '#f3d269', '#7fb069', '#4e9c94', '#5b8bc9', '#8c6bb1', '#e58fb0', '#f4ead8', '#7a5a44', '#4b5470'];

export const HAIR = [['short', 'Kurz'], ['bob', 'Bob'], ['long', 'Lang'], ['pony', 'Zopf'], ['buns', 'Dutts'], ['curly', 'Locken'], ['messy', 'Strubbelig'], ['braids', 'Zwei Zöpfe']] as const;
export const TOPS = [['tee', 'T-Shirt'], ['sweater', 'Pullover'], ['overall', 'Latzhose'], ['shirt', 'Karohemd']] as const;
export const BOTTOMS = [['pants', 'Hose'], ['shorts', 'Shorts'], ['skirt', 'Rock'], ['longskirt', 'Langer Rock']] as const;
export const SHOES = [['sneaker', 'Turnschuhe'], ['boots', 'Gummistiefel']] as const;
export const HATS = [['none', 'Keiner'], ['straw', 'Strohhut'], ['cap', 'Kappe'], ['beanie', 'Mütze'], ['flowers', 'Blumenkranz']] as const;
export const ACCS = [['none', 'Keins'], ['glasses', 'Brille'], ['scarf', 'Schal'], ['backpack', 'Rucksack'], ['beard', 'Bart'], ['apron', 'Schürze']] as const;
/** Mimik: Grundausdruck des Avatars und Gefühle im Spiel. */
export const FACES = [['smile', 'Lächeln'], ['neutral', 'Neutral'], ['laugh', 'Lachen'], ['sad', 'Traurig'], ['surprised', 'Überrascht']] as const;
export type Face = (typeof FACES)[number][0];

type Pairs = readonly (readonly [string, string])[];
const ids = <const L extends Pairs>(l: L) => l.map((e) => e[0]) as [L[number][0], ...L[number][0][]];
const idx = (list: unknown[]) => z.number().int().min(0).max(list.length - 1);

export const AvatarSchema = z.object({
  skin: idx(SKINS), hair: z.enum(ids(HAIR)), hairColor: idx(HAIR_COLORS), eyes: idx(EYE_COLORS), face: z.enum(ids(FACES)),
  top: z.enum(ids(TOPS)), topColor: idx(CLOTH_COLORS), bottom: z.enum(ids(BOTTOMS)), bottomColor: idx(CLOTH_COLORS),
  shoes: z.enum(ids(SHOES)), shoesColor: idx(CLOTH_COLORS), hat: z.enum(ids(HATS)), hatColor: idx(CLOTH_COLORS),
  acc: z.enum(ids(ACCS)), accColor: idx(CLOTH_COLORS),
}).strict();
export type Avatar = z.infer<typeof AvatarSchema>;

export const DEFAULT_AVATAR: Avatar = {
  skin: 1, hair: 'bob', hairColor: 2, eyes: 2, face: 'smile', top: 'overall', topColor: 2, bottom: 'pants', bottomColor: 5,
  shoes: 'boots', shoesColor: 0, hat: 'straw', hatColor: 0, acc: 'none', accColor: 0,
};

/** Benötigte Grafikschichten eines Avatars. */
export function avatarLayers(a: Avatar, face: Face = a.face): string[] {
  return ['body', 'tools', `face_${face}`, `${a.hat === 'none' || a.hat === 'flowers' ? 'hair' : 'hathair'}_${a.hair}`, `top_${a.top}`, `bottom_${a.bottom}`, `shoes_${a.shoes}`, ...(a.hat === 'none' ? [] : [`hat_${a.hat}`]), ...(a.acc === 'none' ? [] : [`acc_${a.acc}`])];
}
/** Farben je Farbfach (siehe SLOTS in pixel.ts). */
export function avatarColors(a: Avatar) {
  const top = CLOTH_COLORS[a.topColor], hat = CLOTH_COLORS[a.hatColor], cream = '#fbf1df';
  return {
    skin: SKINS[a.skin], hair: HAIR_COLORS[a.hairColor], eye: EYE_COLORS[a.eyes], white: '#ffffff', mouth: '#b8524f', blush: '#f08f86',
    top, top2: a.topColor === 8 ? '#e58fb0' : cream, bottom: CLOTH_COLORS[a.bottomColor], shoes: CLOTH_COLORS[a.shoesColor], sole: cream,
    hat: a.hat === 'straw' ? '#efcb6e' : hat, hat2: a.hat === 'flowers' ? '#f7c93f' : a.hat === 'beanie' ? cream : hat,
    acc: CLOTH_COLORS[a.accColor], acc2: '#8a5f42', wood: '#b07c4f', metal: '#b9bccb', tool: '#5b9bd0', leaf: '#6cab47',
  };
}
