import type { Season } from './calendar';

export interface Crop { id: string; name: string; seasons: Season[]; days: number; /** Tage bis zur nächsten Ernte derselben Pflanze */ regrow?: number; seed: number; price: number; color: string; shape: string; energy?: number; /** Ernte je Mal */ yield?: number; /** ab welchem Landwirtschaftslevel es das Saatgut gibt */ level: number; /** nicht im Laden */ rare?: boolean; desc: string }
const F: Season[] = ['fruehling'], S: Season[] = ['sommer'], H: Season[] = ['herbst'], W: Season[] = ['winter'];
type Opt = { regrow?: number; yield?: number; rare?: boolean };
const c = (id: string, name: string, seasons: Season[], level: number, days: number, seed: number, price: number, shape: string, color: string, energy: number, desc: string, o: Opt = {}): Crop => ({ id, name, seasons, level, days, seed, price, shape, color, ...(energy ? { energy } : {}), desc, ...o });

export const CROPS: readonly Crop[] = [
  c('pastinake', 'Pastinake', F, 0, 4, 20, 35, 'ruebe', '#f4dca0', 20, 'Süß und erdig. Der klassische Anfang.'),
  c('radieschen', 'Radieschen', F, 0, 3, 16, 26, 'ruebe', '#e83c60', 12, 'Scharf und schnell.'),
  c('kartoffel', 'Kartoffel', F, 0, 6, 45, 72, 'knolle', '#c89050', 20, 'Fast alles wird besser mit Kartoffeln.'),
  c('spinat', 'Spinat', F, 0, 5, 30, 50, 'blattbund', '#2c9040', 18, 'Macht stark, behauptet Kofi.'),
  c('erbse', 'Erbsen', F, 1, 8, 55, 34, 'schote', '#6cd048', 14, 'Klettert und trägt immer wieder.', { regrow: 3, yield: 2 }),
  c('knoblauch', 'Knoblauch', F, 1, 5, 40, 62, 'knolle', '#f4e8f0', 8, 'Traudl nimmt immer drei Zehen mehr.'),
  c('tulpe', 'Tulpe', F, 1, 6, 25, 42, 'tulpe', '#f04878', 0, 'Rosalies Lieblingsblume.'),
  c('lauch', 'Lauch', F, 2, 7, 50, 84, 'stange', '#b8dc90', 20, 'Lang, weiß und unterschätzt.'),
  c('kohlrabi', 'Kohlrabi', F, 2, 6, 42, 70, 'kopf', '#b4dc88', 20, 'Knackt wie ein Apfel.'),
  c('blumenkohl', 'Blumenkohl', F, 3, 12, 80, 175, 'kopf', '#f8f0d8', 30, 'Braucht Geduld und Platz.'),
  c('rhabarber', 'Rhabarber', F, 4, 13, 100, 220, 'stange', '#e04468', 0, 'Roh sauer, im Kuchen ein Fest.'),
  c('erdbeere', 'Erdbeeren', F, 3, 8, 110, 58, 'erdbeere', '#f03040', 28, 'Rot, süß und schneller weg, als man pflückt.', { regrow: 4, yield: 2 }),
  c('tomate', 'Tomaten', S, 2, 11, 50, 40, 'rund', '#e83c28', 20, 'Warm von der Sonne am besten.', { regrow: 4, yield: 2 }),
  c('weizen', 'Weizen', ['sommer', 'herbst'], 1, 4, 14, 26, 'aehre', '#f0c048', 0, 'Wird Mehl, Brot und Bier.'),
  c('mais', 'Mais', ['sommer', 'herbst'], 3, 13, 130, 60, 'mais', '#fcd038', 25, 'Trägt bis in den Herbst.', { regrow: 4, yield: 2 }),
  c('zucchini', 'Zucchini', S, 2, 6, 48, 48, 'gurke', '#3c8c3c', 18, 'Über Nacht verdoppelt.', { regrow: 3 }),
  c('gurke', 'Gurke', S, 1, 7, 52, 36, 'gurke', '#48a83c', 15, 'Kühl im heißesten Sommer.', { regrow: 3, yield: 2 }),
  c('chili', 'Chili', S, 3, 5, 45, 44, 'chili', '#e82c1c', 10, 'Ines isst sie wie Bonbons.', { regrow: 3 }),
  c('paprika', 'Paprika', S, 4, 8, 75, 70, 'paprika', '#f4a01c', 20, 'Süß mit Biss.', { regrow: 4 }),
  c('blaubeere', 'Blaubeeren', S, 4, 12, 90, 42, 'beeren', '#4c60d0', 22, 'Eine Handvoll ergibt eine blaue Zunge.', { regrow: 4, yield: 3 }),
  c('melone', 'Melone', S, 5, 12, 90, 250, 'melone', '#58b048', 60, 'Schwer, süß und tropft.'),
  c('sonnenblume', 'Sonnenblume', ['sommer', 'herbst'], 3, 8, 60, 88, 'sonnenblume', '#fcc41c', 0, 'Dreht sich nach dem Tag um.'),
  c('mohn', 'Mohn', S, 2, 7, 48, 95, 'bluete', '#f0402c', 0, 'Ein Feld voll roter Punkte.'),
  c('lavendel', 'Lavendel', S, 5, 9, 70, 130, 'lavendel', '#9468dc', 0, 'Bienen und Tierärzte lieben ihn.'),
  c('hopfen', 'Hopfen', S, 6, 11, 70, 30, 'hopfen', '#b8dc58', 0, 'Trägt jeden Tag und will ins Fass.', { regrow: 1 }),
  c('kuerbis', 'Kürbis', H, 5, 13, 110, 330, 'kuerbis', '#f0841c', 0, 'Wer den größten hat, redet das ganze Jahr davon.'),
  c('aubergine', 'Aubergine', H, 3, 6, 30, 60, 'aubergine', '#6c3098', 18, 'Glänzt wie frisch lackiert.', { regrow: 4 }),
  c('rotkohl', 'Rotkohl', H, 5, 10, 90, 215, 'kopf', '#9c4488', 30, 'Zu Rouladen, sagt Adele. Punkt.'),
  c('rotebete', 'Rote Bete', H, 2, 6, 25, 88, 'ruebe', '#a82450', 25, 'Färbt Finger, Wolle und Wände.'),
  c('suesskartoffel', 'Süßkartoffel', H, 4, 8, 60, 145, 'knolle', '#d8683c', 40, 'Orange, warm und satt machend.'),
  c('traube', 'Trauben', H, 4, 10, 80, 66, 'traube', '#8038a4', 25, 'Zum Essen fast zu schade.', { regrow: 3, yield: 2 }),
  c('moosbeere', 'Moosbeeren', H, 3, 7, 130, 48, 'beeren', '#d8284c', 20, 'Herb und rot, wild im Hochmoor.', { regrow: 5, yield: 2 }),
  c('rosenkohl', 'Rosenkohl', H, 4, 9, 70, 46, 'roeschen', '#6cb848', 20, 'Kofi hat dazu eine Meinung.', { regrow: 4, yield: 2 }),
  c('artischocke', 'Artischocke', H, 6, 8, 40, 165, 'artischocke', '#84a868', 28, 'Man arbeitet sich zum Herzen vor.'),
  c('aster', 'Aster', H, 2, 7, 45, 82, 'bluete', '#a45ce0', 0, 'Letzte Farbe vor dem Frost.'),
  c('amarant', 'Amarant', H, 6, 7, 70, 155, 'aehre', '#c83468', 0, 'Rotes Korn aus alter Zeit.'),
  c('ingwer', 'Ingwer', H, 6, 9, 85, 190, 'ingwer', '#e4bc74', 20, 'Scharf gegen Erkältung.'),
  c('gruenkohl', 'Grünkohl', W, 4, 7, 70, 120, 'blattbund', '#3c8c68', 30, 'Schmeckt erst nach dem Frost.'),
  c('winterrettich', 'Winterrettich', W, 3, 6, 50, 92, 'ruebe', '#f0f4fc', 25, 'Wächst unter dem Schnee.'),
  c('christrose', 'Christrose', W, 5, 8, 65, 125, 'bluete', '#fcecf4', 0, 'Blüht, wenn alles andere schläft.'),
  c('sternfrucht', 'Sternfrucht', S, 8, 13, 400, 780, 'stern', '#fce43c', 90, 'Fiel der Sage nach vom Himmel.', { rare: true }),
  c('kristallbeere', 'Kristallbeere', H, 8, 20, 900, 640, 'beeren', '#6cdcf4', 90, 'Aus dem Zauberhain. Trägt alle sieben Tage.', { rare: true, regrow: 7, yield: 2 }),
];
export const cropById = new Map(CROPS.map((x) => [x.id, x]));

