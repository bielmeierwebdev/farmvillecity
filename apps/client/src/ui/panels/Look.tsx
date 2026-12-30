import { LOOKS } from '@fc/content';
import type { Look, SaveState } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { FIGURE, recolor, sheetUrl } from '../../game/tint';
import { act } from '../../state/act';
import { closePanel } from '../../state/ui';
import { Button } from '../parts';
import { Window } from '../Window';

/** Die eigene Figur in echter Pixelgröße, dir = 0 vorn, 1 hinten, 2 links, 3 rechts */
export function Figure({ look, k = 6, dir = 0 }: { look: Look; k?: number; dir?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { let on = true; const img = new Image(); img.onload = () => { const g = on ? ref.current?.getContext('2d') : null; if (!g) return; const { w, h } = FIGURE; g.clearRect(0, 0, w, h); g.drawImage(recolor(img, look), 4 * w, dir * h, w, h, 0, 0, w, h); }; img.src = sheetUrl(look); return () => { on = false; }; }, [look, dir]);
  return <canvas ref={ref} width={FIGURE.w} height={FIGURE.h} className="figure" style={{ width: FIGURE.w * k, height: FIGURE.h * k }} aria-hidden="true" />;
}
const COLORS = [['skin', 'Haut'], ['hairColor', 'Haarfarbe'], ['top', 'Oberteil'], ['pants', 'Hose']] as const;
export function LookEditor({ look, onChange }: { look: Look; onChange: (l: Look) => void }) {
  const [dir, setDir] = useState(0);
  return <div className="look"><div className="preview"><Figure look={look} dir={dir} /><Button kind="quiet" onClick={() => setDir([2, 3, 1, 0][dir]!)}>Drehen</Button></div><div className="stack">
    {([['hair', 'Frisur'], ['cut', 'Kleidung']] as const).map(([key, label]) => <fieldset key={key}><legend>{label}</legend><div className="chips">{LOOKS[key].map(([id, n]) => <button key={id} type="button" aria-pressed={look[key] === id} onClick={() => onChange({ ...look, [key]: id })}>{n}</button>)}</div></fieldset>)}
    {COLORS.map(([key, label]) => <fieldset key={key}><legend>{key === 'pants' && look.cut === 'rock' ? 'Rock' : label}</legend><div className="chips">{LOOKS[key].map((c, i) => <button key={c} type="button" className="color" style={{ background: c }} aria-label={`${label} ${i + 1}`} aria-pressed={look[key] === c} onClick={() => onChange({ ...look, [key]: c } as Look)} />)}</div></fieldset>)}
  </div></div>;
}
export function Wardrobe({ s }: { s: SaveState }) { const [look, setLook] = useState(s.profile.look); return <Window title="Valentins Garderobe" wide><LookEditor look={look} onChange={setLook} /><Button onClick={async () => { if (await act('look', { look })) closePanel(); }}>So gehe ich raus</Button></Window>; }
