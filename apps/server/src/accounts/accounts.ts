import { randomUUID } from 'node:crypto';
import { and, eq, lt, ne } from 'drizzle-orm';
import type { Db } from '../db/open';
import { accounts, sessions } from '../db/schema';
import { GameError } from '../http/errors';
import { hashSecret, hashToken, newRecoveryCode, newToken, plainCode, secretMatches } from './secrets';

export const SESSION_MS = 90 * 86_400_000;
const REFRESH_MS = 3_600_000;
const isDuplicate = (e: unknown) => { for (let x = e as { code?: string; cause?: unknown } | undefined; x; x = x.cause as typeof x) if (x.code === '23505') return true; return false; };

export class Accounts {
  constructor(private db: Db, private now: () => number) {}

  async register(email: string, password: string): Promise<{ id: string; recoveryCode: string }> {
    const id = randomUUID(), recoveryCode = newRecoveryCode();
    const [passwordHash, recoveryHash] = await Promise.all([hashSecret(password), hashSecret(plainCode(recoveryCode))]);
    try { await this.db.insert(accounts).values({ id, email, passwordHash, recoveryHash, createdAt: this.now() }); }
    catch (e) { if (isDuplicate(e)) throw new GameError('conflict', 'Mit dieser E-Mail-Adresse gibt es schon ein Konto.'); throw e; }
    return { id, recoveryCode };
  }
  async login(email: string, password: string): Promise<string> {
    const [a] = await this.db.select({ id: accounts.id, hash: accounts.passwordHash }).from(accounts).where(eq(accounts.email, email));
    if (!(await secretMatches(password, a?.hash))) throw new GameError('unauthorized', 'E-Mail oder Passwort stimmt nicht.');
    return a!.id;
  }
  /** Setzt mit dem Wiederherstellungscode ein neues Passwort. Der Code gilt nur einmal, und alle Geräte werden abgemeldet. */
  async recover(email: string, code: string, password: string): Promise<{ id: string; recoveryCode: string }> {
    const [a] = await this.db.select({ id: accounts.id, hash: accounts.recoveryHash }).from(accounts).where(eq(accounts.email, email));
    const wrong = () => new GameError('unauthorized', 'E-Mail oder Wiederherstellungscode stimmt nicht.');
    if (!(await secretMatches(plainCode(code), a?.hash))) throw wrong();
    const recoveryCode = newRecoveryCode(), [passwordHash, recoveryHash] = await Promise.all([hashSecret(password), hashSecret(plainCode(recoveryCode))]);
    await this.db.transaction(async (tx) => {
      const changed = await tx.update(accounts).set({ passwordHash, recoveryHash }).where(and(eq(accounts.id, a!.id), eq(accounts.recoveryHash, a!.hash))).returning({ id: accounts.id });
      if (!changed.length) throw wrong();
      await tx.delete(sessions).where(eq(sessions.accountId, a!.id));
    });
    return { id: a!.id, recoveryCode };
  }
  private async confirm(id: string, password: string) {
    const [a] = await this.db.select({ hash: accounts.passwordHash }).from(accounts).where(eq(accounts.id, id));
    if (!(await secretMatches(password, a?.hash))) throw new GameError('forbidden', 'Das Passwort stimmt nicht.');
  }
  /** Meldet alle anderen Geräte ab. */
  async changePassword(id: string, token: string, current: string, password: string) {
    await this.confirm(id, current);
    const passwordHash = await hashSecret(password);
    await this.db.transaction(async (tx) => {
      await tx.update(accounts).set({ passwordHash }).where(eq(accounts.id, id));
      await tx.delete(sessions).where(and(eq(sessions.accountId, id), ne(sessions.tokenHash, hashToken(token))));
    });
  }
  /** Ersetzt den Wiederherstellungscode, falls der alte verloren ging. */
  async renewCode(id: string, password: string): Promise<string> {
    await this.confirm(id, password);
    const recoveryCode = newRecoveryCode();
    await this.db.update(accounts).set({ recoveryHash: await hashSecret(plainCode(recoveryCode)) }).where(eq(accounts.id, id));
    return recoveryCode;
  }
  /** Löscht Konto, Sitzungen, Spielstand und Sicherungen endgültig. */
  async remove(id: string, password: string) { await this.confirm(id, password); await this.db.delete(accounts).where(eq(accounts.id, id)); }

  async openSession(accountId: string): Promise<string> {
    const token = newToken(), t = this.now();
    await this.db.insert(sessions).values({ tokenHash: hashToken(token), accountId, createdAt: t, seenAt: t });
    return token;
  }
  async closeSession(token: string) { await this.db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token))); }
  async whoIs(token: string): Promise<{ id: string; email: string } | null> {
    const tokenHash = hashToken(token), t = this.now();
    const [s] = await this.db.select({ id: accounts.id, email: accounts.email, seenAt: sessions.seenAt }).from(sessions).innerJoin(accounts, eq(accounts.id, sessions.accountId)).where(eq(sessions.tokenHash, tokenHash));
    if (!s || t - s.seenAt > SESSION_MS) return null;
    if (t - s.seenAt > REFRESH_MS) await this.db.update(sessions).set({ seenAt: t }).where(eq(sessions.tokenHash, tokenHash));
    return { id: s.id, email: s.email };
  }
  async dropExpiredSessions() { await this.db.delete(sessions).where(lt(sessions.seenAt, this.now() - SESSION_MS)); }
}
