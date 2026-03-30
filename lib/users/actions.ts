"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { requireRoles, requireSession } from "@/lib/auth/require-session";
import { getPool } from "@/lib/db";
import type { RegisterRanchUserState } from "@/lib/users/register-ranch-user-types";
import {
  insertUserWithRanchMembership,
  ranchExistsById,
} from "@/lib/users/queries";

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: string }).code === "23505"
  );
}

const BCRYPT_ROUNDS = 10;

export async function registerRanchUserAction(
  _prev: RegisterRanchUserState,
  formData: FormData
): Promise<RegisterRanchUserState> {
  const session = await requireSession();
  requireRoles(session, ["super_admin"]);

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("password_confirm") ?? "");
  const ranchId = String(formData.get("ranch_id") ?? "").trim();
  const roleRaw = String(formData.get("role") ?? "").trim();

  if (!fullName) {
    return { error: "Indica el nombre completo." };
  }
  if (fullName.length > 255) {
    return { error: "El nombre es demasiado largo." };
  }
  if (!email || !email.includes("@")) {
    return { error: "Indica un correo electrónico válido." };
  }
  if (email.length > 255) {
    return { error: "El correo es demasiado largo." };
  }
  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres." };
  }
  if (password !== passwordConfirm) {
    return { error: "Las contraseñas no coinciden." };
  }
  if (!ranchId) {
    return { error: "Selecciona un rancho." };
  }
  if (roleRaw !== "ranch_admin" && roleRaw !== "rancher") {
    return { error: "Selecciona un rol válido." };
  }
  const role = roleRaw as "ranch_admin" | "rancher";

  const ranchOk = await ranchExistsById(ranchId);
  if (!ranchOk) {
    return { error: "El rancho seleccionado no existe." };
  }

  const passwordHash = bcrypt.hashSync(password, BCRYPT_ROUNDS);

  try {
    const { userId } = await insertUserWithRanchMembership({
      email,
      passwordHash,
      fullName,
      role,
      ranchId,
    });

    const pool = getPool();
    await writeAuditLog(pool, {
      userId: session.sub,
      action: "user.register_ranch",
      entityType: "user",
      entityId: userId,
      metadata: { email, role, ranchId },
    });

    revalidatePath("/dashboard/super-admin/usuarios");
    return { error: null, success: true };
  } catch (err) {
    if (isUniqueViolation(err)) {
      return {
        error: "Ya existe un usuario con ese correo electrónico.",
      };
    }
    return {
      error:
        "No se pudo registrar el usuario. Revisa los datos o inténtalo de nuevo.",
    };
  }
}
