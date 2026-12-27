import { useState } from 'react';
import { basketFor, chapterDone, CHAPTERS, dayIndexOf, dayStart, glassLook, itemName, levelOf, NPCS, storyOf, storyReady, type FarmState, type ItemId, type StoryStep } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { set, toast, useStore } from '../store';
import { Bar, Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { duration, num } from './format';

/** Was ein Schritt kostet, mit dem eigenen Vorrat verglichen. */
function Needs({ s, step }: { s: FarmState; step: StoryStep }) {
  const l: [string, string, number, number][] = [...(step.coins ? [['coin', 'Münzen', s.player.coins, step.coins] as [string, string, number, number]] : []), ...(Object.entries(step.items ?? {}) as [ItemId, number][]).map(([i, n]): [string, string, number, number] => [i, itemName(i), s.inventory[i] ?? 0, n])];
  return <>{l.map(([i, n, a, b]) => <div key={i} className="qbar"><Icon n={i} alt={n} /><Bar v={Math.min(a, b)} max={b} color="#e2a53a" label={n} /><small>{num(Math.min(a, b))}/{num(b)}</small></div>)}</>;
}
/** Der nächste Schritt der Geschichte, für Aufgabenkasten und Aufgaben-App. */
export function StoryRow() {
  const s = useStore((e) => e.state!), v = storyOf(s.player); if (!v) return null;
  const { chapter, step, index, open } = v;
  if (!open) return <li className="quest story"><b><Icon n="story" />Kapitel {chapter.no}: {chapter.title}</b><p>Beginnt mit Stufe {chapter.level}.</p></li>;
  return (
    <li className="quest story"><b><Icon n="story" />{step.title}</b><p>{step.goal}</p><Needs s={s} step={step} />
      <div className="qfoot"><small>Kapitel {chapter.no}, {index + 1} von {chapter.steps.length}</small><Btn color={storyReady(step, s) ? 'green' : 'wood'} onClick={() => { set({ phone: null }); if (step.npc) emit('visit', step.npc); else emit('site'); }}>Hingehen</Btn></div></li>
  );
}
/** Kapitelübersicht in der Aufgaben-App. */
export function StoryBook() {
  const p = useStore((e) => e.state!.player), v = storyOf(p);
  return <><h3>Die Geschichte von Sonnental</h3>{CHAPTERS.filter((c) => chapterDone(p, c)).map((c) => <p key={c.id} className="chapter"><Icon n="check" /><span><b>Kapitel {c.no}: {c.title}</b><br />{c.after}</span></p>)}{v ? <ul><StoryRow /></ul> : <p className="empty">Das nächste Kapitel wird noch geschrieben.</p>}</>;
}
/** Fenster am Glashaus: anpacken oder den täglichen Korb holen. */
export function Glasshouse({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.state!), t = useNow(1000), c = CHAPTERS[0], v = storyOf(s.player), look = glassLook(s.player), [busy, setBusy] = useState(false), here = v?.chapter.id === c.id && v.open && !v.step.npc ? v.step : null, day = dayIndexOf(t), got = s.player.life.basket === day;
  const build = async () => { if (!here) return; setBusy(true); const ok = await act({ type: 'story', step: here.id }); setBusy(false); if (ok) { sfx('level'); emit('mood', { face: 'laugh', ms: 4000 }); toast(here.done[0].text, { icon: 'story' }); onClose(); } };
  const take = async () => { setBusy(true); if (await act({ type: 'basket' })) { sfx('harvest'); toast('Frisch aus dem Glashaus!', { icon: 'basket' }); } setBusy(false); };
  return (
    <Window title={look === 'ruin' ? 'Altes Glashaus' : 'Glashaus'} icon="story" onClose={onClose}>
      <div className="site"><WorldSprite frame={`glasshouse.${look}`} size={176} big /></div>
      {chapterDone(s.player, c) ? <><p>{c.after}</p><p className="reward">{basketFor(levelOf(s.player.xp)).map(([i, n]) => <span key={i}><Icon n={i} alt={itemName(i)} />{n}</span>)}</p>{got ? <p className="empty">Den Korb von heute hast du schon. Der nächste steht in {duration(dayStart(day + 1) - t).replace(/\.$/, '')} bereit.</p> : <Btn color="green" disabled={busy} onClick={() => void take()}><Icon n="basket" />Korb nehmen</Btn>}</>
        : here ? <div className="plan"><b>{here.title}</b><p>{here.text}</p><Needs s={s} step={here} /><Btn color="green" disabled={busy || !storyReady(here, s)} onClick={() => void build()}><Icon n="build" />{here.verb}</Btn></div>
          : <><p>{look === 'ruin' ? c.text : look === 'done' ? 'Alles blüht. Jetzt fehlt nur noch die Eröffnung.' : 'Hier wird gebaut.'}</p>{v?.open ? <><p><b>Als Nächstes:</b> {v.step.goal}</p>{v.step.npc && <Btn color="green" onClick={() => { onClose(); emit('visit', v.step.npc!); }}><Icon n="talk" />Zu {NPCS[v.step.npc].name}</Btn>}</> : <p className="empty">Die Tür ist verschlossen. Vielleicht weiß ab Stufe {c.level} jemand im Dorf mehr darüber.</p>}</>}
    </Window>
  );
}
