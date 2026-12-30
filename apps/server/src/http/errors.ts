import type { ErrorCode } from '@fc/protocol';
import type { z } from 'zod';

export const STATUS: Record<ErrorCode, number> = { invalid: 400, unauthorized: 401, forbidden: 403, not_found: 404, conflict: 409, too_many: 429, internal: 500 };
/** Ein erwarteter Fehler. Der Text ist für Spieler gedacht und geht unverändert an den Client. */
export class GameError extends Error {
  constructor(readonly code: ErrorCode, message: string) { super(message); }
}
export function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const r = schema.safeParse(input);
  if (r.success) return r.data;
  // Eigene Texte der Regeln sind deutsch, die Standardtexte von zod nicht.
  const own = r.error.issues.find((i) => i.path.length && /[.!?]$/.test(i.message));
  throw new GameError('invalid', own?.message ?? 'Die Anfrage ist ungültig.');
}
