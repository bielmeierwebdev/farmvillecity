/** Vorlieben und Tagesabläufe aus docs/03-bewohner.md */
export interface Npc { id: string; love: string[]; hate: string[]; dish: string; /** Kategorien, die gut ankommen */ like: string[]; marry: boolean; home: string; child?: boolean }
const n = (id: string, home: string, marry: boolean, love: string[], hate: string[], dish: string, like: string[], child = false): Npc => ({ id, home, marry, love, hate, dish, like, ...(child ? { child } : {}) });
export const NPCS: readonly Npc[] = [
  n('levke', 'hafenmeisterei', true, ['schwertfisch', 'zitrone', 'treibholz'], [], 'fischeintopf', ['fisch', 'obst']),
  n('tarek', 'tierarzt', true, ['ziegenkaese', 'lavendel', 'honig'], ['katzenminze'], 'linsensuppe', ['tier', 'gericht']),
  n('ines', 'schmiede', true, ['silberbarren', 'mondstein', 'chili'], ['zucker', 'zuckerwatte', 'erdbeerkuchen', 'waffeln', 'marmelade'], 'bohnentopf', ['rohstoff', 'edelstein']),
  n('jaro', 'zimmerei', true, ['hartholz', 'kirsche', 'ahornsirup'], ['rotkohl', 'gruenkohl', 'rosenkohl', 'blumenkohl', 'kohlrabi'], 'pfannkuchen', ['obst', 'gericht']),
  n('noor', 'bibliothek', true, ['altes-buch', 'fossil', 'schwarztee'], ['gluecksbringer'], 'kuerbisrisotto', ['edelstein', 'besonderes']),
  n('valentin', 'theater', true, ['rose', 'wein', 'opal'], ['*fisch'], 'beerentarte', ['edelstein', 'obst']),
  n('lior', 'rathaus', true, ['sonnenblume', 'lampenoel', 'foto'], ['spiegel'], 'fruehstuecksei', ['ernte', 'gericht', 'fund']),
  n('juna', 'pfahlhaus', true, ['tinte', 'moosbeere', 'kompassnadel'], ['holzspielzeug'], 'pilzpfanne', ['fund', 'gericht']),
  n('eska', 'eiskeller', true, ['melonensorbet', 'rote-wolle', 'muschel'], ['suppe'], 'pfirsicheis', ['obst', 'ernte']),
  n('fenn', 'elfenbaum', true, ['brot', 'eichel', 'glasmurmel'], ['stiefel'], 'marmeladenbrot', ['fund', 'obst']),
  n('adele', 'winterstein', false, ['rotkohl', 'orden', 'kaffee'], ['muschel'], 'rouladen', ['ernte', 'ware']),
  n('henk', 'hafenmeisterei', false, ['hering', 'tabakblatt', 'bernstein'], ['dosenfisch'], 'bratkartoffeln', ['fisch']),
  n('rosalie', 'kramladen', false, ['tulpe', 'erdbeermarmelade', 'knopf'], ['glas'], 'erdbeerkuchen', ['ware', 'fund']),
  n('gustav', 'baeckerei', false, ['weizenmehl', 'walnuss', 'butter'], ['backmischung'], 'zwiebelkuchen', ['obst', 'ware']),
  n('gundula', 'pfeiffer', false, ['briefmarke', 'brombeere', 'fahrradklingel'], ['hundekuchen'], 'kaesespaetzle', ['fund', 'gericht']),
  n('amara', 'praxis', false, ['ingwer', 'orchidee', 'ruhetee'], ['morchel', 'pfifferling', 'steinpilz'], 'erdnusseintopf', ['ernte', 'gericht']),
  n('kofi', 'praxis', false, ['kaefer', 'fossil', 'popcorn'], ['rosenkohl'], 'maiskolben', ['fund', 'edelstein'], true),
  n('nela', 'praxis', false, ['gaensebluemchen', 'zuckerwatte', 'glatter-stein'], ['lampenoel'], 'waffeln', ['obst', 'fund'], true),
  n('traudl', 'wirtshaus', false, ['knoblauch', 'pfifferling', 'kochbuch'], ['diaetbier'], '*gericht', ['ernte', 'ware']),
  n('egon', 'huette', false, ['kohle', 'goldbarren', 'minze'], ['vogelkaefig'], 'erbsensuppe', ['rohstoff', 'edelstein']),
];
export const npcById = new Map(NPCS.map((x) => [x.id, x]));

