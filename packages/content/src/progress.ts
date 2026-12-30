import type { Cost } from './recipes';

/** Acht Stadtprojekte aus docs/04-weltkarte.md, in fester Reihenfolge der Nummern */
export interface Project { id: string; name: string; needs: Cost; coins: number; days: number; after: string[]; desc: string; done: string }
const p = (id: string, name: string, after: string[], coins: number, days: number, needs: Cost, desc: string, done: string): Project => ({ id, name, after, coins, days, needs, desc, done });
export const PROJECTS: readonly Project[] = [
  p('bruecke', 'Haselbrücke', [], 6000, 2, { holz: 150, stein: 80, kupferbarren: 10 }, 'Der Weg über den Fluss zum Ostufer und zum See.', 'Die Haselbrücke steht wieder. Am Ostufer zieht Doktor Okoye mit ihren Kindern ein.'),
  p('markt', 'Marktplatz', ['bruecke'], 15000, 2, { stein: 200, bretter: 30, blumenkohl: 5 }, 'Pflaster, Brunnen und Stände. Samstags kommt der Wochenmarkt.', 'Der Brunnen läuft, die Stände stehen. Adele hat „Tage seit dem letzten Fortschritt“ auf null gesetzt.'),
  p('hafen', 'Hafen', ['bruecke'], 35000, 3, { balken: 10, eisenbarren: 10, stein: 250 }, 'Das Becken ausbaggern und die Anleger erneuern.', 'Die erste Fähre seit zwanzig Jahren legt an. Ein Mann mit gezwirbeltem Schnurrbart steigt aus.'),
  p('gewaechshaus', 'Gewächshaus', ['bruecke'], 40000, 3, { glas: 20, eisenbarren: 8, bretter: 40 }, 'Ein Glasbau am Ostufer. Darin wächst alles zu jeder Jahreszeit.', 'Das Gewächshaus steht. Vierzig Beete warten, der Winter bleibt draußen.'),
  p('theater', 'Theater', ['hafen'], 60000, 3, { stoff: 5, balken: 15, goldbarren: 5 }, 'Vorhang, Bühne und Musik.', 'Der Vorhang hängt. Valentin hat ihn eine halbe Stunde lang nur angesehen.'),
  p('laternen', 'Straßenlaternen', ['markt'], 30000, 2, { eisenbarren: 12, glas: 12, lampenoel: 4 }, 'Licht für den ganzen Ort.', 'Abends leuchtet der Ort. Die Leute bleiben länger draußen.'),
  p('leuchtturm', 'Leuchtturm', ['hafen', 'laternen'], 90000, 4, { goldbarren: 10, glas: 20, lampenoel: 10, diamant: 1 }, 'Das Licht, das in der Nacht der Flut ausging.', 'Der Strahl zieht über das Tal. Jemand auf dem Marktplatz hebt zum ersten Mal seit zwanzig Jahren den Kopf in die Sonne.'),
  p('stadtrecht', 'Stadtrecht', ['theater', 'gewaechshaus', 'leuchtturm'], 150000, 3, { mondbarren: 3, papier: 10, opal: 3 }, 'Der Antrag an die Landeshauptstadt, mit allem, was dazugehört.', 'Auf dem Ortsschild steht wieder der ganze Name: Stadt Sonnental.'),
];
export const projectById = new Map(PROJECTS.map((x) => [x.id, x]));