export interface FruitTree { id: string; name: string; fruit: string; season: Season; seed: number; price: number; color: string; shape: string; desc: string }
const t = (id: string, name: string, fruit: string, season: Season, seed: number, price: number, shape: string, color: string, desc: string): FruitTree => ({ id, name, fruit, season, seed, price, shape, color, desc });
/** Reihenfolge wie OBST in landschaft/pflanzen.mjs */
export const FRUIT_TREES: readonly FruitTree[] = [
  t('apfel', 'Apfelbaum', 'Äpfel', 'herbst', 2000, 90, 'rund', '#e03c30', 'Knackig, mit Stiel.'), t('kirsche', 'Kirschbaum', 'Kirschen', 'fruehling', 1700, 70, 'kirsche', '#c01840', 'Immer zu zweit.'), t('birne', 'Birnbaum', 'Birnen', 'herbst', 2200, 100, 'birne', '#c8d040', 'Saftig bis zum Ellenbogen.'), t('pflaume', 'Pflaumenbaum', 'Pflaumen', 'herbst', 1900, 80, 'rund', '#6c3c98', 'Für Kuchen und Mus.'),
  t('pfirsich', 'Pfirsichbaum', 'Pfirsiche', 'sommer', 3000, 130, 'rund', '#fca468', 'Mit Pelz.'), t('orange', 'Orangenbaum', 'Orangen', 'sommer', 2800, 110, 'rund', '#fc8c1c', 'Sonne mit Schale.'), t('walnuss', 'Walnussbaum', 'Walnüsse', 'herbst', 2600, 105, 'nuss', '#a8743c', 'Gustav knackt sie mit der Hand.'), t('zitrone', 'Zitronenbaum', 'Zitronen', 'sommer', 2900, 115, 'zitrone', '#fce048', 'Levke isst sie wie Äpfel.'),
];
export const treeById = new Map(FRUIT_TREES.map((x) => [x.id, x]));

