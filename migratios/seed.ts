/**
 * Datos iniciales de desarrollo.
 * Uso: npx tsx migratios/seed.ts
 * Ejecutar después de db:migrate.
 */
import pg from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const rounds = 10;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL no está definida.");

  const pool = new pg.Pool({ connectionString: url });
  const client = await pool.connect();

  try {
    const count = await client.query(`SELECT COUNT(*)::int AS c FROM users`);
    if ((count.rows[0] as { c: number }).c > 0) {
      console.log(
        "Seed omitido: ya existen usuarios. Vacía la base o borra datos manualmente para re-sembrar."
      );
      return;
    }

    const superPass = process.env.SEED_SUPER_ADMIN_PASSWORD ?? "Cambiar123!";
    const adminPass = process.env.SEED_RANCH_ADMIN_PASSWORD ?? "Cambiar123!";
    const rancherPass = process.env.SEED_RANCHER_PASSWORD ?? "Cambiar123!";

    const hash = (p: string) => bcrypt.hashSync(p, rounds);

    await client.query("BEGIN");

    const superAdmin = await client.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, full_name, role)
       VALUES ($1, $2, $3, 'super_admin')
       RETURNING id`,
      ["super@vacapp.local", hash(superPass), "Super administrador (demo)"]
    );

    const ranchAdmin = await client.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, full_name, role)
       VALUES ($1, $2, $3, 'ranch_admin')
       RETURNING id`,
      ["admin@vacapp.local", hash(adminPass), "Administrador de ganaderos (demo)"]
    );

    const rancher = await client.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, full_name, role)
       VALUES ($1, $2, $3, 'rancher')
       RETURNING id`,
      ["ganadero@vacapp.local", hash(rancherPass), "Ganadero (demo)"]
    );

    const ranch = await client.query<{ id: string }>(
      `INSERT INTO ranches (name, estado, municipio) VALUES ($1, $2, $3) RETURNING id`,
      ["Rancho demo Las Flores", "Jalisco", "Guadalajara"]
    );

    const ranchId = ranch.rows[0]!.id;
    const adminId = ranchAdmin.rows[0]!.id;
    const rancherId = rancher.rows[0]!.id;

    await client.query(
      `INSERT INTO ranch_members (ranch_id, user_id, member_role) VALUES
       ($1, $2, 'ranch_admin'),
       ($1, $3, 'rancher')`,
      [ranchId, adminId, rancherId]
    );

    const cow = await client.query<{ id: string }>(
      `INSERT INTO cows (ranch_id, ear_tag, name, birth_date, assigned_to_user_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [ranchId, "AR-001", "Canela", "2021-04-15", rancherId]
    );

    const cowId = cow.rows[0]!.id;

    await client.query(
      `INSERT INTO calvings (cow_id, calving_date, notes)
       VALUES ($1, $2, $3)`,
      [cowId, "2024-02-10", "Cría macho, sin complicaciones."]
    );

    await client.query(
      `INSERT INTO vaccinations (cow_id, applied_date, category, vaccine_name, notes)
       VALUES
       ($1, $2, 'preventive', 'Brucelosis RB51', NULL),
       ($1, $3, 'disease_treatment', 'Antibiótico (mastitis leve)', 'Tratamiento 5 días.')`,
      [cowId, "2024-01-05", "2023-11-20"]
    );

    await client.query(
      `INSERT INTO disease_records (cow_id, onset_date, disease_name, notes, resolved_date)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        cowId,
        "2023-11-18",
        "Mastitis leve",
        "Cuarentena y tratamiento.",
        "2023-11-25",
      ]
    );

    await client.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [
        superAdmin.rows[0]!.id,
        "seed.initial",
        "system",
        ranchId,
        JSON.stringify({ message: "Seed inicial de desarrollo" }),
      ]
    );

    await client.query("COMMIT");

    console.log("Seed completado.");
    console.log("  Super admin: super@vacapp.local");
    console.log("  Admin rancho: admin@vacapp.local");
    console.log("  Ganadero: ganadero@vacapp.local");
    console.log(
      "  Contraseñas por defecto: Cambiar123! (o las definidas en SEED_*_PASSWORD)"
    );
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
