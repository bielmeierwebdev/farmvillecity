import type { Icon } from './items';

/** Zutat: Gegenstand oder Gruppe mit vorangestelltem `*`, etwa `*fisch` für irgendeinen Fisch */
export type Cost = Record<string, number>;
export type Buff = 'landwirtschaft' | 'tiere' | 'sammeln' | 'angeln' | 'bergbau' | 'kampf' | 'tempo' | 'glueck';
export interface Dish { id: string; name: string; needs: Cost; price: number; energy: number; icon: Icon; desc: string; buff?: [Buff, number]; /** Woher man das Rezept kennt */ from: string }
const d = (id: string, name: string, needs: Cost, price: number, energy: number, icon: Icon, from: string, desc: string, buff?: [Buff, number]): Dish => ({ id, name, needs, price, energy, icon, from, desc, ...(buff ? { buff } : {}) });

/** `from`: start, koch:<Kochstufe nach gekochten Gerichten>, herz:<Bewohner>:<Herzen>, wirt:<Preis> */
export const DISHES: readonly Dish[] = [
  d('spiegelei', 'Spiegelei', { ei: 1 }, 70, 45, ['teller', '#fcd440', '#ffffff'], 'start', 'Der Anfang jeder Küche.'),
  d('fruehstuecksei', 'Frühstücksei', { ei: 1, butter: 1 }, 240, 60, ['eierbecher', '#f6e4c4'], 'herz:lior:3', 'Sechs Minuten, sagt Lior. Er hat es nie bei Tag gegessen.'),
  d('salat', 'Wilder Salat', { loewenzahn: 1, baerlauch: 1 }, 95, 65, ['schale', '#6cc048', '#fcd840'], 'start', 'Vom Wegrand auf den Teller.'),
  d('bratkartoffeln', 'Bratkartoffeln', { kartoffel: 2, butter: 1 }, 340, 95, ['teller', '#dca048', '#8c5428'], 'start', 'Henk isst sie aus der Pfanne.'),
  d('roestgemuese', 'Röstgemüse', { '*ernte': 3 }, 160, 90, ['teller', '#d88838', '#58a848'], 'start', 'Was der Garten gerade hergibt.'),
  d('brot', 'Warmes Brot', { weizenmehl: 1 }, 120, 55, ['brot', '#d89040'], 'start', 'Die Kruste knistert noch.'),
  d('marmeladenbrot', 'Marmeladenbrot', { brot: 1, marmelade: 1 }, 380, 85, ['brot', '#d89040', '#e0403c'], 'koch:3', 'Fenn isst die Kruste zuletzt.'),
  d('pfannkuchen', 'Pfannkuchen', { weizenmehl: 1, ei: 1, milch: 1 }, 290, 90, ['stapel', '#e8b058', '#c4641c'], 'koch:3', 'Jaro schafft elf.', ['tempo', 1]),
  d('waffeln', 'Waffeln', { weizenmehl: 1, ei: 1, zucker: 1 }, 300, 85, ['waffel', '#e8a848'], 'herz:nela:3', 'Mit Herzform, sonst zählen sie nicht.'),
  d('linsensuppe', 'Linsensuppe', { erbse: 3, lauch: 1, knoblauch: 1 }, 330, 110, ['suppe', '#a87038'], 'herz:tarek:3', 'Nach dem Rezept von Tareks Mutter. Er hat dreimal nachgemessen.', ['tiere', 1]),
  d('erbsensuppe', 'Erbsensuppe', { erbse: 4, kartoffel: 1 }, 290, 105, ['suppe', '#8cb848'], 'herz:egon:3', 'Steht der Löffel, ist sie fertig.', ['bergbau', 1]),
  d('zwiebelkuchen', 'Zwiebelkuchen', { lauch: 1, weizenmehl: 1, sahne: 1 }, 420, 120, ['kuchen', '#e8c070', '#fcecb8'], 'herz:gustav:3', 'Mit Lauch, weil Gustav Zwiebeln zum Weinen findet.'),
  d('kuerbissuppe', 'Kürbissuppe', { kuerbis: 1, sahne: 1 }, 620, 150, ['suppe', '#f49030'], 'koch:12', 'Der Herbst mit Löffel.', ['landwirtschaft', 2]),
  d('kuerbisrisotto', 'Kürbisrisotto', { kuerbis: 1, amarantmehl: 1, kaese: 1 }, 1050, 190, ['schale', '#f4a848', '#fcf0c0'], 'herz:noor:3', 'Rühren und dabei lesen, sagt Noor.', ['glueck', 1]),
  d('bohnentopf', 'Scharfer Bohnentopf', { chili: 2, erbse: 2, tomate: 1 }, 390, 120, ['suppe', '#c03c20'], 'herz:ines:3', 'Hält warm. Sehr warm.', ['kampf', 2]),
  d('fischeintopf', 'Fischeintopf', { '*fisch': 2, kartoffel: 1, tomate: 1 }, 420, 140, ['suppe', '#e8a868'], 'herz:levke:3', 'Was heute beißt, ist heute Eintopf.', ['angeln', 2]),
  d('beerentarte', 'Beerentarte', { blaubeere: 2, weizenmehl: 1, sahne: 1 }, 480, 120, ['kuchen', '#5c50c8', '#e8c070'], 'herz:valentin:3', 'Ein Kuchen für große Auftritte.'),
  d('pilzpfanne', 'Pilzpfanne', { pfifferling: 1, steinpilz: 1, butter: 1 }, 460, 115, ['teller', '#a86c34', '#f4a82c'], 'herz:juna:3', 'Alle Pilze doppelt bestimmt.', ['sammeln', 2]),
  d('pfirsicheis', 'Pfirsicheis', { pfirsich: 1, sahne: 1, eiskristall: 1 }, 540, 90, ['eis', '#fcb888'], 'herz:eska:3', 'Sommer, aber auf Eskas Art.'),
  d('melonensorbet', 'Melonensorbet', { melone: 1, zucker: 1 }, 460, 110, ['eis', '#f47c84'], 'koch:15', 'Rosa Schnee.'),
  d('rouladen', 'Rouladen', { rotkohl: 1, steinpilz: 1, sahne: 1 }, 640, 160, ['teller', '#8c4830', '#a04880'], 'herz:adele:3', 'Mit Pilzfüllung. Adele hat das Rezept unterschrieben.'),
  d('erdbeerkuchen', 'Erdbeerkuchen', { erdbeere: 2, weizenmehl: 1, zucker: 1 }, 420, 120, ['kuchen', '#f03848', '#fff0d8'], 'herz:rosalie:3', 'Rosalie schneidet immer ein Stück zu viel ab.'),
  d('kaesespaetzle', 'Käsespätzle', { weizenmehl: 1, ei: 1, kaese: 1 }, 540, 150, ['schale', '#f8cc50', '#b07838'], 'herz:gundula:3', 'Muss Fäden ziehen, sonst zurück in die Pfanne.'),
  d('erdnusseintopf', 'Nusseintopf', { walnuss: 1, suesskartoffel: 1, ingwer: 1 }, 640, 160, ['suppe', '#c88040'], 'herz:amara:3', 'Amaras Hausmittel gegen alles.', ['glueck', 1]),
  d('maiskolben', 'Gegrillter Maiskolben', { mais: 1, butter: 1 }, 320, 90, ['maisteller', '#fcd038'], 'herz:kofi:3', 'Muss man rundherum abknabbern, von links nach rechts.'),
  d('popcorn', 'Popcorn', { maismehl: 1, butter: 1 }, 330, 60, ['tuetchen', '#fcf4d0', '#e04040'], 'koch:8', 'Knallt beim Kochen und beim Essen.'),
  d('zuckerwatte', 'Zuckerwatte', { zucker: 2 }, 260, 40, ['watte', '#fcb0d8'], 'koch:10', 'Eine Wolke am Stiel.', ['tempo', 1]),
  d('fladenbrot', 'Maisfladen', { maismehl: 1, sonnenoel: 1 }, 340, 85, ['stapel', '#f4c850'], 'wirt:150', 'Rollt alles ein.'),
  d('tomatensuppe', 'Tomatensuppe', { tomate: 3 }, 180, 95, ['suppe', '#e04828'], 'koch:5', 'Mit einem Blatt obendrauf.'),
  d('gemuesesuppe', 'Gemüsesuppe', { lauch: 1, kartoffel: 1, pastinake: 1 }, 280, 120, ['suppe', '#a8b04c'], 'koch:5', 'Traudls Regen-Spezialität.', ['landwirtschaft', 1]),
  d('bratfisch', 'Bratfisch', { '*fisch': 1, weizenmehl: 1 }, 210, 90, ['fischteller', '#c88c48'], 'koch:2', 'Knusprig bis zur Flosse.', ['angeln', 1]),
  d('fischbroetchen', 'Fischbrötchen', { hering: 1, brot: 1, gewuerzgurke: 1 }, 380, 105, ['broetchen', '#d89040', '#90b8d0'], 'wirt:250', 'Nur mit Blick aufs Wasser.', ['angeln', 1]),
  d('lachsteller', 'Lachs mit Lauch', { lachs: 1, lauch: 1 }, 380, 130, ['fischteller', '#f09070'], 'koch:14', 'Rosa und Grün vertragen sich.', ['angeln', 3]),
  d('krebssuppe', 'Krebssuppe', { krebs: 1, sahne: 1, tomate: 1 }, 430, 135, ['suppe', '#f08050'], 'wirt:400', 'Seitwärts zu löffeln.', ['kampf', 1]),
  d('garnelenspiess', 'Garnelenspieß', { garnele: 3, chili: 1 }, 280, 85, ['spiess', '#f49070'], 'wirt:300', 'Drei Happen und ein Feuer.', ['tempo', 1]),
  d('meeresteller', 'Meeresteller', { hummer: 1, tintenfisch: 1, zitrone: 1 }, 680, 170, ['fischteller', '#e05038'], 'koch:20', 'Der Hafen auf einem Teller.', ['angeln', 4]),
  d('omelett', 'Kräuteromelett', { ei: 2, baerlauch: 1 }, 210, 100, ['teller', '#f8d050', '#58a848'], 'koch:2', 'Gefaltet wie ein Brief.'),
  d('spargelersatz', 'Lauch in Sahne', { lauch: 2, sahne: 1 }, 390, 120, ['teller', '#d8e8b0', '#fff4dc'], 'koch:7', 'Traudl sagt, es sei Spargel. Es ist kein Spargel.'),
  d('kartoffelpuffer', 'Kartoffelpuffer', { kartoffel: 2, ei: 1, sonnenoel: 1 }, 440, 130, ['stapel', '#c88830'], 'koch:7', 'Mit Apfelmus oder mit Streit.'),
  d('kohlrabischnitzel', 'Kohlrabischnitzel', { kohlrabi: 1, weizenmehl: 1, ei: 1 }, 260, 105, ['teller', '#d89c40', '#a8d070'], 'koch:4', 'Schmeckt auch denen, die Schnitzel wollten.'),
  d('gefuellte-paprika', 'Gefüllte Paprika', { paprika: 1, kaese: 1, tomate: 1 }, 440, 125, ['teller', '#f09020', '#f8e080'], 'koch:9', 'Mit Deckel.', ['sammeln', 1]),
  d('auberginenauflauf', 'Auberginenauflauf', { aubergine: 2, tomate: 1, kaese: 1 }, 490, 145, ['auflauf', '#7c3890', '#f8cc50'], 'koch:13', 'Drei Schichten, null Reste.', ['bergbau', 2]),
  d('rotebetesalat', 'Rote-Bete-Salat', { rotebete: 1, ziegenkaese: 1, walnuss: 1 }, 690, 130, ['schale', '#b02858', '#f8f0dc'], 'koch:16', 'Danach ist auch die Zunge rot.'),
  d('gruenkohleintopf', 'Grünkohleintopf', { gruenkohl: 2, kartoffel: 1 }, 410, 150, ['suppe', '#3c7848'], 'koch:11', 'Winter, bezwungen.', ['kampf', 1]),
  d('apfelkuchen', 'Apfelkuchen', { apfel: 2, weizenmehl: 1, butter: 1 }, 520, 130, ['kuchen', '#e8a838', '#f4dca0'], 'koch:10', 'Duftet durch zwei Wände.'),
  d('rhabarberkuchen', 'Rhabarberkuchen', { rhabarber: 1, zucker: 1, weizenmehl: 1 }, 500, 125, ['kuchen', '#e8587c', '#fce8d0'], 'koch:9', 'Sauer, süß, weg.'),
  d('nusskuchen', 'Nusskuchen', { haselnuss: 2, ei: 1, zucker: 1 }, 330, 110, ['kuchen', '#a86c38', '#e8c890'], 'koch:6', 'Hält eine Woche, theoretisch.'),
  d('honigkuchen', 'Honigkuchen', { honig: 1, weizenmehl: 1, ingwer: 1 }, 490, 125, ['kuchen', '#c87c30', '#fcd060'], 'koch:17', 'Für den Weihnachtsmarkt.', ['glueck', 2]),
  d('sternkuchen', 'Sternfruchttorte', { sternfrucht: 1, sahne: 1, zucker: 1 }, 1500, 260, ['kuchen', '#fce43c', '#fff8d8'], 'koch:25', 'Man wünscht sich etwas vor dem ersten Bissen.', ['glueck', 3]),
  d('bergsteigerteller', 'Bergmannsteller', { raeucherkaese: 1, brot: 1, gewuerzgurke: 1 }, 740, 170, ['teller', '#c87828', '#8cb840'], 'wirt:600', 'Für Ebene 30 und tiefer.', ['bergbau', 3]),
];
export const dishById = new Map(DISHES.map((x) => [x.id, x]));