/** Wilde Funde je Gegend und Jahreszeit */
export const FORAGE: Record<string, Record<Season, string[]>> = {
  wald: { fruehling: ['baerlauch', 'morchel', 'veilchen', 'gaensebluemchen'], sommer: ['minze', 'brombeere', 'orchidee', 'kaefer'], herbst: ['pfifferling', 'steinpilz', 'haselnuss', 'eichel', 'hagebutte'], winter: ['schneegloeckchen', 'winterwurzel', 'stechpalme'] },
  wiese: { fruehling: ['loewenzahn', 'gaensebluemchen', 'veilchen'], sommer: ['kamille', 'rose', 'gaensebluemchen', 'kaefer'], herbst: ['brombeere', 'hagebutte', 'haselnuss'], winter: ['schneegloeckchen', 'winterwurzel'] },
  strand: { fruehling: ['muschel', 'treibholz', 'seestern'], sommer: ['muschel', 'seestern', 'koralle', 'treibholz'], herbst: ['treibholz', 'muschel', 'bernstein'], winter: ['muschel', 'treibholz', 'bernstein'] },
  berge: { fruehling: ['glatter-stein', 'quarz', 'katzenminze'], sommer: ['glatter-stein', 'minze', 'quarz'], herbst: ['glatter-stein', 'tabakblatt', 'quarz'], winter: ['eiskristall', 'glatter-stein'] },
  moor: { fruehling: ['sumpfkraut', 'torf'], sommer: ['sumpfkraut', 'orchidee', 'torf'], herbst: ['moosbeere', 'sumpfkraut', 'torf'], winter: ['sumpfkraut', 'eiskristall'] },
  hain: { fruehling: ['gluehbeere', 'orchidee'], sommer: ['gluehbeere', 'pfifferling'], herbst: ['gluehbeere', 'eiskristall'], winter: ['gluehbeere', 'veilchen'] },
  insel: { fruehling: ['kokosnuss', 'koralle'], sommer: ['kokosnuss', 'koralle', 'seestern'], herbst: ['kokosnuss', 'bernstein'], winter: ['kokosnuss', 'koralle'] },
};
