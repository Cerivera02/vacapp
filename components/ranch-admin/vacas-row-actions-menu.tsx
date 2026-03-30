"use client";

import { useState } from "react";

import { Modal } from "@/components/ui/modal";

type CowLabels = {
  name: string;
  ear_tag: string;
};

type Props = {
  cow: CowLabels;
  onExpediente: () => void;
  onDiseaseHistory: () => void;
  onVaccineHistory: () => void;
  onCalvingHistory?: () => void;
  /** Gestión de cuadros (solo administrador). */
  onDiseases?: () => void;
  onVaccines?: () => void;
  /** Registrar pariciones y cría (solo administrador). */
  onReproduction?: () => void;
  /** Solo administrador: edición de ficha y asignación. */
  onEdit?: () => void;
  /** Solo administrador: baja del inventario activo. */
  onInactive?: () => void;
  /** Sin botón: el padre controla la apertura (p. ej. clic en tarjeta). */
  open?: boolean;
  onRequestClose?: () => void;
};

const sectionClass =
  "px-0.5 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-stone-500 first:pt-0 dark:text-stone-400";

const btnBase =
  "flex w-full items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-medium shadow-sm transition hover:opacity-95 active:scale-[0.99] sm:py-2.5";

export function VacasRowActionsMenu({
  cow,
  onExpediente,
  onDiseaseHistory,
  onVaccineHistory,
  onCalvingHistory,
  onDiseases,
  onVaccines,
  onReproduction,
  onEdit,
  onInactive,
  open: controlledOpen,
  onRequestClose,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const controlled = controlledOpen !== undefined;
  const modalOpen = controlled ? controlledOpen : internalOpen;

  const closeModal = () => {
    if (controlled) {
      onRequestClose?.();
    } else {
      setInternalOpen(false);
    }
  };

  const run = (fn: () => void) => {
    closeModal();
    fn();
  };

  const showAdminSection = onEdit != null || onInactive != null;
  const showRegisterSection =
    onDiseases != null || onVaccines != null || onReproduction != null;

  return (
    <>
      {!controlled ? (
        <button
          type="button"
          onClick={() => setInternalOpen(true)}
          className="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700 sm:w-auto sm:min-w-38"
          aria-haspopup="dialog"
          aria-expanded={modalOpen}
          aria-label={`Abrir acciones para ${cow.name}, arete ${cow.ear_tag}`}
        >
          Acciones
        </button>
      ) : null}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        maxWidthClassName="max-w-lg"
        title={
          <span className="block pr-2">
            <span className="block leading-tight">Acciones</span>
            <span className="mt-1 block text-sm font-normal text-stone-500 dark:text-stone-400">
              {cow.name}
              <span className="text-stone-400 dark:text-stone-500"> · </span>
              Arete {cow.ear_tag}
            </span>
          </span>
        }
      >
        <div className="space-y-1">
          <div className={sectionClass}>Resumen</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              className={`${btnBase} border-emerald-700/35 bg-stone-50 text-emerald-900 hover:bg-emerald-50 dark:border-emerald-500/40 dark:bg-stone-950 dark:text-emerald-200 dark:hover:bg-emerald-950/40`}
              onClick={() => run(onExpediente)}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                aria-hidden
              />
              Expediente
            </button>
          </div>

          <div className={sectionClass}>Historial (solo lectura)</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              className={`${btnBase} border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100 dark:hover:bg-stone-800`}
              onClick={() => run(onDiseaseHistory)}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-stone-400"
                aria-hidden
              />
              Enfermedades
            </button>
            <button
              type="button"
              className={`${btnBase} border-sky-600/40 bg-stone-50 text-sky-900 hover:bg-sky-50 dark:border-sky-500/50 dark:bg-stone-950 dark:text-sky-300 dark:hover:bg-stone-800`}
              onClick={() => run(onVaccineHistory)}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-sky-500"
                aria-hidden
              />
              Vacunas
            </button>
            {onCalvingHistory ? (
              <button
                type="button"
                className={`${btnBase} border-violet-700/40 bg-stone-50 text-violet-900 hover:bg-violet-50 dark:border-violet-500/50 dark:bg-stone-950 dark:text-violet-300 dark:hover:bg-stone-800`}
                onClick={() => run(onCalvingHistory)}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-violet-500"
                  aria-hidden
                />
                Pariciones
              </button>
            ) : null}
          </div>

          {showRegisterSection ? (
            <>
              <div className={sectionClass}>Registrar o editar</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {onDiseases ? (
                  <button
                    type="button"
                    className={`${btnBase} border-amber-800/40 bg-stone-50 text-amber-900 hover:bg-amber-50 dark:border-amber-500/50 dark:bg-stone-950 dark:text-amber-300 dark:hover:bg-stone-800`}
                    onClick={() => run(onDiseases)}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-amber-500"
                      aria-hidden
                    />
                    Cuadros clínicos
                  </button>
                ) : null}
                {onVaccines ? (
                  <button
                    type="button"
                    className={`${btnBase} border-sky-800/50 bg-stone-50 text-sky-950 hover:bg-sky-50 dark:border-sky-400/40 dark:bg-stone-950 dark:text-sky-200 dark:hover:bg-stone-800`}
                    onClick={() => run(onVaccines)}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-sky-600"
                      aria-hidden
                    />
                    Aplicar vacunas
                  </button>
                ) : null}
                {onReproduction ? (
                  <button
                    type="button"
                    className={`${btnBase} border-violet-700/40 bg-stone-50 text-violet-900 hover:bg-violet-50 dark:border-violet-500/50 dark:bg-stone-950 dark:text-violet-300 dark:hover:bg-stone-800 sm:col-span-2`}
                    onClick={() => run(onReproduction)}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-violet-500"
                      aria-hidden
                    />
                    Pariciones
                  </button>
                ) : null}
              </div>
            </>
          ) : null}

          {showAdminSection ? (
            <>
              <div className={sectionClass}>Datos de la vaca</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {onEdit ? (
                  <button
                    type="button"
                    className={`${btnBase} border-green-800/40 bg-stone-50 text-green-800 hover:bg-green-50 dark:border-green-500/50 dark:bg-stone-950 dark:text-green-400 dark:hover:bg-stone-800`}
                    onClick={() => run(onEdit)}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-green-600"
                      aria-hidden
                    />
                    Editar datos
                  </button>
                ) : null}
                {onInactive ? (
                  <button
                    type="button"
                    className={`${btnBase} border-stone-400 bg-stone-50 text-stone-700 hover:bg-stone-100 dark:border-stone-500 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800`}
                    onClick={() => run(onInactive)}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-stone-500"
                      aria-hidden
                    />
                    Baja / inactiva
                  </button>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
