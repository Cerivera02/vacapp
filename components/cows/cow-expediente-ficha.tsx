export type CowExpedienteProfile = {
  ear_tag: string;
  name: string;
  birth_date: string | null;
  ranch_name: string;
  ranch_estado: string;
  ranch_municipio: string;
  assigned_to_name: string | null;
};

function formatBirthLabel(iso: string | null) {
  if (iso == null || iso === "") return "No registrada";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const rowClass =
  "grid gap-0.5 border-b border-stone-200 py-2.5 last:border-b-0 dark:border-stone-600 sm:grid-cols-[minmax(8rem,10rem)_1fr] sm:gap-3";

/**
 * Datos de registro de la vaca (como en “Registrar vacas”): rancho, arete, nombre, nacimiento, cuidador.
 */
export function CowExpedienteFicha({ profile }: { profile: CowExpedienteProfile }) {
  return (
    <section
      className="rounded-xl border border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-900/60"
      aria-labelledby="expediente-ficha-heading"
    >
      <h3
        id="expediente-ficha-heading"
        className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400"
      >
        Datos de la vaca
      </h3>
      <dl className="text-base">
        <div className={rowClass}>
          <dt className="text-stone-500 dark:text-stone-400">Nombre</dt>
          <dd className="font-medium text-stone-900 dark:text-stone-100">
            {profile.name}
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-stone-500 dark:text-stone-400">Arete</dt>
          <dd className="font-mono font-medium tabular-nums text-stone-900 dark:text-stone-100">
            {profile.ear_tag}
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-stone-500 dark:text-stone-400">Rancho</dt>
          <dd className="font-medium text-stone-900 dark:text-stone-100">
            {profile.ranch_name}
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-stone-500 dark:text-stone-400">Ubicación</dt>
          <dd className="text-stone-800 dark:text-stone-200">
            {profile.ranch_municipio}, {profile.ranch_estado}
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-stone-500 dark:text-stone-400">Nacimiento</dt>
          <dd className="text-stone-800 dark:text-stone-200">
            {formatBirthLabel(profile.birth_date)}
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-stone-500 dark:text-stone-400">Cuidador</dt>
          <dd className="text-stone-800 dark:text-stone-200">
            {profile.assigned_to_name ?? (
              <span className="text-stone-500 italic dark:text-stone-400">
                Sin asignar
              </span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
