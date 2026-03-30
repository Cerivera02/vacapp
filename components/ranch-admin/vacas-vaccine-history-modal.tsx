"use client";

import { useCallback, useEffect, useState } from "react";
import {
  loadCowVaccineHistoryAction,
  type CowVaccineHistoryItem,
} from "@/lib/cows/actions";
import { Modal } from "@/components/ui/modal";
import type { CowForDiseaseHistory } from "@/components/ranch-admin/vacas-disease-history-modal";

type Props = {
  cow: CowForDiseaseHistory | null;
  open: boolean;
  onClose: () => void;
  useRancherApi?: boolean;
};

function formatDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function categoryLabel(c: CowVaccineHistoryItem["category"]) {
  return c === "preventive" ? "Preventiva" : "Tratamiento";
}

export function VacasVaccineHistoryModal({
  cow,
  open,
  onClose,
  useRancherApi = false,
}: Props) {
  const [items, setItems] = useState<CowVaccineHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (cowId: string) => {
      setLoading(true);
      setError(null);
      try {
        if (useRancherApi) {
          const res = await fetch(
            `/api/rancher/cows/${encodeURIComponent(cowId)}/vaccine-history`,
            { credentials: "same-origin" }
          );
          if (!res.ok) {
            setError(
              res.status === 404
                ? "No se encontró la vaca o no tienes permiso."
                : "No se pudo cargar el historial."
            );
            setItems([]);
            return;
          }
          const json = (await res.json()) as { items: CowVaccineHistoryItem[] };
          setItems(json.items ?? []);
          return;
        }
        const data = await loadCowVaccineHistoryAction(cowId);
        if (data === null) {
          setError("No se pudo cargar el historial o no tienes permiso.");
          setItems([]);
          return;
        }
        setItems(data);
      } catch {
        setError("Error al cargar el historial.");
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [useRancherApi]
  );

  useEffect(() => {
    if (!open || !cow) {
      setItems([]);
      setError(null);
      return;
    }
    void load(cow.id);
  }, [open, cow, load]);

  if (!cow) {
    return null;
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Historial de vacunas"
      maxWidthClassName="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-stone-200 bg-sky-50/90 px-4 py-3 dark:border-stone-700 dark:bg-sky-950/30">
          <p className="font-semibold text-stone-900 dark:text-stone-50">
            {cow.name}
          </p>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Arete <span className="font-mono tabular-nums">{cow.ear_tag}</span>
            {" · "}
            {cow.ranch_name}
          </p>
        </div>

        {loading ? (
          <p className="py-6 text-center text-stone-600 dark:text-stone-400">
            Cargando historial…
          </p>
        ) : error ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
            role="alert"
          >
            {error}
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            No hay vacunas registradas para esta vaca.
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li key={item.id}>
                <details className="group rounded-xl border border-stone-200 border-l-4 border-l-sky-600 bg-white open:border-sky-700/40 dark:border-stone-700 dark:border-l-sky-500 dark:bg-stone-900/80 dark:open:border-sky-500/50">
                  <summary className="cursor-pointer list-none rounded-xl px-4 py-3 marker:hidden [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start gap-3">
                      <span
                        className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-300 bg-sky-50 text-lg leading-none text-sky-600 transition-transform duration-200 group-open:rotate-90 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-400"
                        aria-hidden
                      >
                        ›
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-lg font-semibold text-stone-900 dark:text-stone-50">
                            {item.vaccine_name}
                          </span>
                          <span className="text-sm text-stone-500 dark:text-stone-400">
                            #{idx + 1}
                          </span>
                        </span>
                        <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">
                          {formatDate(item.applied_date)} ·{" "}
                          <span
                            className={
                              item.category === "preventive"
                                ? "text-sky-800 dark:text-sky-300"
                                : "text-violet-800 dark:text-violet-300"
                            }
                          >
                            {categoryLabel(item.category)}
                          </span>
                          {item.disease_name ? (
                            <span> · {item.disease_name}</span>
                          ) : null}
                        </span>
                      </span>
                    </span>
                  </summary>
                  <div className="border-t border-stone-200 px-4 pb-4 pt-3 dark:border-stone-600">
                    <p className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
                      Notas
                    </p>
                    {item.notes ? (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700 dark:text-stone-300">
                        {item.notes}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm italic text-stone-500 dark:text-stone-500">
                        Sin notas registradas.
                      </p>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs text-stone-500 dark:text-stone-500">
          Para añadir o editar usa el botón «Vacunas» en el listado.
        </p>
      </div>
    </Modal>
  );
}
