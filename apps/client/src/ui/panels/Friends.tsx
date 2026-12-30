import { DAILY_GIFTS, item } from '@fc/content';
import type { FriendsView } from '@fc/protocol';
import { formatDate, type SaveState } from '@fc/rules';
import { useEffect, useState } from 'react';
import { api } from '../../net/api';
import { adopt, synced } from '../../state/act';
import { useGame } from '../../state/store';
import { openPanel } from '../../state/ui';
import { Button, Field, Problem, useTask } from '../parts';
import { Row, Window } from '../Window';
import { setFriends } from '../../game/feast';
import { Figure } from './Look';

/** Freunde finden sich nur über einen Code, und beide müssen zustimmen. Es gibt keinen Chat. */
export function Friends(_: { s: SaveState }) {
  const [v, setV] = useState<FriendsView | null>(null), [code, setCode] = useState(''), [said, setSaid] = useState(''), [to, setTo] = useState<string | null>(null), [ask, setAsk] = useState<string | null>(null), task = useTask(), load = async () => { const f = await api.friends(); setV(f); setFriends(f); };
  // Nur beim Öffnen laden
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void task.start(load); }, []);
  const go = (run: () => Promise<unknown>) => void task.start(async () => { await run(); await load(); }), friend = v?.friends.find((f) => f.id === to);
  if (friend) return <Window title={`Geschenk für ${friend.playerName}`}><p className="sub">Ein Geschenk am Tag für jeden Freund. Es kostet dich nichts.</p><ul className="list two">{DAILY_GIFTS.map(([id, n], i) => <Row key={id} icon={id} title={`${item(id).name}${n > 1 ? ` ×${n}` : ''}`}><Button disabled={task.busy} onClick={() => go(async () => { await api.sendGift(friend.id, i); setTo(null); })}>Schicken</Button></Row>)}</ul><Problem text={task.error} /><Button kind="quiet" onClick={() => setTo(null)}>Zurück</Button></Window>;
  return <Window title="Freunde" wide><Problem text={task.error} />{!v ? <p>Einen Moment …</p> : <>
    <p>Dein Freundescode: <b className="codeword">{v.code}</b></p><form className="row line" onSubmit={(e) => { e.preventDefault(); go(async () => { const r = await api.askFriend(code); setSaid(r.result === 'friends' ? 'Ihr seid jetzt befreundet.' : 'Anfrage verschickt.'); setCode(''); }); }}><Field label="Code eingeben" value={code} autoComplete="off" onChange={(e) => setCode(e.target.value)} /><Button type="submit" disabled={task.busy || !code.trim()}>Anfragen</Button></form>{said && <p role="status">{said}</p>}
    {v.gifts.length > 0 && <><h3>Pakete für dich</h3><ul className="list">{v.gifts.map((g) => <Row key={g.id} icon={g.item} title={`${item(g.item).name}${g.n > 1 ? ` ×${g.n}` : ''}`} sub={`Von ${g.from}`}><Button disabled={task.busy} onClick={() => go(async () => { await synced(); adopt(await api.claimGift(g.id, useGame.getState().save!.revision)); })}>Auspacken</Button></Row>)}</ul></>}
    {v.requests.length > 0 && <><h3>Anfragen</h3><ul className="list">{v.requests.map((r) => <Row key={r.id} icon="z-freunde" title={r.playerName} sub={r.farmName}><Button disabled={task.busy} onClick={() => go(() => api.acceptFriend(r.id))}>Annehmen</Button><Button kind="quiet" disabled={task.busy} onClick={() => go(() => api.removeFriend(r.id))}>Ablehnen</Button></Row>)}</ul></>}
    <h3>Deine Freunde</h3><ul className="list">{v.friends.map((f) => <Row key={f.id} face={<Figure look={f.look} k={2} />} title={f.playerName} sub={`${f.farmName}, Stufe ${f.level}, ${formatDate(f.dayIndex)}`}><Button kind="quiet" onClick={() => openPanel({ id: 'freund', friend: f.id })}>Steckbrief</Button><Button disabled={f.gifted || task.busy} onClick={() => setTo(f.id)}>{f.gifted ? 'Heute beschenkt' : 'Beschenken'}</Button>{ask === f.id ? <Button kind="danger" onClick={() => go(() => api.removeFriend(f.id))}>Wirklich trennen</Button> : <Button kind="quiet" onClick={() => setAsk(f.id)}>Entfernen</Button>}</Row>)}{!v.friends.length && <li className="sub">Gib deinen Code weiter oder trag einen ein. Freunde kommen auch zu deinen Festen, selbst wenn sie gerade nicht spielen.</li>}</ul></>}</Window>;
}
