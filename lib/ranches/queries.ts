import { getPool } from "@/lib/db";

export type RanchRow = {
  id: string;
  name: string;
  estado: string;
  municipio: string;
  created_at: Date;
};

export async function listRanches(): Promise<RanchRow[]> {
  const pool = getPool();
  const r = await pool.query<RanchRow>(
    `SELECT id, name, estado, municipio, created_at
     FROM ranches
     ORDER BY estado, municipio, name`
  );
  return r.rows;
}

export async function insertRanch(
  name: string,
  estado: string,
  municipio: string
): Promise<RanchRow> {
  const pool = getPool();
  const r = await pool.query<RanchRow>(
    `INSERT INTO ranches (name, estado, municipio)
     VALUES ($1, $2, $3)
     RETURNING id, name, estado, municipio, created_at`,
    [name, estado, municipio]
  );
  const row = r.rows[0];
  if (!row) {
    throw new Error("No se pudo crear el rancho.");
  }
  return row;
}