/** Ein Halt: ab Minute (0 = 6 Uhr) an einem Ort. `in:<haus>` heißt drinnen. */
export type Stop = readonly [minute: number, spot: string];
const at = (h: number, m = 0) => (h - 6) * 60 + m, i = (h: string) => `in:${h}`;
type Day = { w: number; rain: boolean; bridge: boolean; hearts: number; season: string };
type Plan = (d: Day) => Stop[];
/** Tagesabläufe. w: 0 Montag bis 6 Sonntag */
export const PLANS: Record<string, Plan> = {
  levke: ({ w, rain }) => rain ? [[0, i('hafenmeisterei')], [at(8), i('fischhalle')], [at(18), i('hafenmeisterei')]] : w === 5 ? [[0, i('hafenmeisterei')], [at(7, 20), 'stand2'], [at(14), 'steg'], [at(21), i('hafenmeisterei')]] : w === 6 ? [[0, i('hafenmeisterei')], [at(10), 'strand'], [at(17), 'steg'], [at(21), i('hafenmeisterei')]] : [[0, i('hafenmeisterei')], [at(8), i('werft')], [at(17), 'steg'], w === 4 ? [at(19, 30), i('wirtshaus')] : [at(21), i('hafenmeisterei')], ...(w === 4 ? [[at(23), i('hafenmeisterei')] as Stop] : [])],
  tarek: ({ w, rain }) => w === 6 && !rain ? [[0, i('tierarzt')], [at(10), 'waldrand'], [at(17), i('tierarzt')]] : rain || w === 5 ? [[0, i('tierarzt')]] : [[0, i('tierarzt')], [at(16), w === 1 ? 'farm' : 'wohnviertel'], w === 3 ? [at(17, 40), i('bibliothek')] : w === 4 ? [at(19, 30), i('wirtshaus')] : [at(19), i('tierarzt')], ...(w === 3 || w === 4 ? [[at(22, 30), i('tierarzt')] as Stop] : [])],
  ines: ({ w, rain }) => w === 2 && !rain ? [[0, i('schmiede')], [at(9), 'berge'], [at(17), i('schmiede')]] : w === 6 && !rain ? [[0, i('schmiede')], [at(11), 'fluss'], [at(16), 'dorfplatz'], [at(20), i('schmiede')]] : w === 3 ? [[0, i('schmiede')], [at(16, 40), i('wirtshaus')], [at(20, 50), i('schmiede')]] : [[0, i('schmiede')], ...(rain ? [] : [[at(16, 30), 'dorfplatz'] as Stop]), w === 4 ? [at(19, 40), i('wirtshaus')] : [at(19), i('schmiede')], ...(w === 4 ? [[at(23, 20), i('schmiede')] as Stop] : [])],
  jaro: ({ w, rain }) => w === 5 ? [[0, i('zimmerei')], [at(6, 50), i('kramladen')], [at(15), rain ? i('wirtshaus') : 'wald'], [at(18), i('zimmerei')]] : rain ? [[0, i('zimmerei')], [at(17), i('wirtshaus')], [at(21), i('zimmerei')]] : w === 6 ? [[0, i('zimmerei')], [at(12), 'waldrand'], [at(18), i('zimmerei')]] : [[0, i('zimmerei')], [at(17), 'waldrand'], w === 4 ? [at(19, 30), i('wirtshaus')] : [at(20), i('zimmerei')], ...(w === 4 ? [[at(23, 30), i('zimmerei')] as Stop] : [])],
  noor: ({ w, rain }) => w === 0 ? [[0, i('bibliothek')], [at(13), 'bibgarten'], [at(18), i('bibliothek')]] : w === 6 ? [[0, i('bibliothek')], ...(rain ? [[at(11), i('wirtshaus')] as Stop] : [[at(11), 'markt'] as Stop]), [at(17), i('bibliothek')]] : [[0, i('bibliothek')], [at(17, 10), rain ? i('wirtshaus') : 'bibgarten'], w === 3 ? [at(17, 50), i('bibliothek')] : [at(20), i('bibliothek')]],
  valentin: ({ w, rain }) => rain ? [[0, i('theater')], [at(11), i('wirtshaus')], [at(23, 30), i('theater')]] : w === 6 ? [[0, i('theater')], [at(12), 'strand'], [at(18), i('wirtshaus')], [at(23), i('theater')]] : [[0, i('theater')], ...(w === 0 ? [[at(12), 'ostufer'] as Stop] : []), [at(18, 10), i('wirtshaus')], [at(23, 30), i('theater')]],
  lior: () => [[0, 'sockel'], [at(21), 'steg2'], [at(22, 30), 'dorfplatz'], [at(24), 'rathausplatz'], [at(25), 'sockel']],
  juna: ({ w, hearts }) => w === 5 && hearts >= 8 ? [[0, i('pfahlhaus')], [at(7), 'stand3'], [at(14), 'moor'], [at(22), i('pfahlhaus')]] : [[0, i('pfahlhaus')], [at(8), 'moor2'], [at(13), i('pfahlhaus')], [at(18), 'moor'], [at(23), i('pfahlhaus')]],
  eska: () => [[0, 'seeufer'], [at(11, 30), 'see'], [at(17), 'wirtshausgarten'], [at(22), i('eiskeller')]],
  fenn: ({ hearts, w }) => hearts >= 8 ? [[0, 'hain'], [at(9), w === 6 ? 'waldrand' : 'wald'], [at(13), 'dorfplatz'], [at(18), 'hain']] : hearts >= 4 ? [[0, 'hain'], [at(9), 'wald'], [at(16), 'hain2'], [at(22), i('elfenbaum')]] : [[0, 'hain'], [at(12), 'hain2'], [at(22), i('elfenbaum')]],
  adele: ({ w, rain }) => w >= 5 ? [[0, i('winterstein')], ...(w === 5 ? [[at(9), 'markt'] as Stop] : [[at(10), 'wohnviertel'] as Stop]), [at(14, 40), i('winterstein')]] : [[0, i('winterstein')], [at(8, 30), i('rathaus')], ...(rain ? [[at(12), 'schleuse'] as Stop, [at(14), i('rathaus')] as Stop] : []), [at(16), 'rathausplatz'], w === 1 ? [at(18, 40), i('wirtshaus')] : [at(18), i('winterstein')], ...(w === 1 ? [[at(22, 30), i('winterstein')] as Stop] : [])],
  henk: ({ w, rain }) => rain ? [[0, i('hafenmeisterei')], [at(9), i('wirtshaus')], [at(20), i('hafenmeisterei')]] : w === 6 ? [[0, i('hafenmeisterei')], [at(8), 'strand2'], [at(17), i('hafenmeisterei')]] : [[0, 'steg3'], [at(10), i('fischhalle')], [at(18), w === 1 ? i('wirtshaus') : 'hafen'], [at(w === 1 ? 22 : 20), i('hafenmeisterei')]],
  rosalie: ({ w, rain }) => w === 5 ? [[0, i('kramladen')], [at(7, 30), 'stand1'], [at(14), i('kramladen')]] : w === 6 ? [[0, i('kramladen')], [at(17), i('winterstein')], [at(20), i('kramladen')]] : w === 3 && !rain ? [[0, i('kramladen')], [at(10), 'dorfplatz'], [at(15), 'bibgarten'], [at(18), i('kramladen')]] : [[0, i('kramladen')], [at(17), rain ? i('kramladen') : 'dorfplatz'], [at(19), i('kramladen')]],
  gustav: ({ w, rain }) => w === 6 ? [[0, i('baeckerei')], [at(13), 'waldrand'], [at(16), i('baeckerei')]] : w === 0 ? [[0, i('baeckerei')], ...(rain ? [] : [[at(12), 'dorfplatz'] as Stop]), [at(17), i('baeckerei')]] : [[0, i('baeckerei')], ...(rain ? [] : [[at(13, 30), 'dorfplatz'] as Stop]), w === 3 ? [at(17, 40), i('bibliothek')] : [at(16), i('baeckerei')], ...(w === 3 ? [[at(21), i('baeckerei')] as Stop] : [])],
  gundula: ({ w }) => w === 6 ? [[0, i('pfeiffer')], [at(9), 'festwiese'], [at(13), 'strand'], [at(17), i('pfeiffer')]] : [[0, i('pfeiffer')], [at(7), 'farm'], [at(8), 'dorfplatz'], [at(9), 'markt'], [at(10), 'hafen'], [at(11), 'wohnviertel'], [at(12, 30), i('post')], [at(16, 30), 'dorfplatz'], w === 1 ? [at(18, 40), i('wirtshaus')] : [at(18, 30), i('pfeiffer')], ...(w === 1 ? [[at(22, 30), i('pfeiffer')] as Stop] : [])],
  amara: ({ w, rain }) => w === 5 ? [[0, i('praxis')], [at(8), 'markt'], [at(14), 'ostufer'], [at(18), i('praxis')]] : w === 2 && !rain ? [[0, i('praxis')], [at(17), 'wohnviertel'], [at(20), i('praxis')]] : w === 6 && !rain ? [[0, i('praxis')], [at(11), 'see'], [at(17), i('praxis')]] : [[0, i('praxis')], [at(17, 10), rain ? i('praxis') : 'ostufer'], [at(20), i('praxis')]],
  kofi: ({ w, rain }) => rain ? [[0, i('praxis')], [at(9), i('bibliothek')], [at(17), i('praxis')]] : w === 5 ? [[0, i('praxis')], [at(8), 'markt'], [at(14), i('praxis')]] : [[0, i('praxis')], ...(w < 4 ? [[at(8, 30), i('bibliothek')] as Stop] : []), [at(13), w % 2 ? 'wald' : 'strand'], [at(18), i('praxis')]],
  nela: ({ w, rain }) => rain ? [[0, i('praxis')], [at(9), 'bibgarten'], [at(17), i('praxis')]] : w === 5 ? [[0, i('praxis')], [at(8), 'markt'], [at(14), i('praxis')]] : [[0, i('praxis')], ...(w < 4 ? [[at(8, 30), i('bibliothek')] as Stop] : []), [at(13), w % 2 ? 'markt' : 'festwiese'], [at(18), i('praxis')]],
  traudl: ({ w }) => w === 6 ? [[0, i('wirtshaus')], [at(8), 'wirtshausgarten'], [at(10, 40), i('wirtshaus')]] : w === 3 ? [[0, i('wirtshaus')], [at(17, 40), i('bibliothek')], [at(20), i('wirtshaus')]] : [[0, i('wirtshaus')]],
  egon: ({ w, rain }) => rain ? [[0, i('huette')]] : [[0, 'mine'], [at(7, 30), i('huette')], [at(15), w === 2 ? 'sockel' : 'mine'], ...(w === 2 ? [[at(19), i('huette')] as Stop] : w === 4 ? [[at(18), i('wirtshaus')] as Stop, [at(23), i('huette')] as Stop] : [[at(18), i('huette')] as Stop])],
};

