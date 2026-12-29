import { useState } from 'react';
import { countOf, EXHIBITS, EXHIBIT_ITEMS, INNER, itemDef, itemName, MUSEUM_GOALS, nextGoal, type ItemId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { get, toast, useStore } from '../store';
import { Bar, Btn, Icon, Window } from './bits';

function useDonate() {
  const [busy, setBusy] = useState(false);
  const go = async (item: ItemId) => { setBusy(true); if (await act({ type: 'donate', item })) { const n = get().state!.player.life.museum.length, g = MUSEUM_GOALS.find((e) => e.n === n); sfx(g ? 'level' : 'coin'); toast(g ? `${n} Stücke im Museum! Das Dorf bedankt sich: ${g.text}.` : `${itemName(item)} liegt jetzt in der Vitrine.`, { icon: 'museum' }); } setBusy(false); };
  return [busy, go] as const;
}
/** Spendentresen: alles, was man gerade dabeihat und noch fehlt */
export function Donations() {
  const p = useStore((s) => s.state!.player), inv = useStore((s) => s.state!.inventory), [busy, go] = useDonate(), l = EXHIBIT_ITEMS.filter((i) => !p.life.museum.includes(i) && countOf(inv, i) > 0), g = nextGoal(p), n = p.life.museum.length;
  return <><div className="crack"><Icon n="museum" s={72} /><div><b>{n} von {EXHIBIT_ITEMS.length} Stücken</b><Bar v={n} max={g?.n ?? n} color="#6fae45" label="Sammlung" /><p>{g ? `Bei ${g.n} Stücken bedankt sich das Dorf mit: ${g.text}.` : 'Die Sammlung ist vollständig. Das hat noch niemand geschafft!'}</p></div></div>
    {l.length ? <ul className="list">{l.map((i) => <li key={i}><Icon n={i} s={48} /><div><b>{itemName(i)}</b><p>Fehlt noch in „{EXHIBITS.find((e) => e.items.includes(i))!.name}“.</p></div><Btn color="green" disabled={busy} onClick={() => void go(i)}>Stiften</Btn></li>)}</ul> : g && <p className="hint">Du hast gerade nichts dabei, was hier noch fehlt. Schau in die Vitrinen, dort steht, was gesucht wird.</p>}</>;
}
/** Eine Vitrine aus der Nähe */
export function Exhibit({ onClose }: { onClose: () => void }) {
  const id = useStore((s) => s.building), have = useStore((s) => s.state!.player.life.museum), inv = useStore((s) => s.state!.inventory), [busy, go] = useDonate(), e = EXHIBITS[Object.values(INNER.museum.furniture).filter((o) => o.kind === 'vitrine').findIndex((o) => o.id === id)]; if (!e) return null;
  return <Window title={e.name} icon="museum" onClose={onClose}><ul className="list">{e.items.map((i) => { const got = have.includes(i); return <li key={i} className={got ? '' : 'missing'}><Icon n={i} s={48} /><div><b>{itemName(i)}</b><p>{got ? itemDef(i).text : 'Der Platz ist noch leer.'}</p></div>{got ? <Icon n="check" /> : countOf(inv, i) > 0 && <Btn color="green" disabled={busy} onClick={() => void go(i)}>Stiften</Btn>}</li>; })}</ul></Window>;
}
