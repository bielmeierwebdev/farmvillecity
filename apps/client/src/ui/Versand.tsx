import { useState } from 'react';
import { article, ARTICLES, arrivesAt, dayIndexOf, dealsOf, gameTime, isItem, MAX_EACH, MAX_LINES, MAX_ORDERS, ORDER_TABS, orderSum, priceOf, seedId, SHIPPING, objectDef, type Article, type Order, type OrderTab, type Shipping } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { atHome, set, toast, useStore } from '../store';
import { Bar, Btn, Icon, useNow, WorldSprite } from './bits';
import { duration, num, two } from './format';
import { frameFor } from './Hud';

/** Der Warenkorb bleibt gefüllt, auch wenn das Telefon zwischendurch in der Tasche steckt. */
let kept: Record<string, number> = {};
const Pic = ({ a, size = 56 }: { a: Article; size?: number }) => (a.kind ? <WorldSprite frame={a.tab === 'home' ? `${a.kind}.0${objectDef(a.kind).use === 'lamp' ? '.on0' : ''}` : frameFor(a.kind)} size={size} big /> : <Icon n={a.crop ? seedId(a.crop) : a.stock} s={48} />);
const title = (a: Article) => (a.crop ? `${a.name} (Saat)` : a.name);
const when = (at: number, t: number) => { const g = gameTime(at), d = dayIndexOf(at) - dayIndexOf(t); return `${d === 0 ? 'heute' : d === 1 ? 'morgen' : `am ${g.day}.`} um ${two(g.hour)}:${two(g.minute)} Uhr`; };
/** Talversand: aussuchen, bestellen und das Paket verfolgen. */
export function VersandApp() {
  const t = useNow(1000), day = dayIndexOf(t), coins = useStore((s) => s.state!.player.coins), orders = useStore((s) => s.state!.player.life.orders), home = useStore(atHome);
  const [cart, setCart] = useState(kept), [tab, setTab] = useState<OrderTab | 'deals'>('deals'), [view, setView] = useState<'shop' | 'cart' | 'orders'>('shop'), [ship, setShip] = useState<Shipping>('normal'), [busy, setBusy] = useState(false);
  const lines = Object.entries(cart), count = lines.reduce((n, [, q]) => n + q, 0), sum = orderSum(lines, day), total = sum + SHIPPING[ship], deals = dealsOf(day), here = orders.filter((o) => o.at <= t).length;
  const add = (id: string, n: number) => {
    const was = cart[id] ?? 0, q = Math.max(0, Math.min(MAX_EACH, was + n)), next = { ...cart, [id]: q }; if (!q) delete next[id];
    if (!was && q && lines.length >= MAX_LINES) { toast(`In ein Paket passen ${MAX_LINES} verschiedene Artikel.`, { bad: true }); sfx('bad'); return; }
    sfx('click'); kept = next; setCart(next);
  };
  const step = (a: Article) => { const n = cart[a.id] ?? 0; return n ? <span className="qtystep"><button type="button" aria-label={`Ein ${title(a)} weniger`} onClick={() => add(a.id, -1)}>-</button><b>{n}</b><button type="button" aria-label={`Ein ${title(a)} mehr`} onClick={() => add(a.id, 1)}>+</button>{(a.tab === 'seeds' || a.tab === 'goods') && <button type="button" aria-label={`Zehn ${title(a)} mehr`} onClick={() => add(a.id, 10)}>+10</button>}</span> : null; };
  const buy = async () => { setBusy(true); const ok = await act({ type: 'order', lines, ship }); setBusy(false); if (!ok) return; sfx('coin'); kept = {}; setCart({}); setView('orders'); toast('Bestellung abgeschickt.', { icon: 'parcel' }); };
  const track = (o: Order) => { const left = o.at - t, names = o.lines.map(([i, q]) => `${q}x ${title(article(i)!)}`).join(', '); return <li key={o.id}><Icon n="parcel" s={48} /><div><b>{left <= 0 ? 'Steht vor deiner Haustür' : `Kommt ${when(o.at, t)}`}</b><small>{names}</small><Bar v={Math.min(o.at - o.from, t - o.from)} max={o.at - o.from} color={left <= 0 ? '#7dbb4e' : '#f0a04a'} label="Lieferung" />{left > 0 && <small>Noch {duration(left)}</small>}</div></li>; };
  const list = tab === 'deals' ? deals.map((d) => article(d)!) : ARTICLES.filter((a) => a.tab === tab);
  return (
    <div className="versand">
      <div className="seg"><button type="button" className={view === 'shop' ? 'on' : ''} onClick={() => { sfx('click'); setView('shop'); }}>Stöbern</button><button type="button" className={view === 'cart' ? 'on' : ''} onClick={() => { sfx('click'); setView('cart'); }}>Korb{count > 0 && <u className="badge">{count}</u>}</button><button type="button" className={view === 'orders' ? 'on' : ''} onClick={() => { sfx('click'); setView('orders'); }}>Pakete{here > 0 && <u className="badge">{here}</u>}</button></div>
      {view === 'shop' && <>
        <div className="chips">{([['deals', 'Angebote'], ...ORDER_TABS] as [typeof tab, string][]).map(([k, l]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { sfx('click'); setTab(k); }}>{l}</button>)}</div>
        {tab === 'deals' && <p>Heute ein Fünftel günstiger, morgen gibt es andere.</p>}
        <div className="wares">{list.map((a) => { const cut = deals.includes(a.id); return <article key={a.id}>{cut && <em>-20 %</em>}<div className="pic"><Pic a={a} /></div><b>{title(a)}</b><span className="price"><Icon n="coin" alt="Münzen" />{num(priceOf(a, day))}{cut && <s>{num(a.price)}</s>}</span>{step(a) ?? <button type="button" className="put" aria-label={`${title(a)} in den Korb`} onClick={() => add(a.id, 1)}>In den Korb</button>}</article>; })}</div>
      </>}
      {view === 'cart' && (lines.length ? <>
        <ul className="basket">{lines.map(([id, q]) => { const a = article(id)!; return <li key={id}><Pic a={a} size={48} /><div><b>{title(a)}</b><small>{num(priceOf(a, day) * q)} Münzen</small></div>{step(a)}</li>; })}</ul>
        <h3>Lieferung</h3>
        <div className="ways">{([['normal', 'Finns Morgenrunde'], ['express', 'Eilbote']] as [Shipping, string][]).map(([k, l]) => <button key={k} type="button" className={ship === k ? 'on' : ''} aria-pressed={ship === k} onClick={() => { sfx('click'); setShip(k); }}><b>{l}</b><small>{when(arrivesAt(t, k), t)}</small><span className="price"><Icon n="coin" />{SHIPPING[k]}</span></button>)}</div>
        <p className="total"><span>Waren {num(sum)}, Versand {SHIPPING[ship]}</span><b className="price"><Icon n="coin" alt="Münzen" />{num(total)}</b></p>
        <Btn color="green" className="big wide" disabled={busy || coins < total || orders.length >= MAX_ORDERS} onClick={() => void buy()}>Jetzt bestellen</Btn>
        {coins < total ? <p className="err">Dir fehlen {num(total - coins)} Münzen.</p> : orders.length >= MAX_ORDERS && <p className="err">Mehr als {MAX_ORDERS} Bestellungen auf einmal schafft Finn nicht.</p>}
        {lines.some(([id]) => isItem(article(id)!.stock)) && <small>Vorräte brauchen beim Auspacken Platz im Lager.</small>}
      </> : <div className="void"><Icon n="basket" s={72} /><p>Dein Korb ist noch leer.</p><Btn color="green" onClick={() => setView('shop')}>Stöbern</Btn></div>)}
      {view === 'orders' && (orders.length ? <><ul className="basket ways2">{[...orders].sort((a, b) => a.at - b.at).map(track)}</ul>{here > 0 && <Btn color="green" className="big wide" onClick={() => { set({ phone: null }); emit('parcel'); }}>{home ? 'Auspacken' : 'Nach Hause und auspacken'}</Btn>}</> : <div className="void"><Icon n="parcel" s={72} /><p>Gerade ist nichts unterwegs. Was du bestellst, stellt Finn dir vor die Haustür.</p></div>)}
      {view === 'shop' && count > 0 && <button type="button" className="checkout" onClick={() => { sfx('click'); setView('cart'); }}><Icon n="basket" /><span>{count} im Korb</span><b className="price"><Icon n="coin" />{num(sum)}</b></button>}
    </div>
  );
}
