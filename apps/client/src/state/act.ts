import type { CommandResult } from '@fc/protocol';
import { applyCommand, RuleError, type Args, type Command, type CommandType, type GameEvent, type SaveState } from '@fc/rules';
import { api, ApiError } from '../net/api';
import { clock } from './clock';
import { guarded, loadSession, opened, useGame } from './store';

/**
 * Befehle gehen gesammelt zum Server. Was ohne Zufall auskommt, rechnet der Client mit denselben Regeln sofort selbst aus.
 * Alles andere (Ernte, Beute, Schlafen) zeigt er erst, wenn der Server geantwortet hat. Gültig ist immer der Stand des Servers.
 */
interface Job { command: Command; /** schon vorausgerechnet: Zahl der gemeldeten Ereignisse */ sure: number | null; done(events: GameEvent[] | null): void }
class Unsure extends Error {}
const never = () => { throw new Unsure(); };
const listeners = new Set<(e: GameEvent[]) => void>(), failures = new Set<(message: string) => void>();
/** Was passiert ist, für Anzeige, Ton und Bewegung */
export const onEvents = (f: (e: GameEvent[]) => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const onFailure = (f: (message: string) => void) => { failures.add(f); return () => { failures.delete(f); }; };
const tell = (e: GameEvent[]) => { if (e.length) for (const f of listeners) f(e); };

let waiting: Job[] = [], flying: { id: string; revision: number; jobs: Job[] } | null = null, timer: ReturnType<typeof setTimeout> | null = null;
export const isBusy = () => !!flying?.jobs.some((j) => j.sure === null) || waiting.some((j) => j.sure === null);
const show = (state: SaveState) => { useGame.setState({ state }); if (state.clock.minute > clock.minute) clock.set(state.clock.minute); };

/** Rechnet wartende Befehle der Reihe nach voraus und hält beim ersten an, der den Server braucht. */
function settle(base: SaveState) {
  let state = base; const keep: Job[] = [], said: (() => void)[] = []; let open = true;
  for (const j of waiting) {
    if (!open) { keep.push(j); continue; }
    try { const o = applyCommand(state, j.command, never); state = o.state; if (j.sure === null) { j.sure = o.events.length; said.push(() => { tell(o.events); j.done(o.events); }); } keep.push(j); }
    catch (e) { if (e instanceof Unsure) { open = false; keep.push(j); } else if (e instanceof RuleError) { if (j.sure === null) said.push(() => { for (const f of failures) f(e.message); j.done(null); }); } else throw e; }
  }
  waiting = keep; show(state); said.forEach((f) => f());
}
export function act<K extends CommandType>(type: K, ...[args]: string extends keyof Args<K> ? [] : [Args<K>]): Promise<GameEvent[] | null> {
  const { state } = useGame.getState(); if (!state) return Promise.resolve(null);
  return new Promise((done) => {
    waiting.push({ command: { type, at: Math.min(1200, Math.floor(clock.minute)), ...(args as object) } as unknown as Command, sure: null, done });
    if (!flying?.jobs.some((j) => j.sure === null)) { const last = waiting.pop()!; if (waiting.some((j) => j.sure === null)) waiting.push(last); else step(state, last); }
    if (waiting.some((j) => j.sure === null) || waiting.length >= 40) void flush(); else timer ??= setTimeout(() => { timer = null; void flush(); }, 1200);
  });
}
function step(state: SaveState, j: Job) {
  try { const o = applyCommand(state, j.command, never); j.sure = o.events.length; waiting.push(j); show(o.state); tell(o.events); j.done(o.events); }
  catch (e) { if (e instanceof Unsure) { waiting.push(j); return; } if (!(e instanceof RuleError)) throw e; for (const f of failures) f(e.message); j.done(null); }
}
const drop = () => { const all = [...(flying?.jobs ?? []), ...waiting]; flying = null; waiting = []; for (const j of all) if (j.sure === null) j.done(null); };

/** Schickt die wartenden Befehle los. Ein Schub endet beim ersten Befehl, dessen Ergebnis nur der Server kennt. */
export async function flush(): Promise<void> {
  const { save } = useGame.getState(); if (flying || !waiting.length || !save) return;
  if (timer) { clearTimeout(timer); timer = null; }
  const i = waiting.findIndex((j) => j.sure === null), jobs = waiting.splice(0, Math.min(50, i < 0 ? waiting.length : i + 1)), batch = { id: crypto.randomUUID(), revision: save.revision, jobs }; flying = batch;
  let r: CommandResult | undefined;
  while (!r) {
    try { r = await api.command({ id: batch.id, revision: batch.revision, commands: jobs.map((j) => j.command) }); }
    catch (e) {
      if (flying !== batch) return;
      if (e instanceof ApiError && e.code !== 'offline' && e.code !== 'too_many' && e.code !== 'internal') { drop(); await guarded(() => Promise.reject(e)).catch(async () => { useGame.setState({ notice: e.message }); await loadSession(); }); return; }
      useGame.setState({ offline: true }); await new Promise((ok) => setTimeout(ok, 3000)); if (flying !== batch) return;
    }
  }
  if (flying !== batch) return;
  flying = null; useGame.setState({ save: r.save, offline: false });
  const last = jobs[jobs.length - 1]!, unsure = last.sure === null, failed = r.failed.find((f) => f.index === jobs.length - 1), before = jobs.reduce((n, j) => n + (j.sure ?? 0), 0), events = r.events.slice(before);
  if (events.some((e) => e.type === 'dayStarted')) clock.set(0, true);
  settle(r.save.state);
  if (unsure) { if (failed) for (const f of failures) f(failed.message); else tell(events); last.done(failed ? null : events); }
  if (waiting.length) void flush();
}
/** Wartet, bis der Server alles hat. Nötig vor Aktionen außerhalb der Befehle, etwa Pakete öffnen. */
export async function synced() { while (flying || waiting.length) { await flush(); if (flying) await new Promise((r) => setTimeout(r, 60)); } }
/** Übernimmt eine Antwort, die nicht aus der Warteschlange kommt */
export function adopt(r: CommandResult) { useGame.setState(opened(r.save)); tell(r.events); }
export async function restore(dayIndex: number) { await synced(); await guarded(async () => { const { save } = useGame.getState(); if (!save) return; const s = await api.restore({ dayIndex, revision: save.revision }); useGame.setState({ ...opened(s), notice: null }); clock.set(s.state.clock.minute, true); }); }
/** Beim Schließen der Seite: was noch wartet, geht mit einer Anfrage hinaus, die das Schließen überlebt. */
export function leave() { const { save } = useGame.getState(); if (flying || !waiting.length || !save) return; const jobs = waiting.filter((j) => j.sure !== null); void fetch('/api/save/command', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), revision: save.revision, commands: jobs.map((j) => j.command) }) }); waiting = []; }
export const forget = drop;
