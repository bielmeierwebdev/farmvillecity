import { CLOTH_COLORS, EYE_COLORS, HAIR, HAIR_COLORS, SKINS, TOPS, type Avatar } from './avatar';
import { FOOD_MS, settle, type Animal } from './animals';
import { hash } from './config';
import type { ItemId } from './goods';
import { isDead, isRipe, isWet, progressAt, wetTill } from './growth';
import { PUBLIC_AREAS, type Area } from './map';
import type { FarmState, Player, Plot } from './state';

// ---------- Haustier ----------
export const BUDDIES = {
  dog: { name: 'Hund', price: 400, text: 'Treu, verspielt und immer eine Nase voraus. Buddelt gern etwas für dich aus.' },
  cat: { name: 'Katze', price: 400, text: 'Kommt mit, wenn sie will. Sie will fast immer. Bringt dir Geschenke, die nicht mehr zappeln.' },
} as const;
export type BuddyKind = keyof typeof BUDDIES;
export const BUDDY_KINDS = Object.keys(BUDDIES) as [BuddyKind, ...BuddyKind[]];
export interface Buddy { kind: BuddyKind; name: string; /** Zuneigung, wächst mit jedem Tag, an dem man kuschelt */ love: number; /** Spieltag der letzten Kuschelrunde */ day: number }
export const BUDDY_MAX = 25;
export const buddyHearts = (love: number) => Math.min(5, Math.floor(love / 5));
const DUG: Record<BuddyKind, ItemId[]> = { dog: ['truffle', 'wood', 'geode', 'stone', 'mushroom', 'ore'], cat: ['trout', 'shell', 'berry', 'perch', 'acorn', 'mackerel'] };
/** Was das Haustier heute mitgebracht hat. Je lieber es einen hat, desto öfter. */
export function buddyFind(b: Buddy, day: number): ItemId | null { return hash(day, b.kind.length + b.name.length, 81) < 0.15 + buddyHearts(b.love) * 0.12 ? DUG[b.kind][Math.floor(hash(day, b.name.length, 82) * DUG[b.kind].length)] : null; }

// ---------- Pferd ----------
export const HORSE_PRICE = 4000, HORSE_PACE = 1.6;
export interface Horse { name: string; /** Sitzt man gerade auf? */ on: boolean }
/** Hier kann man reiten. In Häusern, im Stollen und auf dem Boot wartet das Pferd. */
export const gallops = (a: Area) => a === 'farm' || (PUBLIC_AREAS as readonly string[]).includes(a);

// ---------- Kind ----------
/** So lange nach der Hochzeit klopft das Thema an, und so lange schläft das Kleine noch in der Wiege. */
export const KID_AFTER = 5, BABY_DAYS = 7;
export interface Kid { name: string; look: Avatar; /** Spieltag des Einzugs */ since: number; /** Spieltag der letzten Umarmung */ day: number }
export const kidReady = (p: Player, today: number) => !p.life.kid && p.life.love?.stage === 'married' && today - p.life.love.since >= KID_AFTER;
export const isBaby = (k: Kid, today: number) => today - k.since < BABY_DAYS;
export function kidLook(seed: number): Avatar {
  const r = (n: number, len: number) => Math.floor(hash(seed % 1e6, n, 83) * len);
  return { skin: r(1, SKINS.length), hair: HAIR[r(2, HAIR.length)][0], hairColor: r(3, HAIR_COLORS.length), eyes: r(4, EYE_COLORS.length), face: 'laugh', top: TOPS[r(5, TOPS.length)][0], topColor: r(6, CLOTH_COLORS.length), bottom: 'shorts', bottomColor: r(7, CLOTH_COLORS.length), shoes: 'boots', shoesColor: r(8, CLOTH_COLORS.length), hat: 'none', hatColor: 0, acc: 'none', accColor: 0 };
}
const TREASURES: ItemId[] = ['berry', 'shell', 'acorn', 'poppy', 'tulip', 'pinecone', 'mushroom', 'stone', 'egg'];
/** Was einem das Kind heute in die Hand drückt */
export const kidGift = (k: Kid, day: number): ItemId => TREASURES[Math.floor(hash(day, k.since, 84) * TREASURES.length)];
export const KID_LINES = {
  baby: ['{name} gluckst und hält deinen Finger fest.', '{name} schläft. Und lächelt dabei.', '{name} schaut dich an, als wärst du der ganze Himmel.'],
  kid: ['„Guck mal, was ich gefunden habe! Das ist für dich!“', '„Ich habe dem Huhn etwas vorgesungen. Es fand es gut.“', '„Darf ich heute länger aufbleiben? Nein? Und wenn ich ganz lieb frage?“', '„Wenn ich groß bin, werde ich Farm!“', '„Ich habe einen Elf gesehen! Oder eine Bohne. Eins von beiden!“'],
};
export const kidLine = (k: Kid, today: number) => { const l = KID_LINES[isBaby(k, today) ? 'baby' : 'kid']; return l[Math.floor(hash(today, k.since, 85) * l.length)].replaceAll('{name}', k.name); };

// ---------- Hilfe am Morgen ----------
export const CHORES = ['mate_water', 'mate_feed', 'mate_food'] as const;
export type Chore = (typeof CHORES)[number];
/** Wer verheiratet ist, steht nicht mehr allein auf: jeden Morgen ist schon etwas erledigt. */
export function choreOf(s: Pick<FarmState, 'plots' | 'animals'>, now: number, day: number): { what: Chore; plots: Record<string, Plot>; animals: Record<string, Animal> } {
  const out = { what: 'mate_food' as Chore, plots: {} as Record<string, Plot>, animals: {} as Record<string, Animal> }, first = Math.floor(hash(day, 86) * 3);
  for (let i = 0; i < 3; i++) {
    const what = CHORES[(first + i) % 3]; out.what = what; if (what === 'mate_food') return out;
    if (what === 'mate_water') { for (const [k, p] of Object.entries(s.plots).filter(([, p]) => p.crop && !isRipe(p, now) && !isDead(p, now) && !isWet(p, now)).slice(0, 30)) out.plots[k] = { ...p, progress: progressAt(p, now), at: Math.floor(now), wetUntil: wetTill(now) }; if (Object.keys(out.plots).length) return out; }
    else { for (const a of Object.values(s.animals)) out.animals[a.id] = { ...settle(a, now), food: FOOD_MS }; if (Object.keys(out.animals).length) return out; }
  }
  return out;
}
