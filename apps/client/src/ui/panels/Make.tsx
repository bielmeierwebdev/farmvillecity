import { CRAFTS, DISHES, isLaid, item, SKILL_NAMES, WORKSHOP_TIERS, workshopById, WORKSHOPS } from '@fc/content';
import { absMinute, farmLevel, hasAll, knows, seasonOf, skill, workMinutes, type SaveState } from '@fc/rules';
import { useState } from 'react';
import { ahead } from '../../game/stage';
import { act } from '../../state/act';
import { closePanel } from '../../state/ui';
import { Pic } from '../Pic';
import { Button } from '../parts';
import { Needs, Row, Tabs, useAmount, Window } from '../Window';

const time = (m: number) => (m >= 1200 ? `${Math.round(m / 120) / 10} Tage` : m >= 60 ? `${Math.floor(m / 60)} Std.${m % 60 ? ` ${m % 60} Min.` : ''}` : `${m} Min.`);
export function Workbook({ s }: { s: SaveState }) {
  const [tab, setTab] = useState<'geraete' | 'werkstaetten'>('geraete'), spot = ahead();
  return <Window title="Werkbuch" wide><Tabs list={[['geraete', 'Geräte'], ['werkstaetten', 'Werkstätten']]} now={tab} onPick={setTab} /><ul className="list">
    {tab === 'geraete' && CRAFTS.map((c) => { const ok = skill(s, c.skill) >= c.level; return <Row key={c.id} icon={c.out} title={`${item(c.out).name}${c.n > 1 ? ` ×${c.n}` : ''}`} sub={ok ? <><p>{item(c.out).desc}</p><Needs s={s} cost={c.needs} /></> : `Ab ${SKILL_NAMES[c.skill]} Stufe ${c.level}`}><Button disabled={!ok || !hasAll(s, c.needs)} onClick={() => void act('craft', { id: c.id, n: 1 })}>Bauen</Button>{isLaid(c.out) && c.n > 1 && <Button kind="quiet" disabled={!ok || !hasAll(s, c.needs, 5)} onClick={() => void act('craft', { id: c.id, n: 5 })}>{c.n * 5} Stück</Button>}</Row>; })}
    {tab === 'werkstaetten' && <><li className="sub">Eine Werkstatt entsteht auf dem Feld vor dir. Stell dich vorher auf deinen Hof an eine freie Stelle.</li>{WORKSHOPS.map((w) => { const ok = farmLevel(s) >= w.level; return <li key={w.id} className="entry"><Thumb id={w.id} s={s} /><div className="what"><b>{w.name}</b><div className="sub">{ok ? <><p>{w.desc}</p><Needs s={s} cost={w.build} coins={w.coins} /></> : `Ab Hofstufe ${w.level}`}</div></div><div className="do"><Button disabled={!ok || !spot || !hasAll(s, w.build) || s.wallet.coins < w.coins} onClick={async () => { if (spot && (await act('buildWorkshop', { id: w.id, x: spot[0], y: spot[1] }))) closePanel(); }}>Aufstellen</Button></div></li>; })}</>}
  </ul></Window>;
}
const Thumb = ({ id, s }: { id: string; s: SaveState }) => <span className="thumb"><Pic id={id} k={1.5} season={seasonOf(s)} /></span>;
export function WorkshopPanel({ s, x, y }: { s: SaveState; x: number; y: number }) {
  const t = s.farm.things[`${x},${y}`], w = t && workshopById.get(t.k), [n, amount] = useAmount(5); if (!t || !w || !t.t) return null; const tier = t.t, next = WORKSHOP_TIERS[tier], left = t.job ? t.job.ready - absMinute(s) : 0, job = t.job && w.recipes.find((r) => r.id === t.job!.r);
  return <Window title={`${w.name}, Stufe ${tier}`} wide>
    {t.job && job ? <ul className="list"><Row icon={job.out} title={`${item(job.out).name} ×${job.n * t.job.n}`} sub={left > 0 ? `Fertig in ${time(left)}` : 'Fertig!'}><Button disabled={left > 0} onClick={() => void act('workTake', { x, y })}>Herausnehmen</Button></Row></ul>
      : <><div className="row line"><span>Durchgänge</span>{amount}</div><ul className="list">{w.recipes.map((r) => <Row key={r.id} icon={r.out} title={`${item(r.out).name}${r.n * n > 1 ? ` ×${r.n * n}` : ''}`} sub={<><Needs s={s} cost={r.needs} times={n} /><p>{time(workMinutes(r.minutes, tier) * n)}</p></>}><Button disabled={!hasAll(s, r.needs, n)} onClick={() => void act('workStart', { x, y, recipe: r.id, n })}>Starten</Button></Row>)}</ul></>}
    {next && !t.job && <><h3>Ausbauen auf Stufe {tier + 1}</h3><p className="sub">Arbeitet schneller und liefert öfter etwas extra.</p><Needs s={s} cost={next.needs} coins={next.coins} /><Button disabled={!hasAll(s, next.needs) || s.wallet.coins < next.coins} onClick={() => void act('workUpgrade', { x, y })}>Ausbauen</Button></>}
  </Window>;
}
const hint = (from: string) => { const [a, b, n] = from.split(':'); return a === 'koch' ? `Koche dafür erst ${b} Gerichte` : a === 'wirt' ? 'Traudl bringt es dir bei' : a === 'herz' ? `Bei ${n} Herzen verrät es dir ${b![0]!.toUpperCase()}${b!.slice(1)}` : 'Noch unbekannt'; };
export function Kitchen({ s }: { s: SaveState }) {
  const [all, setAll] = useState<'kann' | 'alle'>('kann'), known = DISHES.filter((d) => knows(s, d)), list = all === 'kann' ? known.filter((d) => hasAll(s, d.needs)) : DISHES;
  return <Window title="Küche" wide><Tabs list={[['kann', 'Jetzt möglich'], ['alle', `Alle Rezepte (${known.length} von ${DISHES.length})`]]} now={all} onPick={setAll} /><ul className="list">{list.map((d) => { const k = knows(s, d); return <Row key={d.id} icon={d.id} title={d.name} sub={k ? <><p>{d.desc} +{d.energy} Energie</p><Needs s={s} cost={d.needs} /></> : hint(d.from)}><Button disabled={!k || !hasAll(s, d.needs)} onClick={() => void act('cook', { id: d.id, n: 1 })}>Kochen</Button></Row>; })}{!list.length && <li className="sub">Dafür fehlen dir gerade die Zutaten.</li>}</ul></Window>;
}
