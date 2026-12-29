import { useState } from 'react';
import { baseOf, dayIndexOf, itemDef, itemName, traderWares } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { now, useStore } from '../store';
import { Btn, Icon, Window } from './bits';

const HELLO = ['Tritt näher! Alles echt, alles selten, das meiste sogar beides.', 'Drei Täler weiter wollte das niemand haben. Die wissen nicht, was gut ist.', 'Schau in Ruhe. Aber nicht zu ruhig, morgen bin ich weg.', 'Das hier? Lange Geschichte. Kostet aber nichts extra.'];
/** Pippo Tand und sein Wagen: jedes Mal andere Fundstücke, von jedem nur wenige. */
export function Trader({ onClose }: { onClose: () => void }) {
  const p = useStore((s) => s.state!.player), [busy, setBusy] = useState(false), day = dayIndexOf(now()), got = p.life.trader.day === day ? p.life.trader.got : {};
  return (
    <Window title="Pippo Tands Wagen" icon="coin" onClose={onClose}>
      <p>„{HELLO[day % HELLO.length]}“</p>
      <ul className="list">{traderWares(day).map((w) => { const left = w.left - (got[w.item] ?? 0); return <li key={w.item}><Icon n={w.item} s={48} /><div><b>{itemName(w.item)}</b><p>{itemDef(baseOf(w.item)).text}</p><small>{left ? `Noch ${left} da` : 'Ausverkauft'}</small></div><Btn color="green" disabled={busy || !left || p.coins < w.price} onClick={async () => { setBusy(true); if (await act({ type: 'haggle', item: w.item })) sfx('coin'); setBusy(false); }}>{w.price}<Icon n="coin" /></Btn></li>; })}</ul>
      <p className="hint">Pippo kommt am 5., 12., 19. und 26. jeder Jahreszeit. Sein Angebot wechselt jedes Mal.</p>
    </Window>
  );
}
