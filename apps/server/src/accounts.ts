import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { and, eq, ne } from 'drizzle-orm';
import { CODE_CHARS, RuleError } from '@fl/shared';
import type { Db } from './db';
import { players, sessions } from './schema';

export const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');
export const newToken = () => randomBytes(32).toString('hex');
export const newCode = (n: number) => Array.from({ length: n }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
const N = 32768, IDLE_MS = 180 * 86_400_000;
const derive = (p: string, salt: Buffer, n: number) => new Promise<Buffer>((res, rej) => scrypt(p.normalize('NFKC'), salt, 32, { N: n, r: 8, p: 1, maxmem: 96 * 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));
async function hashSecret(p: string) { const salt = randomBytes(16); return `scrypt$${N}$${salt.toString('base64')}$${(await derive(p, salt, N)).toString('base64')}`; }
/** Rechnet auch ohne passendes Konto, damit die Antwortzeit nichts verrät. */
const DUMMY = `scrypt$${N}$${randomBytes(16).toString('base64')}$${randomBytes(32).toString('base64')}`;
async function matches(p: string, stored: string | null | undefined) {
  const [, n, salt, hash] = (stored ?? DUMMY).split('$'), want = Buffer.from(hash, 'base64'), got = await derive(p, Buffer.from(salt, 'base64'), Number(n));
  return timingSafeEqual(want, got) && !!stored;
}
const plain = (code: string) => code.toUpperCase().replace(/[^0-9A-Z]/g, '');
const nice = (code: string) => code.match(/.{4}/g)!.join('-');
const taken = (e: unknown) => { for (let x = e as { code?: string; cause?: unknown } | undefined; x; x = x.cause as typeof x) if (x.code === '23505') return true; return false; };

/** Anmeldung. Passwörter und Schlüssel stehen nur als Hash in der Datenbank. */
export class Accounts {
  constructor(private db: Db) {}
  async open(playerId: string, now: number): Promise<string> { const token = newToken(); await this.db.insert(sessions).values({ tokenHash: hashToken(token), playerId, createdAt: now, seenAt: now }); return token; }
  /** Liefert die Spieler-Id zu einem Schlüssel. Sitzungen mit Konto laufen nach langer Pause ab, Gastfarmen nie. */
  async resume(token: string, now: number): Promise<string | null> {
    const h = hashToken(token), [s] = await this.db.select({ id: sessions.playerId, seenAt: sessions.seenAt, email: players.email }).from(sessions).innerJoin(players, eq(players.id, sessions.playerId)).where(eq(sessions.tokenHash, h));
    if (!s) return null;
    if (s.email && now - s.seenAt > IDLE_MS) { await this.close(token); return null; }
    await this.db.update(sessions).set({ seenAt: now }).where(eq(sessions.tokenHash, h));
    return s.id;
  }
  async close(token: string) { await this.db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token))); }
  /** Macht aus einer Gastfarm ein Konto. Der Wiederherstellungscode wird nur dieses eine Mal gezeigt. */
  async register(id: string, email: string, password: string): Promise<{ code: string }> {
    const [p] = await this.db.select({ email: players.email }).from(players).where(eq(players.id, id));
    if (!p || p.email) throw new RuleError('Diese Farm hat schon ein Konto.');
    const code = newCode(16), passwordHash = await hashSecret(password), recoveryHash = await hashSecret(code);
    try { await this.db.update(players).set({ email, passwordHash, recoveryHash }).where(eq(players.id, id)); } catch (e) { if (taken(e)) throw new RuleError('Mit dieser E-Mail gibt es schon ein Konto.'); throw e; }
    return { code: nice(code) };
  }
  async login(email: string, password: string): Promise<string> {
    const [p] = await this.db.select({ id: players.id, hash: players.passwordHash }).from(players).where(eq(players.email, email));
    if (!(await matches(password, p?.hash))) throw new RuleError('E-Mail oder Passwort stimmt nicht.');
    return p.id;
  }
  /** Neues Passwort. Alle anderen Geräte werden abgemeldet. */
  async change(id: string, old: string, password: string, token: string) {
    const [p] = await this.db.select({ hash: players.passwordHash }).from(players).where(eq(players.id, id));
    if (!(await matches(old, p?.hash))) throw new RuleError('Das bisherige Passwort stimmt nicht.');
    await this.db.update(players).set({ passwordHash: await hashSecret(password) }).where(eq(players.id, id));
    await this.db.delete(sessions).where(and(eq(sessions.playerId, id), ne(sessions.tokenHash, hashToken(token))));
  }
  async recover(email: string, code: string, password: string): Promise<{ id: string; code: string }> {
    const [p] = await this.db.select({ id: players.id, hash: players.recoveryHash }).from(players).where(eq(players.email, email));
    if (!(await matches(plain(code), p?.hash))) throw new RuleError('E-Mail oder Wiederherstellungscode stimmt nicht.');
    const fresh = newCode(16);
    await this.db.update(players).set({ passwordHash: await hashSecret(password), recoveryHash: await hashSecret(fresh) }).where(eq(players.id, p.id));
    await this.db.delete(sessions).where(eq(sessions.playerId, p.id));
    return { id: p.id, code: nice(fresh) };
  }
}
