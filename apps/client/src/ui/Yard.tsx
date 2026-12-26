import { useState } from 'react';
import { ANIMAL_IDS, ANIMALS, FEED_PRICE, HAPPY, HOMES, isHome, isWork, itemName, jobsAt, levelOf, moodOf, objectDef, QUEUE, recipe, RECIPE_IDS, type Action, type Animal, type FarmObject, type ItemId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { set, useStore } from '../store';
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
  const s = useStore((e) => e.state!), t = useNow(1000), [busy, run] = useRun(), [shop, setShop] = useState(false), kind = o.kind as keyof typeof HOMES, room = HOMES[kind];
  const herd = Object.values(s.animals).filter((a) => a.home === o.id), moods = herd.map((a) => moodOf(a, t)), feed = s.inventory.feed ?? 0, level = levelOf(s.player.xp), buying = shop || !herd.length;
  const all = (type: 'collect' | 'feed' | 'brush', n: number, label: string, icon: string, sound: Parameters<typeof sfx>[0]) => <Btn color={n ? 'green' : 'wood'} disabled={busy || !n} onClick={() => void run({ type, home: o.id }, sound)}><Icon n={icon} />{label}{n > 0 && ` (${n})`}</Btn>;
  return (
    <Window title={objectDef(o.kind).name} icon={kind === 'coop' ? 'egg' : 'milk'} onClose={close} wide>
      <div className="tabs"><button type="button" className={buying ? '' : 'on'} disabled={!herd.length} onClick={() => setShop(false)}>Meine Tiere {herd.length}/{room}</button><button type="button" className={buying ? 'on' : ''} onClick={() => setShop(true)}>Tier kaufen</button><span className="purse"><Icon n="coin" />{num(s.player.coins)}</span></div>
      {buying ? <ul className="list">{ANIMAL_IDS.filter((k) => ANIMALS[k].home === kind).map((k) => {
        const d = ANIMALS[k], locked = level < d.level;
        return <li key={k} className={locked ? 'locked' : ''}><WorldSprite frame={`${k}.stand.0`} size={72} big /><div><b>{d.name}</b><p>{d.text}</p><small>Gibt alle {d.minutes} Min. {itemName(d.product)}. Frisst {d.feed} Futter je Mahlzeit.</small></div>
          {locked ? <span className="need"><Icon n="lock" />Stufe {d.level}</span> : <Btn color="green" disabled={busy || herd.length >= room || s.player.coins < d.price} title={herd.length >= room ? 'Dieser Stall ist voll' : undefined} onClick={() => void run({ type: 'buyAnimal', home: o.id, kind: k }, 'coin').then((ok) => ok && setShop(false))}>{num(d.price)}<Icon n="coin" /></Btn>}</li>;
      })}</ul> : <>
        <div className="row chores">{all('collect', moods.filter((m) => m.ready).length, 'Einsammeln', 'basket', 'harvest')}{all('feed', moods.filter((m) => m.hungry).length, 'Füttern', 'feed', 'plant')}{all('brush', moods.filter((m) => m.dirty).length, 'Striegeln', 'brush', 'heart')}
          <span className="feedbox"><Icon n="feed" alt="Futter" />{feed}<Btn disabled={busy || s.player.coins < FEED_PRICE * 10} title="10 Futter kaufen" onClick={() => void run({ type: 'buyFeed', qty: 10 }, 'coin')}>+10 für {FEED_PRICE * 10}<Icon n="coin" /></Btn></span></div>
        <ul className="list">{herd.map((a, i) => <Beast key={a.id} a={a} m={moods[i]} t={t} busy={busy} run={run} />)}</ul>
        <p><small>Ab {HAPPY * 100} % Zufriedenheit gibt es beim Einsammeln ein Stück mehr. Hungrige Tiere machen Pause. Emma in der Tierarztpraxis untersucht deine Tiere, dann bleiben sie 48 Stunden gepflegt.</small></p></>}
    </Window>
  );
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
  const s = useStore((e) => e.state!), t = useNow(500), [busy, run] = useRun(), jobs = jobsAt(s.jobs, o.id), done = jobs.filter((j) => j.end <= t), level = levelOf(s.player.xp);
  return (
    <Window title={objectDef(o.kind).name} icon={recipe(RECIPE_IDS.find((r) => recipe(r).at === o.kind)!).makes} onClose={close}>
      <div className="queue">{Array.from({ length: QUEUE }, (_, i) => {
        const j = jobs[i]; if (!j) return <div key={i} className="job"><i className="slot" /><small>Frei</small></div>;
        const r = recipe(j.recipe), on = t >= j.start && t < j.end;
        return <div key={j.id} className={`job ${j.end <= t ? 'ready' : ''}`}><i className="slot"><Icon n={r.makes} s={48} /><i className="qty">{r.qty}</i></i>{on && <Bar v={t - j.start} max={j.end - j.start} color="#7dbb4e" label="Fortschritt" />}<small>{j.end <= t ? 'Fertig' : on ? duration(j.end - t) : 'Wartet'}</small></div>;
      })}<Btn color="green" disabled={busy || !done.length} onClick={() => void run({ type: 'fetch', at: o.id }, 'harvest')}>Abholen</Btn></div>
      <ul className="list">{RECIPE_IDS.filter((r) => recipe(r).at === o.kind).map((id) => {
        const r = recipe(id), locked = level < r.level, needs = Object.entries(r.needs) as [ItemId, number][], ok = needs.every(([i, n]) => (s.inventory[i] ?? 0) >= n);
        return <li key={id} className={locked ? 'locked' : ''}><Icon n={r.makes} s={48} /><div><b>{r.qty > 1 ? `${r.qty} ` : ''}{itemName(r.makes)}</b><p className="row tight">{needs.map(([i, n]) => <span key={i} className={`part ${(s.inventory[i] ?? 0) < n ? 'short' : ''}`}><Icon n={i} alt={itemName(i)} />{s.inventory[i] ?? 0}/{n} {itemName(i)}</span>)}</p><small>{r.minutes} Min., +{r.xp} EP</small></div>
          {locked ? <span className="need"><Icon n="lock" />Stufe {r.level}</span> : <Btn color="green" disabled={busy || !ok || jobs.length >= QUEUE} onClick={() => void run({ type: 'craft', at: o.id, recipe: id }, 'place')}>Herstellen</Btn>}</li>;
      })}</ul>
      <p><small>Die Arbeit läuft weiter, auch wenn du nicht da bist.</small></p>
    </Window>
  );
}
