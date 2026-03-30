import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { RegisterRanchUserForm } from "@/components/super-admin/register-ranch-user-form";
import { listRanches } from "@/lib/ranches/queries";
import { listRanchUsersForSuperAdmin } from "@/lib/users/queries";

export const metadata = {
  title: "Usuarios — Vacapp",
  description: "Registro de usuarios por rancho (super administrador).",
};

function formatDate(d: Date) {
  return d.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const roleLabels = {
  ranch_admin: "Administrador de ganaderos",
  rancher: "Ganadero",
} as const;

export default async function SuperAdminUsuariosPage() {
  const [ranches, users] = await Promise.all([
    listRanches(),
    listRanchUsersForSuperAdmin(),
  ]);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Usuarios" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Usuarios del sistema
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Da de alta usuarios con correo y contraseña, asígnalos a un rancho y
          define si son administrador de ganaderos o ganadero.
        </p>
      </div>

      <RegisterRanchUserForm
        ranches={ranches.map((r) => ({
          id: r.id,
          name: r.name,
          estado: r.estado,
          municipio: r.municipio,
        }))}
      />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-50">
          Usuarios registrados ({users.length})
        </h2>
        {users.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            Aún no hay usuarios de rancho. Usa el formulario de arriba para
            crear el primero.
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-700 dark:border-stone-800 dark:bg-stone-900">
            {users.map((u) => (
              <li
                key={`${u.id}-${u.ranch_id}`}
                className="flex flex-col gap-2 px-4 py-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-lg font-medium text-stone-900 dark:text-stone-50">
                    {u.full_name}
                  </span>
                  <span className="text-sm text-stone-500 dark:text-stone-400">
                    {formatDate(u.created_at)}
                  </span>
                </div>
                <p className="text-base text-stone-600 dark:text-stone-300">
                  {u.email}
                </p>
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  <span className="font-medium text-stone-700 dark:text-stone-300">
                    {roleLabels[u.role]}
                  </span>
                  {" · "}
                  {u.ranch_name} ({u.municipio}, {u.estado})
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
