import { DashboardNavbar } from "@/components/layout/dashboard-navbar";
import { getSession } from "@/lib/auth/session";

/**
 * Shell común del área autenticada (`/dashboard` y rutas hijas).
 * Los grupos de rutas `(nombre)` no cambian la URL: todo sigue bajo `/dashboard/...`.
 *
 * Separar super admin / admin / ganadero:
 * - Por **rutas** (ej. `/dashboard/ganadero/vacas`, `/dashboard/admin/ganado`) y comprobación con `requireRoles`.
 * - Si el menú lateral u header cambian mucho por rol, añade un **layout anidado** solo en esa carpeta
 *   (ej. `dashboard/ganadero/layout.tsx`).
 */
export default async function DashboardGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-stone-50 dark:bg-stone-950">
      <DashboardNavbar userRole={session?.role ?? null} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
