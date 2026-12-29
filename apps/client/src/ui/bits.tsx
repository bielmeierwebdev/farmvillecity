import { baseOf, gradeOf, type ObjectKind, type Paintwork } from '@fl/shared';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Avatar, Face } from '@fl/shared';
import { AVATAR_FRAME as F, PORTRAIT as P } from '@fl/shared/pixel';
import { composeAvatar, composePortrait, loadAtlas, repaint } from '../game/assets';
import { sfx } from '../game/sfx';
import { now } from '../store';

/** Pixelsymbol. `s` ist ein Vielfaches von 24, damit die Pixel gleich groß bleiben. */
export const Icon = ({ n, s = 24, alt = '' }: { n: string; s?: 24 | 48 | 72; alt?: string }) => { const g = gradeOf(n), img = <img className="icon" src={`/assets/icons/${g ? baseOf(n) : n}.png`} width={s} height={s} alt={alt} draggable={false} />; return g ? <span className="graded">{img}<img className="icon star" src={`/assets/icons/grade_${g}.png`} width={24} height={24} alt="" draggable={false} /></span> : img; };

export function Btn({ children, onClick, color = 'wood', disabled, className = '', title }: { children: ReactNode; onClick: () => void; color?: 'wood' | 'green' | 'red'; disabled?: boolean; className?: string; title?: string }) {
  return <button type="button" title={title} className={`btn ${disabled ? 'off' : color} ${className}`} disabled={disabled} onClick={() => { sfx('click'); onClick(); }}>{children}</button>;
}
export const Bar = ({ v, max, color = '#7cc4f0', label }: { v: number; max: number; color?: string; label?: string }) => (
  <div className="bar" role="progressbar" aria-valuenow={v} aria-valuemax={max} aria-label={label}><i style={{ width: `${Math.min(100, (v / max) * 100)}%`, background: color }} /></div>
);
export function Window({ title, icon, onClose, children, wide }: { title: string; icon: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  return (
    <div className="backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className={`panel window ${wide ? 'wide' : ''}`} role="dialog" aria-label={title}>
        <header><Icon n={icon} s={48} /><h2>{title}</h2><button type="button" className="x" aria-label="Schließen" onClick={() => { sfx('click'); onClose(); }}><Icon n="close" /></button></header>
        <div className="body">{children}</div>
      </section>
    </div>
  );
}
/** Neu zeichnen im Takt der Serverzeit. */
export function useNow(every = 1000): number {
  const [t, setT] = useState(now);
  useEffect(() => { const i = setInterval(() => setT(now()), every); return () => clearInterval(i); }, [every]);
  return t;
}
/** Dasselbe mit der echten Uhr. */
export function useRealNow(every = 10_000): number { const [t, setT] = useState(Date.now); useEffect(() => { const i = setInterval(() => setT(Date.now()), every); return () => clearInterval(i); }, [every]); return t; }
/** Bild aus dem Welt-Atlas, eingepasst in ein Quadrat. */
export function WorldSprite({ frame, size = 64, big, kind, look }: { frame: string; size?: number; /** Anstrich zeigen */ kind?: ObjectKind; look?: Paintwork | null; /** Kleines doppelt so groß zeigen, wenn es passt */ big?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    void loadAtlas().then(({ json, sheet }) => {
      const c = ref.current, f = json.frames[frame];
      if (!live || !c || !f) return;
      // Die Mühle bekommt im Katalog ihre Flügel
      const parts = frame === 'mill' ? [f, json.frames['sails.1']] : [f], l = Math.max(...parts.map((p) => p[4])), t = Math.max(...parts.map((p) => p[5])), w = l + Math.max(...parts.map((p) => p[2] - p[4])), h = t + Math.max(...parts.map((p) => p[3] - p[5]));
      const fit = size / Math.max(w, h), k = fit >= 2 && big ? Math.min(3, Math.floor(fit)) : fit >= 1 ? 1 : fit, g = c.getContext('2d')!;
      c.width = c.height = size; g.imageSmoothingEnabled = k < 1;
      let src: CanvasImageSource = sheet(frame), shift = [0, 0];
      if (kind && look) { const own = document.createElement('canvas'); own.width = f[2]; own.height = f[3]; const q = own.getContext('2d', { willReadFrequently: true })!; q.drawImage(src, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); repaint(q, f[2], f[3], kind, look); src = own; shift = [f[0], f[1]]; }
      for (const [x, y, pw, ph, ox, oy] of parts) g.drawImage(src, x - shift[0], y - shift[1], pw, ph, Math.round((size - w * k) / 2 + (l - ox) * k), Math.round((size - h * k) / 2 + (t - oy) * k), Math.round(pw * k), Math.round(ph * k));
    });
    return () => { live = false; };
  }, [frame, size, big, kind, look]);
  return <canvas ref={ref} width={size} height={size} className="icon" />;
}
/** Ausschnitte: `full` zeigt die kleine Figur, `head` und `face` das Brustbild. [x, y, Breite, Höhe] */
const CROP = { full: [0, 0, F.w, F.h], head: [0, 0, P.w, P.h], face: [6, 17, 52, 40] } as const;
/** Avatar-Vorschau: ganze Figur in einer Richtung oder großes Gesicht mit Mimik. */
export function AvatarView({ avatar, face, scale, dir = 1, walk = false, crop = 'full' }: { avatar: Avatar; face?: Face; scale?: number; dir?: number; walk?: boolean; crop?: keyof typeof CROP }) {
  const ref = useRef<HTMLCanvasElement>(null), [X, Y, W, H] = CROP[crop], look = JSON.stringify(avatar), small = crop === 'full', k = scale ?? (small ? 5 : 1);
  useEffect(() => {
    let live = true, timer = 0;
    const a = JSON.parse(look) as Avatar;
    void (small ? composeAvatar(a, walk ? 4 : 0, walk ? 8 : 4, dir, 1, face) : composePortrait(a, face)).then((sheet) => {
      let i = 0;
      const draw = () => { const c = ref.current; if (!live || !c) return; const g = c.getContext('2d')!, col = walk && small ? i % 8 : i % 24 === 23 ? (small ? 3 : 1) : 0; g.clearRect(0, 0, W, H); g.drawImage(sheet, col * (small ? F.w : P.w) + X, Y, W, H, 0, 0, W, H); i++; };
      draw(); timer = window.setInterval(draw, walk ? 95 : 140);
    });
    return () => { live = false; clearInterval(timer); };
  }, [look, face, dir, walk, small, X, Y, W, H]);
  return <canvas ref={ref} className="icon" width={W} height={H} style={{ width: W * k, height: H * k }} />;
}
