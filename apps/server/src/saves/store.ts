import type { CommandResult, SaveView } from '@fc/protocol';
import { newSave, readSave, SAVE_VERSION, type Look, type Profile, type Random, type SaveState } from '@fc/rules';
import { eq } from 'drizzle-orm';
import type { Db } from '../db/open';
import { saves } from '../db/schema';
import { GameError } from '../http/errors';
import { dropBackupsAfter, makeBackup, readBackup } from './backups';
import { dice } from './dice';
import { loadSections, storeSections } from './sections';

export type Dice = (state: SaveState) => Random;
type Report = Pick<CommandResult, 'events' | 'failed'>;
export interface Change extends Report { state: SaveState }
interface Loaded extends SaveView { /** aus einer früheren Version: beim nächsten Speichern alle Abschnitte schreiben */ old: boolean; lastCommandId: string | null; last: Report; dice: Dice }

/** Lädt und schreibt Spielstände. Jede Änderung ist eine Transaktion: Sie gelingt ganz oder gar nicht. */
export class SaveStore {
  /** `random` ersetzt den Zufall in Tests */
  constructor(private db: Db, private now: () => number, private random?: Random) {}

  /** `lock` hält gleichzeitige Änderungen desselben Spielstands auf, bis die laufende fertig ist. */
  private async read(db: Db, accountId: string, lock: boolean): Promise<Loaded | null> {
    const query = db.select().from(saves).where(eq(saves.accountId, accountId)), [head] = await (lock ? query.for('update') : query);
    if (!head) return null;
    return { revision: head.revision, state: readSave({ version: head.version, ...(await loadSections(db, accountId)) }), lastCommandId: head.lastCommandId, last: (Array.isArray(head.lastEvents) || !head.lastEvents ? { events: head.lastEvents ?? [], failed: [] } : head.lastEvents) as Report, dice: (s) => this.random ?? dice(head.seed, s), old: head.version !== SAVE_VERSION };
  }
  private async need(db: Db, accountId: string, revision?: number): Promise<Loaded> {
    const save = await this.read(db, accountId, true);
    if (!save) throw new GameError('not_found', 'Es gibt noch keinen Spielstand.');
    if (revision !== undefined && save.revision !== revision) throw stale();
    return save;
  }
  /** `before` fehlt, wenn alle Abschnitte neu geschrieben werden sollen. */
  private async write(db: Db, accountId: string, revision: number, state: SaveState, o: { before?: SaveState; commandId?: string; last?: Report } = {}): Promise<SaveView> {
    await storeSections(db, accountId, state, o.before);
    await db.update(saves).set({ version: SAVE_VERSION, revision, lastCommandId: o.commandId ?? null, lastEvents: o.last ?? null, updatedAt: this.now() }).where(eq(saves.accountId, accountId));
    return { revision, state };
  }

  async load(accountId: string): Promise<SaveView | null> {
    // In einer Transaktion, damit die Abschnitte zusammenpassen, auch wenn gerade gespeichert wird.
    return this.db.transaction(async (tx) => { const s = await this.read(tx, accountId, true); return s && { revision: s.revision, state: s.state }; });
  }
  async create(accountId: string, profile: Profile & { look?: Look }): Promise<SaveView> {
    return this.db.transaction(async (tx) => {
      const t = this.now();
      const made = await tx.insert(saves).values({ accountId, version: SAVE_VERSION, revision: 1, createdAt: t, updatedAt: t }).onConflictDoNothing().returning({ seed: saves.seed });
      if (!made.length) throw new GameError('conflict', 'Du hast schon eine Farm.');
      const state = newSave(profile, this.random ?? dice(made[0]!.seed, { clock: { dayIndex: -1, rolls: 0 } } as SaveState));
      await storeSections(tx, accountId, state);
      await makeBackup(tx, accountId, state, t);
      return { revision: 1, state };
    });
  }
  /**
   * Führt `change` auf dem aktuellen Stand aus. Eine wiederholte Anfrage mit derselben Nummer zählt nur einmal.
   * `first` läuft vorher in derselben Transaktion, etwa um ein Paket als geöffnet zu vermerken.
   */
  async change<T = void>(accountId: string, revision: number, commandId: string, change: (state: SaveState, dice: Dice, first: T) => Change, first?: (tx: Db) => Promise<T>): Promise<CommandResult> {
    return this.db.transaction(async (tx) => {
      const old = await this.need(tx, accountId);
      if (old.lastCommandId === commandId) return { save: { revision: old.revision, state: old.state }, ...old.last };
      if (old.revision !== revision) throw stale();
      const found = first ? await first(tx) : (undefined as T), { state, events, failed } = change(old.state, old.dice, found);
      const save = await this.write(tx, accountId, revision + 1, state, { before: old.old ? undefined : old.state, commandId, last: { events, failed } });
      if (events.some((e) => e.type === 'dayStarted')) await makeBackup(tx, accountId, state, this.now());
      return { save, events, failed };
    });
  }
  /** Kehrt zum Morgen eines gesicherten Tages zurück. Spätere Sicherungen entfallen. */
  async restore(accountId: string, revision: number, dayIndex: number): Promise<SaveView> {
    return this.db.transaction(async (tx) => {
      await this.need(tx, accountId, revision);
      const state = await readBackup(tx, accountId, dayIndex);
      if (!state) throw new GameError('not_found', 'Für diesen Tag gibt es keine Sicherung mehr.');
      await dropBackupsAfter(tx, accountId, dayIndex);
      return this.write(tx, accountId, revision + 1, state);
    });
  }
}
const stale = () => new GameError('conflict', 'Deine Farm wurde inzwischen an anderer Stelle weitergespielt. Hier siehst du den neuesten Stand.');
