import { useState } from 'react';
import { countOf, ANIMAL_IDS, ANIMALS, FEED_PRICE, HAPPY, isHome, STALL_MAX, stallFrame, stallLevel, stallNext, stallRoom, isWork, itemName, jobsAt, moodOf, objectDef, QUEUE, recipe, RECIPE_IDS, type Action, type Animal, type FarmObject, type ItemId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { set, toast, useStore } from '../store';
import { Bar, Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { duration, num } from './format';

const close = () => set({ panel: null, building: null });
/** Führt Aktionen nacheinander aus und sperrt so lange die Knöpfe. */
function useRun() {
  const [busy, setBusy] = useState(false);
  return [busy, async (a: Action, sound: Parameters<typeof sfx>[0]) => { setBusy(true); const ok = await act(a); if (ok) sfx(sound); setBusy(false); return ok; }] as const;
}
/** Fenster des Gebäudes, vor dem man gerade steht. */
export function BuildingWindow() {
  const o = useStore((s) => (s.building ? s.state!.objects[s.building] : undefined));
  if (!o) return null;
  return isHome(o.kind) ? <Stable o={o} /> : isWork(o.kind) ? <Works o={o} /> : null;
}
function Stable({ o }: { o: FarmObject }) {
  const s = useStore((e) => e.state!), t = useNow(1000), [busy, run] = useRun(), [tab, setTab] = useState<'herd' | 'shop' | 'grow'>('herd'), kind = o.kind as 'coop' | 'shed', room = stallRoom(o), next = stallNext(o), level = stallLevel(o), grow = tab === 'grow';
  const herd = Object.values(s.animals).filter((a) => a.home === o.id), moods = herd.map((a) => moodOf(a, t)), feed = s.inventory.feed ?? 0, buying = tab === 'shop' || (tab === 'herd' && !herd.length), full = herd.length >= room;
  const all = (type: 'collect' | 'feed' | 'brush', n: number, label: string, icon: string, sound: Parameters<typeof sfx>[0]) => <Btn color={n ? 'green' : 'wood'} disabled={busy || !n} onClick={() => void run({ type, home: o.id }, sound)}><Icon n={icon} />{label}{n > 0 && ` (${n})`}</Btn>;
  return (
    <Window title={objectDef(o.kind).name} icon={kind === 'coop' ? 'egg' : 'milk'} onClose={close} wide>
      <div className="tabs"><button type="button" className={buying || grow ? '' : 'on'} disabled={!herd.length} onClick={() => setTab('herd')}>Meine Tiere {herd.length}/{room}</button><button type="button" className={buying ? 'on' : ''} onClick={() => setTab('shop')}>Tier kaufen</button><button type="button" className={grow ? 'on' : ''} onClick={() => setTab('grow')}>Ausbau</button><span className="purse"><Icon n="coin" />{num(s.player.coins)}</span></div>
      {grow ? <Extend o={o} busy={busy} run={run} /> : buying ? <>{full && <p>{next ? 'Dieser Stall ist voll. Unter „Ausbau“ schaffst du mehr Platz.' : 'Dieser Stall ist voll, und größer geht es nicht.'}</p>}<ul className="list">{ANIMAL_IDS.filter((k) => ANIMALS[k].home === kind).map((k) => {
        const d = ANIMALS[k];
        return <li key={k}><WorldSprite frame={`${k}.stand.0`} size={72} big /><div><b>{d.name}</b><p>{d.text}</p><small>Gibt alle {d.minutes} Min. {itemName(d.product)}. Frisst {d.feed} Futter je Mahlzeit.</small></div>
          {<Btn color="green" disabled={busy || full || s.player.coins < d.price} title={full ? 'Dieser Stall ist voll' : undefined} onClick={() => void run({ type: 'buyAnimal', home: o.id, kind: k }, 'coin').then((ok) => ok && setTab('herd'))}>{num(d.price)}<Icon n="coin" /></Btn>}</li>;
      })}</ul></> : <>
        <div className="row chores">{all('collect', moods.filter((m) => m.ready).length, 'Einsammeln', 'basket', 'harvest')}{all('feed', moods.filter((m) => m.hungry).length, 'Füttern', 'feed', 'plant')}{all('brush', moods.filter((m) => m.dirty).length, 'Striegeln', 'brush', 'heart')}
          <span className="feedbox"><Icon n="feed" alt="Futter" />{feed}<Btn disabled={busy || s.player.coins < FEED_PRICE * 10} title="10 Futter kaufen" onClick={() => void run({ type: 'buyFeed', qty: 10 }, 'coin')}>+10 für {FEED_PRICE * 10}<Icon n="coin" /></Btn></span></div>
        <ul className="list">{herd.map((a, i) => <Beast key={a.id} a={a} m={moods[i]} t={t} busy={busy} run={run} />)}</ul>
        <p><small>Ab {HAPPY * 100} % Zufriedenheit gibt es beim Einsammeln ein Stück mehr. Hungrige Tiere machen Pause. {level === STALL_MAX && 'Die Futterkrippe füttert jeden Morgen alle, solange du Futter im Rucksack hast. '}Emma in der Tierarztpraxis untersucht deine Tiere, dann bleiben sie 48 Stunden gepflegt.</small></p></>}
    </Window>
  );
}
/** Ausbau in zwei Stufen: vorher und nachher nebeneinander, darunter die Kosten. */
function Extend({ o, busy, run }: { o: FarmObject; busy: boolean; run: ReturnType<typeof useRun>[1] }) {
  const s = useStore((e) => e.state!), c = stallNext(o), up = { ...o, rot: stallLevel(o) + 1 }; if (o.id in s.player.life.sites) return <p>Hier wird noch gebaut.</p>;
  const pic = (e: FarmObject) => <figure><WorldSprite frame={stallFrame(e)} size={150} big kind={e.kind} look={e.look} /><figcaption>Platz für {stallRoom(e)} Tiere</figcaption></figure>;
  if (!c) return <><div className="extend">{pic(o)}</div><p><b>Fertig ausgebaut.</b> Die Futterkrippe füttert jeden Morgen alle Tiere hier, solange du Futter im Rucksack hast.</p></>;
  const parts = [['wood', c.wood], ['stone', c.stone]] as const, ok = s.player.coins >= c.coins && parts.every(([i, n]) => countOf(s.inventory, i) >= n);
  return <><div className="extend">{pic(o)}<Icon n="back" s={48} />{pic(up)}</div>
    <p>{up.rot === STALL_MAX ? 'Noch mehr Platz, ein neues Dach und eine Futterkrippe: Sie füttert jeden Morgen alle Tiere, solange du Futter im Rucksack hast.' : 'Mehr Platz und ein neues Dach. Der Stall braucht dafür keine zusätzliche Fläche.'}</p>
    <p className="row tight">{parts.map(([i, n]) => <span key={i} className={`part ${countOf(s.inventory, i) < n ? 'short' : ''}`}><Icon n={i} alt={itemName(i)} />{countOf(s.inventory, i)}/{n} {itemName(i)}</span>)}</p>
    <Btn color="green" className="big" disabled={busy || !ok} onClick={() => void run({ type: 'extend', home: o.id }, 'level').then((done) => done && toast(`Fertig! Jetzt ist hier Platz für ${stallRoom(up)} Tiere.`, { icon: 'build' }))}>Ausbauen für {num(c.coins)}<Icon n="coin" /></Btn></>;
}
function Beast({ a, m, t, busy, run }: { a: Animal; m: ReturnType<typeof moodOf>; t: number; busy: boolean; run: ReturnType<typeof useRun>[1] }) {
  const d = ANIMALS[a.kind], [name, setName] = useState<string | null>(null), [sure, setSure] = useState(false);
  const save = async () => { if (name === null || name.trim() === a.name || (await run({ type: 'nameAnimal', home: a.home, animal: a.id, name }, 'heart'))) setName(null); };
  return (
    <li className="beast"><WorldSprite frame={`${a.kind}.${m.food <= 0 ? 'eat' : 'stand'}.0`} size={72} big />
      <div>
        {name === null ? <p className="petname"><b>{a.name}</b><small>{d.name}, {m.food <= 0 ? 'hungrig' : m.joy >= HAPPY ? 'glücklich' : m.joy > 0.35 ? 'zufrieden' : 'möchte Zuwendung'}</small></p>
          : <form className="find" onSubmit={(e) => { e.preventDefault(); void save(); }}><input autoFocus value={name} maxLength={14} aria-label="Name des Tieres" onChange={(e) => setName(e.target.value)} /><button type="submit" className="btn green">Speichern</button></form>}
        <div className="needs"><small>Satt</small><Bar v={m.food} max={1} color={m.food < 0.25 ? '#e0635a' : '#e8b24a'} label="Satt" /><small>Gepflegt</small><Bar v={m.care} max={1} color={m.care < 0.25 ? '#e0635a' : '#7cc4f0'} label="Gepflegt" /></div>
        <small className="row tight"><Icon n={d.product} />{m.ready ? 'Fertig zum Einsammeln' : m.readyAt ? `${itemName(d.product)} in ${duration(m.readyAt - t)}` : 'Braucht erst Futter'}</small>
        {a.well > t && <small className="row tight"><Icon n="vet" />Von Emma untersucht, bleibt noch {duration(a.well - t)} gepflegt</small>}
        <span className="row tight"><button type="button" className="link" onClick={() => setName(a.name)}>Umbenennen</button><button type="button" className="link" onClick={() => (sure ? void run({ type: 'sellAnimal', home: a.home, animal: a.id }, 'coin') : setSure(true))}>{sure ? `${a.name} wirklich für ${Math.floor(d.price / 2)} Münzen abgeben?` : 'Abgeben'}</button></span>
      </div>
      <span className="buy">{m.ready && <Btn color="green" disabled={busy} onClick={() => void run({ type: 'collect', home: a.home, animal: a.id }, 'harvest')}>Einsammeln</Btn>}{m.hungry && <Btn disabled={busy} onClick={() => void run({ type: 'feed', home: a.home, animal: a.id }, 'plant')}>Füttern <Icon n="feed" />{d.feed}</Btn>}{m.dirty && <Btn disabled={busy} onClick={() => void run({ type: 'brush', home: a.home, animal: a.id }, 'heart')}>Striegeln</Btn>}</span>
    </li>
  );
}
function Works({ o }: { o: FarmObject }) {
  const s = useStore((e) => e.state!), t = useNow(500), [busy, run] = useRun(), jobs = jobsAt(s.jobs, o.id), done = jobs.filter((j) => j.end <= t);
  return (
    <Window title={objectDef(o.kind).name} icon={recipe(RECIPE_IDS.find((r) => recipe(r).at === o.kind)!).makes} onClose={close}>
      <div className="queue">{Array.from({ length: QUEUE }, (_, i) => {
        const j = jobs[i]; if (!j) return <div key={i} className="job"><i className="slot" /><small>Frei</small></div>;
        const r = recipe(j.recipe), on = t >= j.start && t < j.end;
        return <div key={j.id} className={`job ${j.end <= t ? 'ready' : ''}`}><i className="slot"><Icon n={r.makes} s={48} /><i className="qty">{r.qty}</i></i>{on && <Bar v={t - j.start} max={j.end - j.start} color="#7dbb4e" label="Fortschritt" />}<small>{j.end <= t ? 'Fertig' : on ? duration(j.end - t) : 'Wartet'}</small></div>;
      })}<Btn color="green" disabled={busy || !done.length} onClick={() => void run({ type: 'fetch', at: o.id }, 'harvest')}>Abholen</Btn></div>
      <ul className="list">{RECIPE_IDS.filter((r) => recipe(r).at === o.kind).map((id) => {
        const r = recipe(id), needs = Object.entries(r.needs) as [ItemId, number][], ok = needs.every(([i, n]) => countOf(s.inventory, i) >= n);
        return <li key={id}><Icon n={r.makes} s={48} /><div><b>{r.qty > 1 ? `${r.qty} ` : ''}{itemName(r.makes)}</b><p className="row tight">{needs.map(([i, n]) => <span key={i} className={`part ${countOf(s.inventory, i) < n ? 'short' : ''}`}><Icon n={i} alt={itemName(i)} />{countOf(s.inventory, i)}/{n} {itemName(i)}</span>)}</p><small>{r.minutes} Min.</small></div>
          {<Btn color="green" disabled={busy || !ok || jobs.length >= QUEUE} onClick={() => void run({ type: 'craft', at: o.id, recipe: id }, 'place')}>Herstellen</Btn>}</li>;
      })}</ul>
      <p><small>Die Arbeit läuft weiter, auch wenn du nicht da bist.</small></p>
    </Window>
  );
}
