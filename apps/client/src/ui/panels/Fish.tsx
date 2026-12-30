import { ROD_ZONE } from '@fc/content';
import { useEffect, useRef, useState } from 'react';
import { act } from '../../state/act';
import { useGame } from '../../state/store';
import { closePanel } from '../../state/ui';
import { Icon } from '../Icon';
import { Button } from '../parts';
import { Window } from '../Window';

/**
 * Tauziehen mit dem Fisch: Halten hebt das grüne Feld, Loslassen senkt es. Bleibt der Fisch im Feld, füllt sich der Balken.
 * Schwerere Fische springen weiter und schneller, das Feld wird kleiner.
 */
export function Tug({ hard, wide = 0, onEnd }: { hard: number; /** größeres Feld durch eine bessere Angel */ wide?: number; onEnd: (won: boolean, perfect: boolean, left: number) => void }) {
  const zone = useRef<HTMLDivElement>(null), fish = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), held = useRef(false), over = useRef(onEnd); over.current = onEnd;
  useEffect(() => {
    const H = 100, size = Math.max(16, 34 - hard * 1.7) + wide; let z = 0, vz = 0, f = 30, tf = 40, wait = 0, p = 32, perfect = true, last = 0, id = 0, warm = 900;
    const down = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'KeyE' || e.key === 'Enter' || e.key === 'ArrowUp') { e.preventDefault(); held.current = true; } }, up = () => { held.current = false; };
    const tick = (t: number) => {
      const dt = Math.min(40, last ? t - last : 16) / 1000; last = t; warm -= dt * 1000; vz += (held.current ? 190 : -170) * dt; vz *= 0.985; z += vz * dt; if (z < 0) { z = 0; vz = Math.abs(vz) * 0.3; } if (z > H - size) { z = H - size; vz = 0; }
      if ((wait -= dt) < 0) { wait = 0.45 + Math.random() * (1.7 - hard * 0.12); tf = Math.max(4, Math.min(94, f + (Math.random() - 0.5) * (30 + hard * 9))); } f += (tf - f) * Math.min(1, dt * (1.6 + hard * 0.34)); const inside = f >= z - 1 && f <= z + size + 1; if (warm < 0) { p += (inside ? 17 - hard * 0.55 : -(9 + hard * 0.45)) * dt; if (!inside) perfect = false; }
      if (zone.current) { zone.current.style.bottom = `${z}%`; zone.current.style.height = `${size}%`; zone.current.classList.toggle('on', inside); } if (fish.current) fish.current.style.bottom = `${f}%`; if (bar.current) bar.current.style.height = `${Math.max(0, Math.min(100, p))}%`;
      if (p >= 100 || p <= 0) { over.current(p >= 100, p >= 100 && perfect, p); return; } id = requestAnimationFrame(tick);
    };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('pointerup', up); id = requestAnimationFrame(tick); return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('pointerup', up); };
  }, [hard, wide]);
  return <div className="tug" onPointerDown={() => { held.current = true; }}><div className="water"><div ref={zone} className="zone" /><div ref={fish} className="fish"><Icon id="forelle" k={2} /></div></div><div className="pull"><div ref={bar} /></div><p>Halte die Leertaste oder die Maustaste, um das Feld zu heben. Lass los, dann sinkt es.</p></div>;
}
export function Fishing({ hard }: { hard: number }) {
  const [phase, setPhase] = useState<'biss' | 'zug' | 'weg'>('biss'), used = useRef(false), end = (won: boolean, perfect: boolean) => { if (used.current) return; used.current = true; void act('reel', { won, perfect }).then(() => (won ? closePanel() : setPhase('weg'))); };
  if (phase === 'weg') return <Window title="Entwischt"><p>Die Schnur ist leer. „Der war so groß“, würde Henk jetzt sagen.</p><Button onClick={closePanel}>Weiter</Button></Window>;
  if (phase === 'zug') return <Window title="Zieh!" lock><Tug hard={hard} wide={ROD_ZONE[useGame.getState().state?.player.tools.angel ?? 0]} onEnd={end} /></Window>;
  return <Window title="Etwas zieht an der Schnur" lock><p>{hard ? `Es kämpft ${['kaum', 'ein wenig', 'ordentlich', 'heftig', 'wie nichts zuvor'][Math.min(4, Math.floor(hard / 2.3))]}.` : 'Es wehrt sich nicht. Verdächtig.'}</p><Button autoFocus onClick={() => (hard ? setPhase('zug') : end(true, false))}>{hard ? 'Anhieb!' : 'Einholen'}</Button></Window>;
}
