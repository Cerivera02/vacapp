import type { RanchHistoryEventKind } from "@/lib/cows/queries";
import type { VacasHistorialEventSerialized } from "@/components/ranch-admin/vacas-historial-types";

function kindLabel(kind: RanchHistoryEventKind) {
  switch (kind) {
    case "disease":
      return "Enfermedad";
    case "vaccination":
      return "Vacuna";
    case "calving":
      return "Parición";
    default:
      return kind;
  }
}

function vaccineCategoryLabel(
  c: VacasHistorialEventSerialized["vaccine_category"]
): string | null {
  if (!c) return null;
  return c === "preventive" ? "Preventiva" : "Tratamiento";
}

function formatEventDate(ymd: string) {
  const parts = ymd.split("-");
  if (parts.length !== 3) return ymd;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return ymd;
  return new Date(y, m - 1, d).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type Props = {
  events: VacasHistorialEventSerialized[];
  /** Total sin filtrar; si hay filtros y 0 filas, mostramos aviso distinto. */
  totalUnfiltered: number;
};

export function VacasHistorialTable({ events, totalUnfiltered }: Props) {
  if (events.length === 0) {
    if (totalUnfiltered > 0) {
      return (
        <p className="rounded-2xl border border-dashed border-amber-200 bg-amber-50/80 px-4 py-8 text-center text-stone-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-stone-300">
          No hay eventos que coincidan con los filtros. Prueba otras fechas o
          cambia vaca / tipo.
        </p>
      );
    }
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
        No hay eventos registrados todavía.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <table className="w-full min-w-[560px] text-left text-base">
        <thead className="border-b border-stone-200 bg-stone-50 text-sm font-semibold text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200">
          <tr>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Tipo</th>
            <th className="px-4 py-3">Vaca</th>
            <th className="px-4 py-3">Detalle</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 dark:divide-stone-700">
          {events.map((e, i) => {
            const dateStr = formatEventDate(e.event_date);
            const cat = vaccineCategoryLabel(e.vaccine_category);
            return (
              <tr
                key={`${e.kind}-${e.cow_id}-${e.event_date}-${i}`}
              >
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-stone-800 dark:text-stone-100">
                  {dateStr}
                </td>
                <td className="px-4 py-3 text-stone-700 dark:text-stone-300">
                  <span className="font-medium">{kindLabel(e.kind)}</span>
                  {cat ? (
                    <span className="ml-1 text-sm text-stone-500 dark:text-stone-400">
                      ({cat})
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-stone-900 dark:text-stone-50">
                    {e.cow_name}
                  </span>
                  <span className="ml-2 font-mono text-sm text-stone-500 dark:text-stone-400">
                    {e.ear_tag}
                  </span>
                </td>
                <td className="max-w-md px-4 py-3 text-stone-700 dark:text-stone-300">
                  <span className="font-medium">{e.summary}</span>
                  {e.notes ? (
                    <span className="mt-1 block text-sm text-stone-500 dark:text-stone-400">
                      {e.notes}
                    </span>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
