import { redirect } from "next/navigation";
import type { SessionPayload } from "@/lib/auth/jwt";
import { getSession } from "@/lib/auth/session";
import type { UserRole } from "@/lib/types/domain";

/** Garantiza sesión o redirige a login (útil en páginas del área autenticada). */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

/** Restringe por rol; si no corresponde, redirige al dashboard base. */
export function requireRoles(
  session: SessionPayload,
  allowed: readonly UserRole[]
): void {
  if (!allowed.includes(session.role)) {
    redirect("/dashboard");
  }
}
