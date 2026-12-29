import { CROP_IDS, CROPS, isCrop, seedId, type CropId } from './crops';

export const GOOD_IDS = ['feed', 'egg', 'milk', 'goat_milk', 'wool', 'truffle', 'flour', 'bread', 'cheese', 'goat_cheese', 'jam', 'cloth', 'wood', 'stone', 'ore', 'mushroom', 'berry', 'perch', 'carp', 'trout', 'pike', 'moonfish', 'goldfish', 'mushroom_pie', 'berry_jam', 'smoked_fish', 'apple', 'cherry', 'plum', 'honey', 'apple_pie', 'cherry_jam', 'plum_cake', 'herring', 'flounder', 'mackerel', 'seabass', 'tuna', 'swordfish', 'lanternfish', 'shell', 'fish_soup', 'silver', 'amethyst', 'glowcap', 'starstone', 'acorn', 'pinecone', 'birch_seed', 'sapling_apple', 'sapling_cherry', 'sapling_plum', 'compost', 'star_compost', 'omelette', 'salad', 'veggie_soup', 'pancakes', 'fried_fish', 'popcorn', 'chili_pot', 'berry_tart', 'ratatouille', 'sea_platter', 'tomato_pasta', 'pumpkin_soup', 'melon_sorbet', 'kale_stew', 'strawberry_cake', 'star_dumplings', 'old_wels', 'mist_queen', 'storm_ray', 'ghost_squid', 'goo', 'geode', 'quartz', 'topaz', 'jade', 'opal', 'fossil_fern', 'fossil_fish', 'dragon_tooth', 'meteor'] as const;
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
  compost: { name: 'Kompost', sellPrice: 6, text: 'Auf ein Feld gestreut, wird die Ernte öfter silbern oder golden.' }, star_compost: { name: 'Sternenkompost', sellPrice: 22, text: 'Glimmt ein wenig. Pflanzen lieben ihn.' },
  omelette: { name: 'Pilzomelett', sellPrice: 62, text: 'Außen goldbraun, innen Wald.' }, salad: { name: 'Knackiger Salat', sellPrice: 48, text: 'Macht leichte Füße.' }, veggie_soup: { name: 'Gemüsesuppe', sellPrice: 60, text: 'Thildas Mittel gegen alles.' }, pancakes: { name: 'Pfannkuchen', sellPrice: 88, text: 'Der dritte gelingt immer am besten.' },
  fried_fish: { name: 'Gebratene Forelle', sellPrice: 62, text: 'Knusprig bis zur Flosse.' }, popcorn: { name: 'Popcorn', sellPrice: 66, text: 'Finn schafft einen Eimer. Allein.' }, chili_pot: { name: 'Feuertopf', sellPrice: 142, text: 'Oskar weint dabei. Vor Freude, sagt er.' }, berry_tart: { name: 'Beerentörtchen', sellPrice: 86, text: 'Ordentlich in Reihen belegt.' },
  ratatouille: { name: 'Ofengemüse', sellPrice: 108, text: 'Ein ganzer Garten in einer Form.' }, sea_platter: { name: 'Meeresteller', sellPrice: 104, text: 'Schmeckt nach Wind und Salz.' }, tomato_pasta: { name: 'Tomatennudeln', sellPrice: 178, text: 'Eine Nudel, ein Kleckser aufs Hemd.' }, pumpkin_soup: { name: 'Kürbissuppe', sellPrice: 420, text: 'Orange wie der Herbst.' },
  melon_sorbet: { name: 'Meloneneis', sellPrice: 340, text: 'Kühlt bis in die Zehenspitzen.' }, kale_stew: { name: 'Wintereintopf', sellPrice: 138, text: 'Dagegen hat der Frost keine Chance.' }, strawberry_cake: { name: 'Erdbeertorte', sellPrice: 172, text: 'Für besondere Menschen und besondere Tage.' }, star_dumplings: { name: 'Sternenklöße', sellPrice: 230, text: 'Leuchten noch im Bauch, behauptet Quirin.' },
  acorn: { name: 'Eichel', sellPrice: 8, text: 'Einpflanzen, warten, staunen: Daraus wird eine Eiche.' }, pinecone: { name: 'Tannenzapfen', sellPrice: 8, text: 'Voller kleiner Samen für eine große Tanne.' }, birch_seed: { name: 'Birkensamen', sellPrice: 9, text: 'Leicht wie Staub. Wird eine Birke.' },
  sapling_apple: { name: 'Apfelsetzling', sellPrice: 110, text: 'Trägt im Herbst jeden Tag Äpfel.' }, sapling_cherry: { name: 'Kirschsetzling', sellPrice: 100, text: 'Trägt im Frühling jeden Tag Kirschen.' }, sapling_plum: { name: 'Pflaumensetzling', sellPrice: 105, text: 'Trägt im Sommer jeden Tag Pflaumen.' },
  old_wels: { name: 'Der alte Wels', sellPrice: 900, text: 'Ben hat dreißig Jahre von ihm erzählt. Niemand hat ihm geglaubt.' },
  mist_queen: { name: 'Nebelkönigin', sellPrice: 1100, text: 'Wo sie schwimmt, steigt der Nebel auf.' },
  storm_ray: { name: 'Sturmrochen', sellPrice: 1300, text: 'In seinen Flügeln knistert es noch.' },
  ghost_squid: { name: 'Geisterkalmar', sellPrice: 1600, text: 'Man sieht ihn nur, wenn er es möchte.' },
  goo: { name: 'Höhlenglibber', sellPrice: 9, text: 'Wackelt noch ein bisschen nach.' },
  geode: { name: 'Knollenstein', sellPrice: 30, text: 'Außen grau. Innen? Quirin knackt ihn dir.' },
  quartz: { name: 'Bergkristall', sellPrice: 40, text: 'Klar wie Eiswasser.' },
  topaz: { name: 'Topas', sellPrice: 75, text: 'Warm wie Honig im Licht.' },
  jade: { name: 'Jade', sellPrice: 95, text: 'Glatt und kühl und moosgrün.' },
  opal: { name: 'Opal', sellPrice: 160, text: 'Ein Regenbogen, der in einem Stein wohnt.' },
  fossil_fern: { name: 'Farnabdruck', sellPrice: 60, text: 'Ein Blatt, älter als jeder Berg.' },
  fossil_fish: { name: 'Urfisch', sellPrice: 90, text: 'Er schwimmt schon sehr lange nicht mehr.' },
  dragon_tooth: { name: 'Riesenzahn', sellPrice: 240, text: 'Clara sagt, der ist von einer Echse. Hoffentlich.' },
  meteor: { name: 'Sternenbrocken', sellPrice: 260, text: 'Gestern war der noch am Himmel.' },
};
/** Alles, was im Lager Platz braucht und verkauft, verschenkt oder gehandelt werden kann. Saatgut zählt nicht dazu. */
export type ItemId = CropId | GoodId;
export const ITEM_IDS = [...CROP_IDS, ...GOOD_IDS] as const;
export const isItem = (s: string): s is ItemId => (ITEM_IDS as readonly string[]).includes(s);
export const itemDef = (i: ItemId): { name: string; sellPrice: number; text: string } => (isCrop(i) ? CROPS[i] : GOODS[i]);
/** Stufen: normal, Silber, Gold. Steht als „+1“ oder „+2“ hinter der Kennung. */
export type Grade = 0 | 1 | 2;
export const GRADE_NAMES = ['', 'Silber', 'Gold'] as const, GRADE_VALUE = [1, 1.25, 1.5] as const;
export const graded = (i: string, g: Grade) => (g ? `${i}+${g}` : i);
export const gradeOf = (i: string): Grade => (i.endsWith('+2') ? 2 : i.endsWith('+1') ? 1 : 0);
export const baseOf = (i: string) => (gradeOf(i) ? i.slice(0, -2) : i) as ItemId;
/** Ware in irgendeiner Qualität */
export const isWare = (i: string) => isItem(baseOf(i));
export const valueOf = (i: string) => Math.round(itemDef(baseOf(i)).sellPrice * GRADE_VALUE[gradeOf(i)]);
/** Stückzahl über alle Qualitäten */
export const countOf = (inv: Record<string, number>, i: string) => (inv[i] ?? 0) + (inv[`${i}+1`] ?? 0) + (inv[`${i}+2`] ?? 0);
export const waresIn = (inv: Record<string, number>): string[] => ITEM_IDS.flatMap((i) => [i, `${i}+1`, `${i}+2`].filter((k) => (inv[k] ?? 0) > 0));
export const itemName = (i: string): string => { if (gradeOf(i)) return `${itemName(baseOf(i))} (${GRADE_NAMES[gradeOf(i)]})`; if (isItem(i)) return itemDef(i).name; if (i === 'bouquet' || i === 'ring') return i === 'ring' ? 'Verlobungsring' : 'Blumenstrauß'; const c = CROP_IDS.find((e) => seedId(e) === i); return c ? `Samen für ${CROPS[c].name}` : i; };
export const FEED_PRICE = 3;

/** Diese Dinge belegen im Rucksack ein Fach. Dekoration, Strauß und Ring tragen nicht auf. */
export const fillsBag = (i: string) => isWare(i) || i.startsWith('seed_');
/** Belegte Fächer. Silber und Gold liegen beim normalen Stück im selben Fach. */
export const stored = (inv: Record<string, number>) => new Set(Object.entries(inv).flatMap(([i, q]) => (q > 0 && fillsBag(i) ? [baseOf(i)] : []))).size;
