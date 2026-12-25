import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import {
	drizzle as drizzlePglite,
	type PgliteDatabase,
} from "drizzle-orm/pglite";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * O banco é escolhido pelo ambiente, sem reescrita de código:
 *
 * - com `DATABASE_URL`: Postgres de verdade (produção);
 * - sem `DATABASE_URL`: PGlite embutido em `./data/pglite` (desenvolvimento
 *   e design-in-code), como sempre foi.
 */
const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as unknown as {
	pglite: PGlite | undefined;
	pgPool: Pool | undefined;
};

/** Pool do Postgres. Só existe quando `DATABASE_URL` está definida. */
export const pool: Pool | undefined = databaseUrl
	? (globalForDb.pgPool ?? new Pool({ connectionString: databaseUrl }))
	: undefined;

/** Instância do PGlite. Só existe quando `DATABASE_URL` não está definida. */
export const pglite: PGlite | undefined = databaseUrl
	? undefined
	: (globalForDb.pglite ?? new PGlite("./data/pglite"));

globalForDb.pgPool = pool;
globalForDb.pglite = pglite;

// Os dois drivers expõem a mesma API de consulta do Drizzle; o tipo do PGlite
// é mantido para não mudar a tipagem do restante do app e dos addons.
export const db: PgliteDatabase<typeof schema> = pool
	? (drizzlePg(pool, { schema }) as unknown as PgliteDatabase<typeof schema>)
	: drizzlePglite({ client: pglite as PGlite, schema });
