"use client";

import { useId, useState } from "react";
import { AppSelect, type AppSelectOption } from "@/components/ui/app-select";
import type {
  CowVaccineInitialRow,
  VaccineCategory,
} from "@/lib/cows/vaccine-form";

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

const categoryOptions: AppSelectOption[] = [
  {
    value: "preventive",
    label: "Preventiva (no ligada a un cuadro de enfermedad)",
  },
  {
    value: "disease_treatment",
    label: "Tratamiento (ligada a un cuadro registrado)",
  },
];

export type VaccineDiseaseOption = {
  id: string;
  label: string;
};

type LocalRow = {
  key: string;
  recordId?: string;
  applied: string;
  category: VaccineCategory;
  name: string;
  notes: string;
  diseaseRecordId: string;
};

function newRow(): LocalRow {
  return {
    key: crypto.randomUUID(),
    applied: "",
    category: "preventive",
    name: "",
    notes: "",
    diseaseRecordId: "",
  };
}

function fromInitial(r: CowVaccineInitialRow): LocalRow {
  return {
    key: crypto.randomUUID(),
    recordId: r.id,
    applied: r.applied_date,
    category: r.category,
    name: r.vaccine_name,
    notes: r.notes,
    diseaseRecordId: r.disease_record_id ?? "",
  };
}

function categoryShort(cat: VaccineCategory) {
  return cat === "preventive" ? "Preventiva" : "Tratamiento";
}

function summaryTitle(row: LocalRow, idx: number) {
  const label = row.name.trim() || "Sin nombre";
  return `Vacuna ${idx + 1}: ${label}`;
}

type Props = {
  initialRows?: CowVaccineInitialRow[];
  diseaseOptions: VaccineDiseaseOption[];
};

