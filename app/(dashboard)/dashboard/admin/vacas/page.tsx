import { redirect } from "next/navigation";

/** Entrada antigua `/dashboard/admin/vacas` → vista principal de listado. */
export default function RanchAdminVacasIndexPage() {
  redirect("/dashboard/admin/vacas/informacion");
}
