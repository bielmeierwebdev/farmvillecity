import { useState } from 'react';
import { dayIndexOf, dayStart, GNOME_ALL, GNOME_FIND, GNOME_IDS, gnomeDef, gnomePlace, type GnomeId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { atHome, set, toast, useStore } from '../store';
import { Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { duration } from './format';

/** Um Hilfe bitten, einmal je Spieltag und nur auf der eigenen Farm. */
function Ask({ id }: { id: GnomeId }) {
  const last = useStore((s) => s.state!.player.life.gnomes[id]), home = useStore(atHome), t = useNow(1000), day = dayIndexOf(t), d = gnomeDef(id), [busy, setBusy] = useState(false);
  if (last === day) return <small className="fine">Ruht sich aus, wieder bereit in {duration(dayStart(day + 1) - t).replace(/\.$/, '')}.</small>;
  if (!home) return <small className="fine">Hilft dir, wenn du auf deiner Farm bist.</small>;
  return <Btn color="green" disabled={busy} onClick={async () => { setBusy(true); if (await act({ type: 'gnomeHelp', id })) { sfx(d.job === 'water' ? 'water' : d.job === 'harvest' ? 'harvest' : d.job === 'brush' ? 'heart' : 'coin'); emit('mood', { face: 'laugh', ms: 2500 }); toast(`${d.name}: „${d.thanks}“`, { icon: 'gnome' }); } setBusy(false); }}>Um Hilfe bitten</Btn>;
}
/** Kennenlernen und später: was dieser Wichtel kann. */
export function GnomeWindow({ onClose }: { onClose: () => void }) {
  const g = useStore((s) => s.gnome), mine = useStore((s) => s.state!.player.life.gnomes); if (!g) return null;
  const d = gnomeDef(g.id), n = Object.keys(mine).length;
  return (
    <Window title={g.fresh ? `Gefunden: ${d.name}!` : d.name} icon="gnome" onClose={onClose}>
      <div className="site gnome"><WorldSprite frame={`gnome.${g.id}.stand.1`} size={120} big /></div>
      {g.fresh ? <><p>„{d.hello}“</p><p><b>{d.name} zieht auf deine Farm.</b> {d.skill}, einmal an jedem Spieltag.</p>
        <p className="reward"><span><Icon n="coin" alt="Münzen" />{GNOME_FIND.coins}</span><span><Icon n="gem" alt="Sonnentaler" />{GNOME_FIND.gems}</span><span><Icon n="xp" alt="Erfahrung" />{GNOME_FIND.xp}</span></p>
        {n === GNOME_IDS.length && <p><b>Das waren alle acht!</b> Dafür gibt es noch {GNOME_ALL.coins} Münzen und {GNOME_ALL.gems} Sonnentaler.</p>}
        <div className="row"><Btn color="green" onClick={onClose}>Willkommen, {d.name}!</Btn><Btn onClick={() => { onClose(); set({ phone: 'gnomes' }); }}>Zum Wichtelbuch</Btn></div></>
        : <><p>{d.text}</p><p><b>{d.skill}.</b></p><div className="row"><Ask id={g.id} /><Btn onClick={() => { onClose(); set({ phone: 'gnomes' }); }}>Wichtelbuch</Btn></div></>}
    </Window>
  );
}
/** Wichtelbuch: gefundene Wichtel und Hinweise auf die übrigen. */
export function GnomeBook() {
  const mine = useStore((s) => s.state!.player.life.gnomes), n = Object.keys(mine).length;
  return <><p><b>{n} von {GNOME_IDS.length} Wichteln gefunden.</b> {n < GNOME_IDS.length ? 'Sie verstecken sich hinter Büschen, Bäumen und Kisten, jeden Spieltag woanders. Achte auf wackelnde Mützen und leises Kichern.' : 'Alle wohnen jetzt bei dir auf der Farm.'}</p>
    <ul className="gnomes">{GNOME_IDS.map((id) => { const d = gnomeDef(id), has = mine[id] !== undefined; return <li key={id} className={has ? '' : 'missing'}><i><WorldSprite frame={`gnome.${id}.stand.1`} size={80} big /></i><div><b>{has ? d.name : gnomePlace(id)}</b><small>{has ? d.skill : d.hint}</small>{has && <Ask id={id} />}</div></li>; })}</ul>
    {n > 0 && <p className="fine">Im Baumenü unter „Deko“ gibt es ein Pilzhaus. Steht es auf deiner Farm, wohnen die Wichtel dort.</p>}</>;
}
