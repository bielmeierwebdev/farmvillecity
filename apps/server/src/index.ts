import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAME_TITLE } from '@fc/content';
import { openDb } from './db/open';
import { buildApp } from './http/app';

const root = fileURLToPath(new URL('../../../', import.meta.url)), /** Render setzt diese Variable selbst */ hosted = !!process.env.RENDER, production = hosted || process.env.NODE_ENV === 'production', url = process.env.DATABASE_URL;
// Bei vielen Hostern ist die Platte nach jedem Neustart leer. Lieber gar nicht starten als Farmen still verlieren.
if (production && !url && !process.env.FC_DATA_DIR) throw new Error('Im Betrieb braucht es DATABASE_URL (PostgreSQL) oder FC_DATA_DIR (dauerhafter Ordner).');
// Beim Entwickeln steht der Port im Aufruf, denn PORT gehört dort oft schon der Oberfläche.
const fixedPort = process.argv.find((a) => a.startsWith('--port='))?.slice(7);
const dir = process.env.FC_DATA_DIR ?? path.join(root, '.data', 'pg'), port = Number(fixedPort ?? process.env.PORT ?? 3180);
const { db, close } = await openDb({ url, dir });
const app = await buildApp({ db, secure: hosted || process.env.FC_SECURE === '1', trustProxy: process.env.FC_TRUST_PROXY === '1', ...(hosted && { addressHeader: 'cf-connecting-ip' }), clientDir: `${root}apps/client/dist` });
let stopping = false;
const stop = async () => { if (stopping) return; stopping = true; await app.close(); await close(); process.exit(0); };
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, stop);
try { await app.listen({ port, host: process.env.HOST ?? (production ? '0.0.0.0' : '127.0.0.1') }); }
catch (e) { console.error(e instanceof Error ? e.message : e); await close(); process.exit(1); }
console.log(`${GAME_TITLE}: Server auf Port ${port}, Datenbank ${url ? 'PostgreSQL' : `eingebettet (${dir})`}`);
