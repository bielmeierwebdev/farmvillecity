import { useState } from 'react';
import { ACCS, BOTTOMS, CLOTH_COLORS, EYE_COLORS, FACES, HAIR, HAIR_COLORS, HATS, SHOES, SKINS, TOPS, type Avatar } from '@fl/shared';
import { AvatarView, Btn, Icon } from './bits';

type Row = { label: string; shape?: keyof Avatar; opts?: readonly (readonly [string, string])[]; color?: keyof Avatar; colors?: string[] };
const ROWS: Row[] = [
  { label: 'Haut', color: 'skin', colors: SKINS }, { label: 'Gesicht', shape: 'face', opts: FACES }, { label: 'Augen', color: 'eyes', colors: EYE_COLORS }, { label: 'Frisur', shape: 'hair', opts: HAIR, color: 'hairColor', colors: HAIR_COLORS },
  { label: 'Oberteil', shape: 'top', opts: TOPS, color: 'topColor', colors: CLOTH_COLORS }, { label: 'Hose, Rock', shape: 'bottom', opts: BOTTOMS, color: 'bottomColor', colors: CLOTH_COLORS },
  { label: 'Schuhe', shape: 'shoes', opts: SHOES, color: 'shoesColor', colors: CLOTH_COLORS }, { label: 'Hut', shape: 'hat', opts: HATS, color: 'hatColor', colors: CLOTH_COLORS }, { label: 'Zubehör', shape: 'acc', opts: ACCS, color: 'accColor', colors: CLOTH_COLORS },
];
const pick = <T,>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
export function randomAvatar(): Avatar {
  const out: Record<string, unknown> = {};
  for (const r of ROWS) { if (r.shape) out[r.shape] = r.shape === 'face' ? pick(['smile', 'neutral', 'laugh']) : pick(r.opts!)[0]; if (r.color) out[r.color] = Math.floor(Math.random() * r.colors!.length); }
  return out as Avatar;
}
export function AvatarEditor({ value, onChange }: { value: Avatar; onChange: (a: Avatar) => void }) {
  const [dir, setDir] = useState(1), [walk, setWalk] = useState(false);
  const put = (k: keyof Avatar, v: string | number) => onChange({ ...value, [k]: v } as Avatar);
  return (
    <div className="editor">
      <div className="stage">
        <div className="platform"><AvatarView avatar={value} dir={dir} walk={walk} /></div>
        <div className="platform look"><AvatarView avatar={value} crop="head" scale={2} /></div>
        <div className="row">
          <Btn title="Drehen" onClick={() => setDir((d) => (d + 1) % 8)}><Icon n="turn" /></Btn>
          <Btn onClick={() => setWalk((w) => !w)}>{walk ? 'Stehen' : 'Laufen'}</Btn>
          <Btn onClick={() => onChange(randomAvatar())}>Zufall</Btn>
        </div>
      </div>
      <div className="rows">
        {ROWS.map((r) => {
          const i = r.opts?.findIndex((o) => o[0] === value[r.shape!]) ?? 0, step = (d: number) => put(r.shape!, r.opts![(i + d + r.opts!.length) % r.opts!.length][0]);
          const showColors = r.colors && !(r.shape && value[r.shape] === 'none');
          return (
            <div className="erow" key={r.label}>
              <b>{r.label}</b>
              {r.opts && <span className="stepper"><Btn title={`${r.label}: zurück`} onClick={() => step(-1)}>‹</Btn><em>{r.opts[i][1]}</em><Btn title={`${r.label}: weiter`} onClick={() => step(1)}>›</Btn></span>}
              {showColors && <span className="swatches">{r.colors!.map((c, n) => <button type="button" key={c} aria-label={`${r.label}: Farbe ${n + 1}`} aria-pressed={value[r.color!] === n} style={{ background: c }} onClick={() => put(r.color!, n)} />)}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
