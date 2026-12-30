import { LOOKS, SEASONS, SKILLS, START_COINS, TOOLS, WEATHERS } from '@fc/content';
import { z } from 'zod';
import { rollWeather, type Random } from './weather';

/**
 * Format des Spielstands. Ändert sich der Aufbau, wird SAVE_VERSION um eins erhöht und in UPGRADES
 * ein Schritt ergänzt, der einen alten Stand in den neuen verwandelt. So bleiben auch alte Sicherungen lesbar.
 */
export const SAVE_VERSION = 2;

const name = (label: string) => z.string().transform((s) => s.normalize('NFC').trim().replace(/\s+/g, ' ')).pipe(
  z.string().min(2, `${label} braucht mindestens 2 Zeichen.`).max(16, `${label} darf höchstens 16 Zeichen haben.`)
    .regex(/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’-]*$/u, `${label} darf nur Buchstaben, Ziffern, Leerzeichen, Punkt, Bindestrich und Apostroph enthalten.`));

export const ProfileSchema = z.object({
  playerName: name('Dein Name'),
  farmName: name('Der Farmname'),
  birthday: z.object({ season: z.enum(SEASONS), day: z.int().min(1).max(28) }),
});
export type Profile = z.infer<typeof ProfileSchema>;

const pick = <T extends readonly (readonly [string, string])[]>(list: T) => z.enum(list.map((x) => x[0]) as [T[number][0], ...T[number][0][]]);
export const LookSchema = z.object({ hair: pick(LOOKS.hair), cut: pick(LOOKS.cut), skin: z.enum(LOOKS.skin), hairColor: z.enum(LOOKS.hairColor), top: z.enum(LOOKS.top), pants: z.enum(LOOKS.pants) }).strict();
export type Look = z.infer<typeof LookSchema>;
export const START_LOOK: Look = { hair: 'kurz', cut: 'latzhose', skin: LOOKS.skin[1], hairColor: LOOKS.hairColor[0], top: LOOKS.top[0], pants: LOOKS.pants[0] };

const int = z.int().min(0);
/** Gegenstandsstapel: Kennung, Güte 0 bis 3, Anzahl */
export const StackSchema = z.object({ id: z.string(), q: z.int().min(0).max(3), n: z.int().min(1) });
export type Stack = z.infer<typeof StackSchema>;
const slots = z.array(StackSchema.nullable());
/** Feld: w heute gegossen, f Dünger, crop Pflanze mit Alter in Tagen */
export const TileSchema = z.object({ w: z.boolean(), f: z.string().optional(), crop: z.object({ id: z.string(), age: int, cut: z.boolean().optional() }).optional() });
export type Tile = z.infer<typeof TileSchema>;
/** Aufgestelltes: Werkstatt, Truhe, Sprenger, Baum. since = Tag des Aufstellens oder der letzten Ernte */
export const ThingSchema = z.object({ k: z.string(), t: int.optional(), since: int.optional(), items: slots.optional(), tree: z.string().optional(), n: int.optional(), job: z.object({ r: z.string(), ready: int, n: z.int().min(1) }).optional() });
export type Thing = z.infer<typeof ThingSchema>;
export const AnimalSchema = z.object({ id: int, kind: z.string(), name: z.string(), age: int, love: z.int().min(0).max(1000), fed: z.boolean(), petted: z.boolean(), wait: int, ready: z.int().min(0).max(2) });
export type Animal = z.infer<typeof AnimalSchema>;
export const RelationSchema = z.object({ p: int, talked: z.int(), week: z.int(), gifts: int, giftDay: z.int(), scenes: z.array(z.string()), dating: z.boolean() });
export type Relation = z.infer<typeof RelationSchema>;
export const LetterSchema = z.object({ id: z.string(), from: z.string(), title: z.string(), text: z.string(), day: int, read: z.boolean(), items: z.array(StackSchema), coins: int });
export type Letter = z.infer<typeof LetterSchema>;

export const SaveSchema = z.object({
  version: z.literal(SAVE_VERSION),
  profile: ProfileSchema.extend({ look: LookSchema }),
  /** minute zählt ab 6 Uhr bis 1200 (2 Uhr nachts). rolls zählt gezogene Zufallsreihen des Tages. */
  clock: z.object({ dayIndex: int, weather: z.enum(WEATHERS), tomorrow: z.enum(WEATHERS), minute: z.int().min(0).max(1200), rolls: int }),
  wallet: z.object({ coins: int, tokens: int }),
  player: z.object({ energy: int, health: int, xp: z.record(z.enum(SKILLS), int), tools: z.record(z.enum(TOOLS), int), water: int, buff: z.object({ kind: z.string(), power: int, until: int }).nullable(), luck: z.int().min(-2).max(2), /** Fisch am Haken */ hook: z.object({ id: z.string(), q: z.int().min(0).max(3), xp: int }).nullable() }),
  bag: z.object({ slots, bin: z.array(StackSchema), recipes: z.array(z.string()) }),
  farm: z.object({ tiles: z.record(z.string(), TileSchema), things: z.record(z.string(), ThingSchema), buildings: z.record(z.string(), int), site: z.object({ id: z.string(), days: int }).nullable(), land: z.array(z.string()), hay: int }),
  animals: z.object({ list: z.array(AnimalSchema), nextId: int, pet: z.object({ kind: z.enum(['hund', 'katze']), name: z.string(), love: int, petted: z.boolean() }).nullable(), horse: z.string().nullable() }),
  social: z.object({ people: z.record(z.string(), RelationSchema), married: z.string().nullable(), wedding: z.object({ who: z.string(), day: int }).nullable() }),
  /** cut: gefällt oder geräumt am Tag. taken: heute gesammelte Funde. given: Material für das laufende Projekt */
  world: z.object({ cut: z.record(z.string(), int), taken: z.array(z.string()), done: z.array(z.string()), given: z.record(z.string(), int), site: z.object({ id: z.string(), days: int }).nullable(), flags: z.array(z.string()), elves: z.record(z.string(), int), museum: z.array(z.string()) }),
  mine: z.object({ deepest: int, level: int, seed: int, gone: z.array(z.string()), hurt: z.record(z.string(), int) }),
  stats: z.object({ counts: z.record(z.string(), int), seen: z.record(z.string(), z.array(z.string())), done: z.array(z.string()) }),
  mail: z.array(LetterSchema),
  feast: z.object({ day: int, played: z.boolean(), points: int, rank: int, partner: z.string().nullable() }).nullable(),
});
/** Ein vollständiger Spielstand. Jedes Spielsystem hat darin einen eigenen Abschnitt und auf dem Server eine eigene Tabelle. */
export type SaveState = z.infer<typeof SaveSchema>;
export const START_SLOTS = 12;

