import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
export interface OpenDb { db: Db; close: () => Promise<void> }
const running = (pid: number) => { try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM'; } };

/** Zwei Server auf demselben Datenordner würden ihn beschädigen. Eine Datei mit der Prozessnummer verhindert das. */
function lock(dir: string): () => void {
  const file = `${dir}.lock`, held = fs.existsSync(file) ? Number(fs.readFileSync(file, 'utf8')) : 0;
  if (held && held !== process.pid && running(held)) throw new Error(`Der Datenordner ${dir} wird schon von Prozess ${held} benutzt. Läuft der Server bereits? Falls nicht, lösche ${file}.`);
  fs.writeFileSync(file, String(process.pid));
  return () => fs.rmSync(file, { force: true });
}

/** Bereich in der PostgreSQL-Datenbank. So stört das Spiel keine anderen Tabellen, auch nicht die des Vorgängers. */
export const DB_SCHEMA = 'farmville_city';
/** Mit `url` echtes PostgreSQL, sonst eingebettetes (PGlite) im Ordner `dir`. Ohne beides nur im Speicher, für Tests. */
export async function openDb(o: { url?: string; dir?: string; migrations?: string }): Promise<OpenDb> {
  const migrationsFolder = o.migrations ?? fileURLToPath(new URL(import.meta.url.includes('/dist/') ? '../drizzle' : '../../drizzle', import.meta.url));
  if (o.url) {
    const [{ drizzle }, { migrate }, { default: pg }] = await Promise.all([import('drizzle-orm/node-postgres'), import('drizzle-orm/node-postgres/migrator'), import('pg')]);
    const pool = new pg.Pool({ connectionString: o.url, connectionTimeoutMillis: 15_000, options: `-c search_path=${DB_SCHEMA}` });
    pool.on('error', (e) => console.error('Datenbankverbindung verloren:', e.message));
    const db = drizzle(pool, { schema });
    await pool.query(`create schema if not exists ${DB_SCHEMA}`);
    await migrate(db, { migrationsFolder, migrationsSchema: DB_SCHEMA });
    return { db: db as unknown as Db, close: () => pool.end() };
  }
  const [{ drizzle }, { migrate }, { PGlite }] = await Promise.all([import('drizzle-orm/pglite'), import('drizzle-orm/pglite/migrator'), import('@electric-sql/pglite')]);
  if (o.dir) fs.mkdirSync(o.dir, { recursive: true });
  const unlock = o.dir ? lock(o.dir) : () => {};
  try {
    const client = new PGlite(o.dir), db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder });
    return { db: db as unknown as Db, close: async () => { await client.close(); unlock(); } };
  } catch (e) { unlock(); throw e; }
}
