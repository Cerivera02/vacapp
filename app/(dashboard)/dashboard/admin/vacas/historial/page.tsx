import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { VacasHistorialPanel } from "@/components/ranch-admin/vacas-historial-panel";
import type { VacasHistorialEventSerialized } from "@/components/ranch-admin/vacas-historial-types";
import { requireSession } from "@/lib/auth/require-session";
import {
  getRanchesWhereUserIsAdmin,
  listRanchHistoryForAdminRanches,
} from "@/lib/cows/queries";

export const metadata = {
  title: "Historial de vacas — Vacapp",
  description: "Bitácora de enfermedades, vacunas y pariciones.",
};

export default async function RanchAdminVacasHistorialPage() {
  const session = await requireSession();
  const ranches = await getRanchesWhereUserIsAdmin(session.sub);
  const ranchIds = ranches.map((r) => r.id);
  const rows =
    ranchIds.length === 0
      ? []
      : await listRanchHistoryForAdminRanches(ranchIds);

  const events: VacasHistorialEventSerialized[] = rows.map((e) => ({
    kind: e.kind,
    event_date: e.event_date.toISOString().slice(0, 10),
    cow_id: e.cow_id,
    ear_tag: e.ear_tag,
    cow_name: e.cow_name,
    summary: e.summary,
    notes: e.notes,
    vaccine_category: e.vaccine_category,
  }));

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Vacas", href: "/dashboard/admin/vacas/informacion" },
            { label: "Historial" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Historial de vacas
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Bitácora de enfermedades, vacunas y pariciones. Filtra por vaca, tipo
          o rango de fechas (máximo 500 eventos recientes).
        </p>
      </div>

      {ranches.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-6 dark:border-amber-900 dark:bg-amber-950/40">
          <p className="text-base text-stone-800 dark:text-stone-200">
            No tienes ningún rancho asignado como administrador.
          </p>
        </div>
      ) : (
        <VacasHistorialPanel events={events} />
      )}
    </div>
  );
}