/** Alle Abschnitte, die es in Version 1 noch nicht gab */
const fresh = (): Omit<SaveState, 'version' | 'profile' | 'clock' | 'wallet'> => ({
  player: { energy: 270, health: 100, xp: { landwirtschaft: 0, tiere: 0, sammeln: 0, angeln: 0, bergbau: 0, kampf: 0 }, tools: { hacke: 0, giesskanne: 0, axt: 0, spitzhacke: 0, sense: 0, angel: 0, schwert: 0 }, water: 20, buff: null, luck: 0, hook: null },
  bag: { slots: [{ id: 'saat-pastinake', q: 0, n: 15 }, ...Array<null>(START_SLOTS - 1).fill(null)], bin: [], recipes: [] },
  farm: { tiles: {}, things: {}, buildings: { haus: 1 }, site: null, land: [], hay: 0 },
  animals: { list: [], nextId: 1, pet: null, horse: null }, social: { people: {}, married: null, wedding: null },
  world: { cut: {}, taken: [], done: [], given: {}, site: null, flags: [], elves: {}, museum: [] }, mine: { deepest: 0, level: 0, seed: 1, gone: [], hurt: {} }, stats: { counts: {}, seen: {}, done: [] },
  mail: [{ id: 'willkommen', from: 'Adele Winterstein, Bürgermeisterin', title: 'Willkommen!', text: 'Schön, dass du da bist. Der Hof gehört jetzt dir, samt Unkraut. Fünfzehn Pastinakensamen liegen in deinem Rucksack: Boden hacken, säen, jeden Tag gießen, nach vier Tagen ernten. Was du verkaufen willst, legst du in die Kiste neben dem Haus. Und sag den Leuten im Dorf Guten Tag. Sie tun, als wären sie nicht neugierig.', day: 0, read: false, items: [], coins: 0 }], feast: null,
});
export function newSave(profile: Profile & { look?: Look }, random: Random): SaveState {
  return { version: SAVE_VERSION, profile: { ...profile, look: profile.look ?? START_LOOK }, clock: { dayIndex: 0, weather: 'sonnig', tomorrow: rollWeather(1, random), minute: 0, rolls: 0 }, wallet: { coins: START_COINS, tokens: 0 }, ...fresh() };
}

export type Upgrade = (old: Record<string, unknown>) => Record<string, unknown>;
/** UPGRADES[1] macht aus Version 1 die Version 2 und so weiter. */
export const UPGRADES: Record<number, Upgrade> = {
  // Version 2 bringt das eigentliche Spiel. Name, Tag und Münzen bleiben erhalten.
  1: (old) => ({ ...fresh(), ...old, profile: { ...(old.profile as object), look: START_LOOK }, clock: { ...(old.clock as object), minute: 0, rolls: 0 }, wallet: { ...(old.wallet as object), tokens: 0 } }),
};

export function runUpgrades(raw: unknown, target: number, upgrades: Record<number, Upgrade>): Record<string, unknown> {
  if (typeof raw !== 'object' || raw === null) throw new Error('Der Spielstand ist leer oder beschädigt.');
  let state = structuredClone(raw) as Record<string, unknown>;
  const from = state.version;
  if (typeof from !== 'number' || !Number.isInteger(from) || from < 1) throw new Error('Der Spielstand hat keine gültige Versionsnummer.');
  if (from > target) throw new Error(`Der Spielstand (Version ${from}) ist neuer als das Spiel (Version ${target}).`);
  for (let v = from; v < target; v++) {
    const step = upgrades[v];
    if (!step) throw new Error(`Es fehlt der Schritt von Version ${v} auf ${v + 1}.`);
    state = { ...step(state), version: v + 1 };
  }
  return state;
}
/** Bringt einen gespeicherten Stand auf das heutige Format und prüft ihn. */
export const readSave = (raw: unknown): SaveState => SaveSchema.parse(runUpgrades(raw, SAVE_VERSION, UPGRADES));
