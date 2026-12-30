import { item, npcById, NPCS, RESIDENTS, SKILL_NAMES, SKILLS } from '@fc/content';
import type { FriendProfile } from '@fc/protocol';
import { around, feastRunning, formatDate, levelAt, type SaveState } from '@fc/rules';
import { useEffect, useState } from 'react';
import { guests, seated, type Guest } from '../../game/feast';
import { stage } from '../../game/stage';
import { api } from '../../net/api';
import { adopt, synced } from '../../state/act';
import { clock } from '../../state/clock';
import { useGame } from '../../state/store';
import { closePanel, openPanel } from '../../state/ui';
import { Icon } from '../Icon';
import { Button, Problem, useTask } from '../parts';
import { Row, Window } from '../Window';
import { Figure } from './Look';

function Taste({ s, g }: { s: SaveState; g: Guest }) {
  const task = useTask(), had = !!s.stats.counts[`kost:${g.id}`];
  return <><Button disabled={had || task.busy} onClick={() => void task.start(async () => { await synced(); adopt(await api.tasteFriend({ id: crypto.randomUUID(), friend: g.id, revision: useGame.getState().save!.revision, at: Math.floor(clock.minute) })); closePanel(); })}>{had ? 'Schon probiert' : `${item(g.snack).name} probieren`}</Button><Problem text={task.error} /></>;
}
/** Ein befreundeter Gast auf dem Fest */
export function GuestPanel({ s, id }: { s: SaveState; id: string }) {
  const g = guests.list.find((x) => x.id === id), [beat, setBeat] = useState(0); useEffect(() => { const t = setInterval(() => setBeat((b) => b + 1), 260); return () => clearInterval(t); }, []); if (!g) return <Window title="Gast"><p>Gerade nicht zu sehen.</p></Window>;
  return <Window title={g.name}><div className="keeper"><Figure look={g.look} k={4} pose={`tanz${beat % 4}`} /><div><p>Zu Besuch von {g.farm}.</p><p className="icons"><Icon id={g.snack} k={2} label={item(g.snack).name} /> Auf der Festtafel: {item(g.snack).name}</p></div></div><div className="row"><Button onClick={() => { closePanel(); stage.scene?.dance(9000); }}>Zusammen tanzen</Button>{feastRunning(s, clock.minute) && <Taste s={s} g={g} />}<Button kind="quiet" onClick={() => openPanel({ id: 'freund', friend: g.id })}>Steckbrief</Button></div></Window>;
}
export function FeastTable({ s }: { s: SaveState }) {
  const open = feastRunning(s, clock.minute), list = seated(s); return <Window title="Festtafel" wide><p className="sub">{open ? 'Alle haben etwas mitgebracht.' : 'Die Tafel wird gerade gedeckt oder abgeräumt.'}</p><ul className="list">{list.map((g) => <Row key={g.id} icon={g.snack} title={item(g.snack).name} sub={`Von ${g.name}, ${g.farm}`}>{open && <Taste s={s} g={g} />}</Row>)}{NPCS.filter((n) => around(s, n.id)).slice(0, 10 - list.length).map((n) => <Row key={n.id} icon={n.dish} title={item(n.dish).name} sub={`Von ${RESIDENTS.find((r) => r.id === n.id)!.name}`} />)}</ul></Window>;
}
export function FriendTree() {
  const awake = guests.list.filter((g) => g.active), rest = guests.list.filter((g) => !g.active);
  return <Window title="Freundschaftsbaum"><p>{guests.list.length ? `Für jeden Freund, der in den letzten sieben Tagen auf seinem Hof war, blüht eine Blüte. Heute sind es ${awake.length}.` : 'Noch trägt der Baum nur Blätter. Für jeden Freund, der auf seinem eigenen Hof werkelt, macht er eine Blüte auf.'}</p><ul className="list">{[...awake, ...rest].map((g) => <Row key={g.id} face={<Figure look={g.look} k={2} />} title={g.name} sub={g.active ? `${g.farm}, blüht` : `${g.farm}, Knospe`}><Button kind="quiet" onClick={() => openPanel({ id: 'freund', friend: g.id })}>Steckbrief</Button></Row>)}</ul><Button kind="quiet" onClick={() => openPanel({ id: 'freunde' })}>Freunde verwalten</Button></Window>;
}
const SEASON = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' }, full = (id: string) => RESIDENTS.find((r) => r.id === id)?.name ?? '';
export function FriendCard({ friend }: { friend: string }) {
  const [p, setP] = useState<FriendProfile | null>(null), [dir, setDir] = useState(0), task = useTask();
  // Lädt einmal je Freund
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setP(null); void task.start(async () => { setP(await api.friendProfile(friend)); }); }, [friend]);
  if (!p) return <Window title="Steckbrief">{task.error ? <Problem text={task.error} /> : <p>Einen Moment …</p>}<Button kind="quiet" onClick={() => openPanel({ id: 'freunde' })}>Zu den Freunden</Button></Window>;
  const best = [...SKILLS].sort((a, b) => p.skills[b] - p.skills[a])[0]!, facts: [string, string][] = [['Stufe', String(p.level)], ['Auf dem Hof ist gerade', formatDate(p.dayIndex)], ['Geburtstag', `${p.birthday.day}. ${SEASON[p.birthday.season]}`], ['Kann am besten', levelAt(p.skills[best]) ? `${SKILL_NAMES[best]}, Stufe ${levelAt(p.skills[best])}` : 'Probiert noch alles aus'], ...(p.married && npcById.has(p.married) ? [['Verheiratet mit', full(p.married)] as [string, string]] : []), ...(p.kids.length ? [['Kinder', p.kids.join(' und ')] as [string, string]] : []), ...(p.pet ? [['Haustier', p.pet] as [string, string]] : []), ['Tiere im Stall', String(p.animals)], ['Sorten geerntet', String(p.crops)], ['Gerichte gekocht', String(p.dishes)], ['Fischarten', String(p.fish)], ['Fürs Museum', String(p.museum)], ['Tiefste Ebene', String(p.deepest)], ['Erfolge', String(p.achievements)]];
  return <Window title={p.playerName} wide><div className="look"><div className="preview"><Figure look={p.look} dir={dir} /><Button kind="quiet" onClick={() => setDir([2, 3, 1, 0][dir]!)}>Drehen</Button></div><div className="stack"><h3>{p.farmName}</h3><dl className="facts">{facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div></div><Button kind="quiet" onClick={() => openPanel({ id: 'freunde' })}>Zu den Freunden</Button></Window>;
}
