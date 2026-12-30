import type { ButtonHTMLAttributes, FormEvent, InputHTMLAttributes, ReactNode } from 'react';
import { useId, useState } from 'react';
import { RESIDENTS } from '@fc/content';
import { messageOf } from '../state/store';

export const EXPRESSIONS = ['freude', 'ruhig', 'traurig', 'veraergert', 'ueberrascht', 'verlegen'] as const;
export type Expression = (typeof EXPRESSIONS)[number];

export function Portrait({ id, expression = 'freude', small }: { id: string; expression?: Expression; small?: boolean }) {
  const name = RESIDENTS.find((r) => r.id === id)?.name ?? '';
  const image = `url(/assets/bewohner/${id}-mimik.png)`, column = EXPRESSIONS.indexOf(expression);
  // Klein heißt: nur das Gesicht, in Originalgröße. Verkleinern würde einzelne Pixel verschlucken und die Gesichter verzerren.
  return <span className={small ? 'portrait small' : 'portrait'} role="img" aria-label={name} style={{ backgroundImage: image, backgroundPosition: small ? `calc(50% + ${(2.5 - column) * 96}px) var(--face-top)` : `${(column / (EXPRESSIONS.length - 1)) * 100}% 0` }} />;
}
/** Dialogkasten wie im Spiel: links die Worte, rechts Porträt und Name */
export function Speech({ id, expression, children }: { id: string; expression?: Expression; children: ReactNode }) {
  return (
    <section className="panel speech">
      <div className="words" aria-live="polite">{children}</div>
      <div className="face"><Portrait id={id} expression={expression} /><span className="nameplate">{RESIDENTS.find((r) => r.id === id)?.name}</span></div>
    </section>
  );
}
export function Field({ label, hint, ...input }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />{hint && <small id={`${id}-hint`}>{hint}</small>}</div>;
}
export const Button = ({ kind = 'main', ...rest }: { kind?: 'main' | 'quiet' | 'danger' } & ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" {...rest} className={`button ${kind}`} />;

/** Führt etwas aus und merkt sich, ob es noch läuft oder gescheitert ist. */
export function useTask() {
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null);
  const start = async (run: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true); setError(null);
    try { await run(); } catch (e) { setError(messageOf(e)); } finally { setBusy(false); }
  };
  return { busy, error, start, submit: (run: () => Promise<unknown>) => (e: FormEvent) => { e.preventDefault(); void start(run); } };
}
export const Problem = ({ text }: { text: string | null }) => (text ? <p className="problem" role="alert">{text}</p> : null);
