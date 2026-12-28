import { NO_DESIGN, undoDesign, type Design } from '@fl/shared';
import { sfx } from '../game/sfx';
import { get, set, toast } from '../store';
import { send } from './session';

/** Umbauten dieser Sitzung, der letzte zuerst zurück. */
interface Step { d: Design; /** Alte IDs zu `d.add` */ was: string[] }
let past: Step[] = [], busy = false;
const MAX = 50, note = () => set({ undo: past.length });
/** Baut um und merkt sich, wie es vorher war. */
export async function design(d: Partial<Design>): Promise<boolean> {
  if (busy) return false; busy = true;
  try {
    const full = { ...NO_DESIGN, ...d }, before = get().state!, p = await send({ type: 'design', ...full }); if (!p) return false;
    past = [...past, { d: undoDesign(before, full, Object.entries(p.objects ?? {}).filter(([id, o]) => o && !before.objects[id]).map(([id]) => id)), was: full.stow }].slice(-MAX); note(); sfx('place'); return true;
  } finally { busy = false; }
}
/** Nimmt den letzten Umbau zurück. Wieder aufgestellte Dinge haben neue IDs, ältere Schritte werden darauf umgeschrieben. */
export async function undo() {
  const step = past.at(-1), before = get().state; if (!step || !before || busy) return; const { d, was } = step; busy = true;
  try {
    const p = await send({ type: 'design', ...d }); past = past.slice(0, -1); note(); if (!p) return;
    const fresh = Object.values(p.objects ?? {}).filter((o) => o && !before.objects[o.id]), left = [...fresh], ids = new Map<string, string>();
    d.add.forEach((a, i) => { const at = left.findIndex((o) => o!.kind === a.kind && o!.x === a.x && o!.y === a.y); if (at >= 0) ids.set(was[i], left.splice(at, 1)[0]!.id); });
    const to = (id: string) => ids.get(id) ?? id; past = past.map((e) => ({ ...e, d: { ...e.d, stow: e.d.stow.map(to), move: e.d.move.map((m) => ({ ...m, id: to(m.id) })), paint: e.d.paint.map((m) => ({ ...m, id: to(m.id) })) } }));
    sfx('place'); set({ selected: null, picked: null }); if (d.stow.length) toast('Zurückgenommen. Gekauftes liegt jetzt in deinem Dekolager.', { icon: 'storage' });
  } finally { busy = false; }
}
/** Auf einer anderen Farm oder nach dem Verkaufen passen alte Schritte nicht mehr. */
export function forget(id?: string) { past = id ? past.filter(({ d }) => !d.stow.includes(id) && ![...d.move, ...d.paint].some((m) => m.id === id)) : []; note(); }
