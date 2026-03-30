"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit";
import { findUserByEmail } from "@/lib/auth/users";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import {
  getSessionMaxAgeSeconds,
  signSessionToken,
} from "@/lib/auth/jwt";
import { getPool } from "@/lib/db";

export type LoginState = {
  error: string | null;
};

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Indica correo y contraseña." };
  }

  let user;
  try {
    user = await findUserByEmail(email);
  } catch {
    return {
      error: "No se pudo conectar a la base de datos. Revisa la configuración.",
    };
  }

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return { error: "Correo o contraseña incorrectos." };
  }

  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.full_name,
    role: user.role,
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: getSessionMaxAgeSeconds(),
  });

  try {
    const pool = getPool();
    await writeAuditLog(pool, {
      userId: user.id,
      action: "auth.login",
      entityType: "user",
      entityId: user.id,
      metadata: { email: user.email },
    });
  } catch {
    // La sesión ya quedó; no bloqueamos el login si falla la bitácora
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}
