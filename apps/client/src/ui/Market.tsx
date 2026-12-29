import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { dayIndexOf, FAIR, reachOf, NPCS, nextWares, stallWares, wishesOf, type NpcId, type Ware, feeOf, goodsList, GIFTS_PER_DAY, ITEM_IDS, itemDef, itemName, MARKET_MAX, MAX_COINS, MAX_STACK, priceRange, type Goods, type ItemId, type Offer } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act, ask, deal } from '../net/session';
import { set, toast, useStore } from '../store';
import { AvatarView, Btn, Icon, useNow, useRealNow, Window } from './bits';
import { ago, duration, realDuration, num } from './format';

/** Zahl mit Plus und Minus, auch zum Eintippen. */
function Count({ v, min, max, step = 1, label, on }: { v: number; min: number; max: number; step?: number; label: string; on: (n: number) => void }) {
  const fit = (n: number) => Math.max(min, Math.min(max, n));
  return <span className="count"><Btn title={`${label} verringern`} disabled={v <= min} onClick={() => on(fit(v - step))}>−</Btn><input inputMode="numeric" aria-label={label} value={v} onFocus={(e) => e.target.select()} onChange={(e) => on(Math.min(max, Number(e.target.value.replace(/\D/g, '')) || 0))} onBlur={() => on(fit(v))} /><Btn title={`${label} erhöhen`} disabled={v >= max} onClick={() => on(fit(v + step))}>+</Btn></span>;
}
/** Waren und Münzen eines Angebots in einer Zeile. */
const Bundle = ({ goods, coins }: { goods: Goods; coins: number }) => <span className="bundle">{goodsList(goods).map(([i, n]) => <span key={i} title={itemName(i)}><Icon n={i} alt={itemName(i)} />{n}</span>)}{coins > 0 && <span title="Münzen"><Icon n="coin" alt="Münzen" />{num(coins)}</span>}</span>;
const only = (o: Offer): [ItemId, number] => goodsList(o.give)[0];
/** Alles, was auf eine Antwort wartet. */
export const useOffers = () => useStore((s) => s.deals?.incoming.length ?? 0);

