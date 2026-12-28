import { useState } from 'react';
import { itemName, levelOf, npcAt, NPCS, tierOf, TIER_LABEL, TOOL_IDS, TOOL_PLAN, TOOLS, type ToolId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { now, toast, useStore } from '../store';
import { Btn, Icon, Window } from './bits';
import { num } from './format';

export const toolIcon = (t: string, tier: number) => (tier > 1 ? `${t}_${tier}` : t);
/** Oskars Schmiede: Werkzeuge verbessern. */
export function Smithy({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.state!), farm = useStore((e) => e.state!.objects), [busy, setBusy] = useState(false), level = levelOf(s.player.xp), pose = npcAt('oskar', now(), farm);
  const forge = async (t: ToolId, tier: number) => { setBusy(true); if (await act({ type: 'upgradeTool', tool: t })) { sfx('clang'); toast(`${TOOLS[t].name} aus ${TIER_LABEL[tier]}! ${TOOLS[t].does[tier]}`, { icon: toolIcon(t, tier + 1) }); } setBusy(false); };
  return (
    <Window title="Oskars Schmiede" icon="anvil" onClose={onClose} wide>
      <p>{pose.inside ? 'Die Esse glüht. Oskar nickt dir zu.' : `${NPCS.oskar.name} ${pose.text}, hat aber alles bereitgelegt.`} Holz und Stein bekommst du beim Freiräumen deiner Farm, Erz im Steinbruch.</p>
      <ul className="smith">{TOOL_IDS.map((t) => {
        const tier = tierOf(s.player, t), plan = TOOL_PLAN[tier - 1], d = TOOLS[t];
        const need: [string, string, number, number][] = plan ? [['coin', 'Münzen', s.player.coins, plan.coins], ...Object.entries(plan.items).map(([i, n]): [string, string, number, number] => [i, itemName(i), s.inventory[i] ?? 0, n!])] : [], low = plan && level < plan.level;
        return <li key={t}><span className="slot"><Icon n={toolIcon(t, tier)} s={48} /></span>
          <div><b>{d.name} aus {TIER_LABEL[tier - 1]}</b><small>{d.does[tier - 1]}</small>
            {plan ? <><small className="then"><Icon n={toolIcon(t, tier + 1)} /><span><b>{TIER_LABEL[tier]}:</b> {d.does[tier]}</span></small><p className="cost">{need.map(([i, n, a, b]) => <span key={i} className={a < b ? 'lack' : ''} title={`${n}: ${num(a)} von ${num(b)}`}><Icon n={i} alt={n} />{num(b)}</span>)}</p></> : <small className="then">Besser geht es nicht.</small>}</div>
          {plan && <Btn color="green" disabled={busy || low || need.some(([, , a, b]) => a < b)} onClick={() => void forge(t, tier)}>{low ? `Ab Stufe ${plan.level}` : 'Verbessern'}</Btn>}</li>;
      })}</ul>
    </Window>
  );
}
