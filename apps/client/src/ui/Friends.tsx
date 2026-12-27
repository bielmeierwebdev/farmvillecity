import { useEffect, useMemo, useRef, useState } from 'react';
import { itemName, lettersFor, unopened, type Letter, areaName, PUBLIC_AREAS, TROPHIES, trophyTier, favorOf, gameTime, levelOf, MAX_TEXT, met, NPC_IDS, NPCS, REASONS, SEASON_NAMES, type Friend, type Person, type Profile, type SocialAction, type Whereabouts, realTime } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act as play, ask, done, groupAct, openThread, write } from '../net/session';
import { get, set, toast, useStore } from '../store';
import { AvatarView, Btn, Icon, useNow, Window } from './bits';
import { ago, clock } from './format';
import { RatingBox } from './Goals';
import { Crest } from './Group';

const PLACE = { home: 'Auf der eigenen Farm', visit: 'Zu Besuch auf einer Farm', ...Object.fromEntries(([...PUBLIC_AREAS, 'sea'] as const).map((a) => [a, `Unterwegs: ${areaName(a)}`])) } as Record<Whereabouts, string>;
export const Mug = ({ p, on }: { p: Person; on?: boolean }) => <i className="mug"><AvatarView avatar={p.avatar} crop="head" scale={2} />{on && <u className="live" title="Online" />}</i>;
const act = (type: SocialAction['type'], id: string) => done('social:act', { type, id });
const status = (f: Friend, t: number) => (f.online ? (f.place ? PLACE[f.place] : 'Online') : `Zuletzt da ${ago(realTime(t) - f.seenAt)}`);

