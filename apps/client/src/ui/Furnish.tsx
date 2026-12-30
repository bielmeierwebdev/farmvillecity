import { useEffect } from 'react';
import { canTurn, furnName } from '@fc/content';
import type { SaveState } from '@fc/rules';
import { stage } from '../game/stage';
import { useUi } from '../state/ui';
import { Pic } from './Pic';

/** Leiste beim Einrichten: ausgewähltes Möbel, Lager und Fertig */
export function Furnish({ s }: { s: SaveState }) {
  const f = useUi((u) => u.furnish), w = stage.scene, store = s.farm.home.store; useEffect(() => { w?.recenter(); }, [w, store.length]); if (!f || !w) return null;
  const kinds = [...new Set(store)].map((a) => ({ a, n: store.filter((q) => q === a).length, k: store.indexOf(a) })).sort((a, b) => furnName(a.a).localeCompare(furnName(b.a), 'de'));
  return (
    <section className="panel furnish" aria-label="Einrichten">
      <div className="furnish-top"><p aria-live="polite">{f.art ? <><b>{furnName(f.art)}:</b> <span className={f.bad ? 'bad' : ''}>{f.bad ?? (f.stored ? 'tippe auf den Platz, an den es soll.' : 'ziehen oder den neuen Platz antippen.')}</span></> : 'Tippe ein Möbelstück an und zieh es an seinen neuen Platz.'}</p>
        <div className="row">
          {f.art && f.stored && <button type="button" className="button" disabled={!!f.bad} onClick={() => void w.furnisher.commit()}>Aufstellen</button>}
          {f.art && canTurn(f.art) && <button type="button" className="button quiet" onClick={() => w.furnisher.turn()}>Drehen</button>}
          {f.art && <button type="button" className="button quiet" onClick={() => void w.furnisher.store()}>{f.stored ? 'Zurücklegen' : 'Einlagern'}</button>}
          <button type="button" className={f.art ? 'button quiet' : 'button'} onClick={() => w.furnisher.stop()}>Fertig</button>
        </div></div>
      {kinds.length > 0 ? <ul className="furnish-store" aria-label="Möbellager">{kinds.map(({ a, n, k }) => <li key={a}><button type="button" className="slot" aria-pressed={f.stored && f.k === k} title={furnName(a)} aria-label={`${furnName(a)} aufstellen${n > 1 ? `, ${n} im Lager` : ''}`} onClick={() => w.furnisher.take(k)}><Pic id={`m-${a}`} sheet="raeume" fit={48} />{n > 1 && <b className="count">{n}</b>}</button></li>)}</ul> : <p className="sub">Dein Möbellager ist leer.</p>}
    </section>
  );
}
