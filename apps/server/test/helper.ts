import type { ErrorBody } from '@fc/protocol';
import { afterAll, beforeAll } from 'vitest';
import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { openDb, type OpenDb } from '../src/db/open';
import { buildApp, type AppOptions } from '../src/http/app';

/** Ein Server je Testdatei, mit Datenbank im Speicher und verstellbarer Uhr. */
export function testServer(options: Partial<AppOptions> = {}) {
  const t = { now: 1_800_000_000_000 } as { now: number; app: FastifyInstance; open: OpenDb };
  beforeAll(async () => { t.open = await openDb({}); t.app = await buildApp({ db: t.open.db, now: () => t.now, random: () => 0, ...options }); });
  afterAll(async () => { await t.app.close(); await t.open.close(); });
  return t;
}
let address = 0;
/** Ein Browser mit eigener Adresse und eigenem Cookie. */
export class Browser {
  cookie: { name: string; value: string } | null = null;
  setCookie = '';
  readonly ip = `10.0.${Math.floor(++address / 250)}.${address % 250}`;
  constructor(private server: { app: FastifyInstance }) {}
  async send<T = never>(method: 'GET' | 'POST' | 'DELETE', url: string, body?: unknown, headers: Record<string, string> = {}) {
    const r = await this.server.app.inject({ method, url, remoteAddress: this.ip, headers: { host: 'spiel.test', origin: 'http://spiel.test', ...headers }, cookies: this.cookie ? { [this.cookie.name]: this.cookie.value } : {}, ...(body !== undefined && { payload: body as object }) });
    const set = r.cookies[0];
    if (set) { this.cookie = set.value ? { name: set.name, value: set.value } : null; this.setCookie = String(r.headers['set-cookie']); }
    const json = r.body && String(r.headers['content-type']).includes('json') ? r.json() : null;
    return { status: r.statusCode, data: json as T, error: (json as ErrorBody | null)?.error, headers: r.headers };
  }
  get = <T>(url: string) => this.send<T>('GET', url);
  post = <T>(url: string, body: unknown = {}) => this.send<T>('POST', url, body);
}
export const profile = { playerName: 'Mara', farmName: 'Haselhof', birthday: { season: 'herbst', day: 11 } };
export const PASSWORD = 'nur-fuer-tests-1';
export const newEmail = () => `${randomUUID()}@example.test`;
export async function newPlayer(server: { app: FastifyInstance }, withFarm = true) {
  const b = new Browser(server), email = newEmail(), r = await b.post<{ recoveryCode: string }>('/api/account', { email, password: PASSWORD });
  if (withFarm) await b.post('/api/save', profile);
  return { b, email, code: r.data.recoveryCode };
}
export const sleep = (revision: number, id: string = randomUUID()) => ({ id, revision, commands: [{ type: 'sleep', at: 0, collapsed: false }] });
