"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  loadCowDiseasesForManageAction,
  saveCowDiseaseRecordsAction,
} from "@/lib/cows/actions";
import type { CowDiseaseInitialRow } from "@/lib/cows/disease-form";
import { saveCowDiseasesInitialState } from "@/lib/cows/save-diseases-types";
import { CowDiseaseFields } from "@/components/ranch-admin/cow-disease-fields";
import { Modal } from "@/components/ui/modal";

/** Misma forma que `CowForDiseaseHistory` en el listado. */
export type CowForDiseasesManage = {
  id: string;
  ear_tag: string;
  name: string;
  ranch_name: string;
};

type SaveFormProps = {
  cowId: string;
  initialRows: CowDiseaseInitialRow[];
  onSaved: () => void;
  onCancel: () => void;
};

function CowDiseasesSaveForm({
  cowId,
  initialRows,
  onSaved,
  onCancel,
}: SaveFormProps) {
  const [state, formAction, pending] = useActionState(
    saveCowDiseaseRecordsAction,
    saveCowDiseasesInitialState
  );

  useEffect(() => {
    if (state.success) {
      onSaved();
    }
  }, [state.success, onSaved]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="cow_id" value={cowId} />
      <CowDiseaseFields initialRows={initialRows} />

      {state.error ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-xl bg-green-800 px-6 text-lg font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
        >
          {pending ? "Guardando…" : "Guardar cuadros"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 px-6 text-lg font-medium text-stone-800 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-800"
        >
          Cerrar
        </button>
      </div>
    </form>
  );
}

type Props = {
  cow: CowForDiseasesManage | null;
  open: boolean;
  onClose: () => void;
};

export function VacasCowDiseasesModal({ cow, open, onClose }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState<CowDiseaseInitialRow[]>([]);
  const [loading, setLoading] = useState(false);
  /** Renueva el formulario (useActionState limpio) al cargar datos o al abrir. */
  const [formSession, setFormSession] = useState(0);

  const load = useCallback(async (cowId: string) => {
    setLoading(true);
    try {
      const data = await loadCowDiseasesForManageAction(cowId);
      setRows(data);
      setFormSession((s) => s + 1);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !cow) {
      setRows([]);
      return;
    }
    void load(cow.id);
  }, [open, cow, load]);

  const handleSaved = useCallback(() => {
    router.refresh();
    onClose();
  }, [router, onClose]);

  if (!cow) {
    return null;
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cuadros de enfermedad"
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
            Cargando registros…
          </p>
        ) : (
          <>
            <CowDiseasesSaveForm
              key={`${cow.id}-${formSession}`}
              cowId={cow.id}
              initialRows={rows}
              onSaved={handleSaved}
              onCancel={onClose}
            />
          </>
        )}

        <p className="text-xs text-stone-500 dark:text-stone-500">
          Para ver el historial en solo lectura usa{" "}
          <span className="font-medium text-stone-700 dark:text-stone-400">
            Historial
          </span>{" "}
          en el listado.
        </p>
      </div>
    </Modal>
  );
}
