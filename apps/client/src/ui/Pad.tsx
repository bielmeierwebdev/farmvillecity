import { useRef, useState } from 'react';
import { stage } from '../game/stage';
import { Icon } from './Icon';

/** Daumenstick links und Handlungstaste rechts, nur auf Geräten ohne Maus. Tippen auf die Karte geht daneben immer. */
export function Pad({ icon }: { icon: string }) {
  const base = useRef<HTMLDivElement>(null), [knob, setKnob] = useState({ x: 0, y: 0 });
  const move = (e: React.PointerEvent) => { const r = base.current!.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } setKnob({ x, y }); stage.scene?.joystick(n < 0.22 ? null : { x, y }); }, stop = () => { setKnob({ x: 0, y: 0 }); stage.scene?.joystick(null); };
  return <div className="pad"><div ref={base} className="stick" aria-hidden="true" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }} onPointerUp={stop} onPointerCancel={stop}><i style={{ transform: `translate(${knob.x * 34}px, ${knob.y * 34}px)` }} /></div><button type="button" className="do-it" aria-label="Benutzen" onPointerDown={(e) => { e.preventDefault(); void stage.scene?.act(); }}><Icon id={icon} k={3} /></button></div>;
}
