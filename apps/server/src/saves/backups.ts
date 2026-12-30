import type { BackupView } from '@fc/protocol';
import { readSave, type SaveState } from '@fc/rules';
import { and, desc, eq, gt, notInArray } from 'drizzle-orm';
import type { Db } from '../db/open';
import { saveBackups } from '../db/schema';

export const BACKUP_DAYS = 7;

/** Hält den Stand am Morgen fest und behält die letzten sieben Spieltage. */
export async function makeBackup(db: Db, accountId: string, state: SaveState, madeAt: number) {
  await db.insert(saveBackups).values({ accountId, dayIndex: state.clock.dayIndex, state, madeAt }).onConflictDoUpdate({ target: [saveBackups.accountId, saveBackups.dayIndex], set: { state, madeAt } });
  const keep = await db.select({ day: saveBackups.dayIndex }).from(saveBackups).where(eq(saveBackups.accountId, accountId)).orderBy(desc(saveBackups.dayIndex)).limit(BACKUP_DAYS);
  await db.delete(saveBackups).where(and(eq(saveBackups.accountId, accountId), notInArray(saveBackups.dayIndex, keep.map((k) => k.day))));
}
export async function listBackups(db: Db, accountId: string): Promise<BackupView[]> {
  const rows = await db.select().from(saveBackups).where(eq(saveBackups.accountId, accountId)).orderBy(desc(saveBackups.dayIndex));
  return rows.map((r) => ({ dayIndex: r.dayIndex, coins: readSave(r.state).wallet.coins, madeAt: r.madeAt }));
}
export async function readBackup(db: Db, accountId: string, dayIndex: number): Promise<SaveState | null> {
  const [r] = await db.select({ state: saveBackups.state }).from(saveBackups).where(and(eq(saveBackups.accountId, accountId), eq(saveBackups.dayIndex, dayIndex)));
  return r ? readSave(r.state) : null;
}
export const dropBackupsAfter = (db: Db, accountId: string, dayIndex: number) => db.delete(saveBackups).where(and(eq(saveBackups.accountId, accountId), gt(saveBackups.dayIndex, dayIndex)));
