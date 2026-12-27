import { useState } from 'react';
import { BOND_NAMES, itemName, dayStart, favorDef, favorOf, gameTime, HEARTS, heartsOf, levelOf, met, nextBirthday, NPC_IDS, npcAt, NPCS, outAgain, SEASON_NAMES, VOICES, type Memory, type NpcId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { set, useStore } from '../store';
import { AvatarView, Bar, Btn, Icon, useNow } from './bits';
import { hhmm } from './format';
import { Friends, useAsks } from './Friends';
import { Group, useGroupAsks } from './Group';
import { Hearts } from './Talk';

const date = (ms: number) => { const g = gameTime(ms); return `${g.day}. ${SEASON_NAMES[g.season]}`; };
/** Kontakte: Mitspieler, Gruppe und Dorfbewohner. */
export function Contacts() {
  const tab = useStore((s) => s.contacts), n = useAsks(), g = useGroupAsks(), button = (t: typeof tab, l: string) => <button type="button" className={tab === t ? 'on' : ''} onClick={() => { sfx('click'); set({ contacts: t }); }}>{l}</button>;
  return <><div className="tabs">{button('folk', 'Dorfleute')}{button('friends', n ? `Mitspieler (${n})` : 'Mitspieler')}{button('group', g ? `Gruppe (${g})` : 'Gruppe')}</div>{tab === 'friends' ? <Friends /> : tab === 'group' ? <Group /> : <Folk />}</>;
}
/** Dorfbewohner: Freundschaft, Aufenthaltsort und gemeinsame Erinnerungen. */
function Folk() {
  const s = useStore((e) => e.state!), t = useNow(1000), [open, setOpen] = useState<NpcId | null>(null);
  if (open) return <Person id={open} back={() => setOpen(null)} />;
  return (
    <ul className="people">{NPC_IDS.map((id) => {
      const n = NPCS[id], b = s.bonds[id], p = npcAt(id, t, s.objects), f = favorOf(id, b, levelOf(s.player.xp), s.inventory);
      if (!met(b)) return <li key={id}><button type="button" disabled><i className="mug unknown"><AvatarView avatar={n.look} crop="head" scale={2} /></i><span><b>Noch unbekannt</b><small>Lebt im Dorf. Geh hin und sag Hallo.</small></span></button></li>;
      return <li key={id}><button type="button" onClick={() => { sfx('click'); setOpen(id); }}><i className="mug"><AvatarView avatar={n.look} crop="head" scale={2} /></i><span><b>{n.name}</b><Hearts n={heartsOf(b!.points)} /><small>{p.moving ? 'Ist unterwegs' : p.text[0].toUpperCase() + p.text.slice(1)}</small></span>{(f?.state === 'offer' || f?.state === 'ready') && <Icon n={f.state === 'ready' ? 'favor_ready' : 'favor'} alt={f.state === 'ready' ? 'Auftrag abgeben' : 'Neuer Auftrag'} />}</button></li>;
    })}</ul>
  );
}
function recall(id: NpcId, m: Memory): string {
  switch (m.kind) {
    case 'met': return 'Ihr habt euch kennengelernt.';
    case 'gift': return `${itemName(m.ref)} von dir bekommen${m.count > 1 ? `, schon ${m.count}-mal` : ''}.`;
    case 'favor': return `Du hast „${favorDef(m.ref)?.title}“ erledigt.`;
    case 'choice': return `Du hast gesagt: „${VOICES[id].topics.find((e) => e.id === m.ref)?.options[Number(m.value)]?.text}“`;
    case 'birthday': return 'Du hast an den Geburtstag gedacht.';
  }
}
function Person({ id, back }: { id: NpcId; back: () => void }) {
  const s = useStore((e) => e.state!), t = useNow(1000), n = NPCS[id], b = s.bonds[id]!, h = heartsOf(b.points), p = npcAt(id, t, s.objects), base = h ? HEARTS[h - 1] : 0, top = HEARTS[h];
  const mem = Object.values(b.memories).sort((x, y) => y.at - x.at), gifts = mem.filter((m) => m.kind === 'gift' && m.value !== 'neutral');
  return (
    <>
      <div className="person"><i className="mug"><AvatarView avatar={n.look} crop="head" scale={2} /></i><div><h3>{n.name}</h3><small>{n.job}</small><Hearts n={h} /></div></div>
      <p>{n.about}</p>
      <b>{BOND_NAMES[h]}</b>{top !== undefined && <><Bar v={b.points - base} max={top - base} color="#e8708a" label="Freundschaft" /><small>Noch {top - b.points} Punkte bis „{BOND_NAMES[h + 1]}“</small></>}
      <h3>Gerade</h3><p>{n.name} {p.text}{p.inside ? ` und kommt gegen ${hhmm(outAgain(id, t))} Uhr heraus` : p.area === 'farm' ? ' (auf deiner Farm)' : ' (im Dorf)'}.</p>
      <div className="row"><Btn onClick={back}>Zurück</Btn><Btn color="green" disabled={p.inside} onClick={() => { set({ phone: null }); emit('visit', id); }}>Hingehen</Btn></div>
      <h3>Geschmack</h3>{gifts.length ? <div className="tastes">{gifts.map((m) => <span key={m.ref}><Icon n={m.ref} />{m.value === 'love' ? 'liebt es' : m.value === 'like' ? 'mag es' : 'mag es nicht'}</span>)}</div> : <p className="empty">Verschenke etwas, um es herauszufinden.</p>}
      <h3>Geburtstag</h3><p>{date(dayStart(nextBirthday(id, t)))}</p>
      <h3>Erinnerungen</h3><ul className="lines">{mem.map((m) => <li key={`${m.kind}:${m.ref}`}><b>{recall(id, m)}</b><span>{date(m.at)}</span></li>)}</ul>
    </>
  );
}
