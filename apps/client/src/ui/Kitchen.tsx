import { useState } from 'react';
import { BUFFS, buffOf, countOf, DAY_MS, dayIndexOf, dish, DISH_IDS, foodOf, itemDef, itemName, knowsDish, luckText, NPCS, SEASON_NAMES, SHOW_EVERY, showDish, showOn, WEATHER_NAMES, weatherOf, gameTime, feastsOf, type DishId, type ItemId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { now, toast, useStore } from '../store';
import { Btn, Icon, useNow, Window } from './bits';

const hint = (d: DishId) => { const f = dish(d).from!; return 'npc' in f ? `Verrät dir ${NPCS[f.npc].name} ab ${f.hearts} ${f.hearts === 1 ? 'Herz' : 'Herzen'}.` : 'tv' in f ? 'Läuft irgendwann in der Kochsendung im Fernsehen.' : 'deep' in f ? `Steht an der Wand auf Ebene ${f.deep} im Alten Stollen.` : `Fällt dir nach ${f.fish} Fischen ein.`; };
/** Kochen am eigenen Herd */
export function Kitchen({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.state!), id = useStore((e) => e.building), [busy, setBusy] = useState(false), ready = (d: DishId) => Object.entries(dish(d).needs).every(([i, n]) => countOf(s.inventory, i) >= n!);
  const known = DISH_IDS.filter((d) => knowsDish(s, d)).sort((a, b) => Number(ready(b)) - Number(ready(a))), open = DISH_IDS.filter((d) => !knowsDish(s, d));
  const make = async (d: DishId) => { if (!id) return; setBusy(true); if (await act({ type: 'cook', id, dish: d })) { sfx('bubble'); toast(`${itemName(d)} ist fertig!`, { icon: d }); } setBusy(false); };
  return (
    <Window title="Küche" icon="cook" onClose={onClose}>
      <p>Gute Gerichte geben viel Kraft und wirken noch Stunden nach. Du kennst {known.length} von {DISH_IDS.length} Rezepten.</p>
      <ul className="list">{known.map((d) => { const e = dish(d); return <li key={d}><Icon n={d} s={48} /><div><b>{itemName(d)}</b><p className="row tight">{(Object.entries(e.needs) as [ItemId, number][]).map(([i, n]) => <span key={i} className={`part ${countOf(s.inventory, i) < n ? 'short' : ''}`}><Icon n={i} alt={itemName(i)} />{countOf(s.inventory, i)}/{n} {itemName(i)}</span>)}</p><small>{foodOf(d)} Kraft, Verkauf {itemDef(d).sellPrice}.{e.buff && ` ${BUFFS[e.buff].name}: ${BUFFS[e.buff].text}`}</small></div><Btn color="green" disabled={busy || !ready(d)} onClick={() => void make(d)}>Kochen</Btn></li>; })}</ul>
      {open.length > 0 && <><h3>Noch unbekannt</h3><ul className="list">{open.map((d) => <li key={d} className="locked-dish"><Icon n={d} s={48} /><div><b>???</b><p>{hint(d)}</p></div></li>)}</ul></>}
    </Window>
  );
}
/** Fernseher: Wetter, Sterne und Kochsendung */
export function Television({ onClose }: { onClose: () => void }) {
  const id = useStore((e) => e.building), p = useStore((e) => e.state!.player), [channel, setChannel] = useState<'weather' | 'stars' | 'cook' | null>(null), [learned, setLearned] = useState<DishId | null>(null), day = dayIndexOf(now()), next = now() + DAY_MS, tomorrow = weatherOf(day + 1), seen = p.life.tv.day === day, open = showDish(p), wait = Array.from({ length: SHOW_EVERY }, (_, i) => i + 1).find((i) => showOn(day + i)) ?? 1;
  const fest = feastsOf(next).find((e) => e.day === day + 1);
  const cook = async () => { setChannel('cook'); if (showOn(day) && !seen && open && id && await act({ type: 'watch', id })) { setLearned(open); sfx('level'); } };
  const G = gameTime(next);
  return (
    <Window title="Fernseher" icon="tv" onClose={onClose}>
      <div className="telly">
        {!channel && <><Icon n="tv" s={72} /><p>Es rauscht kurz, dann ist das Bild da. Was möchtest du sehen?</p></>}
        {channel === 'weather' && <><Icon n={tomorrow} s={72} /><p>Das Wetter für morgen, den {G.day}. {SEASON_NAMES[G.season]}: <b>{WEATHER_NAMES[tomorrow]}</b>.{tomorrow === 'rain' ? ' Die Gießkanne darf zu Hause bleiben.' : ''}{fest ? ` Und nicht vergessen: Morgen ist ${fest.def.name}!` : ''}</p></>}
        {channel === 'stars' && <><Icon n="star" s={72} /><p>„Guten Abend, ihr Lieben. Ich habe für euch nach oben geschaut.“ {luckText(day)}</p></>}
        {channel === 'cook' && (learned ? <><Icon n={learned} s={72} /><p>Du hast mitgeschrieben: <b>{itemName(learned)}</b> steht jetzt in deinem Rezeptbuch!</p></> : <><Icon n="cook" s={72} /><p>{!open ? 'Eine Wiederholung. Diese Rezepte kannst du längst auswendig.' : showOn(day) ? 'Der Abspann läuft. Für heute ist Schluss in der Fernsehküche.' : `Die nächste Kochsendung läuft ${wait === 1 ? 'morgen' : `in ${wait} Tagen`}. Bis dahin sieht man nur einen Topf.`}</p></>)}
      </div>
      <div className="row center"><Btn onClick={() => setChannel('weather')}>Wetter</Btn><Btn onClick={() => setChannel('stars')}>Sternstunde</Btn><Btn color={showOn(day) && !seen && open ? 'green' : 'wood'} onClick={() => void cook()}>Kochsendung</Btn></div>
    </Window>
  );
}
/** Kleine Anzeige, solange ein gutes Essen wirkt */
export function BuffBadge() {
  const t = useNow(5000), p = useStore((s) => s.state!.player), k = buffOf(p, t); if (!k) return null;
  const h = Math.max(1, Math.ceil(((p.life.buff!.until - t) / DAY_MS) * 24)); return <div className="buff" title={BUFFS[k].text}><Icon n="cook" /><b>{BUFFS[k].name}</b><small>noch {h} Std.</small></div>;
}
