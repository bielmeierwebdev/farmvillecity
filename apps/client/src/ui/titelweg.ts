/** Wer auf dem Titelbild unterwegs ist. Alle Angaben in Bildpunkten des Dorfbilds (832 x 544), Zeiten in Millisekunden. */
export type Blick = 'vorn' | 'hinten' | 'links' | 'rechts';
/** Wegpunkt: Ort und, falls dort angehalten wird, Dauer und Blickrichtung */
export type Punkt = readonly [x: number, y: number, halt?: number, blick?: Blick];
export interface Wesen { id: string; art: 'mensch' | 'tier' | 'reiter'; tempo: number; start: number; weg: readonly Punkt[] }
export interface Lage { x: number; y: number; blick: Blick; geht: boolean }
const m = (id: string, tempo: number, start: number, ...weg: Punkt[]): Wesen => ({ id, art: 'mensch', tempo, start, weg });
const t = (id: string, tempo: number, start: number, ...weg: Punkt[]): Wesen => ({ id, art: 'tier', tempo, start, weg });
export const WESEN: readonly Wesen[] = [
  // Dorfstraße von Rand zu Rand, gewendet wird außerhalb des Bilds
  m('gundula', 38, 5_000, [-30, 212], [236, 212, 2600, 'hinten'], [566, 212, 3200, 'hinten'], [862, 212], [862, 246], [-30, 246]),
  m('henk', 24, 21_000, [862, 240], [-30, 240], [-30, 218], [862, 218]),
  m('valentin', 28, 12_000, [-30, 232], [604, 232, 3000, 'vorn'], [862, 232], [862, 206], [-30, 206]),
  m('amara', 30, 23_500, [862, 224], [196, 224, 3400, 'hinten'], [-30, 224], [-30, 250], [862, 250]),
  { id: 'pferd', art: 'reiter', tempo: 58, start: 9_500, weg: [[-60, 236], [892, 236, 5000], [892, 228], [-60, 228, 6000]] },
  // Rundweg links um den Acker
  m('levke', 30, 0, [160, 232], [160, 330, 3600, 'rechts'], [160, 420], [292, 420], [292, 232]),
  m('jaro', 32, 17_000, [292, 236], [292, 414], [226, 414, 4200, 'hinten'], [166, 414], [166, 236]),
  // Rundweg rechts um den Teich
  m('ines', 30, 6_000, [560, 236], [746, 236], [746, 330, 3000, 'links'], [746, 420], [560, 420]),
  m('juna', 30, 14_000, [740, 414], [740, 240], [566, 240], [566, 330, 3800, 'rechts'], [566, 414]),
  // Fangen spielen: Kofi läuft Nela und dem Hund hinterher
  m('nela', 46, 10_200, [554, 226], [554, 426], [752, 426], [752, 226]), m('kofi', 46, 8_900, [554, 226], [554, 426], [752, 426], [752, 226]), t('hund', 46, 11_600, [554, 226], [554, 426], [752, 426], [752, 226]),
  // Vor ihren Läden
  m('gustav', 16, 0, [182, 196, 5200, 'vorn'], [214, 196, 3800, 'vorn']), m('rosalie', 16, 3_000, [598, 196, 6400, 'vorn'], [626, 196, 3000, 'vorn']),
  t('huhn', 12, 0, [44, 292, 2600, 'rechts'], [76, 300, 3400, 'rechts'], [58, 318, 1800, 'links']), t('huhn', 12, 6_000, [108, 322, 3000, 'links'], [84, 330, 2200, 'links'], [116, 338, 2600, 'rechts']), t('huhn', 14, 2_500, [130, 286, 2000, 'vorn'], [104, 292, 3600, 'links']),
  t('ente', 9, 0, [612, 330], [690, 326, 1600, 'rechts'], [676, 350], [622, 352, 2200, 'links']), t('ente', 9, 9_000, [682, 340, 1200, 'links'], [630, 336], [640, 356], [688, 354]),
  t('kuh', 8, 0, [70, 446, 7000, 'rechts'], [108, 452, 6000, 'rechts'], [84, 470, 5000, 'links']), t('schaf', 8, 4_000, [206, 462, 6000, 'links'], [184, 474, 5200, 'links']), t('schaf', 8, 11_000, [596, 458, 5600, 'rechts'], [642, 466, 6400, 'vorn']), t('katze', 14, 0, [470, 202, 9000, 'vorn'], [516, 202, 7000, 'vorn']),
];
/** Ort und Haltung zur Zeit `zeit`. Der Weg ist geschlossen und beginnt immer wieder von vorn. */
export function lage(w: Wesen, zeit: number): Lage {
  const n = w.weg.length, strecke = (i: number) => { const a = w.weg[i]!, b = w.weg[(i + 1) % n]!; return { a, b, dauer: (Math.hypot(b[0] - a[0], b[1] - a[1]) / w.tempo) * 1000 }; };
  let runde = 0; for (let i = 0; i < n; i++) runde += (w.weg[i]![2] ?? 0) + strecke(i).dauer;
  let r = (((zeit + w.start) % runde) + runde) % runde;
  for (let i = 0; i < n; i++) {
    const { a, b, dauer } = strecke(i), halt = a[2] ?? 0;
    if (r < halt) return { x: a[0], y: a[1], blick: a[3] ?? 'vorn', geht: false };
    r -= halt;
    if (r < dauer) { const f = r / dauer, dx = b[0] - a[0], dy = b[1] - a[1]; return { x: a[0] + dx * f, y: a[1] + dy * f, blick: Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'links' : 'rechts') : dy < 0 ? 'hinten' : 'vorn', geht: true }; }
    r -= dauer;
  }
  const [x, y] = w.weg[0]!; return { x, y, blick: 'vorn', geht: false };
}
