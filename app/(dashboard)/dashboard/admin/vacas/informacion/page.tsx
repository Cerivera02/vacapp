import Link from "next/link";
import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { VacasListSection } from "@/components/ranch-admin/vacas-list-section";
import { requireSession } from "@/lib/auth/require-session";
import {
  getRanchesWhereUserIsAdmin,
  listCowsForAdminRanches,
} from "@/lib/cows/queries";
import { serializeCowListRows } from "@/lib/cows/serialize-cow-list";

export const metadata = {
  title: "Información de vacas — Vacapp",
  description: "Listado y gestión de vacas del rancho.",
};

export default async function RanchAdminVacasInformacionPage() {
  const session = await requireSession();
  const ranches = await getRanchesWhereUserIsAdmin(session.sub);
  const ranchIds = ranches.map((r) => r.id);
  const cows = await listCowsForAdminRanches(ranchIds);
  const cowsSerialized = serializeCowListRows(cows);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Información de vacas" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Información de vacas
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Consulta el listado y gestiona datos de cada animal: edición, cuadros
          de enfermedad, vacunas e historiales en solo lectura.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-50">
          Registro ({cows.length})
        </h2>
        {ranches.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-6 dark:border-amber-900 dark:bg-amber-950/40">
            <p className="text-base text-stone-800 dark:text-stone-200">
              No tienes ningún rancho asignado como administrador.
            </p>
          </div>
        ) : cows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            Aún no hay vacas registradas en tus ranchos. Usa{" "}
            <Link
              href="/dashboard/admin/vacas/registrar"
              className="font-medium text-green-800 underline-offset-2 hover:underline dark:text-green-400"
            >
              Registrar vacas
            </Link>{" "}
            para dar de alta animales.
          </p>
        ) : (
          <VacasListSection
            cows={cowsSerialized}
            showRanchName={ranches.length > 1}
          />
        )}
      </section>
    </div>
  );
}