export function CowVaccineFields({ initialRows, diseaseOptions }: Props) {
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
      prev.map((r) => {
        if (r.key !== key) return r;
        const next = { ...r, ...patch };
        if (patch.category === "preventive") {
          next.diseaseRecordId = "";
        }
        return next;
      })
    );
  };

  return (
    <fieldset className="space-y-3 border-0 p-0">
      <legend className="mb-2 block text-lg font-semibold text-stone-900 dark:text-stone-50">
        Vacunas{" "}
        <span className="font-normal text-stone-500 dark:text-stone-400">
          (opcional)
        </span>
      </legend>
      <p className="text-sm text-stone-500 dark:text-stone-400">
        Registra vacunas{" "}
        <span className="font-medium text-stone-700 dark:text-stone-300">
          preventivas
        </span>{" "}
        (como calendario de rebaño) o de{" "}
        <span className="font-medium text-stone-700 dark:text-stone-300">
          tratamiento
        </span>{" "}
        ligadas a un cuadro de enfermedad ya registrado. Los
        registros guardados no se eliminan desde aquí; solo puedes quitar
        borradores nuevos.
      </p>

      <div className="space-y-2">
        {rows.map((row, idx) => (
          <details
            key={row.key}
            className="group rounded-xl border border-stone-200 bg-sky-50/50 open:border-sky-700/30 dark:border-stone-700 dark:bg-sky-950/20 dark:open:border-sky-500/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-start marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-300 bg-white text-lg leading-none text-sky-600 transition-transform duration-200 group-open:rotate-90 dark:border-sky-700 dark:bg-stone-900 dark:text-sky-400"
                  aria-hidden
                >
                  ›
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-stone-900 dark:text-stone-50">
                    {summaryTitle(row, idx)}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span
                      className={
                        row.category === "preventive"
                          ? "rounded-md bg-sky-200/80 px-1.5 py-0.5 text-sky-900 dark:bg-sky-900/50 dark:text-sky-200"
                          : "rounded-md bg-violet-200/80 px-1.5 py-0.5 text-violet-900 dark:bg-violet-900/40 dark:text-violet-200"
                      }
                    >
                      {categoryShort(row.category)}
                    </span>
                    {row.recordId ? (
                      <span className="rounded-md bg-stone-200/80 px-1.5 py-0.5 dark:bg-stone-700">
                        Guardado
                      </span>
                    ) : (
                      <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                        Borrador
                      </span>
                    )}
                    {row.applied ? (
                      <span>Aplicación {row.applied}</span>
                    ) : (
                      <span>Sin fecha</span>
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
              <input type="hidden" name="vacc_record_id" value={row.recordId ?? ""} />

              <div className="space-y-2">
                <label
                  htmlFor={`${p}-applied-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Fecha de aplicación
                </label>
                <input
                  id={`${p}-applied-${row.key}`}
                  name="vacc_applied_date"
                  type="date"
                  className={inputClass}
                  required
                  value={row.applied}
                  onChange={(e) =>
                    patchRow(row.key, { applied: e.target.value })
                  }
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor={`${p}-cat-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Tipo
                </label>
                <input
                  type="hidden"
                  name="vacc_category"
                  value={row.category}
                  readOnly
                />
                <div onMouseDown={(e) => e.stopPropagation()}>
                  <AppSelect
                    instanceId={`${p}-cat-${row.key}`}
                    id={`${p}-cat-${row.key}`}
                    options={categoryOptions}
                    value={row.category}
                    onChange={(v) =>
                      patchRow(row.key, {
                        category: v as VaccineCategory,
                      })
                    }
                    isClearable={false}
                  />
                </div>
              </div>

              {row.category === "disease_treatment" ? (
                <div className="space-y-2">
                  <label
                    htmlFor={`${p}-dis-${row.key}`}
                    className="block text-base font-medium text-stone-800 dark:text-stone-100"
                  >
                    Cuadro de enfermedad
                  </label>
                  {diseaseOptions.length === 0 ? (
                    <>
                      <p className="rounded-lg border border-amber-200 bg-amber-50/90 px-3 py-2 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                        No hay cuadros registrados para esta vaca. Añade primero
                        la enfermedad en «Enfermedades» o elige tipo preventiva.
                      </p>
                      <input
                        type="hidden"
                        name="vacc_disease_record_id"
                        value=""
                      />
                    </>
                  ) : (
                    <>
                      <input
                        type="hidden"
                        name="vacc_disease_record_id"
                        value={row.diseaseRecordId}
                        readOnly
                      />
                      <div onMouseDown={(e) => e.stopPropagation()}>
                        <AppSelect
                          instanceId={`${p}-dis-${row.key}`}
                          id={`${p}-dis-${row.key}`}
                          options={diseaseOptions.map((o) => ({
                            value: o.id,
                            label: o.label,
                          }))}
                          value={row.diseaseRecordId}
                          onChange={(v) =>
                            patchRow(row.key, { diseaseRecordId: v })
                          }
                          placeholder="Selecciona el cuadro…"
                          aria-invalid={
                            row.category === "disease_treatment" &&
                            !row.diseaseRecordId
                              ? true
                              : undefined
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <input type="hidden" name="vacc_disease_record_id" value="" />
              )}

              <div className="space-y-2">
                <label
                  htmlFor={`${p}-vname-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Nombre de la vacuna / biológico
                </label>
                <input
                  id={`${p}-vname-${row.key}`}
                  name="vacc_name"
                  type="text"
                  required
                  maxLength={255}
                  className={inputClass}
                  placeholder="Ej. Brucelosis RB51, clostridiales…"
                  value={row.name}
                  onChange={(e) =>
                    patchRow(row.key, { name: e.target.value })
                  }
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor={`${p}-vnotes-${row.key}`}
                  className="block text-base font-medium text-stone-800 dark:text-stone-100"
                >
                  Notas{" "}
                  <span className="font-normal text-stone-500 dark:text-stone-400">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id={`${p}-vnotes-${row.key}`}
                  name="vacc_notes"
                  rows={2}
                  maxLength={5000}
                  className={`${inputClass} min-h-18 py-3`}
                  placeholder="Lote, vía, reacción…"
                  value={row.notes}
                  onChange={(e) =>
                    patchRow(row.key, { notes: e.target.value })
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
        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sky-800/40 bg-white px-4 text-base font-semibold text-sky-900 hover:bg-sky-50 dark:border-sky-500/50 dark:bg-stone-900 dark:text-sky-300 dark:hover:bg-stone-800"
      >
        Añadir vacuna
      </button>
    </fieldset>
  );
}
