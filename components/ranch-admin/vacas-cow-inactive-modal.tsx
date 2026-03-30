"use client";

import { useActionState, useEffect, useState } from "react";
import { AppSelect } from "@/components/ui/app-select";
import { useRouter } from "next/navigation";
import { markCowInactiveAction } from "@/lib/cows/actions";
import {
  inactiveCowInitialState,
} from "@/lib/cows/reproduction-types";
import { Modal } from "@/components/ui/modal";

export type CowForInactive = {
  id: string;
  ear_tag: string;
  name: string;
  ranch_name: string;
};

const inputClass =
  "min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 shadow-sm dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

type Props = {
  cow: CowForInactive | null;
  open: boolean;
  onClose: () => void;
};

const reasonOptions = [
  { value: "sale", label: "Venta" },
  { value: "death", label: "Muerte" },
  { value: "loss", label: "Pérdida" },
  { value: "other", label: "Otro" },
];

export function VacasCowInactiveModal({ cow, open, onClose }: Props) {
  const router = useRouter();
  const [inactiveReason, setInactiveReason] = useState("");
  const [state, formAction, pending] = useActionState(
    markCowInactiveAction,
    inactiveCowInitialState
  );

  useEffect(() => {
    if (cow) setInactiveReason("");
  }, [cow?.id]);

  useEffect(() => {
    if (state.success) {
      onClose();
      router.refresh();
    }
  }, [state.success, onClose, router]);

  if (!cow) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span>
          Dar de baja —{" "}
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {cow.name}
          </span>
        </span>
      }
      maxWidthClassName="max-w-lg"
    >
      <p className="mb-4 text-base text-stone-600 dark:text-stone-400">
        La vaca dejará de mostrarse en el listado activo. El historial clínico y
        las pariciones registradas se conservan. Arete{" "}
        <span className="font-mono">{cow.ear_tag}</span> · {cow.ranch_name}
      </p>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="cow_id" value={cow.id} />
        <div>
          <label
            htmlFor="inactive-reason"
            className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300"
          >
            Motivo
          </label>
          <AppSelect
            instanceId="inactive-reason"
            id="inactive-reason"
            name="inactive_reason"
            options={reasonOptions}
            value={inactiveReason}
            onChange={setInactiveReason}
            placeholder="Selecciona…"
            isClearable={false}
            size="compact"
            menuPortal
          />
        </div>
        <div>
          <label
            htmlFor="inactive-notes"
            className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300"
          >
            Detalle / comentario (obligatorio si es «Otro»)
          </label>
          <textarea
            id="inactive-notes"
            name="inactive_notes"
            rows={3}
            className={`${inputClass} py-2`}
            placeholder="Ej. venta en remate, enfermedad, etc."
          />
        </div>
        {state.error ? (
          <p className="text-sm text-red-700 dark:text-red-300" role="alert">
            {state.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending || !inactiveReason}
          className="min-h-11 w-full rounded-xl bg-stone-800 px-4 font-semibold text-white hover:opacity-95 disabled:opacity-60 dark:bg-stone-600"
        >
          {pending ? "Guardando…" : "Confirmar baja"}
        </button>
      </form>
    </Modal>
  );
}
