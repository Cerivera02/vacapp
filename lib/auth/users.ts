import { getPool } from "@/lib/db";
import type { UserRole } from "@/lib/types/domain";

export type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
};

export async function findUserByEmail(
  email: string
): Promise<UserRow | null> {
  const pool = getPool();
  const r = await pool.query<UserRow>(
    `SELECT id, email, password_hash, full_name, role
     FROM users WHERE lower(email) = lower($1) LIMIT 1`,
    [email.trim()]
  );
  return r.rows[0] ?? null;
}
