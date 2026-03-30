import Link from "next/link";
import { requireSession } from "@/lib/auth/require-session";
import type { UserRole } from "@/lib/types/domain";

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super administrador",
  ranch_admin: "Administrador de ganaderos",
  rancher: "Ganadero",
};

export const metadata = {
  title: "Dashboard — Vacapp",
};

export default async function DashboardPage() {
  const session = await requireSession();

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <p className="text-sm font-medium uppercase tracking-wide text-green-800 dark:text-green-400">
        Sesión iniciada
      </p>
      <h1 className="mt-2 text-2xl font-bold text-stone-900 dark:text-stone-50">
        Hola, {session.name}
      </h1>
      <dl className="mt-6 space-y-3 text-lg">
        <div>
          <dt className="text-sm text-stone-500 dark:text-stone-400">Correo</dt>
          <dd className="text-stone-900 dark:text-stone-100">{session.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-stone-500 dark:text-stone-400">Rol</dt>
          <dd className="text-stone-900 dark:text-stone-100">
            {roleLabels[session.role]}
          </dd>
        </div>
      </dl>
      {session.role === "super_admin" ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50/80 p-4 dark:border-green-900 dark:bg-green-950/30">
          <p className="font-medium text-stone-900 dark:text-stone-50">
            Super administrador
          </p>
          <p className="mt-1 text-base text-stone-600 dark:text-stone-400">
            Crea y revisa ranchos del sistema.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/dashboard/super-admin/ranchos"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-green-800 px-4 text-base font-semibold text-white hover:opacity-95 dark:bg-green-600"
            >
              Ranchos
            </Link>
            <Link
              href="/dashboard/super-admin/usuarios"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-green-800/40 bg-white px-4 text-base font-semibold text-green-800 hover:bg-green-50 dark:border-green-500/50 dark:bg-stone-900 dark:text-green-400 dark:hover:bg-stone-800"
            >
              Usuarios
            </Link>
          </div>
        </div>
      ) : null}
      {session.role === "ranch_admin" ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50/80 p-4 dark:border-green-900 dark:bg-green-950/30">
          <p className="font-medium text-stone-900 dark:text-stone-50">
            Administrador de ganaderos
          </p>
          <p className="mt-1 text-base text-stone-600 dark:text-stone-400">
            Registra vacas y gestiona el hato de tus ranchos.
          </p>
          <Link
            href="/dashboard/admin/vacas/informacion"
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-800 px-4 text-base font-semibold text-white hover:opacity-95 dark:bg-green-600"
          >
            Ir a vacas
          </Link>
        </div>
      ) : null}
      {session.role === "rancher" ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50/80 p-4 dark:border-green-900 dark:bg-green-950/30">
          <p className="font-medium text-stone-900 dark:text-stone-50">
            Ganadero
          </p>
          <p className="mt-1 text-base text-stone-600 dark:text-stone-400">
            Consulta las vacas que te han asignado en tus ranchos.
          </p>
          <Link
            href="/dashboard/ganadero/vacas"
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-800 px-4 text-base font-semibold text-white hover:opacity-95 dark:bg-green-600"
          >
            Ver mis vacas
          </Link>
        </div>
      ) : null}
    </div>
  );
}
