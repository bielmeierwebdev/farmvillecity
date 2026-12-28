import { useEffect, useState } from 'react';
import {
  CURIO_IDS, GNOME_IDS, SPIRIT_IDS, activeQuests, FEST_GOALS, festAt, fieldLimit, FISH, FISH_IDS, gameTime, GIFT_CAP, GIFT_STEP, HOUSE_PLAN, houseLevel, itemName, LAND_EAST, LAND_PLAN, landOf, nextFest, rateFarm, SEASON_NAMES, TIER_NAMES, TIER_REWARD, titlesOf, trophies,
  type FarmState, type Fest, type ItemId, type PlanStep, type Rating, type TrophyView,
} from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act, claimFest, giveFest, loadFest } from '../net/session';
import { atHome, set, toast, useStore } from '../store';
import { Bar, Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { duration, num } from './format';
import { QuestRow } from './Hud';
import { FeastList } from './Feast';

export const Stars = ({ n, of = 5 }: { n: number; of?: number }) => <span className="stars" role="img" aria-label={`${n} von ${of} Sternen`}>{Array.from({ length: of }, (_, i) => <Icon key={i} n={i < n ? 'star' : 'star_empty'} />)}</span>;
const Reward = ({ coins, gems, marks }: { coins?: number; gems?: number; marks?: number }) => <span className="reward">{!!coins && <><Icon n="coin" alt="Münzen" />{num(coins)}</>}{!!gems && <><Icon n="gem" alt="Sonnentaler" />{gems}</>}{!!marks && <><Icon n="marks" alt="Festmarken" />{marks}</>}</span>;

// ---------- Erfolge ----------
export const readyTrophies = (s: FarmState) => trophies(s).filter((t) => t.ready).length;
export function TrophyApp() {
  const s = useStore((e) => e.state!), list = trophies(s), got = s.player.life.trophies.length, order = (t: TrophyView) => (t.ready ? 0 : t.goal === null ? 2 : 1), [busy, setBusy] = useState(false);
  return (
    <>
      <p><b>{got} von {list.length * 3} Stufen erreicht.</b> Gold bringt dir einen Titel für dein Profil.</p>
      <ul className="goals">{[...list].sort((a, b) => order(a) - order(b)).map((t) => (
        <li key={t.def.id} className={t.ready ? 'ready' : ''}>
          <i className="medal"><Icon n={t.def.icon} s={48} /><Icon n={`trophy${t.got}`} alt={t.got ? TIER_NAMES[t.got - 1] : 'Noch keine Stufe'} /></i>
          <div><b>{t.def.name}</b><small>{t.def.text}: {num(t.value)}{t.goal !== null && ` von ${num(t.goal)}`}</small>
            {t.goal !== null ? <Bar v={Math.min(t.value, t.goal)} max={t.goal} color="#f6c945" label={t.def.name} /> : <small className="fine">Titel: {t.def.title}</small>}
            {t.goal !== null && <span className="foot"><Reward {...TIER_REWARD[t.got]} />{t.ready && <Btn color="green" disabled={busy} onClick={async () => { setBusy(true); if (await act({ type: 'trophy', trophy: t.def.id })) { sfx('level'); toast(`${t.def.name}: ${TIER_NAMES[t.got]} erreicht!`, { icon: `trophy${t.got + 1}` }); } setBusy(false); }}>Abholen</Btn>}</span>}</div>
        </li>))}</ul>
      <h3>Wichtel</h3><p>{Object.keys(s.player.life.gnomes).length} von {GNOME_IDS.length} gefunden. Irgendwo kichert es …</p><Btn onClick={() => set({ phone: 'gnomes' })}><Icon n="gnome" />Wichtelbuch öffnen</Btn>
      <h3>Wesen des Tals</h3><p>{Object.keys(s.player.life.spirits).length} von {SPIRIT_IDS.length} getroffen. Manche zeigen sich nur nachts, im Nebel oder tief unter der Erde.</p><Btn onClick={() => set({ phone: 'spirits' })}><Icon n="spirit" />Buch der Wesen</Btn>
      <h3>Fundstücke</h3><p>{Object.keys(s.player.life.curios).length} von {CURIO_IDS.length} entdeckt. Klicke unterwegs auf alles, was dir auffällt.</p><Btn onClick={() => set({ phone: 'curios' })}><Icon n="curios" />Sammlung ansehen</Btn>
      <h3>Fischkunde</h3>
      <ul className="lines">{FISH_IDS.map((f) => { const n = s.player.life.fish[f] ?? 0; return <li key={f} className={n ? '' : 'unknown'}><Icon n={f} /><b>{n ? itemName(f) : 'Unbekannt'}<small>{FISH[f].hint}</small></b><span>{n ? `${n}x` : ''}</span></li>; })}</ul>
    </>
  );
}
/** Titel fürs Profil auswählen. */
export function TitlePick() {
  const { trophies: got, title } = useStore((s) => s.state!.player.life), list = titlesOf(got);
  if (!list.length) return null;
  return <><h3>Dein Titel</h3><div className="tabs">{[null, ...list].map((t) => <button key={t ?? '-'} type="button" className={title === t ? 'on' : ''} onClick={() => { sfx('click'); void act({ type: 'title', title: t }); }}>{t ?? 'Ohne Titel'}</button>)}</div></>;
}

// ---------- Farmausbau ----------
export function RatingBox({ r }: { r: Rating }) {
  return <><div className="rating"><Stars n={r.stars} /><b>{num(r.points)} Punkte</b>{r.next !== null && <small>Noch {num(r.next - r.points)} bis zum nächsten Stern</small>}</div><ul className="lines">{r.parts.map(([n, p]) => <li key={n}><b>{n}</b><span>{num(p)}</span></li>)}</ul></>;
}
export function EstateApp() {
  const s = useStore((e) => e.state!), home = useStore(atHome), land = landOf(s.objects), house = houseLevel(s.objects);
  return (
    <>
      <p>Felder: {Object.keys(s.plots).length} von {fieldLimit(s.objects)}. Holz findest du im Flüsterwald, Stein und Erz im Alten Steinbruch.</p>
      <h3>Haus</h3><div className="houses">{['house', 'house2', 'house3'].map((h, i) => <span key={h} className={i === house ? 'on' : i > house ? 'later' : ''}><WorldSprite frame={h} size={84} /></span>)}</div>
      <Plan s={s} what="house" step={HOUSE_PLAN[house]} home={home} done="Dein Haus ist voll ausgebaut." />
      <p>Zimmer, Möbel und Tapeten suchst du drinnen aus. Klicke dafür auf dein Haus.</p>
      <h3>Grundstück</h3><div className="acres" role="img" aria-label={`${land} von ${LAND_PLAN.length} Erweiterungen`}><i className="on big" />{LAND_PLAN.map((l, i) => <i key={l.title} className={`${i < land ? 'on' : ''} ${i < LAND_EAST ? '' : 'south'}`} />)}</div>
      <Plan s={s} what="land" step={LAND_PLAN[land]} home={home} done="Dir gehört alles vom Hügelkamm bis hinunter in die Sonnenaue." />
      <h3>Farmbewertung</h3><RatingBox r={rateFarm(s)} />
    </>
  );
}
function Plan({ s, what, step, home, done }: { s: FarmState; what: 'land' | 'house'; step?: PlanStep; home: boolean; done: string }) {
  const [busy, setBusy] = useState(false);
  if (!step) return <p className="empty">{done}</p>;
  const needs: [string, string, number, number][] = [['coin', 'Münzen', s.player.coins, step.coins], ...(Object.entries(step.items) as [ItemId, number][]).map(([i, n]): [string, string, number, number] => [i, itemName(i), s.inventory[i] ?? 0, n])], ok = needs.every(([, , a, b]) => a >= b);
  const build = async () => { setBusy(true); if (await act({ type: 'expand', what })) { sfx('level'); toast(`${step.title} ist fertig!`, { icon: 'build' }); } setBusy(false); };
  return (
    <div className="plan"><b>{step.title}</b><p>{step.text}</p>
      <ul className="lines">{needs.map(([i, n, a, b]) => <li key={i} className={a < b ? 'lack' : ''}><Icon n={a < b ? i : 'check'} /><b>{n}</b><span>{num(Math.min(a, b))} von {num(b)}</span></li>)}</ul>
      {home ? <Btn color="green" disabled={!ok || busy} onClick={() => void build()}><Icon n="build" />Bauen</Btn> : <Btn onClick={() => { set({ phone: null }); emit('travel', { to: 'home' }); }}><Icon n="home" />Zum Bauen nach Hause</Btn>}
    </div>
  );
}

// ---------- Feste ----------
const span = (f: Fest) => `${gameTime(f.start).day}. bis ${gameTime(f.end - 1).day}. ${SEASON_NAMES[f.season]}`;
/** Fortschritt des Dorfziels mit seinen drei Stufen. */
function Goal({ claim }: { claim?: boolean }) {
  const fest = useStore((s) => s.fest), t = useNow(5000), now = festAt(t), p = useStore((s) => s.state!.player.life.fest), points = fest && fest.key === now?.key ? fest.points : 0, mine = p.key === now?.key ? p : null, [busy, setBusy] = useState(false), top = FEST_GOALS[FEST_GOALS.length - 1].points;
  return (
    <>
      <div className="goalbar"><Bar v={points} max={top} color="#e8708a" label="Dorfziel" />{FEST_GOALS.map((g) => <i key={g.points} className={points >= g.points ? 'on' : ''} style={{ left: `${(g.points / top) * 100}%` }} />)}</div>
      <p><b>{num(points)} Punkte</b> von {fest?.key === now?.key ? fest?.people ?? 0 : 0} {fest?.people === 1 ? 'Person' : 'Leuten'}. Davon kommen {num(fest?.key === now?.key ? fest?.village ?? 0 : 0)} aus dem Dorf und {num(mine?.given ?? 0)} von dir.</p>
      <ul className="goals">{FEST_GOALS.map((g, i) => { const got = mine?.claimed.includes(`goal:${i}`), ready = points >= g.points; return <li key={g.points} className={ready && !got && mine?.given ? 'ready' : ''}><i className="medal"><Icon n={ready ? 'star' : 'star_empty'} s={48} /></i><div><b>{num(g.points)} Punkte</b><span className="foot"><Reward {...g} />{got ? <Icon n="check" alt="Abgeholt" /> : ready && (claim ? <Btn color="green" disabled={busy || !mine?.given} title={mine?.given ? undefined : 'Spende zuerst etwas'} onClick={async () => { setBusy(true); if (await claimFest(i)) sfx('coin'); setBusy(false); }}>Abholen</Btn> : <small>Am Feststand abholen</small>)}</span></div></li>; })}</ul>
    </>
  );
}
export function FestApp() {
  const t = useNow(1000), fest = festAt(t), next = nextFest(t), p = useStore((s) => s.state!.player), there = useStore((s) => s.area === 'fair'), tasks = activeQuests(p, t).filter((q) => q.kind === 'fest');
  useEffect(() => { void loadFest(); }, [fest?.key]);
  return (
    <>
      <div className="poster"><WorldSprite frame={`fest_center.${next.season}`} size={110} /><div><h3>{next.def.name}</h3><small>{span(next)}</small><b>{fest ? `Noch ${duration(fest.end - t)}` : `Beginnt in ${duration(next.start - t)}`}</b></div></div>
      <p>{next.def.text}</p>
      <p className="purseline"><Icon n="marks" /><span>Du hast <b>{num(p.life.marks)}</b> Festmarken. Dafür bekommst du beim Dekorieren unter „Feste“ besonderen Schmuck.</span></p>
      {fest ? <><h3>Aufgaben</h3><ul>{tasks.map((q) => <QuestRow key={q.def.id} q={q} />)}</ul><h3>Dorfziel</h3><Goal /><p>Während des Festes liegen in allen Gebieten Fundstücke: {fest.def.find}. Jedes bringt eine Festmarke.</p></> : <p className="empty">Auf der Festwiese wird schon aufgebaut. Mit dem Fest kommen neue Aufgaben, Fundstücke und ein gemeinsames Dorfziel.</p>}
      {!there && <Btn color="green" onClick={() => { set({ phone: null }); emit('travel', { to: 'fair' }); }}><Icon n="fest" />Zur Festwiese</Btn>}
      <h3>Stadtfeste</h3><p>An vier Tagen je Jahreszeit kommt das ganze Dorf zusammen. Mitmachen bringt Münzen, Festmarken und Freundschaft.</p><FeastList />
    </>
  );
}
/** Fenster am Feststand: spenden und Belohnungen abholen. */
export function FestStall({ onClose }: { onClose: () => void }) {
  const t = useNow(1000), fest = festAt(t), next = nextFest(t), inv = useStore((s) => s.state!.inventory), marks = useStore((s) => s.state!.player.life.marks), given = useStore((s) => s.state!.player.life.fest), mine = given.key === fest?.key ? given.given : 0, [busy, setBusy] = useState(false);
  useEffect(() => { void loadFest(); }, []);
  const give = async (i: ItemId, n: number) => { setBusy(true); if (await giveFest(i, n)) sfx('coin'); setBusy(false); };
  return (
    <Window title={fest ? fest.def.name : 'Feststand'} icon="fest" onClose={onClose}>
      {fest ? <>
        <p>{fest.def.text}<span className="purse"><Icon n="marks" alt="Festmarken" />{num(marks)}</span></p>
        <h3>Spenden</h3><p><small>Je {GIFT_STEP} eigene Punkte bekommst du eine Festmarke{mine < GIFT_CAP ? `, bis du ${GIFT_CAP} Punkte erreicht hast` : '. Du hast das Höchste schon erreicht, das Dorfziel freut sich trotzdem'}.</small></p>
        <ul className="list">{(Object.entries(fest.def.wants) as [ItemId, number][]).map(([i, p]) => { const n = inv[i] ?? 0; return <li key={i}><Icon n={i} s={48} /><div><b>{itemName(i)}</b><p>{p} {p === 1 ? 'Punkt' : 'Punkte'} je Stück. Du hast {n}.</p></div><span className="buy">{[1, 5].map((q) => <Btn key={q} disabled={busy || n < q} onClick={() => void give(i, q)}>{q} geben</Btn>)}{n > 5 && <Btn color="green" disabled={busy} onClick={() => void give(i, Math.min(n, 999))}>Alle {n}</Btn>}</span></li>; })}</ul>
        <h3>Dorfziel</h3><Goal claim />
      </> : <p className="empty">Gerade ist kein Fest. Das {next.def.name} beginnt in {duration(next.start - t).replace(/\.$/, '')}.</p>}
    </Window>
  );
}
