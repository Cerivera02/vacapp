/**
 * Ejecutor de migraciones SQL (sin ORM).
 * Uso:
 *   npx tsx migratios/migrate.ts
 *   npx tsx migratios/migrate.ts --status
 * Requiere DATABASE_URL en .env
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import pg from "pg";
import "dotenv/config";

const MIGRATIONS_DIR = join(process.cwd(), "migratios", "migrations");

function getPool() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL no está definida en el entorno.");
  }
  return new pg.Pool({ connectionString: url });
}

async function listMigrationFiles(): Promise<string[]> {
  const entries = await readdir(MIGRATIONS_DIR);
  return entries
    .filter((f) => f.endsWith(".sql"))
    .sort((a, b) => a.localeCompare(b));
}

async function migrationsTableExists(
  client: pg.PoolClient
): Promise<boolean> {
  const r = await client.query<{ exists: boolean }>(
    `SELECT EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'schema_migrations'
    ) AS exists`
  );
  return Boolean(r.rows[0]?.exists);
}

async function showStatus(pool: pg.Pool) {
  const client = await pool.connect();
  try {
    if (!(await migrationsTableExists(client))) {
      console.log(
        "Estado: aún no hay migraciones aplicadas (tabla schema_migrations no existe)."
      );
      const pending = await listMigrationFiles();
      console.log("Pendientes:", pending.join(", ") || "(ningún .sql)");
      return;
    }
    const applied = await client.query<{ name: string; applied_at: string }>(
      `SELECT name, applied_at::text FROM schema_migrations ORDER BY applied_at`
    );
    const all = await listMigrationFiles();
    const appliedSet = new Set(applied.rows.map((r) => r.name));
    console.log("Aplicadas:");
    for (const row of applied.rows) {
      console.log(`  ✓ ${row.name}  (${row.applied_at})`);
    }
    const pending = all.filter((n) => !appliedSet.has(n));
    if (pending.length) {
      console.log("Pendientes:");
      for (const p of pending) console.log(`  ○ ${p}`);
    } else {
      console.log("Pendientes: ninguna.");
    }
  } finally {
    client.release();
  }
}

async function runMigrations(pool: pg.Pool) {
  const files = await listMigrationFiles();
  if (!files.length) {
    console.log("No hay archivos .sql en migratios/migrations.");
    return;
  }

  const client = await pool.connect();
  try {
    for (const file of files) {
      const tableOk = await migrationsTableExists(client);
      if (tableOk) {
        const done = await client.query(
          `SELECT 1 FROM schema_migrations WHERE name = $1`,
          [file]
        );
        if (done.rowCount) {
          console.log(`Omitido (ya aplicada): ${file}`);
          continue;
        }
      }

      const sql = await readFile(join(MIGRATIONS_DIR, file), "utf8");
      console.log(`Aplicando: ${file}`);

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(`INSERT INTO schema_migrations (name) VALUES ($1)`, [
          file,
        ]);
        await client.query("COMMIT");
        console.log(`  OK: ${file}`);
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      }
    }
    console.log("Migraciones finalizadas.");
  } finally {
    client.release();
  }
}

const statusOnly = process.argv.includes("--status");

const pool = getPool();
if (statusOnly) {
  showStatus(pool)
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(() => pool.end());
} else {
  runMigrations(pool)
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(() => pool.end());
}
