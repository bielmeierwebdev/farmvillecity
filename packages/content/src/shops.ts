import { CROPS, FRUIT_TREES } from './crops';
import type { Season } from './calendar';

export interface Offer { item: string; coins: number; /** höchstens so viele je Tag */ limit?: number }
export interface Shop { id: string; name: string; owner: string; from: number; to: number; closed: number[]; text: string; /** springt ein, wenn die Inhaberin oder der Inhaber verhindert ist */ helper?: { who: string; text: string } }
/** closed: Wochentage 0 = Montag */
export const SHOPS: readonly Shop[] = [
  { id: 'kramladen', name: 'Kramladen', owner: 'rosalie', from: 8, to: 17, closed: [3], text: 'Schau dich um! Und wenn du einen Handschuh suchst: Ich habe elf.', helper: { who: 'jaro', text: 'Rosalie steht samstags am Markt, also verkaufe ich. Das Regal hab ich auch gleich repariert!' } },
  { id: 'schmiede', name: 'Schmiede', owner: 'ines', from: 8, to: 16, closed: [2, 6], text: 'Werkzeug? Zeig her.' },
  { id: 'baeckerei', name: 'Bäckerei', owner: 'gustav', from: 6, to: 13, closed: [0], text: 'Hm. Warm.' },
  { id: 'wirtshaus', name: 'Zum krummen Löffel', owner: 'traudl', from: 11, to: 24, closed: [], text: 'Setz dich! Hunger sieht man dir an.', helper: { who: 'ines', text: 'Traudl ist beim Leseabend. Ich zapfe. Kochen kann der Topf allein.' } },
  { id: 'tierarzt', name: 'Tierarztpraxis', owner: 'tarek', from: 9, to: 16, closed: [5, 6], text: 'Ich vermittle nur Tiere, die ich dreimal untersucht habe.' },
  { id: 'zimmerei', name: 'Zimmerei', owner: 'jaro', from: 9, to: 17, closed: [5, 6], text: 'Ich hab da eine Idee! Was brauchst du?' },
  { id: 'angelladen', name: 'Fischhalle', owner: 'henk', from: 11, to: 18, closed: [6], text: 'Eine gute Angel fängt nichts. Du fängst.', helper: { who: 'levke', text: 'Papa sitzt bei Regen im Wirtshaus. Ich flicke Netze und verkaufe nebenbei. Was brauchst du?' } },
  { id: 'huette', name: 'Hütte Grube', owner: 'egon', from: 8, to: 15, closed: [], text: 'Klingen und guter Rat. Der Rat ist umsonst.' },
  { id: 'praxis', name: 'Praxis Okoye', owner: 'amara', from: 9, to: 17, closed: [5, 6], text: 'Setz dich. Tief atmen. Nein, tiefer.' },
  { id: 'marktstand', name: 'Marktstand', owner: 'rosalie', from: 8, to: 14, closed: [0, 1, 2, 3, 4, 6], text: 'Wochenmarkt! Alles ein bisschen seltener als im Laden.' },
];
/** Haus eines Ladens. Der Marktstand steht im Freien. */
export const shopHouse = (id: string) => (id === 'angelladen' ? 'fischhalle' : id);
/** Wer in welchem Haus zu welchen Stunden hinter der Theke steht, wichtigste Person zuerst. */
export interface Counter { who: string[]; from: number; to: number; closed: number[]; shop?: string }
export const COUNTERS: Readonly<Record<string, Counter>> = {
  ...Object.fromEntries(SHOPS.filter((s) => s.id !== 'marktstand').map((s) => [shopHouse(s.id), { who: [s.owner, ...(s.helper ? [s.helper.who] : [])], from: s.from, to: s.to, closed: s.closed, shop: s.id }])),
  rathaus: { who: ['adele'], from: 8, to: 16, closed: [5, 6] }, post: { who: ['gundula'], from: 12, to: 16.5, closed: [6] }, bibliothek: { who: ['noor'], from: 8, to: 17, closed: [] }, theater: { who: ['valentin'], from: 10, to: 18, closed: [] },
};
export const shopById = new Map(SHOPS.map((s) => [s.id, s]));
const o = (item: string, coins: number, limit?: number): Offer => ({ item, coins, ...(limit ? { limit } : {}) });
/** Angebot eines Ladens. `level` ist die Landwirtschaftsstufe, `seed` macht das Marktangebot je Woche anders. */
export function offers(shop: string, season: Season, level: number, week: number): Offer[] {
  switch (shop) {
    case 'kramladen': return [...CROPS.filter((c) => c.seasons.includes(season) && !c.rare && c.level <= level).map((c) => o(`saat-${c.id}`, c.seed)), o('duenger', 40), o('heu', 25), o('holz', 12), o('stein', 14), o('schwarztee', 180), o('knopf', 60, 3), o('glas', 80), o('zucker', 160), ...(level >= 2 ? FRUIT_TREES.map((t) => o(`setzling-${t.id}`, t.seed)) : [])];
    case 'baeckerei': return [o('brot', 180), o('weizenmehl', 120), o('butter', 280), o('nusskuchen', 560, 2), o('backmischung', 60)];
    case 'wirtshaus': return [o('gemuesesuppe', 420), o('bratkartoffeln', 480), o('bier', 400), o('kaffee', 200), o('diaetbier', 40)];
    case 'schmiede': return [o('kupfererz', 40), o('eisenerz', 80), o('kohle', 60), ...(level >= 4 ? [o('golderz', 200)] : [])];
    case 'tierarzt': return [o('heu', 25), o('hundekuchen', 30), o('katzenminze', 70)];
    case 'angelladen': return [o('angelkoeder', 10), o('dosenfisch', 35), o('muschel', 100, 3)];
    case 'huette': return [o('kohle', 50), o('lampenoel', 420, 2)];
    case 'praxis': return [o('sumpfkraut', 150), o('ruhetee', 300)];
    case 'marktstand': { const all: Offer[] = [o('saat-sternfrucht', 1200, 2), o('altes-buch', 420, 1), o('kompassnadel', 450, 1), o('briefmarke', 380, 1), o('glasmurmel', 220, 2), o('tinte', 340, 1), o('orchidee', 380, 1), o('fossil', 520, 1), o('kochbuch', 520, 1), o('foto', 170, 2), o('vogelkaefig', 460, 1), o('opal', 1100, 1), o('fahrradklingel', 210, 1), o('orden', 700, 1), o('gluecksbringer', 360, 1), o('walnuss', 260, 3), o('trueffel', 980, 1), o('tabakblatt', 170, 2), o('koralle', 260, 2)]; return Array.from({ length: 6 }, (_, i) => all[(week * 5 + i * 7) % all.length]!).filter((x, i, l) => l.indexOf(x) === i); }
    default: return [];
  }
}
