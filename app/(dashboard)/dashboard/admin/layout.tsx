import { requireRoles, requireSession } from "@/lib/auth/require-session";

/** Área solo para administradores de ganaderos (vacas, etc.). */
export default async function RanchAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  return <>{children}</>;
}