/** Werkstätten. `minutes` ist die Spielzeit auf Stufe 1. */
export interface Recipe { id: string; needs: Cost; out: string; n: number; minutes: number }
export interface Workshop { id: string; name: string; desc: string; coins: number; build: Cost; level: number; color: string; recipes: Recipe[] }

const r = (needs: Cost, out: string, n: number, hours: number): Recipe => ({ id: '', needs, out, n, minutes: hours * 60 });
const w = (id: string, name: string, level: number, coins: number, build: Cost, color: string, desc: string, recipes: Recipe[]): Workshop => ({ id, name, level, coins, build, color, desc, recipes: recipes.map((x, i) => ({ ...x, id: `${id}-${i + 1}` })) });
export const WORKSHOPS: readonly Workshop[] = [
  w('schmelzofen', 'Schmelzofen', 1, 0, { stein: 25, kupfererz: 10 }, '#8c8490', 'Macht aus Erz Barren.', [r({ kupfererz: 5, kohle: 1 }, 'kupferbarren', 1, 1), r({ eisenerz: 5, kohle: 1 }, 'eisenbarren', 1, 2), r({ silbererz: 5, kohle: 1 }, 'silberbarren', 1, 3), r({ golderz: 5, kohle: 1 }, 'goldbarren', 1, 5), r({ mondstein: 5, kohle: 2 }, 'mondbarren', 1, 8), r({ 'glatter-stein': 2, kohle: 1 }, 'glas', 2, 1), r({ glas: 1, silbererz: 1 }, 'spiegel', 1, 3)]),
  w('saegebank', 'Holzwerkstatt', 1, 300, { holz: 40, stein: 10 }, '#c88040', 'Bretter, Balken und Spielzeug.', [r({ holz: 5 }, 'bretter', 2, 1), r({ hartholz: 3 }, 'balken', 1, 2), r({ holz: 10 }, 'holzkohle', 3, 2), r({ holz: 8 }, 'papier', 1, 3), r({ bretter: 3, harz: 1 }, 'holzspielzeug', 1, 6)]),
  w('mayomaschine', 'Mayonnaisemaschine', 2, 400, { holz: 20, stein: 10, kupferbarren: 1 }, '#f4e8c0', 'Rührt Eier cremig.', [r({ ei: 1 }, 'mayonnaise', 1, 3), r({ wachtelei: 2 }, 'mayonnaise', 1, 3), r({ entenei: 1 }, 'entenmayonnaise', 1, 4), r({ straussenei: 1 }, 'riesenmayonnaise', 1, 8)]),
  w('muehle', 'Mühle', 2, 600, { holz: 60, stein: 40 }, '#d8c8a8', 'Mahlt Korn und kocht Zucker.', [r({ weizen: 1 }, 'weizenmehl', 1, 1), r({ mais: 1 }, 'maismehl', 1, 1), r({ amarant: 1 }, 'amarantmehl', 1, 2), r({ rotebete: 1 }, 'zucker', 2, 3)]),
  w('kaeserei', 'Käserei', 3, 900, { holz: 45, stein: 45, kupferbarren: 2 }, '#fcd860', 'Aus Milch wird Butter, Sahne und Käse.', [r({ milch: 1 }, 'sahne', 1, 2), r({ milch: 1, 'glatter-stein': 1 }, 'kaese', 1, 5), r({ milch: 1 }, 'butter', 1, 3), r({ ziegenmilch: 1 }, 'ziegenkaese', 1, 6)]),
  w('einmachkessel', 'Einmachkessel', 3, 700, { holz: 30, stein: 30, kohle: 5 }, '#c0603c', 'Haltbar gemachter Sommer.', [r({ '*obst': 1 }, 'marmelade', 1, 8), r({ erdbeere: 2 }, 'erdbeermarmelade', 1, 8), r({ gurke: 2 }, 'gewuerzgurke', 1, 6), r({ '*ernte': 2 }, 'sauergemuese', 1, 8), r({ ahornsaft: 2 }, 'ahornsirup', 1, 6)]),
  w('webstuhl', 'Webstuhl', 4, 1100, { holz: 60, faser: 30, eisenbarren: 1 }, '#a87848', 'Von der Wolle zum Tuch.', [r({ wolle: 1 }, 'stoff', 1, 5), r({ wolle: 1, rotebete: 1 }, 'rote-wolle', 1, 5), r({ alpakawolle: 1 }, 'alpakatuch', 1, 6), r({ angorawolle: 1, lavendel: 1 }, 'angoraschal', 1, 8), r({ feder: 1, stoff: 1 }, 'daunenkissen', 2, 6)]),
  w('oelpresse', 'Ölpresse', 5, 1500, { holz: 40, stein: 40, eisenbarren: 2 }, '#b8a040', 'Presst Öl aus Blüten, Nüssen und Trüffeln.', [r({ sonnenblume: 1 }, 'sonnenoel', 1, 4), r({ trueffel: 1 }, 'trueffeloel', 1, 6), r({ sonnenblume: 1, harz: 1 }, 'lampenoel', 1, 4), r({ lavendel: 2 }, 'lavendeloel', 1, 6)]),
  w('saftpresse', 'Saftpresse', 5, 1200, { holz: 50, kupferbarren: 3 }, '#f09030', 'Flüssige Ernte.', [r({ '*obst': 1 }, 'saft', 1, 3), r({ tomate: 2 }, 'gemuesesaft', 1, 3), r({ blaubeere: 3 }, 'beerensaft', 1, 4), r({ moosbeere: 2 }, 'beerensaft', 1, 4)]),
  w('gaerfass', 'Gärfass', 6, 1800, { hartholz: 10, kupferbarren: 2, harz: 2 }, '#8c4c30', 'Gute Dinge brauchen Tage.', [r({ traube: 3 }, 'wein', 1, 48), r({ brombeere: 3 }, 'beerenwein', 1, 36), r({ hopfen: 2, weizen: 1 }, 'bier', 1, 24), r({ apfel: 2 }, 'apfelmost', 1, 24), r({ traube: 1 }, 'essig', 1, 12)]),
  w('raeucherei', 'Räucherei', 6, 1600, { stein: 60, holz: 40, eisenbarren: 2 }, '#6c5450', 'Mit Buchenrauch und Geduld.', [r({ '*fisch': 1, holzkohle: 1 }, 'raeucherfisch', 1, 5), r({ kaese: 1, holzkohle: 1 }, 'raeucherkaese', 1, 6), r({ steinpilz: 2, holzkohle: 1 }, 'schinken', 1, 6)]),
  w('schleifstein', 'Edelsteinschleiferei', 7, 2600, { stein: 60, goldbarren: 2, diamant: 1 }, '#58c8c0', 'Holt das Licht aus dem Stein.', [r({ quarz: 3 }, 'schmuckstein', 1, 6), r({ amethyst: 1 }, 'schmuckstein', 1, 5), r({ opal: 1, goldbarren: 1 }, 'opalring', 1, 8), r({ silberbarren: 1, 'glatter-stein': 1 }, 'silbervogel', 1, 8), r({ mondstein: 3, goldbarren: 1, diamant: 1 }, 'mondanhaenger', 1, 12)]),
];
export const workshopById = new Map(WORKSHOPS.map((x) => [x.id, x]));
/** Ausbau einer Werkstatt: Stufe 2 und 3 arbeiten schneller und liefern manchmal doppelt. */
export const WORKSHOP_TIERS = [{ time: 1, bonus: 0, coins: 0, needs: {} as Cost }, { time: 0.7, bonus: 0.12, coins: 2500, needs: { bretter: 10, kupferbarren: 3 } as Cost }, { time: 0.45, bonus: 0.25, coins: 8000, needs: { balken: 5, goldbarren: 3 } as Cost }] as const;

