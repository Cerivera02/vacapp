import { requireRoles, requireSession } from "@/lib/auth/require-session";

/** Área solo para ganaderos (consulta de vacas asignadas). */
export default async function GanaderoLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession();
  requireRoles(session, ["rancher"]);
  return <>{children}</>;
}
