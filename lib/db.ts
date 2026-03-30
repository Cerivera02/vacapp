import pg from "pg";

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (pool) return pool;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL no está definida.");
  }
  pool = new pg.Pool({ connectionString: url });
  return pool;
}

/** Pool o cliente de transacción (mismo método `query`). */
export type DbClient = pg.Pool | pg.PoolClient;
