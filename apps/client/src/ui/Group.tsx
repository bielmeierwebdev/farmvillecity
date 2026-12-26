import { useEffect, useState } from 'react';
import { ENTRIES, GOAL_OWN, GOAL_REWARD, goalClaimed, GROUP_COLORS, GROUP_ICONS, GROUP_LEVEL, GROUP_MAX, GROUP_PRICE, levelOf, ROLES, weekEnd, type GroupCard, type GroupInput, type GroupMember, type GroupTag, type GroupView, realTime } from '@fl/shared';
import { sfx } from '../game/sfx';
import { ask, claimGroup, done, foundGroup, groupAct } from '../net/session';
import { set, setSettings, toast, useStore } from '../store';
import { Bar, Btn, Icon, useNow } from './bits';
import { ago, duration, num } from './format';
import { Mug } from './Friends';

/** Wappen einer Gruppe: Symbol auf farbigem Grund. */
export const Crest = ({ g, big }: { g: Pick<GroupTag, 'icon' | 'color'>; big?: boolean }) => <i className={`crest ${big ? 'big' : ''}`} style={{ background: GROUP_COLORS[g.color] }}><Icon n={g.icon} s={big ? 48 : 24} /></i>;
/** Einladungen und Anfragen, die auf eine Antwort warten. */
export const useGroupAsks = () => useStore((s) => (s.group ? (s.group.mine?.asks.length ?? 0) + s.group.invites.length : 0));

