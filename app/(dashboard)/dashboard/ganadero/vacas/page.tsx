import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { RancherVacasSection } from "@/components/rancher/rancher-vacas-section";
import { requireSession } from "@/lib/auth/require-session";
import { listCowsAssignedToRancher } from "@/lib/cows/queries";

export const metadata = {
  title: "Mis vacas — Vacapp",
  description: "Vacas que tienes asignadas en tus ranchos.",
};

export default async function GanaderoVacasPage() {
  const session = await requireSession();
  const cows = await listCowsAssignedToRancher(session.sub);
  const ranchNames = new Set(cows.map((c) => c.ranch_name));
  const showRanchName = ranchNames.size > 1;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Mis vacas" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Mis vacas
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Filtra por arete o nombre y toca una tarjeta para ver el expediente o
          los historiales.
        </p>
      </div>

      <section className="space-y-4" aria-labelledby="vacas-heading">
        <h2
          id="vacas-heading"
          className="text-xl font-semibold text-stone-900 dark:text-stone-50"
        >
          {cows.length === 0
            ? "Asignadas"
            : `Asignadas (${cows.length})`}
        </h2>
        <RancherVacasSection cows={cows} showRanchName={showRanchName} />
      </section>
    </div>
  );
}
