import { getPool } from "@/lib/db";
import type { UserRole } from "@/lib/types/domain";

export type RanchUserListRow = {
  id: string;
  email: string;
  full_name: string;
  role: "ranch_admin" | "rancher";
  created_at: Date;
  ranch_id: string;
  ranch_name: string;
  estado: string;
  municipio: string;
};

/** Usuarios operativos con su rancho (para vista de super admin). */
export async function listRanchUsersForSuperAdmin(): Promise<RanchUserListRow[]> {
  const pool = getPool();
  const r = await pool.query<RanchUserListRow>(
    `SELECT u.id, u.email, u.full_name, u.role, u.created_at,
            r.id AS ranch_id, r.name AS ranch_name, r.estado, r.municipio
     FROM users u
     INNER JOIN ranch_members rm ON rm.user_id = u.id
     INNER JOIN ranches r ON r.id = rm.ranch_id
     WHERE u.role IN ('ranch_admin', 'rancher')
     ORDER BY u.created_at DESC
     LIMIT 200`
  );
  return r.rows;
}

export type InsertRanchUserParams = {
  email: string;
  passwordHash: string;
  fullName: string;
  role: "ranch_admin" | "rancher";
  ranchId: string;
};

/** Crea usuario y lo asocia al rancho en una sola transacción. */
export async function insertUserWithRanchMembership(
  params: InsertRanchUserParams
): Promise<{ userId: string }> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const u = await client.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, full_name, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [params.email, params.passwordHash, params.fullName, params.role]
    );
    const userId = u.rows[0]?.id;
    if (!userId) {
      throw new Error("No se pudo crear el usuario.");
    }
    await client.query(
      `INSERT INTO ranch_members (ranch_id, user_id, member_role)
       VALUES ($1, $2, $3)`,
      [params.ranchId, userId, params.role]
    );
    await client.query("COMMIT");
    return { userId };
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** Comprueba que el rancho exista. */
export async function ranchExistsById(ranchId: string): Promise<boolean> {
  const pool = getPool();
  const r = await pool.query(
    `SELECT 1 FROM ranches WHERE id = $1 LIMIT 1`,
    [ranchId]
  );
  return (r.rowCount ?? 0) > 0;
}

export async function getUserBrandingPhotoPath(
  userId: string
): Promise<string | null> {
  const pool = getPool();
  const r = await pool.query<{ branding_photo_path: string | null }>(
    `SELECT branding_photo_path FROM information_users WHERE user_id = $1`,
    [userId]
  );
  return r.rows[0]?.branding_photo_path ?? null;
}

export async function setUserBrandingPhotoPath(
  userId: string,
  relativePath: string | null
): Promise<void> {
  const pool = getPool();
  if (relativePath === null) {
    await pool.query(
      `UPDATE information_users
       SET branding_photo_path = NULL, updated_at = now()
       WHERE user_id = $1`,
      [userId]
    );
    return;
  }
  await pool.query(
    `INSERT INTO information_users (user_id, branding_photo_path)
     VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET
       branding_photo_path = EXCLUDED.branding_photo_path,
       updated_at = now()`,
    [userId, relativePath]
  );
}

/** Ganaderos en ranchos donde este usuario es administrador de ganaderos. */
export type RancherForAdminRow = {
  id: string;
  email: string;
  full_name: string;
  branding_photo_path: string | null;
  ranch_id: string;
  ranch_name: string;
  estado: string;
  municipio: string;
};

export async function listRanchersManagedByRanchAdmin(
  adminUserId: string
): Promise<RancherForAdminRow[]> {
  const pool = getPool();
  const r = await pool.query<RancherForAdminRow>(
    `SELECT u.id, u.email, u.full_name, iu.branding_photo_path,
            r.id AS ranch_id, r.name AS ranch_name, r.estado, r.municipio
     FROM users u
     LEFT JOIN information_users iu ON iu.user_id = u.id
     INNER JOIN ranch_members rm_r
       ON rm_r.user_id = u.id AND rm_r.member_role = 'rancher'
     INNER JOIN ranch_members rm_a
       ON rm_a.ranch_id = rm_r.ranch_id
       AND rm_a.user_id = $1
       AND rm_a.member_role = 'ranch_admin'
     INNER JOIN ranches r ON r.id = rm_r.ranch_id
     WHERE u.role = 'rancher'
     ORDER BY r.name, u.full_name, u.email`,
    [adminUserId]
  );
  return r.rows;
}

/** El administrador comparte al menos un rancho con este usuario como ganadero. */
export async function ranchAdminManagesRancher(
  adminUserId: string,
  rancherUserId: string
): Promise<boolean> {
  const pool = getPool();
  const r = await pool.query(
    `SELECT 1
     FROM ranch_members rm_a
     INNER JOIN ranch_members rm_r
       ON rm_r.ranch_id = rm_a.ranch_id
       AND rm_r.user_id = $2
       AND rm_r.member_role = 'rancher'
     WHERE rm_a.user_id = $1 AND rm_a.member_role = 'ranch_admin'
     LIMIT 1`,
    [adminUserId, rancherUserId]
  );
  return (r.rowCount ?? 0) > 0;
}

export async function getUserRoleAndBranding(
  userId: string
): Promise<{ role: UserRole; branding_photo_path: string | null } | null> {
  const pool = getPool();
  const r = await pool.query<{ role: UserRole; branding_photo_path: string | null }>(
    `SELECT u.role, iu.branding_photo_path
     FROM users u
     LEFT JOIN information_users iu ON iu.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );
  return r.rows[0] ?? null;
}
