import type { SaveState } from '@fc/rules';
import { eq } from 'drizzle-orm';
import type { Db } from '../db/open';
import { saveAnimals, saveBag, saveClock, saveFarm, saveFeast, saveMail, saveMine, savePlayer, saveProfile, saveSocial, saveStats, saveWallet, saveWorld } from '../db/schema';

type Key = Exclude<keyof SaveState, 'version'>;
interface Section<K extends Key> { load(db: Db, accountId: string): Promise<SaveState[K] | undefined>; store(db: Db, accountId: string, value: SaveState[K]): Promise<void> }

/** Abschnitt als ein JSON-Wert. In `{ v }` verpackt, damit auch `null` (kein Fest) speicherbar ist. */
const whole = <K extends Key>(table: typeof savePlayer): Section<K> => ({
  async load(db, id) { const [r] = await db.select({ data: table.data }).from(table).where(eq(table.accountId, id)); return r && (r.data as { v: SaveState[K] }).v; },
  async store(db, accountId, v) { await db.insert(table).values({ accountId, data: { v } }).onConflictDoUpdate({ target: table.accountId, set: { data: { v } } }); },
});
const as = (table: unknown) => table as typeof savePlayer;

/** Je Spielsystem ein Abschnitt mit eigener Tabelle. Ein neues System trägt sich hier ein, sonst meldet die Typprüfung einen Fehler. */
export const SECTIONS: { [K in Key]: Section<K> } = {
  profile: {
    async load(db, id) { const [r] = await db.select().from(saveProfile).where(eq(saveProfile.accountId, id)); return r && { playerName: r.playerName, farmName: r.farmName, birthday: { season: r.birthSeason, day: r.birthDay }, look: r.look as SaveState['profile']['look'] }; },
    async store(db, accountId, v) { const row = { playerName: v.playerName, farmName: v.farmName, birthSeason: v.birthday.season, birthDay: v.birthday.day, look: v.look }; await db.insert(saveProfile).values({ accountId, ...row }).onConflictDoUpdate({ target: saveProfile.accountId, set: row }); },
  },
  clock: {
    async load(db, id) { const [r] = await db.select({ dayIndex: saveClock.dayIndex, weather: saveClock.weather, tomorrow: saveClock.tomorrow, minute: saveClock.minute, rolls: saveClock.rolls }).from(saveClock).where(eq(saveClock.accountId, id)); return r; },
    async store(db, accountId, v) { await db.insert(saveClock).values({ accountId, ...v }).onConflictDoUpdate({ target: saveClock.accountId, set: v }); },
  },
  wallet: {
    async load(db, id) { const [r] = await db.select({ coins: saveWallet.coins, tokens: saveWallet.tokens }).from(saveWallet).where(eq(saveWallet.accountId, id)); return r; },
    async store(db, accountId, v) { await db.insert(saveWallet).values({ accountId, ...v }).onConflictDoUpdate({ target: saveWallet.accountId, set: v }); },
  },
  player: whole(savePlayer), bag: whole(as(saveBag)), farm: whole(as(saveFarm)), animals: whole(as(saveAnimals)), social: whole(as(saveSocial)), world: whole(as(saveWorld)), mine: whole(as(saveMine)), stats: whole(as(saveStats)), mail: whole(as(saveMail)), feast: whole(as(saveFeast)),
};
export async function loadSections(db: Db, accountId: string): Promise<Record<string, unknown>> {
  const raw: Record<string, unknown> = {};
  for (const [key, section] of Object.entries(SECTIONS)) { const value = await section.load(db, accountId); if (value !== undefined) raw[key] = value; }
  return raw;
}
/** Schreibt nur Abschnitte, die sich gegenüber `before` geändert haben. */
export async function storeSections(db: Db, accountId: string, state: SaveState, before?: SaveState) {
  const store = async <K extends Key>(key: K) => { if (!before || before[key] !== state[key]) await SECTIONS[key].store(db, accountId, state[key]); };
  for (const key of Object.keys(SECTIONS) as Key[]) await store(key);
}
