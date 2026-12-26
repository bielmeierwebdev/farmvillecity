import { useEffect, useState } from 'react';
import { BOAT, FISH, FISH_IDS, itemName, met, tripAt, type BoatView } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { joinBoat, peek, setSail } from '../net/session';
import { set, useStore } from '../store';
import { Btn, Icon, useNow, Window } from './bits';
import { duration, num } from './format';

/** Fenster am Kutter: mieten, bei Freunden zusteigen oder wieder an Bord gehen. */
export function BoatWindow({ onClose }: { onClose: () => void }) {
  const t = useNow(1000), p = useStore((s) => s.state!.player), ben = useStore((s) => met(s.state!.bonds.ben)), trip = tripAt(p.life, t), [boats, setBoats] = useState<BoatView[] | null>(null), [busy, setBusy] = useState(false);
  useEffect(() => { const load = () => void peek('boat:list').then((b) => { if (b) setBoats(b); }); load(); const i = setInterval(load, 4000); return () => clearInterval(i); }, []);
  const go = async (run: () => Promise<boolean>) => { setBusy(true); if (await run()) { sfx('coin'); set({ panel: null }); } setBusy(false); };
  const others = (boats ?? []).filter((b) => b.until > t && b.id !== trip?.host);
  return (
    <Window title="Kutter „Möwe“" icon="boat" onClose={onClose}>
      <p>Auf dem offenen Meer beißt es schneller. {FISH_IDS.filter((f) => FISH[f].where.length === 1 && FISH[f].where[0] === 'sea').map(itemName).join(', ').replace(/, ([^,]*)$/, ' und $1')} gibt es nur dort.<span className="purse"><Icon n="coin" alt="Münzen" />{num(p.coins)}</span></p>
      <ul className="list">
        {trip ? <li><Icon n="boat" s={48} /><div><b>Deine Fahrt läuft noch</b><p>Sie dauert noch {duration(trip.until - t)} Ein kleines Beiboot bringt dich zurück an Bord.</p></div><span className="buy"><Btn color="green" disabled={busy} onClick={() => { set({ panel: null }); emit('travel', { to: 'sea' }); }}>An Bord gehen</Btn></span></li>
          : <li><Icon n="boat" s={48} /><div><b>Selbst hinausfahren</b><p>{ben ? `${BOAT.minutes} Minuten auf See. Bis zu ${BOAT.seats} Freunde können hier am Steg zusteigen.` : 'Der Kutter gehört Ben. Lern ihn zuerst im Dorf kennen.'}</p></div><span className="buy"><Btn color="green" disabled={busy || !ben || p.coins < BOAT.price} onClick={() => void go(setSail)}><Icon n="coin" />{BOAT.price} Ablegen</Btn></span></li>}
      </ul>
      <h3>Bei Freunden mitfahren</h3>
      {others.length ? <ul className="list">{others.map((b) => <li key={b.id}><Icon n="friends" s={48} /><div><b>{b.name}</b><p>{b.free ? `${b.free} ${b.free === 1 ? 'Platz' : 'Plätze'} frei, noch ${duration(b.until - t)}` : 'Hier ist kein Platz mehr oder die Fahrt endet gleich.'}</p></div><span className="buy"><Btn disabled={busy || !b.free || p.coins < BOAT.share || trip?.host === p.id} onClick={() => void go(() => joinBoat(b.id))}><Icon n="coin" />{BOAT.share} Mitfahren</Btn></span></li>)}</ul>
        : <p className="empty">{boats ? 'Gerade ist keiner deiner Freunde draußen.' : 'Ich halte Ausschau …'}</p>}
    </Window>
  );
}
/** Restzeit auf See, mit Rückweg. */
export function AtSea() {
  const t = useNow(500), sea = useStore((s) => s.area === 'sea'), life = useStore((s) => s.state!.player.life), trip = tripAt(life, t);
  return sea && <div className="visiting panel"><span><b>Auf hoher See</b><small>{trip ? `Noch ${duration(trip.until - t)}` : 'Der Kutter legt gleich an.'}</small></span><Btn color="green" onClick={() => emit('travel', { to: 'beach' })}><Icon n="boat" />Zum Strand</Btn></div>;
}