export interface Achievement { id: string; name: string; desc: string; stat: string; goal: number; coins: number }
const a = (id: string, name: string, stat: string, goal: number, coins: number, desc: string): Achievement => ({ id, name, stat, goal, coins, desc });
/** `stat` ist ein Zähler aus dem Spielstand */
export const ACHIEVEMENTS: readonly Achievement[] = [
  a('ernte1', 'Erde unter den Nägeln', 'geerntet', 1, 50, 'Ernte deine erste Pflanze.'), a('ernte2', 'Grüner Daumen', 'geerntet', 100, 500, 'Ernte 100 Pflanzen.'), a('ernte3', 'Kornkammer', 'geerntet', 1000, 5000, 'Ernte 1.000 Pflanzen.'), a('sorten1', 'Bunte Beete', 'sorten', 12, 800, 'Ernte 12 verschiedene Sorten.'), a('sorten2', 'Alles, was wächst', 'sorten', 35, 6000, 'Ernte 35 verschiedene Sorten.'),
  a('verkauf1', 'Kleingeld', 'verdient', 1000, 100, 'Verdiene 1.000 Münzen.'), a('verkauf2', 'Gute Geschäfte', 'verdient', 50000, 2000, 'Verdiene 50.000 Münzen.'), a('verkauf3', 'Großbauer', 'verdient', 500000, 10000, 'Verdiene 500.000 Münzen.'), a('tier1', 'Neue Mitbewohner', 'tiere', 1, 200, 'Kaufe ein Tier.'), a('tier2', 'Volles Haus', 'tiere', 12, 3000, 'Halte zwölf Tiere.'), a('streicheln', 'Kraulmeister', 'gestreichelt', 200, 1500, 'Streichle 200-mal ein Tier.'),
  a('fisch1', 'Petri Heil', 'gefangen', 1, 50, 'Fange einen Fisch.'), a('fisch2', 'Seebär', 'gefangen', 100, 1500, 'Fange 100 Fische.'), a('fischarten1', 'Aquarium', 'fischarten', 15, 1500, 'Fange 15 verschiedene Arten.'), a('fischarten2', 'Der ganze Ozean', 'fischarten', 45, 15000, 'Fange alle 45 Arten.'), a('legende', 'Henks Neid', 'legenden', 1, 3000, 'Fange einen legendären Fisch.'),
  a('mine1', 'Glück auf', 'minentiefe', 5, 300, 'Erreiche Ebene 5 der Mine.'), a('mine2', 'Tropf, tropf', 'minentiefe', 30, 2500, 'Erreiche Ebene 30.'), a('mine3', 'Ganz unten', 'minentiefe', 60, 10000, 'Erreiche Ebene 60.'), a('kampf', 'Nicht zimperlich', 'besiegt', 100, 2000, 'Besiege 100 Wesen in der Mine.'),
  a('koch1', 'Angebrannt', 'gekocht', 1, 50, 'Koche dein erstes Gericht.'), a('koch2', 'Traudl staunt', 'gerichte', 25, 4000, 'Koche 25 verschiedene Gerichte.'), a('werk1', 'Handarbeit', 'hergestellt', 50, 1500, 'Stelle 50 Waren in Werkstätten her.'), a('sammeln1', 'Wegrand', 'gesammelt', 100, 1000, 'Sammle 100 wilde Funde.'), a('holz', 'Holzkopf', 'baeume', 100, 1000, 'Fälle 100 Bäume.'),
  a('freund1', 'Nicht mehr fremd', 'freunde4', 3, 500, 'Vier Herzen bei drei Bewohnern.'), a('freund2', 'Teil des Dorfs', 'freunde4', 12, 5000, 'Vier Herzen bei zwölf Bewohnern.'), a('szenen', 'Mittendrin', 'szenen', 20, 4000, 'Erlebe 20 Herzszenen.'), a('heirat', 'Zu zweit', 'heirat', 1, 5000, 'Heirate.'), a('elfen1', 'Habt ihr das gesehen?', 'elfen', 5, 1000, 'Finde fünf Elfen.'), a('elfen2', 'Fall 237', 'elfen', 24, 12000, 'Finde alle 24 Elfen.'),
  a('fest1', 'Tanzbein', 'feste', 1, 200, 'Besuche ein Fest.'), a('fest2', 'Kein Fest ohne dich', 'feste', 14, 8000, 'Besuche 14 Feste.'), a('museum1', 'Für die Nachwelt', 'museum', 10, 1000, 'Gib 10 Funde ins Museum.'), a('museum2', 'Kuratorium', 'museum', 40, 8000, 'Gib 40 Funde ins Museum.'), a('stadt1', 'Fortschritt!', 'projekte', 1, 1000, 'Schließe ein Stadtprojekt ab.'), a('stadt2', 'Stadt Sonnental', 'projekte', 8, 20000, 'Gib dem Ort sein Stadtrecht zurück.'), a('geschenke', 'Postbote', 'verschenkt', 20, 1000, 'Schicke Freunden 20 Geschenke.'), a('flut', 'Die Nacht der Flut', 'bruchstuecke', 9, 9000, 'Erfahre alle neun Bruchstücke.'), a('jahr', 'Ein ganzes Jahr', 'tage', 112, 5000, 'Erlebe 112 Tage im Tal.'),
];
/** Was Noor für das Museum annimmt */
export const MUSEUM_CATS = ['fisch', 'edelstein'] as const;
export const MUSEUM_EXTRA = ['altes-buch', 'bernstein', 'orden', 'tagebuch', 'zeitkapsel', 'briefmarke', 'eiskristall', 'seestern', 'koralle', 'kaefer', 'mondstein', 'kompassnadel'] as const;
