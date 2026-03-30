import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { RanchAdminGanaderosClient } from "@/components/ranch-admin/ranch-admin-ganaderos-client";
import { requireRoles, requireSession } from "@/lib/auth/require-session";
import { listRanchersManagedByRanchAdmin } from "@/lib/users/queries";

export const metadata = {
  title: "Ganaderos — Vacapp",
  description:
    "Ganaderos de tus ranchos: marca de herrar y datos de contacto.",
};

export default async function AdminGanaderosPage() {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  const rows = await listRanchersManagedByRanchAdmin(session.sub);

  const ranchers = rows.map((r) => ({
    id: r.id,
    email: r.email,
    full_name: r.full_name,
    branding_photo_path: r.branding_photo_path,
    ranch_id: r.ranch_id,
    ranch_name: r.ranch_name,
    estado: r.estado,
    municipio: r.municipio,
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Ganaderos" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Ganaderos
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Personas con rol ganadero en los ranchos que administras. Puedes subir
          o corregir la imagen de la marca de herrar de cada una.
        </p>
      </div>

      <RanchAdminGanaderosClient ranchers={ranchers} />
    </div>
  );
}
