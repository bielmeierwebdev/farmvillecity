import type { SaveView, SessionView } from '@fc/protocol';
import type { SaveState } from '@fc/rules';
import { create } from 'zustand';
import { api, ApiError } from '../net/api';

interface State {
  phase: 'loading' | 'offline' | 'ready';
  account: SessionView['account'];
  /** zuletzt vom Server bestätigter Stand */
  save: SaveView | null;
  /** angezeigter Stand: bestätigt und um noch nicht gesendete Befehle weitergerechnet */
  state: SaveState | null;
  /** Wird nach Registrierung oder Wiederherstellung einmal gezeigt, danach vergessen. */
  recoveryCode: string | null;
  notice: string | null;
  /** Der Server antwortet gerade nicht. Was getan wurde, wartet und geht später hinaus. */
  offline: boolean;
}
export const useGame = create<State>(() => ({ phase: 'loading', account: null, save: null, state: null, recoveryCode: null, notice: null, offline: false }));
const set = useGame.setState;
export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : 'Da ist etwas schiefgegangen. Bitte versuche es noch einmal.');
export const opened = (save: SaveView | null) => ({ save, state: save?.state ?? null });

/** Beim Start braucht der Server manchmal einen Moment länger als die Seite. Deshalb erst nach einigen Versuchen aufgeben. */
export async function loadSession(attempts = 5) {
  for (let left = attempts; ; left--) {
    try { const s = await api.session(); set({ account: s.account, ...opened(s.save), phase: 'ready', offline: false }); return; }
    catch { if (left <= 1) { set({ phase: 'offline' }); return; } await new Promise((r) => setTimeout(r, 800)); }
  }
}
/** Fehler, die den Bildschirm wechseln: abgelaufene Anmeldung und ein Stand, der anderswo weitergespielt wurde. */
export async function guarded<T>(run: () => Promise<T>): Promise<T | undefined> {
  try { return await run(); }
  catch (e) {
    if (!(e instanceof ApiError) || (e.code !== 'unauthorized' && e.code !== 'conflict')) throw e;
    set({ notice: e.message });
    await loadSession();
    return undefined;
  }
}
export async function login(email: string, password: string) { const s = await api.login({ email, password }); set({ account: s.account, ...opened(s.save), notice: null }); }
export async function register(email: string, password: string) {
  const { recoveryCode } = await api.register({ email, password });
  set({ recoveryCode, account: { email: email.trim().toLowerCase() }, ...opened(null), notice: null });
}
export async function recover(email: string, code: string, password: string) {
  const { recoveryCode } = await api.recover({ email, code, password });
  set({ recoveryCode, notice: null });
  await loadSession();
}
export const codeNoted = () => set({ recoveryCode: null });
export const dismissNotice = () => set({ notice: null });
export async function logout() { await api.logout(); set({ account: null, ...opened(null), notice: null }); }
export async function deleteAccount(password: string) { await api.deleteAccount({ password }); set({ account: null, ...opened(null), notice: 'Dein Konto und deine Farm sind gelöscht.' }); }
export const createFarm = (profile: Parameters<typeof api.createSave>[0]) => guarded(async () => set({ ...opened(await api.createSave(profile)), notice: null }));
