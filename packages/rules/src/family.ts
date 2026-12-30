import { KID_CRAWLS, KID_WAIT, KID_WALKS, LOOKS, PARENT_COLORS, RESIDENTS } from '@fc/content';
import { mail, need, note, type Ctx } from './core';
import { nameRule, type Kid, type SaveState } from './save';

export type KidStage = 'baby' | 'krabbelt' | 'kind';
export const kidAge = (s: SaveState, k: Kid) => s.clock.dayIndex - k.born;
export const kidStage = (s: SaveState, k: Kid): KidStage => (kidAge(s, k) < KID_CRAWLS ? 'baby' : kidAge(s, k) < KID_WALKS ? 'krabbelt' : 'kind');
export const kidHearts = (k: Kid) => Math.min(10, Math.floor(k.love / 100));
/** Warum gerade kein Kind kommen kann. null heißt: Ihr könnt darüber sprechen. */
export function kidHurdle(s: SaveState): string | null {
  const { married, since, kids, expect } = s.social; if (!married || since === null) return 'Darüber spricht man zu zweit.'; if (expect !== null) return 'Die Wiege steht schon bereit.'; if (kids.length >= 2) return 'Euer Haus ist voll und laut. Genau richtig.';
  if ((s.farm.buildings.haus ?? 1) < 3) return 'Für ein Kind braucht ihr das große Haus.'; if (s.clock.dayIndex - since < 14) return 'Ihr seid gerade erst zusammengezogen. Gebt euch zwei Wochen.'; if (kids.some((k) => kidStage(s, k) !== 'kind')) return 'Erst soll das Kleine laufen können.'; return null;
}
/** Ist das Kind da und wartet auf einen Namen? */
export const kidArrived = (s: SaveState) => s.social.expect !== null && s.clock.dayIndex >= s.social.expect;
export function askKid(c: Ctx) { const h = kidHurdle(c.s); need(!h, h ?? ''); c.s.social.expect = c.s.clock.dayIndex + KID_WAIT; note(c, `In ${KID_WAIT} Tagen ist es so weit. Die Wiege steht schon.`); }
/** Das Kind bekommt seinen Namen. Haut und Haare hat es von einem von euch, wer weiß schon, von wem. */
export function welcomeKid(c: Ctx, wish: string, hair: Kid['hair']) {
  const { s } = c, { social } = s, name = nameRule('Der Name').safeParse(wish); need(kidArrived(s), 'Noch ist die Wiege leer.'); need(name.success, name.success ? '' : name.error.issues[0]!.message); need(!social.kids.some((k) => k.name === name.data), 'So heißt schon euer erstes Kind.');
  const p = PARENT_COLORS[social.married ?? ''] ?? [1, 0], look = s.profile.look, own = <T>(mine: T, other: T) => (c.random() < 0.5 ? mine : other), tops = LOOKS.top.filter((t) => !social.kids.some((k) => k.top === t));
  social.kids.push({ id: social.kids.length + 1, name: name.data, skin: own<Kid['skin']>(look.skin, LOOKS.skin[p[0]]!), hairColor: own<Kid['hairColor']>(look.hairColor, LOOKS.hairColor[p[1]]!), top: tops[Math.floor(c.random() * tops.length)]!, hair, born: s.clock.dayIndex, love: 0, hugged: -1 }); social.expect = null; note(c, `Willkommen, ${name.data}!`);
}
export function hugKid(c: Ctx, id: number) { const k = c.s.social.kids.find((x) => x.id === id); need(k, 'Hier ist gerade niemand.'); need(k.hugged !== c.s.clock.dayIndex, `${k.name} hat heute schon eine Umarmung bekommen und will jetzt spielen.`); k.hugged = c.s.clock.dayIndex; k.love = Math.min(1000, k.love + 25); note(c, kidStage(c.s, k) === 'baby' ? `${k.name} hält deinen Finger ganz fest.` : kidStage(c.s, k) === 'krabbelt' ? `${k.name} quietscht vor Freude.` : `${k.name} drückt dich, so fest es geht.`); }
const FOUND: [string, string][] = [['loewenzahn', 'Der war ganz allein auf der Wiese. Jetzt ist er bei dir.'], ['gaensebluemchen', 'Ich habe die Blätter gezählt. Es sind viele.'], ['muschel', 'Wenn man lange genug hinhört, erzählt sie von Fischen.'], ['eichel', 'Die ist für später. Falls wir mal einen Baum brauchen.'], ['ei', 'Das Huhn hat gesagt, ich darf. Es hat genickt.']];
/** Nachts: Ankunft, Meilensteine, kleine Geschenke */
export function familyNight(c: Ctx, notes: string[]) {
  const { s } = c, { social } = s, day = s.clock.dayIndex; if (social.expect === day) notes.push('In der Wiege liegt heute Morgen ein kleines Bündel und schaut dich an.');
  for (const k of social.kids) { const age = day - k.born; if (age === KID_CRAWLS) notes.push(`${k.name} krabbelt! Räumt alles weg, was runterfallen kann.`); if (age === KID_WALKS) notes.push(`${k.name} läuft jetzt allein bis auf den Hof.`); if (k.hugged < day - 3) k.love = Math.max(0, k.love - 5);
    if (age > KID_WALKS && c.random() < 0.06 + kidHearts(k) * 0.012) { const [id, text] = FOUND[Math.floor(c.random() * FOUND.length)]!; mail(s, { id: `kind-${k.id}-${day}`, from: `${k.name}, mit Wachsstift`, title: 'Für dich', text, items: [{ id, q: 0, n: 1 }], coins: 0 }); }
    if (age > KID_WALKS && k.hugged === day - 1 && s.animals.list.length && c.random() < 0.3) { for (const a of s.animals.list) if (!a.fed) { a.fed = true; notes.push(`${k.name} hat ${a.name} gefüttert.`); break; } } }
}
export const spouseName = (s: SaveState) => RESIDENTS.find((r) => r.id === s.social.married)?.name ?? '';
