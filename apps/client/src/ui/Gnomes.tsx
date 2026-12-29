import { useEffect, useState } from 'react';
import { HELPER_IDS, dayIndexOf, EARNED_IDS, ELF_MILES, elfHow, elfProgress, GNOME_FIND, GNOME_IDS, gnomeDef, gnomePlace, HIDDEN_IDS, nextElf, type GnomeId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { atHome, get, set, toast, useStore } from '../store';
import { Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { num } from './format';

const frame = (id: GnomeId) => `gnome.${gnomeDef(id).look}.stand.1`;
/** Lässt Elfen einziehen, sobald man sie sich verdient hat: eine nach der anderen und nie mitten in etwas anderem. */
export function ElfWatch() {
  useEffect(() => {
    let busy = false;
    const t = setInterval(async () => {
      const g = get(); if (busy || !g.state || g.scene || g.talk || g.intro || g.panel || g.phone || g.sleep || g.fishing || g.visit) return;
      const id = nextElf(g.state); if (!id) return; busy = true;
      if (await act({ type: 'gnome', id })) { const d = gnomeDef(id), n = Object.keys(get().state!.player.life.gnomes).length; sfx('giggle'); toast(`${d.name} zieht bei dir ein! „${d.hello}“ (${n} von ${GNOME_IDS.length})`, { icon: 'gnome' }); const m = ELF_MILES.find((e) => e.at === n); if (m) { sfx('level'); toast(mile(m), { icon: 'star' }); } }
      busy = false;
    }, 6000);
    return () => clearInterval(t);
  }, []);
  return null;
}
const mile = (m: (typeof ELF_MILES)[number]) => `${m.at} Elfen! Zum Dank: ${num(m.coins)} Münzen, ${m.gems} Sonnentaler${m.vigor ? ` und ${m.vigor} Ausdauer für immer` : ''}.`;
/** Um Hilfe bitten, einmal je Spieltag und nur auf der eigenen Farm. */
function Ask({ id }: { id: GnomeId }) {
  const last = useStore((s) => s.state!.player.life.gnomes[id]), home = useStore(atHome), t = useNow(1000), day = dayIndexOf(t), d = gnomeDef(id), [busy, setBusy] = useState(false);
  if (last === day) return <small className="fine">Hat dir heute geholfen und ist noch auf der Farm unterwegs.</small>;
  if (!home) return <small className="fine">Hilft dir, wenn du auf deiner Farm bist.</small>;
  return <Btn color="green" disabled={busy} onClick={async () => { setBusy(true); if (await act({ type: 'gnomeHelp', id })) { sfx(d.job === 'water' ? 'water' : d.job === 'harvest' ? 'harvest' : d.job === 'brush' ? 'heart' : 'coin'); emit('mood', { face: 'laugh', ms: 2500 }); toast(`${d.name}: „${d.thanks}“`, { icon: 'gnome' }); } setBusy(false); }}>Um Hilfe bitten</Btn>;
}
/** Elfenhaus: Hier wohnen alle, und hier bittet man jemanden für heute um Hilfe. */
export function ElfHouse({ onClose }: { onClose: () => void }) {
  const mine = useStore((s) => s.state!.player.life.gnomes), n = Object.keys(mine).length, here = HELPER_IDS.filter((id) => mine[id] !== undefined), left = HELPER_IDS.length - here.length;
  return <Window title="Elfenhaus" icon="gnome" onClose={onClose}>
    <p><b>{n === 1 ? 'Eine Elfe wohnt' : `${n || 'Noch keine'} Elfen wohnen`} bei dir.</b> {here.length ? 'Wen möchtest du heute um Hilfe bitten? Wer hilft, kommt heraus und bleibt bis Mitternacht auf der Farm.' : 'Sobald du eine Elfe findest, die mit anpackt, kannst du sie hier um Hilfe bitten.'}</p>
    <ul className="gnomes">{here.map((id) => <li key={id}><i><WorldSprite frame={frame(id)} size={64} big /></i><div><b>{gnomeDef(id).name}</b><small>{gnomeDef(id).skill}</small><Ask id={id} /></div></li>)}</ul>
    {left > 0 && <p className="fine">{left === 1 ? 'Eine Helferin oder ein Helfer versteckt' : `${left} weitere, die helfen können, verstecken`} sich noch im Tal. Wo du suchen musst, steht im Elfenbuch.</p>}
    <div className="row"><Btn onClick={() => { onClose(); set({ phone: 'gnomes' }); }}>Zum Elfenbuch</Btn></div>
  </Window>;
}
/** Kennenlernen und später: was diese Elfe kann oder zu sagen hat. */
export function GnomeWindow({ onClose }: { onClose: () => void }) {
  const g = useStore((s) => s.gnome), mine = useStore((s) => s.state!.player.life.gnomes); if (!g) return null;
  const d = gnomeDef(g.id), n = Object.keys(mine).length, m = ELF_MILES.find((e) => e.at === n);
  return (
    <Window title={g.fresh ? `Gefunden: ${d.name}!` : d.name} icon="gnome" onClose={onClose}>
      <div className="site gnome"><WorldSprite frame={frame(g.id)} size={120} big /></div>
      {g.fresh ? <><p>„{d.hello}“</p><p><b>{d.name} wohnt jetzt bei dir.</b> {d.skill ? `${d.skill}, wenn du am Elfenhaus oder im Elfenbuch um Hilfe bittest. Einmal an jedem Spieltag.` : `Das ist Elfe Nummer ${n} von ${GNOME_IDS.length}.`}</p>
        <p className="reward"><span><Icon n="coin" alt="Münzen" />{GNOME_FIND.coins}</span><span><Icon n="gem" alt="Sonnentaler" />{GNOME_FIND.gems}</span></p>
        {m && <p><b>{mile(m)}</b></p>}
        <div className="row"><Btn color="green" onClick={onClose}>Willkommen, {d.name}!</Btn><Btn onClick={() => { onClose(); set({ phone: 'gnomes' }); }}>Zum Elfenbuch</Btn></div></>
        : <><p>{d.text ?? `„${d.hello}“`}</p>{d.skill && <p><b>{d.skill}.</b></p>}<div className="row">{d.job && <Ask id={g.id} />}<Btn onClick={() => { onClose(); set({ phone: 'gnomes' }); }}>Elfenbuch</Btn></div></>}
    </Window>
  );
}
const TABS = [['miss', 'Fehlen noch'], ['hid', 'Versteckte'], ['mine', 'Bei dir']] as const;
/** Elfenbuch: alle hundert, und wie man jede bekommt. */
export function GnomeBook() {
  const s = useStore((e) => e.state!), mine = s.player.life.gnomes, n = Object.keys(mine).length, [tab, setTab] = useState<(typeof TABS)[number][0]>('miss'), next = ELF_MILES.find((m) => m.at > n);
  const rate = (id: GnomeId) => { const [a, b] = elfProgress(id, s); return a / b; };
  const list = tab === 'mine' ? GNOME_IDS.filter((id) => mine[id] !== undefined) : tab === 'hid' ? HIDDEN_IDS.filter((id) => mine[id] === undefined) : EARNED_IDS.filter((id) => mine[id] === undefined).sort((a, b) => rate(b) - rate(a));
  return <><p><b>{n} von {GNOME_IDS.length} Elfen wohnen bei dir.</b> {tab === 'hid' ? 'Diese hier verstecken sich hinter Büschen, Bäumen und Kisten, jeden Tag woanders. Achte auf glitzernde Flügel und leises Kichern.' : tab === 'miss' ? 'Diese hier ziehen von selbst ein, sobald du geschafft hast, was dabeisteht.' : 'Die mit einem Knopf helfen dir einmal am Tag.'}</p>
    {next && <p className="fine">Bei {next.at} Elfen gibt es {num(next.coins)} Münzen, {next.gems} Sonnentaler{next.vigor ? ` und ${next.vigor} Ausdauer für immer` : ''}.</p>}
    <div className="tabs elftabs">{TABS.map(([id, l]) => <button key={id} type="button" className={tab === id ? 'on' : ''} aria-pressed={tab === id} onClick={() => { sfx('click'); setTab(id); }}>{l}</button>)}</div>
    {!list.length && <p>{tab === 'mine' ? 'Noch niemand. Halte die Augen offen, und hab Geduld.' : 'Hier fehlt keine mehr. Alle sind da!'}</p>}
    <ul className="gnomes">{list.map((id) => { const d = gnomeDef(id), has = mine[id] !== undefined, [a, b] = elfProgress(id, s); return <li key={id} className={has ? '' : 'missing'}><i><WorldSprite frame={frame(id)} size={64} big /></i><div><b>{has || d.need ? d.name : gnomePlace(id)}</b><small>{has ? d.skill ?? `„${d.hello}“` : elfHow(id)}</small>{!has && d.need && b > 1 && <span className="elfbar"><meter min={0} max={b} value={a} aria-label="Fortschritt" />{num(a)} / {num(b)}</span>}{has && d.job && <Ask id={id} />}</div></li>; })}</ul>
    {n > 0 && tab === 'mine' && <p className="fine">Im Baumenü unter „Deko“ gibt es ein Elfenhaus. Dort wohnen alle, und dort kannst du sie um Hilfe bitten. Nach draußen kommt nur, wer dir heute hilft.</p>}</>;
}
