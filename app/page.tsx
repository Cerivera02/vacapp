import Link from "next/link";
import { MarketingNavbar } from "@/components/layout/marketing-navbar";

const roles = [
  {
    title: "Ganadero",
    text: "Consulta el detalle de las vacas que te asignen: arete, nombre, nacimiento, pariciones, vacunas y enfermedades. Solo lectura, claro y simple.",
  },
  {
    title: "Administrador de ganaderos",
    text: "Da de alta vacas, registra historiales y asigna animales a ganaderos. También puedes tener vacas a tu nombre en el mismo rancho.",
  },
  {
    title: "Super administrador",
    text: "Crea ranchos y enlaza a los administradores de ganaderos para que operen el sistema en su contexto.",
  },
];

const features = [
  "Número de arete (identificador)",
  "Nombre y fecha de nacimiento",
  "Historial de pariciones",
  "Vacunas preventivas y por enfermedad",
  "Historial de enfermedades",
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <MarketingNavbar />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-8 sm:py-12">
        <section className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-wide text-green-800 dark:text-green-400">
            SaaS para hatos
          </p>
          <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Tu ganado, ordenado en el bolsillo
          </h1>
          <p className="max-w-prose text-lg text-stone-600 dark:text-stone-300">
            Pantallas grandes, texto legible y botones fáciles de tocar: pensado
            para quien trabaja en el campo y revisa datos desde el teléfono.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-green-800 px-6 text-base font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] dark:bg-green-600"
            >
              Iniciar sesión
            </Link>
            <Link
              href="#roles"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 bg-white px-6 text-base font-semibold text-stone-800 shadow-sm transition hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
            >
              Ver roles
            </Link>
          </div>
        </section>

        <section id="roles" className="scroll-mt-24 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Roles</h2>
          <ul className="grid gap-4 sm:grid-cols-1">
            {roles.map((r) => (
              <li
                key={r.title}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
                  {r.title}
                </h3>
                <p className="mt-2 text-stone-600 dark:text-stone-300">{r.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            Datos por vaca
          </h2>
          <ul className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
            {features.map((f) => (
              <li
                key={f}
                className="flex gap-3 text-stone-700 dark:text-stone-200"
              >
                <span
                  className="mt-1.5 size-2 shrink-0 rounded-full bg-green-800 dark:bg-green-500"
                  aria-hidden
                />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 p-6 dark:border-stone-700 dark:bg-stone-900/50">
          <h2 className="text-lg font-semibold">Base de datos y bitácora</h2>
          <p className="mt-2 text-stone-600 dark:text-stone-400">
            PostgreSQL, migraciones y semillas en la carpeta{" "}
            <code className="rounded bg-stone-200 px-1.5 py-0.5 text-sm dark:bg-stone-800">
              migratios
            </code>
            , con registro de migraciones aplicadas y tabla de auditoría para
            acciones importantes.
          </p>
        </section>
      </main>

      <footer className="mt-auto border-t border-stone-200 px-4 py-6 text-center text-sm text-stone-500 dark:border-stone-800">
        Vacapp — {new Date().getFullYear()}
      </footer>
    </div>
  );
}