/** Selbst gebaute Geräte und Hilfsmittel */
export interface Craft { id: string; out: string; n: number; needs: Cost; skill: Skill; level: number }
export type Skill = 'landwirtschaft' | 'tiere' | 'sammeln' | 'angeln' | 'bergbau' | 'kampf';
export const SKILLS: readonly Skill[] = ['landwirtschaft', 'tiere', 'sammeln', 'angeln', 'bergbau', 'kampf'];
export const SKILL_NAMES: Record<Skill, string> = { landwirtschaft: 'Landwirtschaft', tiere: 'Tiere', sammeln: 'Sammeln', angeln: 'Angeln', bergbau: 'Bergbau', kampf: 'Kampf' };
const cr = (out: string, n: number, skill: Skill, level: number, needs: Cost): Craft => ({ id: out, out, n, needs, skill, level });
export const CRAFTS: readonly Craft[] = [
  cr('truhe', 1, 'sammeln', 0, { holz: 40 }), cr('holzzaun', 4, 'sammeln', 0, { holz: 4 }), cr('gartentor', 1, 'sammeln', 0, { holz: 10 }), cr('steinmauer', 4, 'sammeln', 0, { stein: 8 }), cr('eisenzaun', 4, 'bergbau', 1, { eisenbarren: 1 }), cr('weg', 4, 'sammeln', 0, { stein: 4 }), cr('kiesweg', 4, 'sammeln', 0, { stein: 2 }), cr('holzweg', 4, 'sammeln', 0, { holz: 4 }), cr('pflaster', 4, 'sammeln', 0, { stein: 6 }), cr('ziegelweg', 4, 'sammeln', 1, { ton: 2 }), cr('vogelscheuche', 1, 'landwirtschaft', 1, { holz: 30, faser: 20, kohle: 1 }), cr('duenger', 5, 'landwirtschaft', 1, { faser: 10, torf: 1 }), cr('sprenger', 1, 'landwirtschaft', 2, { kupferbarren: 1, eisenbarren: 1 }), cr('bienenkasten', 1, 'landwirtschaft', 3, { holz: 40, kohle: 5, eisenbarren: 1, harz: 2 }), cr('wachstumsduenger', 5, 'landwirtschaft', 4, { harz: 1, faser: 5, muschel: 1 }), cr('guter-sprenger', 1, 'landwirtschaft', 6, { eisenbarren: 1, goldbarren: 1, quarz: 1 }), cr('guter-duenger', 5, 'landwirtschaft', 7, { duenger: 5, '*fisch': 1 }), cr('mondsprenger', 1, 'landwirtschaft', 9, { mondbarren: 1, goldbarren: 1, amethyst: 1 }),
  cr('zapfhahn', 1, 'sammeln', 2, { holz: 30, kupferbarren: 1 }), cr('laterne', 1, 'bergbau', 1, { eisenbarren: 1, glas: 1, kohle: 2 }), cr('angelkoeder', 10, 'angeln', 1, { schleim: 2, faser: 2 }),
];