export function MarketApp() {
  const tab = useStore((s) => s.marketTab), n = useOffers(), pals = useStore((s) => (s.social?.friends.length ?? 0) > 0 || (s.deals?.mine.some((o) => o.kind !== 'market') ?? false)), go = (t: typeof tab, l: string, badge = 0) => <button type="button" className={tab === t ? 'on' : ''} onClick={() => { sfx('click'); set({ marketTab: t }); }}>{l}{badge > 0 && ` (${badge})`}</button>;
  return <><div className="tabs">{go('village', 'Dorf')}{go('sell', 'Mein Stand')}{go('buy', 'Mitspieler')}{(pals || n > 0 || tab === 'deals') && go('deals', 'Tausch', n)}</div>{tab === 'village' ? <VillageMarket /> : tab === 'buy' ? <Browse /> : tab === 'sell' ? <Stand /> : <Deals />}</>;
}
/** Was die Bewohner heute suchen und verkaufen. */
function VillageMarket() {
  const s = useStore((e) => e.state!), t = useNow(1000), day = dayIndexOf(t), done = s.player.life.stall.day === day ? s.player.life.stall : { bought: [], filled: [] } as { bought: NpcId[]; filled: NpcId[] }, [busy, setBusy] = useState(false);
  const go = async (type: 'stall' | 'wish', w: Ware) => { setBusy(true); if (await act({ type, npc: w.npc, day })) { sfx('coin'); toast(type === 'stall' ? `Gekauft: ${w.qty} ${itemName(w.item)}` : `${NPCS[w.npc].name} freut sich über ${w.qty} ${itemName(w.item)}.`, { icon: w.item }); } setBusy(false); };
  const row = (w: Ware, type: 'stall' | 'wish') => { const over = (type === 'stall' ? done.bought : done.filled).includes(w.npc), n = s.inventory[w.item] ?? 0; return <li key={type + w.npc}><Icon n={w.item} s={48} /><div><b>{w.qty} {itemName(w.item)}</b><small>{type === 'stall' ? 'von' : 'für'} {NPCS[w.npc].name}{type === 'wish' && !over ? `, du hast ${num(n)}` : ''}</small></div>{over ? <Icon n="check" alt="Erledigt" /> : <Btn color="green" disabled={busy || (type === 'stall' ? s.player.coins < w.price : n < w.qty)} onClick={() => void go(type, w)}>{type === 'wish' && '+'}{num(w.price)}<Icon n="coin" /></Btn>}</li>; };
  return <><div className="row between wanted"><h3>Gesucht</h3><small>Neues in {duration(nextWares(t) - t)}</small></div><p>Die Leute zahlen mehr als der Hofladen und mögen dich danach ein bisschen lieber.</p><ul className="offers">{wishesOf(day, reachOf(s.player)).map((w) => row(w, 'wish'))}</ul><h3>Heute im Angebot</h3><ul className="offers">{stallWares(day).map((w) => row(w, 'stall'))}</ul></>;
}
function Browse() {
  const [item, setItem] = useState<ItemId | null>(null), [list, setList] = useState<Offer[] | null>(null), [busy, setBusy] = useState(''), coins = useStore((s) => s.state!.player.coins), t = useRealNow(10_000);
  const load = useCallback(async () => { const r = await ask('market:list', { item }); if (r) setList(r); }, [item]);
  useEffect(() => { void load(); }, [load]);
  const buy = async (o: Offer) => { setBusy(o.id); const ok = await deal('deal:accept', o.id); if (ok) { const [i, n] = only(o); sfx('coin'); toast(`Gekauft: ${n} ${itemName(i)}`, { icon: i }); } await load(); setBusy(''); };
  return (
    <>
      <div className="filter"><button type="button" className={`slot ${item ? '' : 'on'}`} title="Alles zeigen" aria-label="Alles zeigen" onClick={() => setItem(null)}><Icon n="market" s={48} /></button>{ITEM_IDS.map((i) => <button key={i} type="button" className={`slot ${item === i ? 'on' : ''}`} title={itemName(i)} aria-label={itemName(i)} onClick={() => { sfx('click'); setItem(i); }}><Icon n={i} s={48} /></button>)}</div>
      <div className="row between"><small>{item ? `${itemName(item)}, günstigste zuerst` : 'Neueste Angebote'}</small><button type="button" className="link" onClick={() => void load()}>Aktualisieren</button></div>
      {!list ? <p>Der Markt wird geladen …</p> : list.length ? <ul className="offers">{list.map((o) => { const [i, n] = only(o); return <li key={o.id}><Icon n={i} s={48} /><div><b>{n} {itemName(i)}</b><small>von <button type="button" className="link" onClick={() => set({ card: o.from.id })}>{o.from.name}</button>, {ago(t - o.at)}</small></div><Btn color="green" disabled={!!busy || coins < o.wantCoins} onClick={() => void buy(o)}>{num(o.wantCoins)}<Icon n="coin" /></Btn></li>; })}</ul>
        : <p className="empty">{item ? `Gerade verkauft niemand ${itemName(item)}.` : 'Gerade bietet kein Mitspieler etwas an.'} Bei den Leuten im Dorf gibt es jeden Tag etwas Neues.</p>}
    </>
  );
}
function Stand() {
  const inv = useStore((s) => s.state!.inventory), deals = useStore((s) => s.deals), t = useRealNow(10_000), [item, setItem] = useState<ItemId | null>(null), [qty, setQty] = useState(1), [price, setPrice] = useState(1), [busy, setBusy] = useState(false);
  const goods = ITEM_IDS.filter((i) => inv[i] > 0), mine = deals?.mine.filter((o) => o.kind === 'market') ?? [], open = mine.filter((o) => o.state === 'open'), sold = mine.filter((o) => o.state === 'done'), max = item ? Math.min(MAX_STACK, inv[item] ?? 0) : 0;
  const amount = (i: ItemId, n: number) => { setQty(n); setPrice(Math.round(itemDef(i).sellPrice * Math.max(1, n) * 1.25)); }, [lo, hi] = item ? priceRange(item, Math.max(1, qty)) : [1, 1];
  const offer = async () => { if (!item) return; setBusy(true); if (await deal('market:sell', { item, qty, price })) { sfx('place'); toast('Dein Angebot steht auf dem Markt.', { icon: 'market' }); setItem(null); } setBusy(false); };
  return (
    <>
      <h3>Etwas anbieten</h3><p>Die Leute im Dorf schauen regelmäßig vorbei, auch wenn du nicht da bist. Günstiges ist schnell weg.</p>
      {goods.length ? <div className="filter wrap">{goods.map((i) => <button key={i} type="button" className={`slot ${item === i ? 'on' : ''}`} title={itemName(i)} aria-label={itemName(i)} onClick={() => { sfx('click'); setItem(i); amount(i, Math.min(MAX_STACK, inv[i])); }}><Icon n={i} s={48} /><i className="qty">{inv[i]}</i></button>)}</div> : <p className="empty">Dein Lager ist leer.</p>}
      {item && max > 0 && <div className="offerform"><div className="set">Menge<Count v={qty} min={1} max={max} label="Menge" on={(n) => amount(item, n)} /></div><div className="set">Preis<Count v={price} min={lo} max={hi} label="Preis" step={Math.max(1, Math.round(price / 20))} on={setPrice} /></div>
        <p><small>Du bekommst {num(price - feeOf(price))} Münzen, {feeOf(price)} kostet der Stand. Im Hofladen wären es {num(itemDef(item).sellPrice * qty)}. {price > itemDef(item).sellPrice * qty * (FAIR + 0.02) ? 'So viel zahlt im Dorf niemand.' : price > itemDef(item).sellPrice * qty * 1.25 ? 'Zu diesem Preis kann es eine Weile dauern.' : 'Dafür findet sich bald jemand.'}</small></p><Btn color="green" disabled={busy || qty < 1 || qty > max || price < lo || price > hi || open.length >= MARKET_MAX} onClick={() => void offer()}>{qty} {itemName(item)} anbieten</Btn></div>}
      <h3>Steht zum Verkauf ({open.length}/{MARKET_MAX})</h3>
      {open.length ? <ul className="offers">{open.map((o) => { const [i, n] = only(o); return <li key={o.id}><Icon n={i} s={48} /><div><b>{n} {itemName(i)}</b><small>{num(o.wantCoins)} Münzen, {o.until > t ? `noch ${realDuration(o.until - t)}` : 'abgelaufen'}</small></div><Btn onClick={() => void deal('deal:cancel', o.id)}>{o.until > t ? 'Zurückziehen' : 'Abholen'}</Btn></li>; })}</ul> : <p className="empty">Du hast gerade nichts auf dem Markt.</p>}
      {sold.length > 0 && <><h3>Verkauft</h3><ul className="offers">{sold.map((o) => { const [i, n] = only(o); return <li key={o.id}><Icon n={i} s={48} /><div><b>{n} {itemName(i)}</b><small>an {o.by ?? 'jemanden'}, {ago(t - (o.doneAt ?? t))}</small></div><span className="reward">+{num(o.wantCoins - feeOf(o.wantCoins))}<Icon n="coin" /></span></li>; })}</ul></>}
    </>
  );
}
function Deals() {
  const deals = useStore((s) => s.deals), friends = useStore((s) => s.social?.friends ?? []), t = useRealNow(10_000), [busy, setBusy] = useState(false);
  if (!deals) return <p>Deine Angebote werden geladen …</p>;
  const mine = deals.mine.filter((o) => o.kind !== 'market'), open = mine.filter((o) => o.state === 'open'), past = mine.filter((o) => o.state === 'done');
  const answer = async (o: Offer, yes: boolean) => { setBusy(true); if (await deal(yes ? 'deal:accept' : 'deal:decline', o.id)) { if (yes) { sfx(o.kind === 'gift' ? 'heart' : 'coin'); toast(`${o.kind === 'gift' ? 'Ausgepackt' : 'Getauscht'}: ${[...goodsList(o.give).map(([i, n]) => `${n} ${itemName(i)}`), ...(o.giveCoins ? [`${num(o.giveCoins)} Münzen`] : [])].join(', ') || 'erledigt'}`, { icon: o.kind === 'gift' ? 'gift' : 'trade' }); } } setBusy(false); };
  const card = (o: Offer, head: ReactNode, end: ReactNode) => <li key={o.id} className="deal"><div className="row between">{head}</div>{o.kind === 'gift' ? <><Bundle goods={o.give} coins={0} />{o.note && <p className="notecard">„{o.note}“</p>}</> : <div className="swap"><Bundle goods={o.give} coins={o.giveCoins} /><Icon n="trade" /><Bundle goods={o.want} coins={o.wantCoins} /></div>}<div className="row end">{end}</div></li>;
  return (
    <>
      <h3>Für dich</h3>
      {deals.incoming.length ? <ul className="offers">{deals.incoming.map((o) => card(o, <><b className="row tight"><i className="mug tiny"><AvatarView avatar={o.from.avatar} crop="face" scale={0.5} /></i>{o.from.name} {o.kind === 'gift' ? 'schenkt dir' : 'gibt dir'}</b><small>noch {realDuration(o.until - t)}</small></>, <><Btn disabled={busy} onClick={() => void answer(o, false)}>Ablehnen</Btn><Btn color="green" disabled={busy} onClick={() => void answer(o, true)}>{o.kind === 'gift' ? 'Auspacken' : 'Tauschen'}</Btn></>))}</ul> : <p className="empty">Gerade wartet nichts auf dich.</p>}
      <h3>Von dir</h3>
      {open.length ? <ul className="offers">{open.map((o) => card(o, <><b>{o.kind === 'gift' ? 'Geschenk für' : 'Tausch mit'} {o.to?.name}</b><small>{o.until > t ? `noch ${realDuration(o.until - t)}` : 'abgelaufen'}</small></>, <Btn disabled={busy} onClick={() => void deal('deal:cancel', o.id)}>Zurücknehmen</Btn>))}</ul> : <p className="empty">Keine offenen Angebote.</p>}
      {friends.length > 0 ? <><h3>Neuer Tausch oder Geschenk</h3><ul className="offers">{friends.map((f) => <li key={f.id}><i className="mug"><AvatarView avatar={f.avatar} crop="head" /></i><div><b>{f.name}</b></div><Btn title={`Mit ${f.name} tauschen`} onClick={() => set({ barter: { id: f.id, name: f.name, kind: 'trade' } })}><Icon n="trade" /></Btn><Btn title={`${f.name} etwas schenken`} onClick={() => set({ barter: { id: f.id, name: f.name, kind: 'gift' } })}><Icon n="gift" /></Btn></li>)}</ul></> : <p>Tauschen und schenken kannst du mit Freunden.</p>}
      {past.length > 0 && <><h3>Zuletzt</h3><ul className="lines">{past.map((o) => <li key={o.id}><Icon n={o.kind === 'gift' ? 'gift' : 'trade'} /><b>{o.kind === 'gift' ? 'Geschenk an' : 'Tausch mit'} {o.to?.name}</b><span>{ago(t - (o.doneAt ?? t))}</span></li>)}</ul></>}
    </>
  );
}
/** Bis zu vier Waren mit Menge auswählen. */
function Pick({ value, on, items, limit }: { value: Goods; on: (g: Goods) => void; items: readonly ItemId[]; limit: (i: ItemId) => number }) {
  const list = goodsList(value), drop = (i: ItemId) => { const { [i]: _, ...rest } = value; on(rest); };
  return <><ul className="picked">{list.map(([i, n]) => <li key={i}><Icon n={i} /><b>{itemName(i)}</b><Count v={n} min={1} max={limit(i)} label={itemName(i)} on={(q) => on({ ...value, [i]: q })} /><button type="button" className="x" aria-label={`${itemName(i)} entfernen`} onClick={() => drop(i)}><Icon n="close" /></button></li>)}</ul>
    {list.length < 4 && <div className="filter wrap">{items.filter((i) => !value[i]).map((i) => <button key={i} type="button" className="slot" title={itemName(i)} aria-label={`${itemName(i)} hinzufügen`} onClick={() => { sfx('click'); on({ ...value, [i]: 1 }); }}><Icon n={i} s={48} /></button>)}</div>}</>;
}
/** Tausch vorschlagen oder ein Geschenk packen. */
export function Barter({ id, name, kind }: { id: string; name: string; kind: 'trade' | 'gift' }) {
  const s = useStore((e) => e.state!), [give, setGive] = useState<Goods>({}), [want, setWant] = useState<Goods>({}), [giveCoins, setGiveCoins] = useState(0), [wantCoins, setWantCoins] = useState(0), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  const close = () => set({ barter: null }), gift = kind === 'gift', own = ITEM_IDS.filter((i) => s.inventory[i] > 0), full = (g: Goods) => goodsList(g).every(([, n]) => n > 0), has = (g: Goods) => goodsList(g).length > 0;
  const ready = full(give) && full(want) && (gift ? has(give) : (has(give) || giveCoins > 0) && (has(want) || wantCoins > 0) && (has(give) || has(want)));
  const send = async () => { setBusy(true); const ok = gift ? await deal('deal:gift', { to: id, give, note }) : await deal('deal:trade', { to: id, give, giveCoins, want, wantCoins }); setBusy(false); if (ok) { sfx(gift ? 'heart' : 'place'); toast(gift ? `Dein Geschenk für ${name} ist unterwegs.` : `Dein Vorschlag ist bei ${name}.`, { icon: gift ? 'gift' : 'trade' }); close(); } };
  return (
    <Window title={gift ? `Geschenk für ${name}` : `Tausch mit ${name}`} icon={gift ? 'gift' : 'trade'} onClose={close}>
      <div className="barter">
        <h3>{gift ? 'In das Päckchen kommt' : 'Du gibst'}</h3>
        {own.length || !gift ? <Pick value={give} on={setGive} items={own} limit={(i) => Math.min(MAX_STACK, s.inventory[i] ?? 0)} /> : <p className="empty">Dein Lager ist leer. Ernte erst etwas.</p>}
        {!gift && <div className="set"><span className="row tight"><Icon n="coin" />Münzen dazu</span><Count v={giveCoins} min={0} max={Math.min(MAX_COINS, s.player.coins)} step={10} label="Münzen, die du gibst" on={setGiveCoins} /></div>}
        {!gift && <><h3>Du möchtest</h3><Pick value={want} on={setWant} items={ITEM_IDS} limit={() => MAX_STACK} /><div className="set"><span className="row tight"><Icon n="coin" />Münzen</span><Count v={wantCoins} min={0} max={MAX_COINS} step={10} label="Münzen, die du möchtest" on={setWantCoins} /></div></>}
        {gift && <label className="fieldline">Ein paar Worte dazu<input value={note} maxLength={80} autoComplete="off" onChange={(e) => setNote(e.target.value)} /></label>}
        <p><small>{gift ? `Du kannst am Tag ${GIFTS_PER_DAY} Geschenke machen.` : 'Was du gibst, wird zurückgelegt, bis eine Antwort kommt.'} Nach zwei Tagen läuft {gift ? 'das Geschenk' : 'der Vorschlag'} ab und du holst alles zurück.</small></p>
      </div>
      <div className="row end"><Btn onClick={close}>Abbrechen</Btn><Btn color="green" disabled={busy || !ready} onClick={() => void send()}>{gift ? 'Verschicken' : 'Vorschlagen'}</Btn></div>
    </Window>
  );
}
