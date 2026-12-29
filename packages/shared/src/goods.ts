import { CROP_IDS, CROPS, isCrop, seedId, type CropId } from './crops';

export const GOOD_IDS = ['feed', 'egg', 'milk', 'goat_milk', 'wool', 'truffle', 'flour', 'bread', 'cheese', 'goat_cheese', 'jam', 'cloth', 'wood', 'stone', 'ore', 'mushroom', 'berry', 'perch', 'carp', 'trout', 'pike', 'moonfish', 'goldfish', 'mushroom_pie', 'berry_jam', 'smoked_fish', 'apple', 'cherry', 'plum', 'honey', 'apple_pie', 'cherry_jam', 'plum_cake', 'herring', 'flounder', 'mackerel', 'seabass', 'tuna', 'swordfish', 'lanternfish', 'shell', 'fish_soup', 'silver', 'amethyst', 'glowcap', 'starstone', 'acorn', 'pinecone', 'birch_seed', 'sapling_apple', 'sapling_cherry', 'sapling_plum'] as const;
export type GoodId = (typeof GOOD_IDS)[number];
export const GOODS: Record<GoodId, { name: string; sellPrice: number; text: string }> = {
  feed: { name: 'Futter', sellPrice: 1, text: 'Macht jedes Tier satt.' },
  egg: { name: 'Eier', sellPrice: 16, text: 'Frisch aus dem Nest.' },
  milk: { name: 'Milch', sellPrice: 38, text: 'Cremig und noch warm.' },
  goat_milk: { name: 'Ziegenmilch', sellPrice: 30, text: 'Würzig und mild.' },
  wool: { name: 'Wolle', sellPrice: 95, text: 'Weich wie eine Wolke.' },
  truffle: { name: 'Trüffel', sellPrice: 110, text: 'Den findet nur eine feine Nase.' },
  flour: { name: 'Mehl', sellPrice: 13, text: 'Staubt, wenn man lacht.' },
  bread: { name: 'Brot', sellPrice: 48, text: 'Mit knuspriger Kruste.' },
  cheese: { name: 'Käse', sellPrice: 92, text: 'Reift, bis er duftet.' },
  goat_cheese: { name: 'Ziegenkäse', sellPrice: 76, text: 'Klein, rund und kräftig.' },
  jam: { name: 'Marmelade', sellPrice: 48, text: 'Ein ganzer Sommer im Glas.' },
  cloth: { name: 'Stoff', sellPrice: 220, text: 'Fein gewebt.' },
  wood: { name: 'Holz', sellPrice: 4, text: 'Trocken und gerade, gut zum Bauen.' }, stone: { name: 'Stein', sellPrice: 4, text: 'Trägt ganze Häuser.' }, ore: { name: 'Erz', sellPrice: 28, text: 'Funkelt im Laternenlicht.' },
  mushroom: { name: 'Waldpilze', sellPrice: 14, text: 'Duften nach Moos und Regen.' }, berry: { name: 'Waldbeeren', sellPrice: 9, text: 'Färben Finger und Zunge blau.' },
  perch: { name: 'Barsch', sellPrice: 14, text: 'Klein, gestreift und frech.' }, carp: { name: 'Karpfen', sellPrice: 20, text: 'Gemütlich und rund.' }, trout: { name: 'Forelle', sellPrice: 30, text: 'Schnell wie der Morgen.' },
  pike: { name: 'Hecht', sellPrice: 52, text: 'Viele Zähne, wenig Geduld.' }, moonfish: { name: 'Mondfisch', sellPrice: 70, text: 'Leuchtet noch im Korb.' }, goldfish: { name: 'Goldkarpfen', sellPrice: 220, text: 'Es gibt ihn also doch.' },
  mushroom_pie: { name: 'Pilzpastete', sellPrice: 98, text: 'Außen knusprig, innen Wald.' }, berry_jam: { name: 'Waldbeergelee', sellPrice: 56, text: 'Dunkel wie ein Sommerabend.' }, smoked_fish: { name: 'Räucherfisch', sellPrice: 60, text: 'Goldbraun aus dem Rauch.' },
  apple: { name: 'Äpfel', sellPrice: 10, text: 'Rotbackig und knackig.' }, cherry: { name: 'Kirschen', sellPrice: 11, text: 'Am liebsten im Doppelpack.' }, plum: { name: 'Pflaumen', sellPrice: 11, text: 'Blau bereift und süß.' }, honey: { name: 'Honig', sellPrice: 34, text: 'Flüssiger Sonnenschein.' },
  apple_pie: { name: 'Apfelkuchen', sellPrice: 100, text: 'Mit Gitter und Zimt.' }, cherry_jam: { name: 'Kirschmarmelade', sellPrice: 62, text: 'Rot wie ein Sonnenuntergang.' }, plum_cake: { name: 'Pflaumenkuchen', sellPrice: 122, text: 'Mit Honig glasiert.' },
  herring: { name: 'Hering', sellPrice: 16, text: 'Silbern und nie allein.' }, flounder: { name: 'Flunder', sellPrice: 24, text: 'Platt, aber guter Dinge.' }, mackerel: { name: 'Makrele', sellPrice: 30, text: 'Gestreift wie die Wellen.' }, seabass: { name: 'Wolfsbarsch', sellPrice: 46, text: 'Der Stolz der Bucht.' },
  tuna: { name: 'Thunfisch', sellPrice: 90, text: 'Schwer, schnell und stark.' }, swordfish: { name: 'Schwertfisch', sellPrice: 150, text: 'Fechtet mit den Wellen.' }, lanternfish: { name: 'Laternenfisch', sellPrice: 110, text: 'Bringt sein eigenes Licht mit.' },
  silver: { name: 'Silbererz', sellPrice: 44, text: 'Kühl und hell wie Mondlicht.' }, amethyst: { name: 'Amethyst', sellPrice: 58, text: 'Violett bis tief ins Herz.' }, glowcap: { name: 'Leuchtpilze', sellPrice: 26, text: 'Zeigen im Dunkeln den Weg.' }, starstone: { name: 'Sternenstein', sellPrice: 180, text: 'Warm, als wäre er gerade erst gefallen.' },
  shell: { name: 'Muscheln', sellPrice: 12, text: 'Halt sie ans Ohr, dann rauscht das Meer.' }, fish_soup: { name: 'Fischsuppe', sellPrice: 70, text: 'Wärmt nach einem Tag auf See.' },
  acorn: { name: 'Eichel', sellPrice: 8, text: 'Einpflanzen, warten, staunen: Daraus wird eine Eiche.' }, pinecone: { name: 'Tannenzapfen', sellPrice: 8, text: 'Voller kleiner Samen für eine große Tanne.' }, birch_seed: { name: 'Birkensamen', sellPrice: 9, text: 'Leicht wie Staub. Wird eine Birke.' },
  sapling_apple: { name: 'Apfelsetzling', sellPrice: 110, text: 'Trägt im Herbst jeden Tag Äpfel.' }, sapling_cherry: { name: 'Kirschsetzling', sellPrice: 100, text: 'Trägt im Frühling jeden Tag Kirschen.' }, sapling_plum: { name: 'Pflaumensetzling', sellPrice: 105, text: 'Trägt im Sommer jeden Tag Pflaumen.' },
};
/** Alles, was im Lager Platz braucht und verkauft, verschenkt oder gehandelt werden kann. Saatgut zählt nicht dazu. */
export type ItemId = CropId | GoodId;
export const ITEM_IDS = [...CROP_IDS, ...GOOD_IDS] as const;
export const isItem = (s: string): s is ItemId => (ITEM_IDS as readonly string[]).includes(s);
export const itemDef = (i: ItemId): { name: string; sellPrice: number; text: string } => (isCrop(i) ? CROPS[i] : GOODS[i]);
export const itemName = (i: string): string => { if (isItem(i)) return itemDef(i).name; if (i === 'bouquet' || i === 'ring') return i === 'ring' ? 'Verlobungsring' : 'Blumenstrauß'; const c = CROP_IDS.find((e) => seedId(e) === i); return c ? `Samen für ${CROPS[c].name}` : i; };
export const FEED_PRICE = 3;

/** Diese Dinge belegen im Rucksack ein Fach. Dekoration, Strauß und Ring tragen nicht auf. */
export const fillsBag = (i: string) => isItem(i) || i.startsWith('seed_');
/** Belegte Fächer */
export const stored = (inv: Record<string, number>) => Object.entries(inv).reduce((n, [i, q]) => n + (q > 0 && fillsBag(i) ? 1 : 0), 0);