/** Aktivität je Fest, Ort und Schmuck */
export interface FeastPlan { id: string; spot: string; kind: 'suche' | 'jury' | 'takt' | 'angeln' | 'schneeball' | 'wichteln' | 'wuensche'; from: number; to: number; text: string; what?: string[]; need?: string }
const f = (id: string, spot: string, kind: FeastPlan['kind'], from: number, to: number, text: string, o: Partial<FeastPlan> = {}): FeastPlan => ({ id, spot, kind, from: at(from), to: at(to), text, ...o });
export const FEAST_PLANS: readonly FeastPlan[] = [
  f('eierfestival', 'festwiese', 'suche', 9, 15, 'Rosalie hat bunte Eier auf der Wiese versteckt. Wer in 45 Sekunden die meisten findet, gewinnt.', { what: ['ei'] }), f('blumenfest', 'festwiese', 'jury', 9, 17, 'Zeig deine schönste Blume. Gustav, Amara und Adele vergeben Punkte.', { need: 'blume' }), f('fruehlingsfest', 'festwiese', 'takt', 12, 22, 'Tanz um den Maibaum! Triff die Schritte im Takt.'),
  f('strandfest', 'strand', 'suche', 10, 18, 'Schatzsuche im Sand. Henk hat vergessen, wo er alles vergraben hat.', { what: ['muschel', 'seestern'] }), f('angelwettbewerb', 'hafen', 'angeln', 7, 15, 'Drei Würfe vom Steg. Der schwerste Fang zählt, sagt Henk. Er wiegt selbst.'), f('tierfestival', 'festwiese', 'jury', 9, 17, 'Führ dein liebstes Tier vor. Tarek sieht genau hin, dreimal.', { need: 'tier' }), f('sommernachtfest', 'strand', 'takt', 19, 25, 'Lichter auf dem Wasser, Musik im Sand. Traudls Chor gibt den Takt vor.'),
  f('kuerbisfestival', 'festwiese', 'jury', 9, 18, 'Wer hat den prächtigsten Kürbis? Aus Kürbissen gemachte Speisen zählen auch.', { need: 'kuerbis' }), f('kochwettbewerb', 'markt', 'jury', 10, 18, 'Koch etwas, das Traudl sprachlos macht. Das ist noch niemandem gelungen.', { need: 'gericht' }), f('erntefest', 'festwiese', 'jury', 9, 19, 'Deine Ernte auf einem Tisch: Es zählen die fünf besten Dinge aus deinem Rucksack.', { need: 'ernte' }),
  f('schneefestival', 'see', 'schneeball', 10, 18, 'Schneeballwerfen auf dem Eis. Kofi hat die Ziele gebaut und bewegt sie.'), f('weihnachtsmarkt', 'markt', 'wichteln', 11, 23, 'Drei Abende lang duftet der Markt. Beim Wichteln hast du einen Namen gezogen.'), f('winterfest', 'markt', 'takt', 15, 24, 'Tanz um die große Tanne. Gustav kann das. Niemand hat es gewusst.'), f('neujahrsfest', 'hafen', 'wuensche', 20, 26, 'Um Mitternacht steigen Lichter über dem Hafen auf. Schreib deinen Wunsch auf ein Boot.'),
];
export const feastPlanById = new Map(FEAST_PLANS.map((x) => [x.id, x]));
/** Feststand: Ware gegen Festmünzen */
export const FEAST_SHOP: readonly [item: string, coins: number][] = [['saat-kristallbeere', 12], ['saat-sternfrucht', 6], ['elfenstaub', 5], ['mondsprenger', 20], ['guter-sprenger', 8], ['blumenstrauss', 3], ['altes-buch', 4], ['opal', 10], ['zuckerwatte', 1], ['glasmurmel', 2], ['foto', 1], ['angelkoeder', 1]];
/** Tägliche Geschenke an Freunde. Sie kosten nichts und liegen im Paket. */
export const DAILY_GIFTS: readonly [item: string, n: number][] = [['duenger', 3], ['heu', 5], ['holz', 15], ['stein', 15], ['blumenstrauss', 1], ['honig', 1], ['angelkoeder', 8], ['ruhetee', 1], ['schwarztee', 1], ['waffeln', 1]];
