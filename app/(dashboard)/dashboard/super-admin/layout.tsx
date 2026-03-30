import { requireRoles, requireSession } from "@/lib/auth/require-session";

/**
 * Todas las rutas bajo /dashboard/super-admin/* solo para super_admin.
 */
export default async function SuperAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession();
  requireRoles(session, ["super_admin"]);
  return <>{children}</>;
}
