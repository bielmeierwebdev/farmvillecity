import { useEffect, useRef, useState } from 'react';
import { AREAS, arrived, CATCH_PRIZES, DANCES, FEAST_FINDS, feastAt, feastHours, feastOn, feastPart, feastRivals, feastsOf, dayIndexOf, gameTime, isTasty, ITEM_IDS, itemName, nextFeast, NPCS, potStars, SEASON_NAMES, type Feast, type ItemId, type NpcId } from '@fl/shared';
import { emit } from '../bus';
import { BAR_MS, sfx, waltz } from '../game/sfx';
import { send } from '../net/session';
import { set, toast, useStore } from '../store';
import { Btn, Icon, useNow, Window } from './bits';
import { duration } from './format';

const DO: Record<Feast['def']['kind'], string> = { hunt: 'Such alles Versteckte', dance: 'Sprich jemanden an und tanze', pot: 'Tippe auf den Topf und wirf etwas hinein', catch: 'Wirf die Angel aus' };
/** Rangliste beim Angelfest */
function ranks(e: Feast, t: number, mine: number): [string, number][] { return [...feastRivals(e, t).map(([n, c]): [string, number] => [NPCS[n].name, c]), ['Du', mine] as [string, number]].sort((a, b) => b[1] - a[1] || (a[0] === 'Du' ? -1 : 1)); }
/** Leiste am Festtag: Einladung und unterwegs der eigene Stand. */
export function FeastBar() {
  const t = useNow(1000), area = useStore((s) => s.area), busy = useStore((s) => !!s.visit || s.area === 'sea' || s.area === 'mine'), p = useStore((s) => s.state!.player), [off, setOff] = useState('');
  const e = feastOn(dayIndexOf(t)); if (!e || t >= e.end || busy) return null;
  const on = t >= e.start, here = area === e.def.area, part = feastPart(p, e.key), id = `${e.key}${on}`; if (off === id && !(on && here)) return null;
  let info = `${feastHours(e.def)}, ${AREAS[e.def.area].name}`;
  if (here && !on) info = `Beginnt in ${duration(e.start - t)}`;
  if (here && on) {
    if (e.def.kind === 'hunt') info = part.got.length >= FEAST_FINDS ? 'Alles gefunden!' : `${part.got.length} von ${FEAST_FINDS} ${e.def.find![1]} gefunden`;
    else if (e.def.kind === 'dance') info = part.danced.length ? `${part.danced.length} von ${DANCES} Tänzen` : DO.dance;
    else if (e.def.kind === 'pot') info = part.brought ? `Dein Beitrag: ${itemName(part.brought.item)}` : DO.pot;
    else { const l = ranks(e, t, part.fish), me = l.findIndex(([n]) => n === 'Du'), next = CATCH_PRIZES.find((c) => c.fish > part.fish); info = `Platz ${me + 1} mit ${part.fish} ${part.fish === 1 ? 'Fisch' : 'Fischen'}${me ? `, vorn liegt ${l[0][0]} mit ${l[0][1]}` : ''}${next ? `. Nächster Preis ab ${next.fish} ${next.fish === 1 ? 'Fisch' : 'Fischen'}` : ''}`; }
  }
  return (
    <div className="visiting pit feastbar panel"><Icon n="feast" s={48} /><span><b>{on || here ? e.def.name : `Heute: ${e.def.name}`}</b><small>{info}</small></span>
      {!here && <Btn color="green" onClick={() => emit('travel', { to: e.def.area })}>Hingehen</Btn>}
      {!(on && here) && <button type="button" className="x" aria-label="Hinweis ausblenden" onClick={() => { sfx('click'); setOff(id); }}><Icon n="close" /></button>}</div>
  );
}
/** Meldet sich, sobald Finn ein Paket abgestellt hat. */
export function ParcelNews() {
  const t = useNow(2000), orders = useStore((s) => s.state!.player.life.orders), n = arrived(orders, t).length, seen = useRef(0);
  useEffect(() => { if (n > seen.current) { sfx('msg'); toast('Dein Paket steht vor der Haustür!', { icon: 'parcel' }); } seen.current = n; }, [n]);
  return null;
}
/** Etwas in den Kessel oder aufs Feuer legen. */
export function FeastPot({ onClose }: { onClose: () => void }) {
  const t = useNow(1000), e = feastAt(t), p = useStore((s) => s.state!.player), inv = useStore((s) => s.state!.inventory), [pick, setPick] = useState<ItemId | null>(null), [busy, setBusy] = useState(false);
  if (!e || e.def.kind !== 'pot') return <Window title="Kessel" icon="kettle" onClose={onClose}><p>Das Fest ist vorbei, der Topf ist leer gelöffelt.</p></Window>;
  const part = feastPart(p, e.key), goods = ITEM_IDS.filter((i) => isTasty(i) && (inv[i] ?? 0) > 0).sort((a, b) => potStars(b) - potStars(a)), stars = (n: number) => <span className="potstars" role="img" aria-label={`${n} von 3 Sternen`}>{[1, 2, 3].map((i) => <Icon key={i} n={i <= n ? 'star' : 'star_empty'} />)}</span>;
  return (
    <Window title={e.def.name} icon="kettle" onClose={onClose}>
      {part.brought ? <div className="potdone"><Icon n={part.brought.item} s={72} />{stars(part.brought.stars)}<p>{['Das ganze Dorf löffelt zufrieden.', 'Alle nehmen sich Nachschlag!', 'So gut hat es noch nie geschmeckt! Alle schwärmen von dir.'][part.brought.stars - 1]}</p></div> : <>
        <p>{e.def.text} Je feiner deine Zutat, desto mehr freut sich das Dorf.</p>
        {goods.length ? <div className="grid">{goods.map((i) => <button key={i} type="button" className={`slot ${pick === i ? 'on' : ''}`} title={itemName(i)} aria-label={itemName(i)} aria-pressed={pick === i} onClick={() => { sfx('click'); setPick(i); }}><Icon n={i} s={48} /><i className="qty">{inv[i]}</i></button>)}</div> : <p className="empty">Du hast nichts Essbares im Lager. Ernte etwas oder angle einen Fisch, das Fest geht noch {duration(e.end - t)}</p>}
        <div className="row end">{pick && <span className="potpick">{itemName(pick)}{stars(potStars(pick))}</span>}<Btn color="green" disabled={!pick || busy} onClick={async () => { if (!pick) return; setBusy(true); if (await send({ type: 'feastPot', item: pick })) { sfx('bubble'); setTimeout(() => sfx('heart'), 350); emit('mood', { face: 'laugh', ms: 3000 }); } setBusy(false); }}>Hineingeben</Btn></div></>}
    </Window>
  );
}
/** Schläge im Lied, gezählt in Dritteltakten */
const BEATS = [0, 3, 6, 8, 9, 12, 14, 15, 18, 20, 21, 24], STEP = BAR_MS / 3, LEAD = BAR_MS * 2, RUN = 1900;
/** Tanzspiel: im Takt tippen. Ein Knopf, die Leertaste oder irgendwohin tippen. */
export function DanceGame({ npc, onDone }: { npc: NpcId; onDone: (stars: number) => void }) {
  const track = useRef<HTMLDivElement>(null), hits = useRef<(0 | 1 | 2 | null)[]>(BEATS.map(() => null)), start = useRef(0), over = useRef(false), done = useRef(onDone), [cheer, setCheer] = useState<{ t: string; n: number }>({ t: 'Bereit?', n: 0 }); done.current = onDone;
  const press = () => {
    if (over.current) return; const t = performance.now() - start.current - LEAD; let best = -1, d = 260;
    BEATS.forEach((b, i) => { const g = Math.abs(b * STEP - t); if (hits.current[i] === null && g < d) { d = g; best = i; } });
    if (best < 0) return; const v = d < 120 ? 2 : 1; hits.current[best] = v; sfx('place'); setCheer((c) => ({ t: v === 2 ? 'Perfekt!' : 'Gut!', n: c.n + 1 }));
  };
  useEffect(() => {
    let live = true, bar = 0, raf = 0; start.current = performance.now(); emit('dance', npc); set({ dancing: true });
    const loop = () => {
      if (!live) return; const t = performance.now() - start.current, w = track.current?.clientWidth ?? 300, goal = w * 0.2;
      while (bar * BAR_MS <= t && bar < 11) { if (t - bar * BAR_MS < 400) waltz(bar); bar++; }
      BEATS.forEach((b, i) => { const el = track.current?.children[i + 1] as HTMLElement | undefined, left = b * STEP + LEAD - t; if (!el) return; if (hits.current[i] === null && left < -260) { hits.current[i] = 0; setCheer((c) => ({ t: 'Hoppla!', n: c.n + 1 })); } const h = hits.current[i]; el.style.transform = `translateX(${Math.round(goal + (left / RUN) * w)}px)`; el.className = h === null ? '' : h ? 'hit' : 'miss'; });
      if (t > LEAD + 24 * STEP + 900 && !over.current) { over.current = true; const k = hits.current.reduce<number>((n, h) => n + (h ?? 0), 0) / (BEATS.length * 2); done.current(k >= 0.7 ? 3 : k >= 0.35 ? 2 : 1); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); const f = (e: KeyboardEvent) => { if ((e.key === ' ' || e.key === 'Enter' || e.key === 'e') && !e.repeat) { e.preventDefault(); press(); } }; addEventListener('keydown', f);
    return () => { live = false; cancelAnimationFrame(raf); removeEventListener('keydown', f); emit('dance', null); set({ dancing: false }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc]);
  return (
    <div className="talk dancing" onPointerDown={(e) => { e.preventDefault(); press(); }}>
      <section className="panel dancebox" role="dialog" aria-label={`Tanz mit ${NPCS[npc].name}`}>
        <header><h2>Tanz mit {NPCS[npc].name}</h2><b key={cheer.n} aria-live="polite">{cheer.t}</b></header>
        <div className="track" ref={track}><em />{BEATS.map((b) => <i key={b}><Icon n="heart" /></i>)}</div>
        <button type="button" className="btn green big">Im Takt tippen</button><small>Tippe oder drücke die Leertaste, wenn ein Herz im Kreis ist.</small>
      </section>
    </div>
  );
}
/** Die vier Stadtfeste der Jahreszeit, für Kalender und Fest-App. */
export function FeastList() {
  const t = useNow(5000), g = gameTime(t), next = nextFeast(t);
  return <ul className="feasts">{feastsOf(t).map((e) => { const d = gameTime(e.start).day, over = t >= e.end; return <li key={e.key} className={over ? 'over' : e.key === next.key ? 'next' : ''}><i><b>{d}.</b></i><div><b>{e.def.name}</b><small>{feastHours(e.def)}, {AREAS[e.def.area].name}</small>{e.key === next.key && <p>{e.def.text}</p>}</div><span>{over ? 'vorbei' : t >= e.start ? 'jetzt!' : d === g.day ? 'heute' : d === g.day + 1 ? 'morgen' : `in ${d - g.day} Tagen`}</span></li>; })}{next.season !== g.season && <li><i><b>7.</b></i><div><b>{next.def.name}</b><small>Das erste Fest im {SEASON_NAMES[next.season]}</small></div></li>}</ul>;
}
