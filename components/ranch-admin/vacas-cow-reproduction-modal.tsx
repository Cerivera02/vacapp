"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  loadCalvingsForCowAction,
  loadCowAssignmentOptionsAction,
  registerCalvingAction,
  registerCalfFromCalvingAction,
  type CalvingRowSerialized,
} from "@/lib/cows/actions";
import { reproductionInitialState } from "@/lib/cows/reproduction-types";
import type { RancherOption } from "@/lib/cows/queries";
import { AppSelect } from "@/components/ui/app-select";
import { Modal } from "@/components/ui/modal";

export type CowForReproduction = {
  id: string;
  ear_tag: string;
  name: string;
  ranch_name: string;
  ranch_id: string;
};

const inputClass =
  "min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 shadow-sm dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

type Props = {
  cow: CowForReproduction | null;
  open: boolean;
  onClose: () => void;
};

function formatCalvingDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function VacasCowReproductionModal({ cow, open, onClose }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState<CalvingRowSerialized[]>([]);
  const [assignees, setAssignees] = useState<RancherOption[]>([]);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [calfErr, setCalfErr] = useState<string | null>(null);
  const [calfPending, setCalfPending] = useState(false);
  const [calfAssignByCalving, setCalfAssignByCalving] = useState<
    Record<string, string>
  >({});

  const [calvingState, calvingFormAction, calvingPending] = useActionState(
    registerCalvingAction,
    reproductionInitialState
  );

  const load = useCallback(async () => {
    if (!cow) return;
    setLoadErr(null);
    try {
      const [list, opts] = await Promise.all([
        loadCalvingsForCowAction(cow.id),
        loadCowAssignmentOptionsAction(cow.ranch_id),
      ]);
      setRows(list);
      setAssignees(opts);
    } catch {
      setLoadErr("No se pudieron cargar las pariciones.");
    }
  }, [cow]);

  useEffect(() => {
    if (!open || !cow) return;
    void load();
  }, [open, cow, load]);

  useEffect(() => {
    if (calvingState.success) {
      void load();
      router.refresh();
    }
  }, [calvingState.success, load, router]);

  if (!cow) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span>
          Pariciones —{" "}
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {cow.name}
          </span>
        </span>
      }
      maxWidthClassName="max-w-2xl"
    >
      <div className="space-y-6 text-base text-stone-700 dark:text-stone-300">
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Arete <span className="font-mono">{cow.ear_tag}</span> · {cow.ranch_name}
        </p>

        {loadErr ? (
          <p className="text-red-700 dark:text-red-300" role="alert">
            {loadErr}
          </p>
        ) : null}

        <section className="rounded-xl border border-stone-200 bg-stone-50/80 p-4 dark:border-stone-700 dark:bg-stone-900/50">
          <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">
            Nueva parición
          </h3>
          <form action={calvingFormAction} className="mt-3 space-y-3">
            <input type="hidden" name="cow_id" value={cow.id} />
            <div>
              <label
                htmlFor="rep-calving-date"
                className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Fecha de parición
              </label>
              <input
                id="rep-calving-date"
                name="calving_date"
                type="date"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="rep-calving-notes"
                className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Notas (opcional)
              </label>
              <textarea
                id="rep-calving-notes"
                name="notes"
                rows={2}
                className={`${inputClass} py-2`}
                placeholder="Ej. cría hembra, sin complicaciones"
              />
            </div>
            {calvingState.error ? (
              <p className="text-sm text-red-700 dark:text-red-300" role="alert">
                {calvingState.error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={calvingPending}
              className="min-h-11 rounded-xl bg-green-800 px-4 font-semibold text-white hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
            >
              {calvingPending ? "Guardando…" : "Registrar parición"}
            </button>
          </form>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">
            Historial ({rows.length})
          </h3>
          {rows.length === 0 ? (
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              Aún no hay pariciones registradas.
            </p>
          ) : (
            <ul className="mt-2 space-y-4">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900"
                >
                  <p className="font-medium text-stone-900 dark:text-stone-100">
                    {formatCalvingDate(r.calving_date)}
                  </p>
                  {r.notes ? (
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                      {r.notes}
                    </p>
                  ) : null}
                  {r.calf_cow_id ? (
                    <p className="mt-2 text-sm text-green-800 dark:text-green-300">
                      Cría en sistema:{" "}
                      <span className="font-medium">
                        {r.calf_name} ({r.calf_ear_tag})
                      </span>
                    </p>
                  ) : (
                    <div className="mt-3 border-t border-stone-200 pt-3 dark:border-stone-700">
                      <p className="mb-2 text-sm font-medium text-stone-700 dark:text-stone-300">
                        Registrar cría como nueva vaca (mismo rancho, mismos
                        permisos que el resto del hato)
                      </p>
                      <form
                        action={async (formData) => {
                          setCalfErr(null);
                          setCalfPending(true);
                          try {
                            const r = await registerCalfFromCalvingAction(
                              reproductionInitialState,
                              formData
                            );
                            if (r.success) {
                              await load();
                              router.refresh();
                            } else {
                              setCalfErr(r.error ?? "Error al registrar la cría.");
                            }
                          } finally {
                            setCalfPending(false);
                          }
                        }}
                        className="space-y-2"
                      >
                        <input type="hidden" name="calving_id" value={r.id} />
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">
                              Arete de la cría
                            </label>
                            <input
                              name="ear_tag"
                              required
                              maxLength={64}
                              className={inputClass}
                              placeholder="Arete"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">
                              Nombre
                            </label>
                            <input
                              name="name"
                              required
                              maxLength={255}
                              className={inputClass}
                              placeholder="Nombre"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">
                            Nacimiento (por defecto fecha de parición)
                          </label>
                          <input
                            name="birth_date"
                            type="date"
                            defaultValue={r.calving_date}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">
                            Asignar cuidado (opcional)
                          </label>
                          <AppSelect
                            instanceId={`calf-assign-${r.id}`}
                            name="assigned_to_user_id"
                            options={assignees.map((a) => ({
                              value: a.id,
                              label: a.full_name,
                            }))}
                            value={calfAssignByCalving[r.id] ?? ""}
                            onChange={(v) =>
                              setCalfAssignByCalving((prev) => ({
                                ...prev,
                                [r.id]: v,
                              }))
                            }
                            placeholder="Sin asignar"
                            size="compact"
                            menuPortal
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={calfPending}
                          className="min-h-10 rounded-lg border border-green-800/50 bg-green-50 px-3 text-sm font-semibold text-green-900 hover:bg-green-100 disabled:opacity-60 dark:border-green-500/40 dark:bg-green-950/50 dark:text-green-200 dark:hover:bg-green-900/50"
                        >
                          {calfPending ? "Guardando…" : "Crear registro de cría"}
                        </button>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {calfErr ? (
          <p className="text-sm text-red-700 dark:text-red-300" role="alert">
            {calfErr}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
