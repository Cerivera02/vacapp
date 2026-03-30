"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { requireRoles, requireSession } from "@/lib/auth/require-session";
import { getPool } from "@/lib/db";
import type { CreateRanchState } from "@/lib/ranches/create-ranch-types";
import { insertRanch } from "@/lib/ranches/queries";

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: string }).code === "23505"
  );
}

export async function createRanchAction(
  _prev: CreateRanchState,
  formData: FormData
): Promise<CreateRanchState> {
  const session = await requireSession();
  requireRoles(session, ["super_admin"]);

  const name = String(formData.get("name") ?? "").trim();
  const estado = String(formData.get("estado") ?? "").trim();
  const municipio = String(formData.get("municipio") ?? "").trim();

  if (!name) {
    return { error: "Escribe el nombre del rancho." };
  }
  if (!estado) {
    return { error: "Indica el estado." };
  }
  if (!municipio) {
    return { error: "Indica el municipio." };
  }
  if (name.length > 255) {
    return { error: "El nombre no puede superar 255 caracteres." };
  }
  if (estado.length > 128 || municipio.length > 128) {
    return { error: "Estado y municipio: máximo 128 caracteres cada uno." };
  }

  try {
    const ranch = await insertRanch(name, estado, municipio);
    const pool = getPool();
    await writeAuditLog(pool, {
      userId: session.sub,
      action: "ranch.create",
      entityType: "ranch",
      entityId: ranch.id,
      metadata: {
        name: ranch.name,
        estado: ranch.estado,
        municipio: ranch.municipio,
      },
    });
    revalidatePath("/dashboard/super-admin/ranchos");
    return { error: null, success: true };
  } catch (err) {
    if (isUniqueViolation(err)) {
      return {
        error:
          "Ya existe un rancho con el mismo nombre en ese estado y municipio.",
      };
    }
    return {
      error:
        "No se pudo guardar el rancho. Revisa la conexión o inténtalo de nuevo.",
    };
  }
}
