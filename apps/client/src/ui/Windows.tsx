import { useState } from 'react';
import { COMPOST_PRICE, valueOf, isWare, waresIn, FRUIT_TREES, saplingPrice, SEEDLINGS, BAG_NAMES, BAG_PRICES, BAG_ROOM, KEEPSAKES, CROP_IDS, CROPS, FEED_PRICE, GOODS, itemDef, itemName, SEASON_NAMES, seedId, stored } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { MAX_ZOOM, set, setSettings, useStore } from '../store';
import { AccountBox, PrivacyBox, RestartBox } from './Account';
import { Btn, Icon, Window } from './bits';
import { num } from './format';

const FRUIT_SEEDS = ['sapling_cherry', 'sapling_plum', 'sapling_apple'] as const;
export function Shop({ onClose }: { onClose: () => void }) {
  const tab = useStore((s) => s.shopTab), p = useStore((s) => s.state!.player), inv = useStore((s) => s.state!.inventory), [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<boolean>) => { setBusy(true); if (await f()) sfx('coin'); setBusy(false); };
  return (
    <Window title="Hofladen" icon="shop" onClose={onClose}>
      <div className="tabs"><button type="button" className={tab === 'seeds' ? 'on' : ''} onClick={() => set({ shopTab: 'seeds' })}>Einkaufen</button><button type="button" className={tab === 'sell' ? 'on' : ''} onClick={() => set({ shopTab: 'sell' })}>Verkaufen</button><span className="purse"><Icon n="coin" />{num(p.coins)}</span></div>
      {tab === 'seeds' ? <ul className="list">{BAG_PRICES[p.store] && <li><Icon n="storage" s={48} /><div><b>{BAG_NAMES[p.store + 1]}</b><p>{BAG_ROOM[p.store + 1]} Fächer statt {BAG_ROOM[p.store]}. Mit extra breiten Riemen.</p><small>Gerade belegt: {stored(inv)} von {BAG_ROOM[p.store]}</small></div><span className="buy"><Btn color="green" disabled={busy || p.coins < BAG_PRICES[p.store]} onClick={() => run(() => act({ type: 'upgradeStore' }))}>{num(BAG_PRICES[p.store])}<Icon n="coin" /></Btn></span></li>}{CROP_IDS.map((c) => {
        const d = CROPS[c];
        return <li key={c}><Icon n={seedId(c)} s={48} /><div><b>{d.name}</b><p>{d.text}</p><small>{d.seasons.map((e) => SEASON_NAMES[e]).join(' und ')}, {d.days} Nächte{d.again ? `, trägt danach alle ${d.again} Tage` : ''}. {d.yield} Stück je Pflanze, Verkauf je {d.sellPrice}. Du hast {inv[seedId(c)] ?? 0} Samen.</small></div>
          {<span className="buy">{[1, 5, 10].map((q) => <Btn key={q} color="green" disabled={busy || p.coins < q * d.seedPrice} title={`${q} Samen kaufen`} onClick={() => run(() => act({ type: 'buySeed', crop: c, qty: q }))}>{q} für {q * d.seedPrice}<Icon n="coin" /></Btn>)}</span>}</li>;
      })}<li><Icon n="feed" s={48} /><div><b>Futter</b><p>{GOODS.feed.text}</p><small>In der Windmühle stellst du es günstiger selbst her. Du hast {inv.feed ?? 0}.</small></div><span className="buy">{[5, 20].map((q) => <Btn key={q} color="green" disabled={busy || p.coins < q * FEED_PRICE} title={`${q} Futter kaufen`} onClick={() => run(() => act({ type: 'buyFeed', qty: q }))}>{q} für {q * FEED_PRICE}<Icon n="coin" /></Btn>)}</span></li><li><Icon n="compost" s={48} /><div><b>{GOODS.compost.name}</b><p>{GOODS.compost.text}</p><small>Im Rucksack unter „Werkeln“ mischst du ihn auch selbst. Du hast {inv.compost ?? 0}.</small></div><span className="buy">{[1, 5].map((q) => <Btn key={q} color="green" disabled={busy || p.coins < q * COMPOST_PRICE} onClick={() => run(() => act({ type: 'buyCompost', qty: q }))}>{q} für {q * COMPOST_PRICE}<Icon n="coin" /></Btn>)}</span></li>{FRUIT_SEEDS.map((t) => <li key={t}><Icon n={t} s={48} /><div><b>{itemDef(t).name}</b><p>{itemDef(t).text}</p><small>Braucht {SEEDLINGS[t].days} Nächte und trägt danach jedes Jahr im {SEASON_NAMES[FRUIT_TREES[SEEDLINGS[t].grows]!.season]}. Du hast {inv[t] ?? 0}.</small></div><span className="buy"><Btn color="green" disabled={busy || p.coins < saplingPrice(t)} onClick={() => run(() => act({ type: 'buySapling', seed: t }))}>{num(saplingPrice(t))}<Icon n="coin" /></Btn></span></li>)}<li><Icon n="bouquet" s={48} /><div><b>{KEEPSAKES.bouquet.name}</b><p>{KEEPSAKES.bouquet.text}</p><small>Aus 5 Sonnenblumen, du hast {inv.sunflower ?? 0}.{(inv.bouquet ?? 0) > 0 && ' Ein Strauß steckt schon in deiner Tasche.'}</small></div><span className="buy"><Btn color="green" disabled={busy || (inv.bouquet ?? 0) > 0 || p.coins < KEEPSAKES.bouquet.coins || (inv.sunflower ?? 0) < 5} onClick={() => run(() => act({ type: 'keepsake', kind: 'bouquet' }))}>Binden für {KEEPSAKES.bouquet.coins}<Icon n="coin" /></Btn></span></li></ul> : <SellBox busy={busy} run={run} />}
    </Window>
  );
}
export function Settings({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.settings);
  return (
    <Window title="Einstellungen" icon="settings" onClose={onClose}>
      <label className="set">Lautstärke<input type="range" min={0} max={1} step={0.1} value={s.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} onPointerUp={() => sfx('coin')} /></label>
      <label className="set">Musik<input type="range" min={0} max={1} step={0.1} value={s.music} onChange={(e) => setSettings({ music: Number(e.target.value) })} /></label>
      <div className="set">Vergrößerung<span className="stepper"><Btn title="Kleiner" disabled={s.zoom <= 1} onClick={() => setSettings({ zoom: s.zoom - 0.5 })}>−</Btn><em>{Math.round(s.zoom * 100)} %</em><Btn title="Größer" disabled={s.zoom >= MAX_ZOOM} onClick={() => setSettings({ zoom: s.zoom + 0.5 })}>+</Btn></span></div>
      <label className="set">Raster anzeigen<input type="checkbox" checked={s.grid} onChange={(e) => setSettings({ grid: e.target.checked })} /></label>
      <label className="set">Angeln mit ruhiger Hand (ohne Geschick, dafür keine perfekten Fänge)<input type="checkbox" checked={!!s.easyFish} onChange={(e) => setSettings({ easyFish: e.target.checked })} /></label>
      <AccountBox />
      <PrivacyBox />
      <RestartBox />
      <h3>Steuerung</h3>
      <p>Tippen oder klicken: hingehen und Werkzeug benutzen. Über Felder ziehen: mehrere nacheinander bearbeiten. Auf freier Fläche ziehen: Kamera bewegen. Mausrad oder zwei Finger: zoomen.</p>
      <p>Tastatur: WASD oder Pfeile laufen, E oder Leertaste Werkzeug, 1 bis 7 Werkzeugwahl, Q winken, R drehen, Enter chatten.</p>
    </Window>
  );
}
/** Verkaufskiste: Bis zum Schlafengehen lässt sich alles wieder herausnehmen. */
function SellBox({ busy, run }: { busy: boolean; run: (f: () => Promise<boolean>) => Promise<void> }) {
  const inv = useStore((s) => s.state!.inventory), bin = useStore((s) => s.state!.player.life.bin), goods = waresIn(inv), inside = Object.entries(bin).filter(([i, n]) => isWare(i) && n > 0);
  return <>
    <h3>In der Verkaufskiste</h3>
    {inside.length ? <><div className="grid">{inside.map(([i, n]) => <button key={i} type="button" className="slot" disabled={busy} title={`${itemName(i)} wieder herausnehmen`} aria-label={`${n} ${itemName(i)} herausnehmen`} onClick={() => void run(() => act({ type: 'unsell', item: i }))}><Icon n={i} s={48} /><i className="qty">{n}</i></button>)}</div><p>Finn holt die Kiste heute Nacht ab. Morgen früh hast du <b>{num(inside.reduce((n, [i, q]) => n + valueOf(i) * q, 0))} Münzen</b> mehr.</p></> : <p className="empty">Noch leer. Was du hineinlegst, holt Finn heute Nacht ab, bezahlt wird beim Aufwachen.</p>}
    <h3>In deinem Rucksack</h3>
    {goods.length ? <ul className="list">{goods.map((c) => { const each = valueOf(c), n = inv[c]; return <li key={c}><Icon n={c} s={48} /><div><b>{itemName(c)}</b><p>{n} Stück, je {each} Münzen</p></div><span className="buy"><Btn disabled={busy} onClick={() => void run(() => act({ type: 'sell', item: c, qty: 1 }))}>1 hinein</Btn>{n > 1 && <Btn color="green" disabled={busy} onClick={() => void run(() => act({ type: 'sell', item: c, qty: Math.min(999, n) }))}>Alle hinein, {num(Math.min(999, n) * each)}<Icon n="coin" /></Btn>}</span></li>; })}</ul> : <p className="empty">Du hast nichts zu verkaufen. Ernte reife Pflanzen, geh angeln oder versorge deine Tiere.</p>}
  </>;
}
