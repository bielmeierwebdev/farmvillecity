import { CATEGORY_NAMES, dishById, item } from '@fc/content';
import { placeable, sellPrice, type SaveState } from '@fc/rules';
import { useState } from 'react';
import { act } from '../../state/act';
import { closePanel, useUi } from '../../state/ui';
import { Icon } from '../Icon';
import { Button } from '../parts';
import { Grid, nameOf, Tabs, useAmount, Window } from '../Window';

export function Info({ s, i }: { s: SaveState; i: number }) {
  const x = s.bag.slots[i]; if (!x) return <p className="sub">Wähle ein Fach aus.</p>; const it = item(x.id), buff = dishById.get(x.id)?.buff, f = 1 + x.q * 0.2;
  return <div className="info"><Icon id={x.id} k={4} q={x.q} /><div><b>{nameOf(x)}</b><p className="sub">{CATEGORY_NAMES[it.cat]}{it.price > 0 && `, ${sellPrice(s, x).toLocaleString('de-DE')} Münzen`}</p><p>{it.desc}</p>{(it.energy || it.health) && <p className="sub">{it.energy ? `+${Math.round(it.energy * f)} Energie ` : ''}{buff && `und ${buff[1]} Stufen auf ${{ landwirtschaft: 'Landwirtschaft', tiere: 'Tiere', sammeln: 'Sammeln', angeln: 'Angeln', bergbau: 'Bergbau', kampf: 'Kampf', tempo: 'Tempo', glueck: 'Glück' }[buff[0]]}, 6 Stunden lang`}</p>}</div></div>;
}
export function Bag({ s }: { s: SaveState }) {
  const [i, pick] = useState<number | null>(null), [ask, setAsk] = useState(false), x = i === null ? null : s.bag.slots[i], it = x && item(x.id);
  const choose = (n: number) => { setAsk(false); if (i !== null && i !== n && s.bag.slots[i]) { void act('sort', { from: i, to: n }); pick(null); } else pick(i === n ? null : n); };
  return <Window title="Rucksack"><Grid slots={s.bag.slots} picked={i} onPick={choose} />{i === null ? <p className="sub">Wähle ein Fach, dann ein zweites, um die Dinge zu tauschen. Die obere Reihe hast du immer griffbereit.</p> : <Info s={s} i={i} />}
    {x && it && <div className="row">{(it.energy || it.health) && <Button onClick={() => void act('eat', { i: i! })}>Essen</Button>}{(placeable(x.id) || it.cat === 'saat' || it.cat === 'duenger') && i! < 12 && <Button onClick={() => { useUi.setState({ hand: { slot: i! } }); closePanel(); }}>In die Hand nehmen</Button>}{(it.price > 0 || it.cat !== 'besonderes') && (ask ? <Button kind="danger" onClick={() => { void act('discard', { i: i! }); pick(null); }}>Wirklich wegwerfen</Button> : <Button kind="quiet" onClick={() => setAsk(true)}>Wegwerfen</Button>)}</div>}</Window>;
}
export function Shipping({ s }: { s: SaveState }) {
  const [i, pick] = useState<number | null>(null), x = i === null ? null : s.bag.slots[i], [n, amount] = useAmount(x?.n ?? 1, 999), sum = s.bag.bin.reduce((a, b) => a + sellPrice(s, b) * b.n, 0);
  return <Window title="Versandkiste"><p className="sub">Rosalie holt nachts alles ab. Das Geld ist am Morgen da.</p><Grid slots={s.bag.slots} picked={i} onPick={pick} dim={(q) => !item(q.id).price} />{x && <div className="row line"><span>{nameOf(x)}: {(sellPrice(s, x) * n).toLocaleString('de-DE')} Münzen</span>{amount}<Button disabled={!item(x.id).price} onClick={() => void act('ship', { i: i!, n })}>Hineinlegen</Button></div>}
    <h3>In der Kiste, {sum.toLocaleString('de-DE')} Münzen</h3>{s.bag.bin.length ? <Grid slots={s.bag.bin} onPick={(k) => void act('unship', { i: k })} /> : <p className="sub">Noch nichts.</p>}{s.bag.bin.length > 0 && <p className="sub">Antippen holt etwas zurück.</p>}</Window>;
}
export function Chest({ s, x, y }: { s: SaveState; x: number; y: number }) {
  const t = s.farm.things[`${x},${y}`], [side, setSide] = useState<'alle' | 'eins'>('alle'); if (!t?.items) return null; const n = side === 'alle' ? 999 : 1;
  return <Window title="Truhe"><Tabs list={[['alle', 'Ganzer Stapel'], ['eins', 'Einzeln']]} now={side} onPick={setSide} /><h3>Truhe</h3><Grid slots={t.items} onPick={(i) => t.items![i] && void act('chest', { x, y, dir: 'out', i, n })} /><h3>Rucksack</h3><Grid slots={s.bag.slots} onPick={(i) => s.bag.slots[i] && void act('chest', { x, y, dir: 'in', i, n })} /></Window>;
}
