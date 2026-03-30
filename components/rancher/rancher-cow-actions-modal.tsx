"use client";

import { Modal } from "@/components/ui/modal";

type CowLabels = {
  name: string;
  ear_tag: string;
};

type Props = {
  cow: CowLabels;
  open: boolean;
  onRequestClose: () => void;
  onExpediente: () => void;
  onDiseaseHistory: () => void;
  onVaccineHistory: () => void;
  onCalvingHistory: () => void;
};

const sectionClass =
  "px-0.5 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-stone-500 first:pt-0 dark:text-stone-400";

const btnBase =
  "flex w-full items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-medium shadow-sm transition hover:opacity-95 active:scale-[0.99] sm:py-2.5";

/**
 * Menú de consulta para ganadero. No importa server actions.
 */
export function RancherCowActionsModal({
  cow,
  open,
  onRequestClose,
  onExpediente,
  onDiseaseHistory,
  onVaccineHistory,
  onCalvingHistory,
}: Props) {
  const close = () => onRequestClose();

  const run = (fn: () => void) => {
    close();
    fn();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      maxWidthClassName="max-w-lg"
      title={
        <span className="block pr-2">
          <span className="block leading-tight">Consultar</span>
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
        </div>
      </div>
    </Modal>
  );
}
