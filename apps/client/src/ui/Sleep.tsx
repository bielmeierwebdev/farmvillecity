import { useEffect, useState } from 'react';
import { NPCS, mateOf, newsText, type NewsKind, NEWS, gameTime, itemName, SEASON_NAMES, WAKE, WEATHER_NAMES, weatherOf } from '@fl/shared';
import { fallAsleep } from '../net/session';
import { sfx } from '../game/sfx';
import { now, set, useStore } from '../store';
import { Btn, Icon, Window } from './bits';
import { num } from './format';

/** Im Bett: Den Tag beenden kann man jederzeit. */
export function Bed() {
  const bed = useStore((s) => s.bed && s.tool === 'hand' && !s.sleep);
  return bed && <button type="button" className="fishing panel" onClick={() => { sfx('snore'); void fallAsleep(); }}><Icon n="moon" s={48} /><span><b>Tag beenden</b><small>Schlafen bis morgen früh um {WAKE} Uhr</small></span></button>;
}

/** Mondknopf neben der Uhr: von überall aus schlafen gehen. */
export function ToBed() {
  const hide = useStore((s) => s.bed || !!s.sleep || !!s.fight || s.dancing);
  return !hide && <button type="button" className="tobed slot" title="Schlafen gehen" aria-label="Schlafen gehen" onClick={() => { sfx('click'); set({ panel: 'bedtime' }); }}><Icon n="moon" s={48} /></button>;
}
/** Rückfrage, damit niemand den Tag aus Versehen beendet. */
export function Bedtime({ onClose }: { onClose: () => void }) {
  const g = gameTime(now()), two = (n: number) => String(n).padStart(2, '0');
  return <Window title="Schlafen gehen?" icon="moon" onClose={onClose}>
    <p>Es ist {two(g.hour)}:{two(g.minute - (g.minute % 10))} Uhr. Du gehst nach Hause ins Bett und schläfst bis morgen früh um {WAKE} Uhr. Der Rest des Tages ist dann vorbei.</p>
    <div className="row end"><Btn onClick={onClose}>Noch wach bleiben</Btn><Btn color="green" onClick={() => { sfx('snore'); void fallAsleep(); }}>Schlafen gehen</Btn></div>
  </Window>;
}

const NONE: NewsKind[] = [];
/** So lange bleibt es mindestens dunkel, damit man das Einschlafen mitbekommt. */
const DARK_MS = 2400;
/** Schlafansicht und die Abrechnung am Morgen. */
export function Night() {
  const sleep = useStore((s) => s.sleep), [dark, setDark] = useState(true), since = sleep?.since, r = sleep?.report;
  useEffect(() => { if (!since) return; setDark(true); const t = setTimeout(() => setDark(false), Math.max(0, DARK_MS - (Date.now() - since))); return () => clearTimeout(t); }, [since]);
  useEffect(() => { if (r && !dark) sfx(r.total ? 'coin' : 'level'); }, [r, dark]);
  const news = useStore((s) => (r && s.state?.player.life.news.day === r.day ? s.state.player.life.news.what : NONE));
  const mate = useStore((s) => { const m = s.state && mateOf(s.state.player); return m ? NPCS[m].name : null; });
  if (!sleep) return null;
  if (dark || !r) return <div className="night" role="dialog" aria-label="Du schläfst"><div className="zzz" aria-hidden="true"><b>Z</b><b>z</b><b>z</b></div><Icon n="moon" s={72} /><h2>Du schläfst …</h2></div>;
  const g = gameTime(now()), w = weatherOf(r.day);
  return (
    <div className="night">
      <section className="panel day-report" role="dialog" aria-label="Ein neuer Tag">
        <h2>{g.day}. {SEASON_NAMES[g.season]}</h2>
        <p>{r.faint ? `Du bist vor Müdigkeit umgefallen. Jemand hat dich nach Hause getragen.${r.lost ? ` Unterwegs sind ${num(r.lost)} Münzen verloren gegangen.` : ''}` : 'Guten Morgen! Ein neuer Tag beginnt.'}</p>
        <p className="row tight"><Icon n={w} />{WEATHER_NAMES[w]}{w === 'rain' && ', deine Felder sind schon gegossen'}</p>
        {news.map((n) => <p key={n} className="row news"><Icon n={NEWS[n].icon} />{newsText(n, mate)}</p>)}
        {r.sold.length > 0 && <><h3>Finn hat abgeholt</h3><ul className="lines">{r.sold.map((e) => <li key={e.item}><Icon n={e.item} /><b>{e.qty}x {itemName(e.item)}</b><span>{num(e.coins)}</span></li>)}</ul><div className="sum"><b>Einnahmen</b><b className="row tight">{num(r.total)}<Icon n="coin" /></b></div></>}
        <Btn color="green" className="big" onClick={() => set({ sleep: null })}>In den Tag starten</Btn>
      </section>
    </div>
  );
}
