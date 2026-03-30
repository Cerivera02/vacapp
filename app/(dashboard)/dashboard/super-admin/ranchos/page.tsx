import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { CreateRanchForm } from "@/components/super-admin/create-ranch-form";
import { listRanches } from "@/lib/ranches/queries";

export const metadata = {
  title: "Ranchos — Vacapp",
  description: "Alta de ranchos (super administrador).",
};

function formatDate(d: Date) {
  return d.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function SuperAdminRanchosPage() {
  const ranches = await listRanches();

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Ranchos" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Ranchos
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Crea ranchos con nombre, estado y municipio. La combinación de los tres
          debe ser única; el mismo nombre puede repetirse en otra ubicación.
        </p>
      </div>

      <CreateRanchForm />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-50">
          Ranchos registrados ({ranches.length})
        </h2>
        {ranches.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            Aún no hay ranchos. Crea el primero con el formulario de arriba.
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-700 dark:border-stone-800 dark:bg-stone-900">
            {ranches.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <span className="text-lg font-medium text-stone-900 dark:text-stone-50">
                    {r.name}
                  </span>
                  <p className="text-sm text-stone-600 dark:text-stone-400">
                    {r.municipio}, {r.estado}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-stone-500 dark:text-stone-400">
                  Alta: {formatDate(r.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
