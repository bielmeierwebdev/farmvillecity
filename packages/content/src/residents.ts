import type { Season } from './calendar';

/** Die 20 Bewohner aus docs/03-bewohner.md. `id` ist zugleich der Name der Bilddateien. */
export interface Resident { id: string; name: string; job: string; birthday: { season: Season; day: number } }
const r = (id: string, name: string, job: string, day: number, season: Season): Resident => ({ id, name, job, birthday: { season, day } });

export const RESIDENTS: readonly Resident[] = [
  r('levke', 'Levke Harmsen', 'Bootsbauerin', 4, 'fruehling'),
  r('tarek', 'Tarek Aydın', 'Tierarzt', 9, 'sommer'),
  r('ines', 'Ines Falk', 'Schmiedin', 5, 'winter'),
  r('jaro', 'Jaro Lindner', 'Zimmermann', 25, 'sommer'),
  r('noor', 'Noor Behrens', 'Bibliothekarin', 3, 'herbst'),
  r('valentin', 'Valentin Roth', 'Sänger', 2, 'sommer'),
  r('lior', 'Lior', 'Laternenwärter', 26, 'winter'),
  r('juna', 'Juna Lindner', 'Kartenzeichnerin', 13, 'herbst'),
  r('eska', 'Eska', 'Wintergast', 12, 'winter'),
  r('fenn', 'Fenn', 'Kind der Elfen', 12, 'fruehling'),
  r('adele', 'Adele Winterstein', 'Bürgermeisterin', 19, 'winter'),
  r('henk', 'Henk Harmsen', 'Hafenmeister', 20, 'herbst'),
  r('rosalie', 'Rosalie Brandt', 'Krämerin', 6, 'herbst'),
  r('gustav', 'Gustav Brandt', 'Bäcker', 23, 'fruehling'),
  r('gundula', 'Gundula Pfeiffer', 'Postbotin', 10, 'winter'),
  r('amara', 'Amara Okoye', 'Ärztin', 2, 'winter'),
  r('kofi', 'Kofi Okoye', 'Forscher, 10 Jahre', 23, 'sommer'),
  r('nela', 'Nela Okoye', 'Elfenfreundin, 7 Jahre', 19, 'fruehling'),
  r('traudl', 'Traudl Roth', 'Wirtin', 16, 'sommer'),
  r('egon', 'Egon Grube', 'alter Bergmann', 23, 'herbst'),
];
