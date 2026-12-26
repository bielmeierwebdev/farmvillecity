import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
const migrationsFolder = fileURLToPath(new URL('../drizzle', import.meta.url));

/**
 * Mit `url` echtes PostgreSQL, sonst eingebettetes Postgres (PGlite) im Ordner `dir`.
 * Ohne `dir` liegt die Datenbank nur im Speicher (Tests).
 */
export async function openDb(o: { url?: string; dir?: string }): Promise<{ db: Db; close: () => Promise<void> }> {
  if (o.url) {
    const [{ drizzle }, { migrate }, { default: pg }] = await Promise.all([import('drizzle-orm/node-postgres'), import('drizzle-orm/node-postgres/migrator'), import('pg')]);
    const pool = new pg.Pool({ connectionString: o.url, connectionTimeoutMillis: 15_000 });
    // Startet die Datenbank neu, meldet der Vorrat ruhende Verbindungen als Fehler. Er baut danach selbst neue auf.
    pool.on('error', (e) => console.error('Datenbankverbindung verloren:', e.message));
    const db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder });
    return { db: db as unknown as Db, close: () => pool.end() };
  }
  const [{ drizzle }, { migrate }, { PGlite }] = await Promise.all([import('drizzle-orm/pglite'), import('drizzle-orm/pglite/migrator'), import('@electric-sql/pglite')]);
  if (o.dir) fs.mkdirSync(o.dir, { recursive: true });
  const client = new PGlite(o.dir), db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder });
  return { db: db as unknown as Db, close: () => client.close() };
}