/** Freunde, Anfragen und Suche in der Kontakte-App. */
export function Friends() {
  const s = useStore((e) => e.social), t = useNow(10_000), [q, setQ] = useState(''), [hits, setHits] = useState<Person[] | null>(null);
  if (!s) return <p>Deine Freunde werden geladen …</p>;
  const find = async () => { const r = await ask('social:search', q); if (r) setHits(r); };
  const row = (p: Person, sub: string, on: boolean | undefined, end?: React.ReactNode) => <li key={p.id}><button type="button" onClick={() => { sfx('click'); set({ card: p.id }); }}><Mug p={p} on={on} /><span><b>{p.name}</b><small>{sub}</small></span></button>{end}</li>;
  return (
    <>
      <form className="find" onSubmit={(e) => { e.preventDefault(); void find(); }}><input value={q} maxLength={16} placeholder="Name oder Code" aria-label="Spieler suchen" onChange={(e) => { setQ(e.target.value); if (!e.target.value) setHits(null); }} /><button type="submit" className="btn green">Suchen</button></form>
      <p><small>Dein Code: <b className="mycode">{s.me.code}</b></small></p>
      {hits && <><h3>Gefunden</h3>{hits.length ? <ul className="people">{hits.map((p) => row(p, `Stufe ${p.level}`, undefined))}</ul> : <p className="empty">Niemand heißt so. Frag nach dem Code, der ist eindeutig.</p>}</>}
      {s.incoming.length > 0 && <><h3>Anfragen</h3><ul className="people">{s.incoming.map((p) => row(p, `Stufe ${p.level}`, undefined, <div className="row"><Btn color="green" onClick={() => void act('accept', p.id)}>Annehmen</Btn><Btn onClick={() => void act('decline', p.id)}>Ablehnen</Btn></div>))}</ul></>}
      <h3>Freunde</h3>{s.friends.length ? <ul className="people">{s.friends.map((f) => row(f, status(f, t), f.online))}</ul> : <p className="empty">Noch keine. Tippe im Dorf jemanden an oder suche nach einem Namen.</p>}
      {s.outgoing.length > 0 && <><h3>Gesendet</h3><ul className="people">{s.outgoing.map((p) => row(p, 'Wartet auf Antwort', undefined))}</ul></>}
    </>
  );
}
/** Spielerkarte: Profil und alles, was man mit jemandem tun kann. */
export function PlayerCard({ id }: { id: string }) {
  const social = useStore((s) => s.social), visiting = useStore((s) => s.visit?.id === id), [p, setP] = useState<Profile | null>(null), [sure, setSure] = useState<'unfriend' | 'block' | null>(null), [flag, setFlag] = useState(false), [asked, setAsked] = useState(false), [busy, setBusy] = useState(false);
  const close = () => set({ card: null }), friend = social?.friends.find((f) => f.id === id);
  useEffect(() => { let live = true; void ask('player:profile', id).then((r) => { if (!live) return; if (r) setP(r); else close(); }); return () => { live = false; }; }, [id, social]);
  if (!p) return null;
  const run = async (type: SocialAction['type'], ok?: string) => { setBusy(true); if (await act(type, id) && ok) toast(ok, { icon: 'friends' }); setBusy(false); setSure(null); }, g = gameTime(p.since), r = p.relation;
  return (
    <Window title={p.name} icon={r === 'friend' ? 'friends' : 'profile'} onClose={close}>
      <div className="me"><div className="platform"><AvatarView avatar={p.avatar} scale={2} /></div><div>{p.title && <em className="title">{p.title}</em>}<b>Stufe {p.level}</b><small>{p.online ? 'Gerade online' : friend ? status(friend, Date.now()) : 'Nicht online'}</small><small>Dabei seit dem {g.day}. {SEASON_NAMES[g.season]}, Jahr {g.year}</small>
        {p.group && <small className="row tight"><Crest g={p.group} />{p.group.name}</small>}
        {r === 'friend' && <small className="heartline"><Icon n="heart" />Ihr seid befreundet</small>}</div></div>
      <div className="row deeds">
        {r === 'none' && <Btn color="green" disabled={busy} onClick={() => void run('request', `Anfrage an ${p.name} geschickt.`)}><Icon n="friends" />Freundschaft anfragen</Btn>}
        {r === 'incoming' && <><Btn color="green" disabled={busy} onClick={() => void run('accept', `${p.name} und du seid jetzt befreundet.`)}>Anfrage annehmen</Btn><Btn disabled={busy} onClick={() => void run('decline')}>Ablehnen</Btn></>}
        {r === 'outgoing' && <Btn disabled={busy} onClick={() => void run('cancel')}>Anfrage zurückziehen</Btn>}
        {r === 'friend' && <Btn color="green" onClick={() => { close(); void openThread(id); }}><Icon n="messages" />Schreiben</Btn>}
        {r === 'friend' && <><Btn onClick={() => set({ card: null, barter: { id, name: p.name, kind: 'trade' } })}><Icon n="trade" />Tauschen</Btn><Btn onClick={() => set({ card: null, barter: { id, name: p.name, kind: 'gift' } })}><Icon n="gift" />Schenken</Btn></>}
        {p.canVisit && !visiting && <Btn color="green" onClick={() => { set({ card: null, phone: null }); emit('travel', { to: 'visit', id }); }}><Icon n="home" />Farm besuchen</Btn>}
        {p.canInvite && r !== 'self' && <Btn disabled={busy || asked} onClick={async () => { if (await groupAct({ type: 'invite', id })) { setAsked(true); toast(`${p.name} hat deine Einladung bekommen.`, { icon: 'group' }); } }}><Icon n="group" />{asked ? 'Eingeladen' : 'In die Gruppe einladen'}</Btn>}
        {r === 'blocked' && <Btn disabled={busy} onClick={() => void run('unblock')}>Freigeben</Btn>}
      </div>
      <ul className="lines stats">{([['Pflanzen geerntet', p.stats.harvest], ['Leute im Dorf kennengelernt', p.stats.meet], ['Aufträge erledigt', p.stats.favor], ['Bei Freunden gegossen', p.stats.help]] as const).map(([l, n]) => <li key={l}><b>{l}</b><span>{n}</span></li>)}</ul>
      {p.trophies.length > 0 && <><h3>Erfolge</h3><ul className="cups">{TROPHIES.map((e) => ({ e, n: trophyTier(p.trophies, e.id) })).filter((x) => x.n).sort((a, b) => b.n - a.n).map(({ e, n }) => <li key={e.id} title={e.text}><Icon n={`trophy${n}`} alt={['Bronze', 'Silber', 'Gold'][n - 1]} />{e.name}</li>)}</ul></>}
      <h3>Farmbewertung</h3><RatingBox r={p.rating} />
      {p.photos.length > 0 && <><h3>Fotos</h3><div className="thumbs three">{p.photos.map((f) => <figure key={f.id} className="polaroid"><img src={f.data} alt={`Foto von ${p.name}`} /></figure>)}</div></>}
      {r !== 'self' && <div className="row small">
        {r === 'friend' && <button type="button" className="link" onClick={() => (sure === 'unfriend' ? void run('unfriend') : setSure('unfriend'))}>{sure === 'unfriend' ? 'Wirklich beenden?' : 'Freundschaft beenden'}</button>}
        {r !== 'blocked' && <button type="button" className="link" onClick={() => (sure === 'block' ? void run('block', `${p.name} ist blockiert.`) : setSure('block'))}>{sure === 'block' ? 'Wirklich blockieren?' : 'Blockieren'}</button>}
        <button type="button" className="link" aria-expanded={flag} onClick={() => setFlag(!flag)}>Melden</button>
      </div>}
      {flag && <div className="row">{REASONS.map(([k, l]) => <Btn key={k} onClick={async () => { if (await done('player:report', { id, reason: k })) { setFlag(false); toast('Danke, die Meldung ist gespeichert.'); } }}>{l}</Btn>)}</div>}
    </Window>
  );
}
/** Nachrichten-App: Freunde und Bewohner, die etwas von einem möchten. */
export function Messages() {
  const s = useStore((e) => e.social), st = useStore((e) => e.state!), thread = useStore((e) => e.thread), t = useNow(10_000);
  if (!s) return <p>Deine Nachrichten werden geladen …</p>;
  const f = s.friends.find((e) => e.id === thread);
  if (f) return <Thread f={f} />;
  const list = [...s.friends].sort((a, b) => b.lastAt - a.lastAt), level = levelOf(st.player.xp);
  const npcs = NPC_IDS.flatMap((id) => { const v = met(st.bonds[id]) ? favorOf(id, st.bonds[id], level, st.inventory) : null; return v && (v.state === 'offer' || v.state === 'ready') ? [{ id, ready: v.state === 'ready', title: v.def.title }] : []; });
  return (
    <>
      <Post />
      {list.length > 0 && <h3>Mitspieler</h3>}{list.length ? <ul className="people">{list.map((e) => <li key={e.id}><button type="button" onClick={() => { sfx('click'); void openThread(e.id); }}><Mug p={e} on={e.online} /><span><b>{e.name}</b><small>{e.lastAt ? ago(realTime(t) - e.lastAt) : 'Noch nichts geschrieben'}</small></span>{e.unread > 0 && <i className="badge">{e.unread}</i>}</button></li>)}</ul> : null}
      {npcs.length > 0 && <><h3>Das Dorf braucht dich</h3><ul className="people">{npcs.map((n) => <li key={n.id}><button type="button" onClick={() => { set({ phone: null }); emit('visit', n.id); }}><i className="mug"><AvatarView avatar={NPCS[n.id].look} crop="head" scale={2} /></i><span><b>{NPCS[n.id].name}</b><small>{n.ready ? `„${n.title}“: Du hast alles beisammen. Kommst du vorbei?` : `„${n.title}“: Kannst du mir helfen?`}</small></span></button></li>)}</ul></>}
    </>
  );
}
function Thread({ f }: { f: Friend }) {
  const list = useStore((s) => s.threads[f.id]), [text, setText] = useState(''), end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [list]);
  const send = async () => { const x = text.trim(); if (!x) return; setText(''); if (!(await write(f.id, x))) setText((v) => v || x); };
  return (
    <div className="thread">
      <div className="row"><Btn onClick={() => set({ thread: null })}>Zurück</Btn><button type="button" className="link" onClick={() => set({ card: f.id })}>{f.name}</button><small>{f.online ? 'online' : ''}</small></div>
      <div className="bubbles">{!list ? <p>Einen Moment …</p> : list.length ? list.map((m) => <p key={m.id} className={m.from === f.id ? '' : 'mine'}>{m.text}<small>{clock(m.at)}</small></p>) : <p className="empty">Schreib {f.name} die erste Nachricht.</p>}<div ref={end} /></div>
      <form className="find" onSubmit={(e) => { e.preventDefault(); void send(); }}><input value={text} maxLength={MAX_TEXT} placeholder="Nachricht" aria-label="Nachricht" autoComplete="off" onChange={(e) => setText(e.target.value)} /><button type="submit" className="btn green">Senden</button></form>
    </div>
  );
}
export const useUnread = () => { const s = useStore((e) => e.state!), t = useNow(10_000), post = useMemo(() => unopened(s, t).length, [s, t]); return post + useStore((e) => e.social?.friends.reduce((n, f) => n + f.unread, 0) ?? 0); };
/** Briefe aus dem Dorf. Beim Öffnen legt der Server die Beilage ins Lager. */
function Post() {
  const s = useStore((e) => e.state!), t = useNow(10_000), [open, setOpen] = useState<string | null>(null), [busy, setBusy] = useState(false), list = lettersFor(s, t), read = (id: string) => s.player.life.mail.includes(id), all = [...list.filter((l) => !read(l.id)), ...list.filter((l) => read(l.id))], l = list.find((e) => e.id === open);
  const gifts = (e: Letter) => <span className="reward">{!!e.coins && <><Icon n="coin" alt="Münzen" />{e.coins}</>}{!!e.gems && <><Icon n="gem" alt="Sonnentaler" />{e.gems}</>}{Object.entries(e.items ?? {}).map(([i, n]) => <span key={i} title={itemName(i)}><Icon n={i} alt={itemName(i)} />{n}</span>)}</span>;
  const show = async (e: Letter) => { sfx('click'); if (read(e.id)) { setOpen(e.id); return; } setBusy(true); if (await play({ type: 'letter', id: e.id })) { sfx(e.items || e.coins || e.gems ? 'coin' : 'heart'); setOpen(e.id); } setBusy(false); };
  if (l) return <article className="letter"><header><i className="mug"><AvatarView avatar={NPCS[l.from].look} crop="head" scale={2} /></i><div><b>{l.title}</b><small>von {NPCS[l.from].name}</small></div></header><p>{l.text}</p>{(l.items || l.coins || l.gems) && <p>Beigelegt: {gifts(l)}</p>}<Btn onClick={() => setOpen(null)}>Zurück</Btn></article>;
  return <><h3>Deine Post</h3><ul className="people">{all.map((e) => <li key={e.id} className={read(e.id) ? 'read' : ''}><button type="button" disabled={busy} onClick={() => void show(e)}><i className="mug"><AvatarView avatar={NPCS[e.from].look} crop="head" scale={2} /></i><span><b>{e.title}</b><small>{NPCS[e.from].name}{read(e.id) ? '' : ' hat dir geschrieben'}</small></span>{!read(e.id) && <i className="badge">!</i>}</button></li>)}</ul></>;
}
export const useAsks = () => useStore((s) => s.social?.incoming.length ?? 0);
export const showMessages = () => { if (!get().social?.friends.some((f) => f.id === get().thread && f.unread)) set({ thread: null }); set({ phone: 'messages' }); };
