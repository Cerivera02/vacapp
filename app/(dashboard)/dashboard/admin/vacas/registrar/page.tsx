import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { CreateCowForm } from "@/components/ranch-admin/create-cow-form";
import { requireSession } from "@/lib/auth/require-session";
import {
  getCowAssignmentOptions,
  getRanchesWhereUserIsAdmin,
} from "@/lib/cows/queries";

export const metadata = {
  title: "Registrar vacas — Vacapp",
  description: "Alta de vacas en tus ranchos.",
};

export default async function RanchAdminVacasRegistrarPage() {
  const session = await requireSession();
  const ranches = await getRanchesWhereUserIsAdmin(session.sub);

  const ranchersByRanch =
    ranches.length === 0
      ? {}
      : Object.fromEntries(
          await Promise.all(
            ranches.map(async (r) => [
              r.id,
              await getCowAssignmentOptions(r.id),
            ] as const)
          )
        );

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Vacas", href: "/dashboard/admin/vacas/informacion" },
            { label: "Registrar" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Registrar vacas
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Registra vacas con arete y nombre. La fecha de nacimiento es opcional
          si no la conoces. Puedes asignar el cuidado a un ganadero, a otro
          administrador del rancho o a ti mismo.
        </p>
      </div>

      {ranches.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-6 dark:border-amber-900 dark:bg-amber-950/40">
          <p className="text-base text-stone-800 dark:text-stone-200">
            No tienes ningún rancho asignado como administrador. Pide al super
            administrador que te vincule a un rancho.
          </p>
        </div>
      ) : (
        <CreateCowForm ranches={ranches} ranchersByRanch={ranchersByRanch} />
      )}
    </div>
  );
}
