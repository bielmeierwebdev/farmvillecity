import { useState, type ReactNode } from 'react';
import { KEEPSAKES, loveOf, mateOf, boxKey, itemName, levelOf, objectDef, SPRINKLER_KINDS, SPRINKLERS, type SprinklerKind, npcAt, NPCS, tierOf, TIER_LABEL, TOOL_IDS, TOOL_PLAN, TOOLS, type ToolId } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { now, toast, useStore } from '../store';
import { Btn, Icon, Window, WorldSprite } from './bits';
import { num } from './format';

export const toolIcon = (t: string, tier: number) => (tier > 1 ? `${t}_${tier}` : t);
/** Oskars Schmiede: Werkzeuge verbessern. */
export function Smithy({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.state!), farm = useStore((e) => e.state!.objects), [busy, setBusy] = useState(false), level = levelOf(s.player.xp), pose = npcAt('oskar', now(), farm, mateOf(s.player) === 'oskar'), ring = KEEPSAKES.ring, love = loveOf(s.player);
  const forge = async (t: ToolId, tier: number) => { setBusy(true); if (await act({ type: 'upgradeTool', tool: t })) { sfx('clang'); toast(`${TOOLS[t].name} aus ${TIER_LABEL[tier]}! ${TOOLS[t].does[tier]}`, { icon: toolIcon(t, tier + 1) }); } setBusy(false); };
  const build = async (k: SprinklerKind) => { setBusy(true); if (await act({ type: 'forge', kind: k })) { sfx('clang'); toast(`${objectDef(k).name} ist fertig! Er liegt im Lager, stell ihn beim Gestalten auf.`, { icon: 'chest' }); } setBusy(false); };
  const price = (coins: number, items: object): [string, string, number, number][] => [['coin', 'Münzen', s.player.coins, coins], ...Object.entries(items).map(([i, n]): [string, string, number, number] => [i, itemName(i), s.inventory[i] ?? 0, n])];
  const costs = (l: [string, string, number, number][]): ReactNode => <p className="cost">{l.map(([i, n, a, b]) => <span key={i} className={a < b ? 'lack' : ''} title={`${n}: ${num(a)} von ${num(b)}`}><Icon n={i} alt={n} />{num(b)}</span>)}</p>;
  return (
    <Window title="Oskars Schmiede" icon="anvil" onClose={onClose} wide>
      <p>{pose.inside ? 'Die Esse glüht. Oskar nickt dir zu.' : `${NPCS.oskar.name} ${pose.text}, hat aber alles bereitgelegt.`} Holz und Stein bekommst du beim Freiräumen deiner Farm, Erz im Steinbruch.</p>
      <ul className="smith">{TOOL_IDS.map((t) => {
        const tier = tierOf(s.player, t), plan = TOOL_PLAN[tier - 1], d = TOOLS[t];
        const need = plan ? price(plan.coins, plan.items) : [], low = plan && level < plan.level;
        return <li key={t}><span className="slot"><Icon n={toolIcon(t, tier)} s={48} /></span>
          <div><b>{d.name} aus {TIER_LABEL[tier - 1]}</b><small>{d.does[tier - 1]}</small>
            {plan ? <><small className="then"><Icon n={toolIcon(t, tier + 1)} /><span><b>{TIER_LABEL[tier]}:</b> {d.does[tier]}</span></small>{costs(need)}</> : <small className="then">Besser geht es nicht.</small>}</div>
          {plan && <Btn color="green" disabled={busy || low || need.some(([, , a, b]) => a < b)} onClick={() => void forge(t, tier)}>{low ? `Ab Stufe ${plan.level}` : 'Verbessern'}</Btn>}</li>;
      })}</ul>
      {love?.stage === 'dating' && <><h3>Klein und fein</h3><ul className="smith"><li><span className="slot"><Icon n="ring" s={48} /></span><div><b>{ring.name}</b><small>{ring.text}{(s.inventory.ring ?? 0) > 0 && ' Du hast ihn in der Tasche.'}</small>{costs(price(ring.coins, ring.items))}</div>
        <Btn color="green" disabled={busy || (s.inventory.ring ?? 0) > 0 || price(ring.coins, ring.items).some(([, , a, b]) => a < b)} onClick={async () => { setBusy(true); if (await act({ type: 'keepsake', kind: 'ring' })) { sfx('clang'); toast('Der Ring ist fertig! Bei 10 Herzen kannst du ihn überreichen.', { icon: 'ring' }); } setBusy(false); }}>Schmieden</Btn></li></ul></>}
      <h3>Sprenger</h3><p>Sie halten deine Felder jeden Tag von 6 bis 16 Uhr nass, auch wenn du nicht da bist.</p>
      <ul className="smith">{SPRINKLER_KINDS.map((k) => { const d = SPRINKLERS[k], need = price(d.coins, d.items), low = level < d.level, n = s.inventory[boxKey(k)] ?? 0;
        return <li key={k}><span className="slot"><WorldSprite frame={k} size={48} /></span><div><b>{objectDef(k).name}</b><small>{d.does}{n > 0 && ` Im Lager: ${n}`}</small>{costs(need)}</div>
          <Btn color="green" disabled={busy || low || need.some(([, , a, b]) => a < b)} onClick={() => void build(k)}>{low ? `Ab Stufe ${d.level}` : 'Bauen'}</Btn></li>; })}</ul>
    </Window>
  );
}
