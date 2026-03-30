"use client";

import { useId, useState } from "react";
import type { CowDiseaseInitialRow } from "@/lib/cows/disease-form";

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

type LocalRow = {
  key: string;
  /** UUID en BD; si no hay, es una fila nueva aún no guardada (se puede descartar). */
  recordId?: string;
  onset: string;
  name: string;
  notes: string;
  resolved: string;
};

function newRow(): LocalRow {
  return {
    key: crypto.randomUUID(),
    onset: "",
    name: "",
    notes: "",
    resolved: "",
  };
}

function fromInitial(r: CowDiseaseInitialRow): LocalRow {
  return {
    key: crypto.randomUUID(),
    recordId: r.id,
    onset: r.onset_date,
    name: r.disease_name,
    notes: r.notes,
    resolved: r.resolved_date ?? "",
  };
}

function summaryTitle(row: LocalRow, idx: number) {
  const label = row.name.trim() || "Sin nombre aún";
  return `Registro ${idx + 1}: ${label}`;
}

type Props = {
  initialRows?: CowDiseaseInitialRow[];
};

export function CowDiseaseFields({ initialRows }: Props) {
  const uid = useId();
  const p = uid.replace(/:/g, "");
  const [rows, setRows] = useState<LocalRow[]>(() =>
    initialRows?.length ? initialRows.map(fromInitial) : []
  );

  const addRow = () => setRows((prev) => [...prev, newRow()]);
  const removeRow = (key: string) =>
    setRows((prev) => prev.filter((r) => r.key !== key));

  const patchRow = (key: string, patch: Partial<Omit<LocalRow, "key">>) => {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, ...patch } : r))
    );
  };

  return (
    <fieldset className="space-y-3 border-0 p-0">
      <legend className="mb-2 block text-lg font-semibold text-stone-900 dark:text-stone-50">
        Enfermedades{" "}
        <span className="font-normal text-stone-500 dark:text-stone-400">
          (opcional)
        </span>
      </legend>
      <p className="text-sm text-stone-500 dark:text-stone-400">
        Los cuadros ya guardados forman parte del historial clínico: puedes
        editarlos, pero no eliminarlos desde aquí. Solo puedes descartar filas
        nuevas que aún no hayas guardado (botón «Quitar»).
      </p>
      <p className="text-sm text-stone-500 dark:text-stone-400">
        Cada registro está en un acordeón: pulsa la cabecera para desplegar o
        plegar. Si el animal ya se recuperó, indica la fecha de resolución.
      </p>

      <div className="space-y-2">
        {rows.map((row, idx) => (
          <details
            key={row.key}
            className="group rounded-xl border border-stone-200 bg-stone-50/80 open:border-green-800/25 dark:border-stone-700 dark:bg-stone-900/50 dark:open:border-green-600/30"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-start marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white text-lg leading-none text-stone-500 transition-transform duration-200 group-open:rotate-90 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-400"
                  aria-hidden
                >
                  ›
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-stone-900 dark:text-stone-50">
                    {summaryTitle(row, idx)}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                    {row.recordId ? (
                      <span className="rounded-md bg-stone-200/80 px-1.5 py-0.5 dark:bg-stone-700">
                        Guardado
                      </span>
                    ) : (
                      <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                        Borrador
                      </span>
                    )}
                    {row.onset ? (
                      <span>Inicio {row.onset}</span>
                    ) : (
                      <span>Sin fecha de inicio</span>
                    )}
                  </span>
                </span>
              </span>
              {!row.recordId ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeRow(row.key);
                  }}
                  className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Quitar
                </button>
              ) : null}
            </summary>

            <div className="space-y-3 border-t border-stone-200 px-4 pb-4 pt-3 dark:border-stone-600">
              <input
                type="hidden"
                name="disease_record_id"
                value={row.recordId ?? ""}
              />
              <div className="space-y-2">
                <label
                  htmlFor={`${p}-onset-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Inicio del cuadro
                </label>
                <input
                  id={`${p}-onset-${row.key}`}
                  name="disease_onset"
                  type="date"
                  className={inputClass}
                  value={row.onset}
                  onChange={(e) =>
                    patchRow(row.key, { onset: e.target.value })
                  }
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor={`${p}-name-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Enfermedad o cuadro clínico
                </label>
                <input
                  id={`${p}-name-${row.key}`}
                  name="disease_name"
                  type="text"
                  maxLength={255}
                  className={inputClass}
                  placeholder="Ej. Mastitis, parasitosis…"
                  value={row.name}
                  onChange={(e) =>
                    patchRow(row.key, { name: e.target.value })
                  }
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor={`${p}-notes-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Notas{" "}
                  <span className="font-normal text-stone-500 dark:text-stone-400">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id={`${p}-notes-${row.key}`}
                  name="disease_notes"
                  rows={2}
                  maxLength={5000}
                  className={`${inputClass} min-h-18 py-3`}
                  placeholder="Tratamiento, observaciones…"
                  value={row.notes}
                  onChange={(e) =>
                    patchRow(row.key, { notes: e.target.value })
                  }
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor={`${p}-resolved-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Resuelto el{" "}
                  <span className="font-normal text-stone-500 dark:text-stone-400">
                    (opcional)
                  </span>
                </label>
                <input
                  id={`${p}-resolved-${row.key}`}
                  name="disease_resolved"
                  type="date"
                  className={inputClass}
                  value={row.resolved}
                  onChange={(e) =>
                    patchRow(row.key, { resolved: e.target.value })
                  }
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          </details>
        ))}
      </div>

      <button
        type="button"
        onClick={addRow}
        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-green-800/40 bg-white px-4 text-base font-semibold text-green-800 hover:bg-green-50 dark:border-green-500/50 dark:bg-stone-900 dark:text-green-400 dark:hover:bg-stone-800"
      >
        Añadir enfermedad
      </button>
    </fieldset>
  );
}
