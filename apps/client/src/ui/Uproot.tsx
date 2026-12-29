import { CROPS } from '@fl/shared';
import { emit } from '../bus';
import { get, useStore } from '../store';
import { Btn, Window } from './bits';

/** Rückfrage, bevor eine ältere Pflanze ausgehackt wird */
export function Uproot({ onClose }: { onClose: () => void }) {
  const t = useStore((s) => s.uproot), p = t && get().state!.plots[`${t.x},${t.y}`]; if (!t || !p?.crop) return null;
  return <Window title="Pflanze aushacken?" icon="hoe" onClose={onClose}>
    <p><b>{CROPS[p.crop].name}</b> wächst hier schon länger. Wenn du die Pflanze aushackst, ist sie weg, und das Saatgut bekommst du nicht zurück.</p>
    <div className="row end"><Btn onClick={onClose}>Stehen lassen</Btn><Btn color="red" onClick={() => { onClose(); emit('uproot', t); }}>Aushacken</Btn></div>
  </Window>;
}