export function Group() {
  const g = useStore((s) => s.group);
  if (!g) return <p>Deine Gruppe wird geladen …</p>;
  return g.mine ? <Mine g={g.mine} /> : <Lobby />;
}
/** Ohne Gruppe: Einladungen, Suche und Gründung. */
function Lobby() {
  const home = useStore((s) => s.group!), p = useStore((s) => s.state!.player), [q, setQ] = useState(''), [hits, setHits] = useState<GroupCard[] | null>(null), [asked, setAsked] = useState(''), [form, setForm] = useState(false), [busy, setBusy] = useState(false), level = levelOf(p.xp);
  const find = async (t: string) => { const r = await ask('group:find', t); if (r) { setHits(r); setAsked(t); } };
  useEffect(() => { void find(''); }, []);
  const run = async (f: () => Promise<boolean>, ok?: string) => { setBusy(true); if (await f() && ok) toast(ok, { icon: 'group' }); setBusy(false); };
  if (form) return <Form busy={busy} label={<>Gründen für {GROUP_PRICE}<Icon n="coin" /></>} back={() => setForm(false)} save={(i) => run(() => foundGroup(i), `„${i.name}“ ist gegründet!`)} />;
  const join = (c: GroupCard) => run(() => groupAct({ type: 'join', group: c.id }), c.entry === 'ask' ? `Deine Anfrage an „${c.name}“ ist unterwegs.` : `Willkommen bei „${c.name}“!`);
  const card = (c: GroupCard, end: React.ReactNode) => <li key={c.id}><Crest g={c} big /><div><b>{c.name}</b>{c.text && <p>{c.text}</p>}<small>{c.members}/{GROUP_MAX} Mitglieder{c.online ? `, ${c.online} online` : ''}</small></div><span className="buy">{end}</span></li>;
  const waits = (c: GroupCard) => home.asked.some((a) => a.id === c.id);
  return (
    <>
      {home.invites.length > 0 && <><h3>Einladungen</h3><ul className="list clans">{home.invites.map((c) => card(c, <><Btn color="green" disabled={busy} onClick={() => void run(() => groupAct({ type: 'join', group: c.id }), `Willkommen bei „${c.name}“!`)}>Beitreten</Btn><Btn disabled={busy} onClick={() => void run(() => groupAct({ type: 'decline', group: c.id }))}>Ablehnen</Btn></>))}</ul></>}
      <p>In einer Gruppe habt ihr einen eigenen Chat und jede Woche ein gemeinsames Ziel.</p>
      <form className="find" onSubmit={(e) => { e.preventDefault(); void find(q.trim()); }}><input value={q} maxLength={20} placeholder="Gruppe suchen" aria-label="Gruppe suchen" onChange={(e) => { setQ(e.target.value); if (!e.target.value) void find(''); }} /><button type="submit" className="btn green">Suchen</button></form>
      {home.asked.length > 0 && <><h3>Deine Anfragen</h3><ul className="list clans">{home.asked.map((c) => card(c, <Btn disabled={busy} onClick={() => void run(() => groupAct({ type: 'cancel', group: c.id }))}>Zurückziehen</Btn>))}</ul></>}
      <h3>{asked ? 'Gefunden' : 'Gruppen mit freien Plätzen'}</h3>
      {!hits ? <p>Einen Moment …</p> : hits.filter((c) => !waits(c)).length ? <ul className="list clans">{hits.filter((c) => !waits(c)).map((c) => card(c, c.members >= GROUP_MAX ? <small>Voll</small> : c.entry === 'closed' ? <small>Nur mit Einladung</small> : <Btn color="green" disabled={busy} onClick={() => void join(c)}>{c.entry === 'ask' ? 'Anfragen' : 'Beitreten'}</Btn>))}</ul> : <p className="empty">{asked ? 'Unter diesem Namen gibt es keine Gruppe.' : 'Noch keine. Du könntest die erste gründen!'}</p>}
      <h3>Eigene Gruppe</h3>
      <Btn color="green" disabled={level < GROUP_LEVEL || p.coins < GROUP_PRICE} onClick={() => setForm(true)}><Icon n="group" />Gruppe gründen</Btn>
      <p><small>{level < GROUP_LEVEL ? `Das geht ab Stufe ${GROUP_LEVEL}.` : `Kostet ${GROUP_PRICE} Münzen.${p.coins < GROUP_PRICE ? ` Dir fehlen noch ${num(GROUP_PRICE - p.coins)}.` : ''}`}</small></p>
    </>
  );
}
/** Name, Wappen und Beitritt. Dient zum Gründen und zum Ändern. */
function Form({ start, label, busy, save, back }: { start?: GroupInput; label: React.ReactNode; busy: boolean; save: (i: GroupInput) => void; back: () => void }) {
  const [f, setF] = useState<GroupInput>(start ?? { name: '', text: '', icon: 'sunflower', color: 2, entry: 'open' }), put = (p: Partial<GroupInput>) => setF((o) => ({ ...o, ...p }));
  return (
    <form className="clanform" onSubmit={(e) => { e.preventDefault(); save(f); }}>
      <div className="person"><Crest g={f} big /><div><h3>{f.name.trim() || 'Deine Gruppe'}</h3><small>{f.text || 'So sehen euch die anderen.'}</small></div></div>
      <label>Name<input value={f.name} maxLength={20} autoFocus onChange={(e) => put({ name: e.target.value })} /></label>
      <label>Beschreibung<input value={f.text} maxLength={120} placeholder="Wofür steht ihr?" onChange={(e) => put({ text: e.target.value })} /></label>
      <b>Wappen</b><div className="picks">{GROUP_ICONS.map((i) => <button key={i} type="button" aria-label={`Symbol ${i}`} aria-pressed={f.icon === i} className={`slot ${f.icon === i ? 'on' : ''}`} onClick={() => { sfx('click'); put({ icon: i }); }}><Icon n={i} /></button>)}</div>
      <div className="picks">{GROUP_COLORS.map((c, i) => <button key={c} type="button" aria-label={`Farbe ${i + 1}`} aria-pressed={f.color === i} className={`dye ${f.color === i ? 'on' : ''}`} style={{ background: c }} onClick={() => { sfx('click'); put({ color: i }); }} />)}</div>
      <b>Beitritt</b><div className="row">{ENTRIES.map(([k, l]) => <Btn key={k} color={f.entry === k ? 'green' : 'wood'} onClick={() => put({ entry: k })}>{l}</Btn>)}</div>
      <div className="row"><Btn onClick={back}>Zurück</Btn><button type="submit" className={`btn ${busy || f.name.trim().length < 3 ? 'off' : 'green'}`} disabled={busy || f.name.trim().length < 3}>{label}</button></div>
    </form>
  );
}
function Mine({ g }: { g: GroupView }) {
  const p = useStore((s) => s.state!.player), t = useNow(10_000), [busy, setBusy] = useState(false), [edit, setEdit] = useState(false), [open, setOpen] = useState<string | null>(null), [sure, setSure] = useState<'leave' | 'dissolve' | null>(null);
  const run = async (f: () => Promise<boolean>, ok?: string) => { setBusy(true); const r = await f(); if (r && ok) toast(ok, { icon: 'group' }); setBusy(false); setSure(null); return r; }, helps = g.role !== 'member', lead = g.role === 'lead', me = g.people.find((m) => m.id === p.id), claimed = goalClaimed(p, t), ready = g.points >= g.goal && (me?.points ?? 0) >= GOAL_OWN && !claimed;
  if (edit) return <Form start={g} label="Speichern" busy={busy} back={() => setEdit(false)} save={(i) => void run(() => groupAct({ type: 'edit', input: { name: i.name, text: i.text, icon: i.icon, color: i.color, entry: i.entry } }), 'Gespeichert.').then((ok) => ok && setEdit(false))} />;
  const row = (m: GroupMember) => (
    <li key={m.id} className={open === m.id ? 'open' : ''}>
      <button type="button" onClick={() => { sfx('click'); if (m.id !== p.id && (lead || (helps && m.role === 'member'))) setOpen(open === m.id ? null : m.id); else if (m.id !== p.id) set({ card: m.id }); }}><Mug p={m} on={m.online} /><span><b>{m.name}</b><small>{ROLES[m.role]}, {m.online ? 'online' : m.seenAt ? `zuletzt da ${ago(realTime(t) - m.seenAt)}` : 'nicht online'}</small></span><small className="share" title="Beitrag zum Wochenziel">{m.points}<Icon n="star" /></small></button>
      {open === m.id && <div className="row small"><Btn onClick={() => set({ card: m.id })}>Profil</Btn>{lead && <Btn disabled={busy} onClick={() => void run(() => groupAct({ type: 'role', id: m.id, role: m.role === 'helper' ? 'member' : 'helper' }))}>{m.role === 'helper' ? 'Stellvertretung beenden' : 'Zur Stellvertretung machen'}</Btn>}{lead && <Btn disabled={busy} onClick={() => void run(() => groupAct({ type: 'role', id: m.id, role: 'lead' }), `${m.name} leitet jetzt die Gruppe.`)}>Leitung übergeben</Btn>}<Btn color="red" disabled={busy} onClick={() => void run(() => groupAct({ type: 'kick', id: m.id }))}>Entfernen</Btn></div>}
    </li>
  );
  return (
    <>
      <div className="person"><Crest g={g} big /><div><h3>{g.name}</h3><small>{g.members}/{GROUP_MAX} Mitglieder, {g.online} online</small></div></div>
      {g.text && <p>{g.text}</p>}
      <div className="row"><Btn color="green" onClick={() => { set({ phone: null }); setSettings({ chat: true }); set({ chatTab: 'group' }); }}><Icon n="talk" />Gruppenchat</Btn>{lead && <Btn onClick={() => setEdit(true)}>Ändern</Btn>}</div>
      <h3>Wochenziel</h3>
      <p>Ernten, Sammeln, Herstellen, Angeln und Helfen bringen Punkte. Noch {duration(weekEnd(t) - t)}</p>
      <Bar v={g.points} max={g.goal} color="#f2b63c" label="Wochenziel" /><small>{num(g.points)} von {num(g.goal)} Punkten, davon {me?.points ?? 0} von dir</small>
      <div className="row"><Btn color="green" disabled={busy || !ready} onClick={() => void run(claimGroup).then((ok) => { if (ok) sfx('coin'); })}>{claimed ? 'Abgeholt' : <>{GOAL_REWARD.coins}<Icon n="coin" />{GOAL_REWARD.gems}<Icon n="gem" />abholen</>}</Btn>{!claimed && (me?.points ?? 0) < GOAL_OWN && <small>Trag mindestens {GOAL_OWN} Punkte bei.</small>}</div>
      {g.asks.length > 0 && <><h3>Anfragen</h3><ul className="people">{g.asks.map((a) => <li key={a.id}><button type="button" onClick={() => set({ card: a.id })}><Mug p={a} /><span><b>{a.name}</b><small>Stufe {a.level}</small></span></button><div className="row"><Btn color="green" disabled={busy} onClick={() => void run(() => groupAct({ type: 'accept', id: a.id }))}>Annehmen</Btn><Btn disabled={busy} onClick={() => void run(() => groupAct({ type: 'reject', id: a.id }))}>Ablehnen</Btn></div></li>)}</ul></>}
      <h3>Mitglieder</h3><ul className="people clan">{g.people.map(row)}</ul>
      {helps && <p><small>Einladen kannst du über die Spielerkarte: Tippe jemanden an und wähle „In die Gruppe einladen“.</small></p>}
      <div className="row small">
        <button type="button" className="link" disabled={busy} onClick={() => (sure === 'leave' ? void run(() => groupAct({ type: 'leave' })) : setSure('leave'))}>{sure === 'leave' ? 'Wirklich verlassen?' : 'Gruppe verlassen'}</button>
        {lead && <button type="button" className="link" disabled={busy} onClick={() => (sure === 'dissolve' ? void run(() => groupAct({ type: 'dissolve' })) : setSure('dissolve'))}>{sure === 'dissolve' ? 'Wirklich für alle auflösen?' : 'Gruppe auflösen'}</button>}
        {!lead && <button type="button" className="link" disabled={busy} onClick={async () => { if (await done('group:report', g.id)) toast('Danke, die Meldung ist gespeichert.'); }}>Name melden</button>}
      </div>
    </>
  );
}
