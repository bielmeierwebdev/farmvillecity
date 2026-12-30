import fs from 'node:fs';
import cookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { ChangePasswordSchema, ClaimGiftSchema, CommandRequestSchema, ConfirmSchema, CreateSaveSchema, FriendCodeSchema, FriendSchema, TasteSchema, LoginSchema, RecoverSchema, RegisterSchema, RestoreSchema, SendGiftSchema, type BackupView, type CommandResult, type ErrorBody, type ErrorCode, type FriendProfile, type FriendsView, type RecoveryCodeView, type SaveView, type SessionView } from '@fc/protocol';
import type { Random } from '@fc/rules';
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import { Accounts, SESSION_MS } from '../accounts/accounts';
import { throttle } from '../accounts/throttle';
import { runCommands } from '../commands/run';
import type { Db } from '../db/open';
import { Friends } from '../friends/friends';
import { listBackups } from '../saves/backups';
import { SaveStore } from '../saves/store';
import { GameError, parse, STATUS } from './errors';

export interface AppOptions {
  db: Db;
  now?: () => number;
  /** nur für Tests: ersetzt den Zufall, der sonst fest zu Farm und Tag gehört */
  random?: Random;
  /** Über HTTPS erreichbar: Cookie nur verschlüsselt senden */
  secure?: boolean;
  /** Der Server steht hinter dem Vermittler eines Hosters, der die echte Adresse mitschickt. */
  trustProxy?: boolean;
  /** Kopfzeile, in der ein vorgeschalteter Dienst die echte Adresse nennt. Nur setzen, wenn er sie selbst überschreibt. */
  addressHeader?: string;
  /** Ordner mit dem gebauten Client */
  clientDir?: string;
}
const CSP = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

