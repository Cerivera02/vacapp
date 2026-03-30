"use client";

import { useCallback, useEffect, useState } from "react";
import {
  loadCalvingsForCowAction,
  type CalvingRowSerialized,
} from "@/lib/cows/actions";
import { Modal } from "@/components/ui/modal";

export type CowForCalvingHistory = {
  id: string;
  ear_tag: string;
  name: string;
  ranch_name: string;
};

type Props = {
  cow: CowForCalvingHistory | null;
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

export function VacasCalvingHistoryModal({
  cow,
  open,
  onClose,
  useRancherApi = false,
}: Props) {
  const [rows, setRows] = useState<CalvingRowSerialized[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (cowId: string) => {
      setLoading(true);
      setError(null);
      try {
        if (useRancherApi) {
          const res = await fetch(
            `/api/rancher/cows/${encodeURIComponent(cowId)}/calvings`,
            { credentials: "same-origin" }
          );
          if (!res.ok) {
            setError(
              res.status === 404
                ? "No se encontró la vaca o no tienes permiso."
                : "No se pudo cargar el historial de pariciones."
            );
            setRows([]);
            return;
          }
          const json = (await res.json()) as { calvings: CalvingRowSerialized[] };
          setRows(json.calvings ?? []);
          return;
        }
        const list = await loadCalvingsForCowAction(cowId);
        setRows(list);
      } catch {
        setError("No se pudo cargar el historial de pariciones.");
        setRows([]);
      } finally {
        setLoading(false);
      }
    },
    [useRancherApi]
  );

  useEffect(() => {
    if (!open || !cow) {
      setRows([]);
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
      title="Historial de pariciones"
      maxWidthClassName="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-stone-200 bg-stone-50/90 px-4 py-3 dark:border-stone-700 dark:bg-stone-800/50">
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
            Cargando…
          </p>
        ) : error ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
            role="alert"
          >
            {error}
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            No hay pariciones registradas para esta vaca.
          </p>
        ) : (
          <ul className="space-y-3">
            {rows.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-950"
              >
                <p className="font-medium text-stone-900 dark:text-stone-50">
                  {formatDate(r.calving_date)}
                </p>
                {r.notes ? (
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {r.notes}
                  </p>
                ) : null}
                {r.calf_cow_id ? (
                  <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
                    Cría en sistema:{" "}
                    <span className="font-mono tabular-nums">
                      {r.calf_ear_tag ?? "—"}
                    </span>
                    {r.calf_name ? (
                      <span className="font-normal">
                        {" "}
                        · {r.calf_name}
                      </span>
                    ) : null}
                  </p>
                ) : (
                  <p className="mt-2 text-sm italic text-stone-500 dark:text-stone-500">
                    Sin cría registrada en el sistema.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
