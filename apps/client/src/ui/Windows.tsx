import { useState } from 'react';
import { KEEPSAKES, CROP_IDS, CROPS, FEED_PRICE, GOODS, isCrop, isItem, ITEM_IDS, itemDef, itemName, levelOf, fieldLimit, seedId, STORE_MAX, stored, storePrice, storeRoom, type CropId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { set, setSettings, setTool, useStore } from '../store';
import { AccountBox, PrivacyBox } from './Account';
import { Bar, Btn, Icon, Window } from './bits';
import { num } from './format';

export function Shop({ onClose }: { onClose: () => void }) {
  const tab = useStore((s) => s.shopTab), p = useStore((s) => s.state!.player), inv = useStore((s) => s.state!.inventory), l = levelOf(p.xp), [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<boolean>) => { setBusy(true); if (await f()) sfx('coin'); setBusy(false); };
  const goods = ITEM_IDS.filter((c) => inv[c] > 0);
  return (
    <Window title="Hofladen" icon="shop" onClose={onClose}>
      <div className="tabs"><button type="button" className={tab === 'seeds' ? 'on' : ''} onClick={() => set({ shopTab: 'seeds' })}>Einkaufen</button><button type="button" className={tab === 'sell' ? 'on' : ''} onClick={() => set({ shopTab: 'sell' })}>Verkaufen</button><span className="purse"><Icon n="coin" />{num(p.coins)}</span></div>
      {tab === 'seeds' ? <ul className="list">{CROP_IDS.map((c) => {
        const d = CROPS[c], locked = l < d.level;
        return <li key={c} className={locked ? 'locked' : ''}><Icon n={seedId(c)} s={48} /><div><b>{d.name}</b><p>{d.text}</p><small>{d.minutes} Min., {d.yield} Stück je Pflanze, Verkauf {d.sellPrice} je Stück. Du hast {inv[seedId(c)] ?? 0} Samen.</small></div>
          {locked ? <span className="need"><Icon n="lock" />Stufe {d.level}</span> : <span className="buy">{[1, 5, 10].map((q) => <Btn key={q} color="green" disabled={busy || p.coins < q * d.seedPrice} title={`${q} Samen kaufen`} onClick={() => run(() => act({ type: 'buySeed', crop: c, qty: q }))}>{q} für {q * d.seedPrice}<Icon n="coin" /></Btn>)}</span>}</li>;
      })}<li><Icon n="feed" s={48} /><div><b>Futter</b><p>{GOODS.feed.text}</p><small>In der Windmühle stellst du es günstiger selbst her. Du hast {inv.feed ?? 0}.</small></div><span className="buy">{[5, 20].map((q) => <Btn key={q} color="green" disabled={busy || p.coins < q * FEED_PRICE} title={`${q} Futter kaufen`} onClick={() => run(() => act({ type: 'buyFeed', qty: q }))}>{q} für {q * FEED_PRICE}<Icon n="coin" /></Btn>)}</span></li><li><Icon n="bouquet" s={48} /><div><b>{KEEPSAKES.bouquet.name}</b><p>{KEEPSAKES.bouquet.text}</p><small>Aus 5 Sonnenblumen, du hast {inv.sunflower ?? 0}.{(inv.bouquet ?? 0) > 0 && ' Ein Strauß steckt schon in deiner Tasche.'}</small></div><span className="buy"><Btn color="green" disabled={busy || (inv.bouquet ?? 0) > 0 || p.coins < KEEPSAKES.bouquet.coins || (inv.sunflower ?? 0) < 5} onClick={() => run(() => act({ type: 'keepsake', kind: 'bouquet' }))}>Binden für {KEEPSAKES.bouquet.coins}<Icon n="coin" /></Btn></span></li></ul> : goods.length ? <ul className="list">{goods.map((c) => {
        const d = itemDef(c), n = inv[c];
        return <li key={c}><Icon n={c} s={48} /><div><b>{d.name}</b><p>{n} im Lager, {d.sellPrice} Münzen je Stück</p></div><span className="buy"><Btn disabled={busy} onClick={() => run(() => act({ type: 'sell', item: c, qty: 1 }))}>1 für {d.sellPrice}<Icon n="coin" /></Btn>{n > 1 && <Btn color="green" disabled={busy} onClick={() => run(() => act({ type: 'sell', item: c, qty: Math.min(999, n) }))}>Alle für {num(Math.min(999, n) * d.sellPrice)}<Icon n="coin" /></Btn>}</span></li>;
      })}</ul> : <p className="empty">Du hast noch nichts zu verkaufen. Ernte reife Pflanzen oder versorge deine Tiere.</p>}
    </Window>
  );
}
export function Storage({ onClose }: { onClose: () => void }) {
  const inv = useStore((s) => s.state!.inventory), plots = useStore((s) => Object.keys(s.state!.plots).length), objects = useStore((s) => s.state!.objects), p = useStore((s) => s.state!.player), l = levelOf(p.xp), [busy, setBusy] = useState(false), used = stored(inv), room = storeRoom(p.store), price = storePrice(p.store);
  const items = Object.entries(inv).filter(([, n]) => n > 0), seeds = items.filter(([i]) => i.startsWith('seed_')), crops = items.filter(([i]) => isCrop(i)), wares = items.filter(([i]) => isItem(i) && !isCrop(i)), toShop = () => set({ panel: 'shop', shopTab: 'sell' });
  const grid = (list: [string, number][], f: (i: string) => void) => <div className="grid">{list.map(([i, n]) => <button key={i} type="button" className="slot" title={itemName(i)} aria-label={`${itemName(i)}, ${n} Stück`} onClick={() => { sfx('click'); f(i); }}><Icon n={i} s={48} /><i className="qty">{n}</i></button>)}</div>;
  return (
    <Window title="Lager" icon="storage" onClose={onClose}>
      <div className="room"><span><b>{num(used)} von {num(room)} Plätzen belegt</b><Bar v={used} max={room} color={used >= room ? '#e0635a' : used > room * 0.85 ? '#e8b24a' : '#7dbb4e'} label="Lagerplatz" /></span>{p.store < STORE_MAX ? <Btn color="green" disabled={busy || p.coins < price} title="Platz für 40 Stück mehr" onClick={async () => { setBusy(true); if (await act({ type: 'upgradeStore' })) sfx('place'); setBusy(false); }}>+40 für {num(price)}<Icon n="coin" /></Btn> : <small>Voll ausgebaut</small>}</div>
      <h3>Ernte</h3>{crops.length ? grid(crops, toShop) : <p className="empty">Noch keine Ernte eingelagert.</p>}
      <h3>Hof, Wald und See</h3>{wares.length ? grid(wares, toShop) : <p className="empty">Eier, Milch, Holz, Fische und alles, was Hof, Wald und See liefern, kommt hierher.</p>}
      {items.some(([i]) => i in KEEPSAKES) && <><h3>In deiner Tasche</h3>{grid(items.filter(([i]) => i in KEEPSAKES), () => undefined)}</>}
      <h3>Saatgut</h3>{seeds.length ? grid(seeds, (i) => { setTool('seeds'); set({ seed: i.slice(5) as CropId, panel: null }); }) : <p className="empty">Kein Saatgut. Im Hofladen gibt es Nachschub.</p>}
      <p><small>Felder: {plots} von {fieldLimit(l, objects)}. Tippe auf Saatgut, um es in die Hand zu nehmen. Es braucht keinen Lagerplatz.</small></p>
    </Window>
  );
}
export function Settings({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.settings);
  return (
    <Window title="Einstellungen" icon="settings" onClose={onClose}>
      <label className="set">Lautstärke<input type="range" min={0} max={1} step={0.1} value={s.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} onPointerUp={() => sfx('coin')} /></label>
      <div className="set">Vergrößerung<span className="stepper"><Btn title="Kleiner" disabled={s.zoom <= 1} onClick={() => setSettings({ zoom: s.zoom - 1 })}>−</Btn><em>{s.zoom}x</em><Btn title="Größer" disabled={s.zoom >= 4} onClick={() => setSettings({ zoom: s.zoom + 1 })}>+</Btn></span></div>
      <label className="set">Raster anzeigen<input type="checkbox" checked={s.grid} onChange={(e) => setSettings({ grid: e.target.checked })} /></label>
      <AccountBox />
      <PrivacyBox />
      <h3>Steuerung</h3>
      <p>Tippen oder klicken: hingehen und Werkzeug benutzen. Über Felder ziehen: mehrere nacheinander bearbeiten. Auf freier Fläche ziehen: Kamera bewegen. Mausrad oder zwei Finger: zoomen.</p>
      <p>Tastatur: WASD oder Pfeile laufen, E oder Leertaste Werkzeug, 1 bis 7 Werkzeugwahl, Q winken, R drehen, Enter chatten.</p>
    </Window>
  );
}