export async function buildApp(o: AppOptions): Promise<FastifyInstance> {
  const now = o.now ?? Date.now, secure = o.secure ?? false;
  const app = Fastify({ trustProxy: o.trustProxy ?? false, bodyLimit: 32 * 1024, logger: false });
  const ipOf = (req: FastifyRequest) => { const h = o.addressHeader && req.headers[o.addressHeader]; return typeof h === 'string' && h ? h : req.ip; };
  const accounts = new Accounts(o.db, now), saves = new SaveStore(o.db, now, o.random), friends = new Friends(o.db, now, saves);
  const cookieName = secure ? '__Host-fc_session' : 'fc_session', cookieOptions = { path: '/', httpOnly: true, sameSite: 'lax' as const, secure };
  await app.register(cookie);
  // Nur JSON: Ein Formular auf einer fremden Seite kann das nicht senden.
  app.removeContentTypeParser('text/plain');

  const perAddress = throttle(240, 120, now), signIns = throttle(6, 12, now), signUps = throttle(1, 8, now), perEmail = throttle(2, 8, now), codes = throttle(6, 15, now);
  const slow = (ok: boolean) => { if (!ok) throw new GameError('too_many', 'Das waren zu viele Versuche. Bitte warte eine Minute.'); };

  app.addHook('onRequest', async (req, reply) => {
    reply.headers({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'same-origin', 'Content-Security-Policy': CSP, ...(secure && { 'Strict-Transport-Security': 'max-age=31536000' }) });
    if (!req.url.startsWith('/api/')) return;
    reply.header('Cache-Control', 'no-store');
    if (!perAddress(ipOf(req))) throw new GameError('too_many', 'Das waren zu viele Anfragen auf einmal. Bitte warte kurz.');
    if (req.method === 'GET' || req.method === 'HEAD') return;
    const { origin } = req.headers;
    if (origin !== undefined && hostOf(origin) !== req.host) throw new GameError('forbidden', 'Diese Anfrage kommt von einer fremden Seite.');
  });
  app.setErrorHandler((e, _req, reply) => {
    const send = (code: ErrorCode, message: string) => reply.status(STATUS[code]).send({ error: { code, message } } satisfies ErrorBody);
    if (e instanceof GameError) return send(e.code, e.message);
    const status = (e as { statusCode?: number }).statusCode;
    if (status && status >= 400 && status < 500) return send('invalid', 'Die Anfrage ist ungültig.');
    console.error(e);
    return send('internal', 'Da ist etwas schiefgegangen. Bitte versuche es noch einmal.');
  });

  const me = async (req: FastifyRequest) => {
    const token = req.cookies[cookieName], account = token ? await accounts.whoIs(token) : null;
    if (!account) throw new GameError('unauthorized', 'Bitte melde dich an.');
    return { ...account, token: token! };
  };
  const signIn = async (req: FastifyRequest, reply: FastifyReply, accountId: string) => {
    const old = req.cookies[cookieName];
    if (old) await accounts.closeSession(old);
    reply.setCookie(cookieName, await accounts.openSession(accountId), { ...cookieOptions, maxAge: SESSION_MS / 1000 });
  };

  app.get('/healthz', async () => 'ok');
  app.get('/api/session', async (req, reply): Promise<SessionView> => {
    const token = req.cookies[cookieName], account = token ? await accounts.whoIs(token) : null;
    if (!account) { if (token) reply.clearCookie(cookieName, cookieOptions); return { account: null, save: null }; }
    return { account: { email: account.email }, save: await saves.load(account.id) };
  });
  app.post('/api/session', async (req, reply): Promise<SessionView> => {
    slow(signIns(ipOf(req)));
    const { email, password } = parse(LoginSchema, req.body);
    slow(perEmail(email));
    const id = await accounts.login(email, password);
    await signIn(req, reply, id);
    return { account: { email }, save: await saves.load(id) };
  });
  app.delete('/api/session', async (req, reply) => {
    const token = req.cookies[cookieName];
    if (token) await accounts.closeSession(token);
    return reply.clearCookie(cookieName, cookieOptions).status(204).send();
  });

  app.post('/api/account', async (req, reply): Promise<RecoveryCodeView> => {
    const { email, password } = parse(RegisterSchema, req.body);
    slow(signUps(ipOf(req)));
    const { id, recoveryCode } = await accounts.register(email, password);
    await signIn(req, reply, id);
    return { recoveryCode };
  });
  app.post('/api/account/recover', async (req, reply): Promise<RecoveryCodeView> => {
    slow(signIns(ipOf(req)));
    const { email, code, password } = parse(RecoverSchema, req.body);
    slow(perEmail(email));
    const { id, recoveryCode } = await accounts.recover(email, code, password);
    await signIn(req, reply, id);
    return { recoveryCode };
  });
  app.post('/api/account/password', async (req, reply) => {
    const { id, email, token } = await me(req), body = parse(ChangePasswordSchema, req.body);
    slow(perEmail(email));
    await accounts.changePassword(id, token, body.current, body.password);
    return reply.status(204).send();
  });
  app.post('/api/account/code', async (req): Promise<RecoveryCodeView> => {
    const { id, email } = await me(req), { password } = parse(ConfirmSchema, req.body);
    slow(perEmail(email));
    return { recoveryCode: await accounts.renewCode(id, password) };
  });
  app.post('/api/account/delete', async (req, reply) => {
    const { id, email } = await me(req), { password } = parse(ConfirmSchema, req.body);
    slow(perEmail(email));
    await accounts.remove(id, password);
    return reply.clearCookie(cookieName, cookieOptions).status(204).send();
  });

  app.post('/api/save', async (req): Promise<SaveView> => { const { id } = await me(req); return saves.create(id, parse(CreateSaveSchema, req.body)); });
  app.post('/api/save/command', async (req): Promise<CommandResult> => { const { id } = await me(req); return runCommands(saves, id, parse(CommandRequestSchema, req.body)); });
  app.get('/api/save/backups', async (req): Promise<BackupView[]> => { const { id } = await me(req); return listBackups(o.db, id); });
  app.post('/api/save/restore', async (req): Promise<SaveView> => { const { id } = await me(req), b = parse(RestoreSchema, req.body); return saves.restore(id, b.revision, b.dayIndex); });

  app.get('/api/friends', async (req): Promise<FriendsView> => { const { id } = await me(req); return friends.view(id); });
  app.post('/api/friends/ask', async (req): Promise<{ result: 'asked' | 'friends' }> => { const { id } = await me(req), { code } = parse(FriendCodeSchema, req.body); slow(codes(id)); return { result: await friends.ask(id, code) }; });
  app.post('/api/friends/accept', async (req, reply) => { const { id } = await me(req); await friends.accept(id, parse(FriendSchema, req.body).friend); return reply.status(204).send(); });
  app.post('/api/friends/remove', async (req, reply) => { const { id } = await me(req); await friends.remove(id, parse(FriendSchema, req.body).friend); return reply.status(204).send(); });
  app.post('/api/friends/gift', async (req, reply) => { const { id } = await me(req), b = parse(SendGiftSchema, req.body); await friends.send(id, b.friend, b.gift); return reply.status(204).send(); });
  app.post('/api/friends/claim', async (req): Promise<CommandResult> => { const { id } = await me(req), b = parse(ClaimGiftSchema, req.body); return friends.claim(id, b.gift, b.revision); });

  app.post('/api/friends/taste', async (req): Promise<CommandResult> => { const { id } = await me(req); return friends.taste(id, parse(TasteSchema, req.body)); });
  app.get('/api/friends/profile/:friend', async (req): Promise<FriendProfile> => { const { id } = await me(req); return friends.profile(id, parse(FriendSchema, req.params).friend); });

  const missing = (reply: FastifyReply) => reply.status(404).send({ error: { code: 'not_found', message: 'Das gibt es hier nicht.' } } satisfies ErrorBody);
  if (o.clientDir && fs.existsSync(o.clientDir)) {
    await app.register(fastifyStatic, { root: o.clientDir, setHeaders: (res, file) => { if (/-[\w-]{8}\.(js|css|woff2?|ogg|mp3)$/.test(file)) res.header('Cache-Control', 'public, max-age=31536000, immutable'); } });
    app.setNotFoundHandler((req, reply) => (req.method === 'GET' && !req.url.startsWith('/api/') && !/\.\w+$/.test(req.url.split('?')[0]!) ? reply.sendFile('index.html') : missing(reply)));
  } else app.setNotFoundHandler((_req, reply) => missing(reply));

  const sweep = setInterval(() => { accounts.dropExpiredSessions().catch(console.error); }, 6 * 3_600_000);
  sweep.unref();
  app.addHook('onClose', async () => clearInterval(sweep));
  return app;
}
const hostOf = (origin: string) => { try { return new URL(origin).host; } catch { return null; } };
