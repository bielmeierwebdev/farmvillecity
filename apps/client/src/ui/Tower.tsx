import { useState } from 'react';
import { countOf, canGaze, dayIndexOf, forecast, heartsOf, itemName, met, NPCS, starOf, TOWER, WEATHER_NAMES, type ItemId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { set, toast, useStore } from '../store';
import { AvatarView, Btn, Icon, useNow, Window } from './bits';
import { num } from './format';

const HOPE = 'Ich sehe keine Ruine. Ich sehe eine Sternwarte, die gerade eine Pause macht. Hilfst du mir, sie zu wecken?';
/** Die alte Sternwarte: Abschnitt für Abschnitt aufbauen, danach nachts durchs Fernrohr schauen. */
export function Tower({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.state!), t = useNow(1000), [busy, setBusy] = useState(false), { tower, sites } = s.player.life, bond = s.bonds.quirin, step = TOWER[tower.done], hearts = heartsOf(bond?.points ?? 0);
  const site = Object.values(s.objects).find((o) => o.kind === 'observatory'), working = !!site && site.id in sites, known = met(bond), night = dayIndexOf(t - 3 * 120_000), seen = tower.night === night;
  const needs: [string, string, number, number][] = step ? [['coin', 'Münzen', s.player.coins, step.coins], ...(Object.entries(step.items) as [ItemId, number][]).map(([i, n]): [string, string, number, number] => [i, itemName(i), countOf(s.inventory, i), n])] : [];
  const build = async () => { setBusy(true); if (await act({ type: 'tower' })) { sfx('place'); toast('Morgen früh ist dieser Abschnitt fertig.', { icon: 'build' }); onClose(); } setBusy(false); };
  const gaze = async () => { const star = starOf(t, s.player.createdAt % 997); setBusy(true); if (await act({ type: 'stargaze' })) { sfx('level'); toast(star.text, { icon: 'star' }); emit('mood', { face: 'laugh', ms: 2500 }); } setBusy(false); };
  return (
    <Window title="Die alte Sternwarte" icon="star" onClose={onClose}>
      <ol className="steps">{TOWER.map((e, i) => <li key={e.title} className={i < tower.done ? 'done' : i === tower.done ? 'now' : ''}>{i < tower.done ? <Icon n="check" alt="Fertig" /> : <span>{i + 1}</span>}{e.title}</li>)}</ol>
      {!known && step && <><p>Zwischen Efeu und Balken blitzt ein Zahnrad. Das hier war einmal eine Sternwarte.</p><p>Allein kommst du nicht weiter. Im Labor am alten Steinbruch wohnt jemand, der sich mit Sternen auskennt: Professor Quirin Blitz.</p></>}
      {known && (step ? <>
        <div className="picked"><AvatarView avatar={NPCS.quirin.look} face="laugh" crop="face" /><div><b>{step.title}</b><p>„{tower.done ? TOWER[tower.done - 1].say : HOPE}“</p></div></div>
        <p>{step.text}</p>
        {working ? <p><b>Hedda und Quirin sind am Werk.</b> Morgen früh ist es fertig.</p> : <>
          <p className="cost">{needs.map(([i, n, a, b]) => <span key={i} className={a < b ? 'lack' : ''} title={`${n}: ${num(a)} von ${num(b)}`}><Icon n={i} alt={n} />{num(Math.min(a, b))}/{num(b)}</span>)}{step.hearts > 0 && <span className={hearts < step.hearts ? 'lack' : ''} title="Freundschaft mit Quirin"><Icon n="heart" alt="Herzen bei Quirin" />{Math.min(hearts, step.hearts)}/{step.hearts}</span>}</p>
          <p><small>Danach: {step.reward}</small></p>
          <Btn color="green" disabled={busy || hearts < step.hearts || needs.some(([, , a, b]) => a < b)} onClick={() => void build()}>Anpacken</Btn></>}
      </> : <>
        <p>Die Kuppel surrt, die Linse ist blank geputzt. Morgen wird das Wetter: <b>{WEATHER_NAMES[forecast(t)]}</b>.</p>
        <Btn color="green" disabled={busy || seen || !canGaze(t)} onClick={() => void gaze()}><Icon n="star" />{seen ? 'Heute Nacht schon gewünscht' : canGaze(t) ? 'In die Sterne schauen' : 'Ab 19 Uhr sieht man Sterne'}</Btn>
      </>)}
      {!known && <Btn onClick={() => { set({ panel: null, phone: 'map' }); }}>Karte ansehen</Btn>}
    </Window>
  );
}
