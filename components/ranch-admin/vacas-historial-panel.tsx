"use client";

import { useId, useMemo, useState } from "react";
import { AppSelect, type AppSelectOption } from "@/components/ui/app-select";
import { VacasHistorialTable } from "@/components/ranch-admin/vacas-historial-table";
import type {
  HistorialTipoFiltro,
  VacasHistorialEventSerialized,
} from "@/components/ranch-admin/vacas-historial-types";

function matchesTipo(
  e: VacasHistorialEventSerialized,
  tipo: HistorialTipoFiltro
): boolean {
  if (tipo === "all") return true;
  if (tipo === "disease") return e.kind === "disease";
  if (tipo === "calving") return e.kind === "calving";
  if (tipo === "vaccine_preventive") {
    return e.kind === "vaccination" && e.vaccine_category === "preventive";
  }
  if (tipo === "vaccine_treatment") {
    return (
      e.kind === "vaccination" && e.vaccine_category === "disease_treatment"
    );
  }
  return true;
}

function inDateRange(
  eventDateYmd: string,
  desde: string,
  hasta: string
): boolean {
  if (desde && eventDateYmd < desde) return false;
  if (hasta && eventDateYmd > hasta) return false;
  return true;
}

type Props = {
  events: VacasHistorialEventSerialized[];
};

export function VacasHistorialPanel({ events }: Props) {
  const baseId = useId();
  const [cowId, setCowId] = useState<string>("");
  const [tipo, setTipo] = useState<HistorialTipoFiltro>("all");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const cowOptions = useMemo(() => {
    const map = new Map<
      string,
      { id: string; label: string; sort: string }
    >();
    for (const e of events) {
      if (!map.has(e.cow_id)) {
        const sort = `${e.cow_name} ${e.ear_tag}`.toLowerCase();
        map.set(e.cow_id, {
          id: e.cow_id,
          label: `${e.cow_name} — ${e.ear_tag}`,
          sort,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.sort.localeCompare(b.sort, "es")
    );
  }, [events]);

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (cowId && e.cow_id !== cowId) return false;
      if (!matchesTipo(e, tipo)) return false;
      if (!inDateRange(e.event_date, desde, hasta)) return false;
      return true;
    });
  }, [events, cowId, tipo, desde, hasta]);

  const hasActiveFilters =
    cowId !== "" || tipo !== "all" || desde !== "" || hasta !== "";

  const clearFilters = () => {
    setCowId("");
    setTipo("all");
    setDesde("");
    setHasta("");
  };

  const tipoEventoOptions = useMemo<AppSelectOption[]>(
    () => [
      { value: "all", label: "Todos" },
      { value: "disease", label: "Enfermedad" },
      { value: "calving", label: "Parición" },
      { value: "vaccine_preventive", label: "Vacuna preventiva" },
      {
        value: "vaccine_treatment",
        label: "Vacuna (tratamiento / enfermedad)",
      },
    ],
    [],
  );

  if (events.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
        No hay eventos registrados todavía.
      </p>
    );
  }

  const dateClass =
    "min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 shadow-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-green-500 dark:focus:ring-green-500/30";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-stone-50/90 p-4 dark:border-stone-700 dark:bg-stone-900/50">
        <p className="mb-3 text-sm font-medium text-stone-700 dark:text-stone-300">
          Filtros
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor={`${baseId}-cow`}
              className="mb-1.5 block text-sm font-medium text-stone-600 dark:text-stone-400"
            >
              Vaca
            </label>
            <AppSelect
              instanceId={`${baseId}-cow`.replace(/:/g, "")}
              id={`${baseId}-cow`}
              options={cowOptions.map((o) => ({
                value: o.id,
                label: o.label,
              }))}
              value={cowId}
              onChange={setCowId}
              placeholder="Todas las vacas"
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-tipo`}
              className="mb-1.5 block text-sm font-medium text-stone-600 dark:text-stone-400"
            >
              Tipo de evento
            </label>
            <AppSelect
              instanceId={`${baseId}-tipo`.replace(/:/g, "")}
              id={`${baseId}-tipo`}
              options={tipoEventoOptions}
              value={tipo}
              onChange={(v) => setTipo(v as HistorialTipoFiltro)}
              placeholder="Tipo de evento"
              isClearable={false}
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-desde`}
              className="mb-1.5 block text-sm font-medium text-stone-600 dark:text-stone-400"
            >
              Desde
            </label>
            <input
              id={`${baseId}-desde`}
              type="date"
              className={dateClass}
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor={`${baseId}-hasta`}
              className="mb-1.5 block text-sm font-medium text-stone-600 dark:text-stone-400"
            >
              Hasta
            </label>
            <input
              id={`${baseId}-hasta`}
              type="date"
              className={dateClass}
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
            />
          </div>
        </div>
        {hasActiveFilters ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Mostrando{" "}
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {filtered.length}
              </span>{" "}
              de {events.length} eventos
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
            >
              Limpiar filtros
            </button>
          </div>
        ) : null}
      </div>

      <VacasHistorialTable
        events={filtered}
        totalUnfiltered={events.length}
      />
    </div>
  );
}
