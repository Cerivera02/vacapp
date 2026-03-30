import type { ReactNode } from "react";

/** Agrupa rutas de vacas para poder revalidar con `revalidatePath(..., "layout")`. */
export default function RanchAdminVacasLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}
