import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GAME_TITLE } from '@fl/shared';
import { openDb } from './db';
import { Game } from './game';
import { startServer } from './server';

const root = fileURLToPath(new URL('../../../', import.meta.url)), dist = `${root}apps/client/dist`;
// Bei Render ist die Platte nach jedem Neustart leer. Ohne Datenbank gingen alle Farmen still verloren, deshalb lieber gar nicht erst starten.
const hosted = !!process.env.RENDER;
if (hosted && !process.env.DATABASE_URL && !process.env.FL_DATA_DIR) throw new Error('DATABASE_URL fehlt. Bitte die Datenbank mit dem Dienst verbinden.');
const { db, close } = await openDb({ url: process.env.DATABASE_URL, dir: process.env.FL_DATA_DIR ?? `${root}.data/pg` });
/** Nur zum Testen: verschiebt die Serverzeit, z. B. um Pflanzen reifen zu lassen. */
const argPort = process.argv.find((a) => a.startsWith('--port='))?.slice(7);
const offset = Number(process.env.FL_TIME_OFFSET_MS ?? 0);
const server = startServer(new Game(db), { port: Number(argPort ?? process.env.PORT ?? 3001), clock: () => Date.now() + offset, staticDir: fs.existsSync(dist) ? fileURLToPath(new URL('../../client/dist', import.meta.url)) : undefined, proxied: hosted });
console.log(`${GAME_TITLE}: Server auf Port ${await server.ready}, Datenbank ${process.env.DATABASE_URL ? 'PostgreSQL' : 'eingebettet (.data/pg)'}`);
let stopping = false;
for (const sig of ['SIGINT', 'SIGTERM'] as const) process.on(sig, async () => { if (stopping) return; stopping = true; await server.close(); await close(); process.exit(0); });
