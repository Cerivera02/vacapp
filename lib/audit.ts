import type { DbClient } from "@/lib/db";

export type AuditInput = {
  userId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

/**
 * Registra un evento en la bitácora (tabla audit_logs).
 * Usar desde acciones sensibles: altas/bajas, asignaciones, login, etc.
 */
export async function writeAuditLog(
  db: DbClient,
  input: AuditInput
): Promise<void> {
  const meta =
    input.metadata === undefined || input.metadata === null
      ? null
      : JSON.stringify(input.metadata);

  await db.query(
    `INSERT INTO audit_logs (
      user_id, action, entity_type, entity_id, metadata, ip_address, user_agent
    ) VALUES ($1, $2, $3, $4, $5::jsonb, $6::inet, $7)`,
    [
      input.userId,
      input.action,
      input.entityType,
      input.entityId ?? null,
      meta,
      input.ipAddress ?? null,
      input.userAgent ?? null,
    ]
  );
}
