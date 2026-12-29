import { useState } from 'react';
import { BUDDIES, BUDDY_KINDS, buddyHearts, dayIndexOf, gallops, HORSE_PRICE, isBaby, kidLine, kidReady, type Action, type BuddyKind } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { now, set, toast, useStore } from '../store';
import { AvatarView, Btn, Icon, Window, WorldSprite } from './bits';

const NameField = ({ v, set: put }: { v: string; set: (v: string) => void }) => <label className="namefield">Name <input value={v} maxLength={14} autoComplete="off" onChange={(e) => put(e.target.value)} /></label>;
/** Emma vermittelt Haustiere und ein Pferd */
export function Pets() {
  const p = useStore((s) => s.state!.player), [kind, setKind] = useState<BuddyKind>('dog'), [name, setName] = useState('Krümel'), [horse, setHorse] = useState('Haselnuss'), [busy, setBusy] = useState(false), b = p.life.buddy, h = p.life.horse;
  const go = async (a: Action, text: string) => { setBusy(true); if (await act(a)) { sfx('level'); toast(text, { icon: 'paw' }); } setBusy(false); };
  return <>
    <h3>Vier Pfoten</h3>
    {b ? <div className="crack"><WorldSprite big frame={`${b.kind}.sit.1`} size={64} /><div><b>{b.name}</b><p>Kommt überallhin mit. Tippe auf {b.name}, um zu kuscheln.</p></div></div> : <div className="crack">
      <span className="row tight">{BUDDY_KINDS.map((k) => <button key={k} type="button" className="slot" aria-pressed={kind === k} title={BUDDIES[k].name} onClick={() => setKind(k)}><WorldSprite big frame={`${k}.sit.1`} size={64} /></button>)}</span>
      <div><b>{BUDDIES[kind].name}</b><p>{BUDDIES[kind].text}</p><NameField v={name} set={setName} /></div>
      <Btn color="green" disabled={busy || p.coins < BUDDIES[kind].price} onClick={() => void go({ type: 'adopt', kind, name }, `${name} zieht bei dir ein!`)}>Mitnehmen für {BUDDIES[kind].price}<Icon n="coin" /></Btn></div>}
    <h3>Vier Hufe</h3>
    <div className="crack"><WorldSprite big frame="horse.stand.1" size={80} /><div><b>{h ? h.name : 'Ein Pferd'}</b><p>{h ? 'Steig draußen mit dem Hufeisen-Knopf oder der Taste F auf. Zu Hause wartet es neben der Tür.' : 'Damit bist du draußen viel schneller unterwegs. In Häusern und im Stollen wartet es brav.'}</p>{!h && <NameField v={horse} set={setHorse} />}</div>
      {!h && <Btn color="green" disabled={busy || p.coins < HORSE_PRICE} onClick={() => void go({ type: 'buyHorse', name: horse }, `${horse} gehört jetzt zu dir!`)}>Kaufen für {HORSE_PRICE}<Icon n="coin" /></Btn>}</div>
  </>;
}
/** Auf- und absteigen */
export function Saddle() {
  const h = useStore((s) => s.state!.player.life.horse), area = useStore((s) => s.area), [busy, setBusy] = useState(false); if (!h || !gallops(area)) return null;
  return <div className="saddle"><Btn color={h.on ? undefined : 'green'} disabled={busy} title={`${h.on ? 'Absteigen' : 'Aufsteigen'} (F)`} onClick={async () => { setBusy(true); if (await act({ type: 'mount', on: !h.on })) sfx('place'); setBusy(false); }}><Icon n="horse" />{h.on ? 'Absteigen' : 'Reiten'}</Btn></div>;
}
/** Kuscheln mit Haustier oder Kind */
export function KinMenu() {
  const who = useStore((s) => s.kin), life = useStore((s) => s.state!.player.life), [busy, setBusy] = useState(false), today = dayIndexOf(now()), b = life.buddy, k = life.kid; if (who !== 'buddy' && who !== 'kid') return null; const e = who === 'buddy' ? b : k; if (!e) return null;
  const done = e.day === today, go = async () => { setBusy(true); if (await act({ type: 'cuddle', who })) { sfx('heart'); emit('kinHearts', who); set({ kin: null }); } setBusy(false); };
  return <div className="beastmenu panel" role="dialog" aria-label={e.name}>{who === 'buddy' ? <WorldSprite big frame={`${b!.kind}.sit.1`} size={64} /> : <span className="portrait"><AvatarView avatar={k!.look} face="laugh" crop="face" /></span>}
    <div className="about"><b>{e.name}</b>{who === 'buddy' ? <small><span role="img" aria-label={`Zuneigung ${buddyHearts(b!.love)} von 5`}>{[1, 2, 3, 4, 5].map((n) => <Icon key={n} n={n <= buddyHearts(b!.love) ? 'heart' : 'heart_empty'} />)}</span></small> : <small>{kidLine(k!, today)}</small>}</div>
    <span className="row tight"><Btn color="green" disabled={busy || done} title={done ? 'Heute schon' : undefined} onClick={() => void go()}><Icon n="heart" />{done ? 'Morgen wieder' : who === 'buddy' ? 'Kuscheln' : 'Umarmen'}</Btn><Btn onClick={() => set({ kin: null })}>Schließen</Btn></span></div>;
}
/** Die Wiege: Hier zieht das Kind ein */
export function Cradle({ onClose }: { onClose: () => void }) {
  const p = useStore((s) => s.state!.player), id = useStore((s) => s.building), [name, setName] = useState('Mika'), [busy, setBusy] = useState(false), today = dayIndexOf(now()), k = p.life.kid, baby = k && isBaby(k, today);
  return <Window title={k ? k.name : 'Die Wiege'} icon="cradle" onClose={onClose}>
    {k ? <div className="crack"><span className="portrait"><AvatarView avatar={k.look} face="laugh" crop="face" /></span><div><b>{k.name}</b><p>{baby ? kidLine(k, today) : `${k.name} läuft längst selbst über den Hof und passt kaum noch hier hinein.`}</p></div>{baby && <Btn color="green" disabled={busy || k.day === today} onClick={async () => { setBusy(true); if (await act({ type: 'cuddle', who: 'kid' })) { sfx('heart'); emit('kinHearts', 'kid'); onClose(); } setBusy(false); }}><Icon n="heart" />{k.day === today ? 'Morgen wieder' : 'In den Arm nehmen'}</Btn>}</div>
      : kidReady(p, today) ? <><p>Clara wartet nur auf euer Ja. Ein kleines Kind soll hier ein Zuhause finden. Wie soll es heißen?</p><NameField v={name} set={setName} /><Btn color="green" className="big" disabled={busy || !id} onClick={async () => { setBusy(true); if (await act({ type: 'welcome', id: id!, name })) { sfx('level'); toast(`Willkommen zu Hause, ${name}!`, { icon: 'cradle' }); } setBusy(false); }}>Willkommen heißen</Btn></>
      : <p>Noch ist die Wiege leer. Vielleicht zieht hier eines Tages jemand ein.</p>}
  </Window>;
}
