import { item, QUALITY_NAMES, type Cost } from '@fc/content';
import { has, wantName, type SaveState, type Stack } from '@fc/rules';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { closePanel } from '../state/ui';
import { hasIcon, Icon } from './Icon';

/** Rahmen für alle Fenster: Titel, Schließen, Tastatur bleibt im Fenster */
export function Window({ title, children, wide, lock }: { title: string; children: ReactNode; wide?: boolean; /** lässt sich nicht wegklicken */ lock?: boolean }) {
  const box = useRef<HTMLElement>(null); useEffect(() => { box.current?.focus(); }, []);
  return <div className="shade" onPointerDown={(e) => { if (!lock && e.target === e.currentTarget) closePanel(); }}><section ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={wide ? 'panel window wide-window' : 'panel window'}><header><h2>{title}</h2>{!lock && <button type="button" className="slot close" aria-label="Schließen" onClick={closePanel}>×</button>}</header><div className="body">{children}</div></section></div>;
}
const WANT: Record<string, string> = { '*ernte': 'pastinake', '*obst': 'apfel', '*fisch': 'forelle' };
export const wantIcon = (id: string) => (hasIcon(id) ? id : WANT[id] ?? 'stein');
/** Materialliste: was fehlt, steht in Rot */
export const Needs = ({ s, cost, times = 1, coins = 0 }: { s: SaveState; cost: Cost; times?: number; coins?: number }) => <ul className="needs">{coins > 0 && <li className={s.wallet.coins < coins ? 'short' : ''}><Icon id="z-muenze" k={1.5} />{coins.toLocaleString('de-DE')} Münzen</li>}{Object.entries(cost).map(([id, n]) => { const h = has(s, id); return <li key={id} className={h < n * times ? 'short' : ''}><Icon id={wantIcon(id)} k={1.5} />{Math.min(h, 9999)}/{n * times} {wantName(id)}</li>; })}</ul>;
export const nameOf = (x: Stack) => `${item(x.id).name}${x.q ? ` (${QUALITY_NAMES[x.q as 0 | 1 | 2 | 3]})` : ''}`;
export function Grid({ slots, picked, onPick, dim }: { slots: (Stack | null)[]; picked?: number | null; onPick: (i: number) => void; dim?: (x: Stack) => boolean }) {
  return <div className="grid">{slots.map((x, i) => <button key={i} type="button" className={x && dim?.(x) ? 'slot big dim' : 'slot big'} aria-pressed={picked === i} aria-label={x ? `${nameOf(x)}, ${x.n}` : 'Leeres Fach'} title={x ? nameOf(x) : ''} onClick={() => onPick(i)}>{x && <Icon id={x.id} k={2.5} n={x.n} q={x.q} />}</button>)}</div>;
}
export function Tabs<T extends string>({ list, now, onPick }: { list: readonly (readonly [T, string])[]; now: T; onPick: (t: T) => void }) { return <div className="tabline" role="tablist">{list.map(([id, t]) => <button key={id} type="button" role="tab" aria-selected={now === id} onClick={() => onPick(id)}>{t}</button>)}</div>; }
export const Row = ({ icon, title, sub, children, q, face }: { icon?: string; title: ReactNode; sub?: ReactNode; children?: ReactNode; q?: number; face?: ReactNode }) => <li className="entry">{face}{icon && <Icon id={icon} k={3} q={q ?? 0} />}<div className="what"><b>{title}</b>{sub && <div className="sub">{sub}</div>}</div>{children && <div className="do">{children}</div>}</li>;
/** Mengenwahl mit festen Schritten */
export function useAmount(max: number, start = 1) { const [n, set] = useState(start), v = Math.max(1, Math.min(n, Math.max(1, max))); return [v, <span className="amount" key="n"><button type="button" className="slot" aria-label="Weniger" onClick={() => set(Math.max(1, v - 1))}>−</button><b aria-live="polite">{v}</b><button type="button" className="slot" aria-label="Mehr" onClick={() => set(Math.min(max, v + 1))}>+</button><button type="button" className="slot" aria-label="Höchstmenge" onClick={() => set(max)}>max</button></span>] as const; }
