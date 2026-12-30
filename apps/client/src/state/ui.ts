import type { Tool } from '@fc/content';
import type { GameEvent } from '@fc/rules';
import { create } from 'zustand';

export type Hand = { tool: Tool } | { slot: number };
/** Offenes Fenster. Es gibt höchstens eines, währenddessen steht die Spielzeit. */
export type Panel =
  | { id: 'rucksack' | 'werkbuch' | 'versand' | 'post' | 'karte' | 'kalender' | 'freunde' | 'leute' | 'erfolge' | 'einstellungen' | 'projekte' | 'museum' | 'kueche' | 'bauen' | 'schmiede' | 'tiere' | 'schlafen' | 'fest' | 'aufzug' | 'faehre' | 'hilfe' | 'land' | 'festtafel' | 'freundesbaum' | 'taufe' | 'willkommen' | 'elfen' }
  | { id: 'elfe'; elf: number; /** man steht vor ihr */ here?: boolean; /** gerade gefunden */ first?: boolean } | { id: 'gast'; guest: string } | { id: 'freund'; friend: string } | { id: 'kind'; kid: number }
  | { id: 'aussehen'; home?: boolean } | { id: 'laden'; shop: string } | { id: 'werkstatt'; x: number; y: number } | { id: 'truhe'; x: number; y: number }
  | { id: 'gespraech'; npc: string } | { id: 'szene'; npc: string } | { id: 'text'; title?: string; text: string; face?: string } | { id: 'tier'; animal: number } | { id: 'angeln'; hard: number }
  | { id: 'morgen'; day: Extract<GameEvent, { type: 'dayStarted' }> };
export interface Toast { id: number; text: string; icon?: string; n?: number; q?: number; kind?: 'fehler' | 'erfolg' }
interface Ui { panel: Panel | null; hand: Hand; toasts: Toast[]; hint: string | null; riding: boolean; fade: boolean; place: string; sound: number; music: number; zoom: number; /** Einrichten: was gerade ausgewählt ist */ furnish: { art: string | null; /** aus dem Lager, k ist das Fach */ stored: boolean; k: number; turns: boolean; bad: string | null } | null }
const saved = (() => { try { return JSON.parse(localStorage.getItem('fc-einstellungen') ?? '{}') as Partial<Pick<Ui, 'sound' | 'music' | 'zoom'>>; } catch { return {}; } })();
export const useUi = create<Ui>(() => ({ panel: null, hand: { tool: 'hacke' }, toasts: [], hint: null, riding: false, fade: false, place: 'welt', sound: saved.sound ?? 0.6, music: saved.music ?? 0.4, zoom: saved.zoom ?? 1, furnish: null }));
export const openPanel = (panel: Panel) => useUi.setState({ panel, hint: null });
export const closePanel = () => useUi.setState({ panel: null });
export function prefer(p: Partial<Pick<Ui, 'sound' | 'music' | 'zoom'>>) { useUi.setState(p); const { sound, music, zoom } = useUi.getState(); try { localStorage.setItem('fc-einstellungen', JSON.stringify({ sound, music, zoom })); } catch { /* ohne Speicher gelten die Werte nur bis zum Schließen */ } }
let next = 1;
export function toast(t: Omit<Toast, 'id'>) {
  const same = t.icon ? useUi.getState().toasts.find((x) => x.icon === t.icon && x.q === t.q) : useUi.getState().toasts.find((x) => x.text === t.text), id = next++;
  useUi.setState((s) => ({ toasts: [...s.toasts.filter((x) => x !== same), { ...t, id, ...(same?.n && t.n ? { n: same.n + t.n } : {}) }].slice(-6) }));
  setTimeout(() => useUi.setState((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), t.kind === 'fehler' ? 3200 : t.icon ? 2600 : 5200);
}
