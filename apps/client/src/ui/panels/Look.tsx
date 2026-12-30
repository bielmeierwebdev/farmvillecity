import { LOOKS } from '@fc/content';
import type { Look, SaveState } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { column, FIGURE, sheet } from '../../game/tint';
import { act } from '../../state/act';
import { closePanel } from '../../state/ui';
import { Button } from '../parts';
import { Tabs, Window } from '../Window';

/** Die eigene Figur in echter Pixelgröße, dir = 0 vorn, 1 hinten, 2 links, 3 rechts. pose nennt eine Haltung aus figuren/grob/haltungen.mjs */
export function Figure({ look, k = 6, dir = 0, pose = 'steht' }: { look: Look; k?: number; dir?: number; pose?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), { w, h } = FIGURE;
  useEffect(() => { let on = true; void sheet(look, column(pose) * w, dir * h, w, h).then((c) => { const g = on ? ref.current?.getContext('2d') : null; if (!g) return; g.clearRect(0, 0, w, h); g.drawImage(c, 0, 0); }).catch(() => { /* Ohne Netz bleibt das alte Bild stehen */ }); return () => { on = false; }; }, [look, dir, pose, w, h]);
  return <canvas ref={ref} width={w} height={h} className="figure" style={{ width: w * k, height: h * k }} aria-hidden="true" />;
}
const COLORS = { skin: 'Haut', hairColor: 'Haarfarbe', top: 'Oberteil', pants: 'Hose oder Rock' } as const, PARTS = { hair: 'Frisur', cut: 'Kleidung', hat: 'Hut', extra: 'Zubehör' } as const;
type Part = keyof typeof PARTS;
const NEED: Record<Part, (keyof typeof COLORS)[]> = { hair: ['skin', 'hairColor'], cut: ['top', 'pants'], hat: ['top'], extra: ['top'] };
export function LookEditor({ look, onChange }: { look: Look; onChange: (l: Look) => void }) {
  const [dir, setDir] = useState(0), [tab, setTab] = useState<Part>('hair'), list = LOOKS[tab] as readonly (readonly [string, string])[];
  return <div className="look"><div className="preview"><Figure look={look} dir={dir} /><Button kind="quiet" onClick={() => setDir([2, 3, 1, 0][dir]!)}>Drehen</Button></div><div className="stack">
    <Tabs list={(Object.keys(PARTS) as Part[]).map((k) => [k, PARTS[k]])} now={tab} onPick={setTab} />
    <div className="wear" role="group" aria-label={PARTS[tab]}>{list.map(([id, n]) => <button key={id} type="button" aria-pressed={look[tab] === id} onClick={() => onChange({ ...look, [tab]: id } as Look)}><Figure look={{ ...look, [tab]: id } as Look} k={2} dir={tab === 'extra' && (id === 'rucksack' || id === 'umhang') ? 2 : 0} /><span>{n}</span></button>)}</div>
    {NEED[tab].map((key) => <fieldset key={key}><legend>{COLORS[key]}</legend><div className="chips">{LOOKS[key].map((c, i) => <button key={c} type="button" className="color" style={{ background: c }} aria-label={`${COLORS[key]} ${i + 1}`} aria-pressed={look[key] === c} onClick={() => onChange({ ...look, [key]: c } as Look)} />)}</div></fieldset>)}
  </div></div>;
}
/** Zu Hause am Kleiderschrank oder bei Valentin im Theater */
export function Wardrobe({ s, home }: { s: SaveState; home?: boolean }) { const [look, setLook] = useState(s.profile.look); return <Window title={home ? 'Kleiderschrank' : 'Valentins Garderobe'} wide><LookEditor look={look} onChange={setLook} /><Button onClick={async () => { if (await act('look', { look })) closePanel(); }}>So gehe ich raus</Button></Window>; }
