import type { CSSProperties } from 'react';
import symbols from '../game/symbole.json';

const ids = symbols.ids as Record<string, number>;
export const hasIcon = (id: string) => id in ids;
/** Symbol aus dem Bogen, k-fach vergrößert. q zeigt die Güte als Stern. */
export function Icon({ id, k = 3, n, q = 0, label }: { id: string; k?: number; n?: number | undefined; q?: number; label?: string }) {
  const i = ids[id] ?? 0, style: CSSProperties = { width: 16 * k, height: 16 * k, backgroundImage: 'url(/assets/welt/symbole.png)', backgroundSize: `${symbols.reihe * 16 * k}px auto`, backgroundPosition: `-${(i % symbols.reihe) * 16 * k}px -${Math.floor(i / symbols.reihe) * 16 * k}px` };
  return <span className="icon" style={style} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>{q > 0 && <i className={`star q${q}`} />}{n !== undefined && n > 1 && <b className="count">{n}</b>}</span>;
}
