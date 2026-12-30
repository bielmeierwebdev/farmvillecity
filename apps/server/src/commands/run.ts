import type { CommandResult } from '@fc/protocol';
import { applyCommand, RuleError, type Command, type GameEvent } from '@fc/rules';
import type { SaveStore } from '../saves/store';

/** Der Server rechnet jeden Befehl selbst mit den Spielregeln. Vom Client kommt nur, was getan wird, nie das Ergebnis. */
export const runCommands = (saves: SaveStore, accountId: string, r: { id: string; revision: number; commands: Command[] }): Promise<CommandResult> =>
  saves.change(accountId, r.revision, r.id, (start, dice) => {
    let state = start; const events: GameEvent[] = [], failed: CommandResult['failed'] = [];
    r.commands.forEach((command, index) => {
      // Jeder Befehl gelingt ganz oder gar nicht. Ein Regelverstoß hält die übrigen nicht auf.
      try { const o = applyCommand(state, command, dice(state)); state = o.state; events.push(...o.events); }
      catch (e) { if (!(e instanceof RuleError)) throw e; failed.push({ index, message: e.message }); }
    });
    return { state, events, failed };
  });
