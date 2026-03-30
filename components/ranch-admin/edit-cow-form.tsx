"use client";

import { useActionState, useEffect, useId, useState } from "react";
import Link from "next/link";
import { CowPhotoUpload } from "@/components/ranch-admin/cow-photo-upload";
import { AppSelect } from "@/components/ui/app-select";
import { updateCowAction } from "@/lib/cows/actions";
import { updateCowInitialState } from "@/lib/cows/update-cow-types";
import type { RancherOption } from "@/lib/cows/queries";

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

export type EditCowFormCow = {
  id: string;
  ear_tag: string;
  name: string;
  birthDateInput: string;
  assigned_to_user_id: string | null;
  photo_path: string | null;
  ranch_name: string;
  estado: string;
  municipio: string;
};

type Props = {
  cow: EditCowFormCow;
  ranchers: RancherOption[];
  /** "modal" oculta el marco de tarjeta y el enlace vuelve como botón Cerrar */
  variant?: "page" | "modal";
  onCancel?: () => void;
  /** Tras guardar correctamente (p. ej. cerrar modal y refrescar lista). */
  onSaved?: () => void;
  /** Tras subir o quitar foto (p. ej. refrescar lista sin cerrar). */
  onPhotoChanged?: () => void;
};

export function EditCowForm({
  cow,
  ranchers,
  variant = "page",
  onCancel,
  onSaved,
  onPhotoChanged,
}: Props) {
  const [state, formAction, pending] = useActionState(
    updateCowAction,
    updateCowInitialState
  );
  const uid = useId();
  const p = uid.replace(/:/g, "");
  const [assignedToUserId, setAssignedToUserId] = useState(
    cow.assigned_to_user_id ?? "",
  );

  useEffect(() => {
    if (state.success) {
      onSaved?.();
    }
  }, [state.success, onSaved]);

  useEffect(() => {
    setAssignedToUserId(cow.assigned_to_user_id ?? "");
  }, [cow.id, cow.assigned_to_user_id]);

  const formWrap =
    variant === "modal"
      ? "flex flex-col gap-4"
      : "flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900";

  return (
    <form action={formAction} className={formWrap}>
      <input type="hidden" name="cow_id" value={cow.id} />

      <CowPhotoUpload
        cowId={cow.id}
        initialPhotoPath={cow.photo_path}
        onPhotoChanged={onPhotoChanged}
      />

      <div className="rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-700 dark:bg-stone-800 dark:text-stone-300">
        <p className="font-medium text-stone-900 dark:text-stone-100">
          {cow.ranch_name}
        </p>
        <p>
          {cow.municipio}, {cow.estado}
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`${p}-ear_tag`}
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Número de arete
        </label>
        <input
          id={`${p}-ear_tag`}
          name="ear_tag"
          type="text"
          required
          maxLength={64}
          className={inputClass}
          defaultValue={cow.ear_tag}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`${p}-cow_name`}
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Nombre
        </label>
        <input
          id={`${p}-cow_name`}
          name="name"
          type="text"
          required
          maxLength={255}
          className={inputClass}
          defaultValue={cow.name}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`${p}-birth_date`}
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Fecha de nacimiento{" "}
          <span className="font-normal text-stone-500 dark:text-stone-400">
            (opcional)
          </span>
        </label>
        <input
          id={`${p}-birth_date`}
          name="birth_date"
          type="date"
          className={inputClass}
          defaultValue={cow.birthDateInput}
        />
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Deja vacío si no la conoces.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`${p}-assigned`}
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Asignar cuidado (ganadero o administrador, opcional)
        </label>
        <AppSelect
          key={`${cow.id}-${cow.assigned_to_user_id ?? "x"}`}
          instanceId={`${p}-assigned`}
          id={`${p}-assigned`}
          name="assigned_to_user_id"
          options={ranchers.map((g) => ({
            value: g.id,
            label: g.full_name,
          }))}
          value={assignedToUserId}
          onChange={setAssignedToUserId}
          placeholder="Sin asignar"
        />
        {ranchers.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            No hay personas disponibles para asignar; puedes dejar sin asignar.
          </p>
        ) : null}
      </div>

      {state.error ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-base text-green-900 dark:border-green-900 dark:bg-green-950/40 dark:text-green-100"
          role="status"
        >
          Cambios guardados.
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-xl bg-green-800 px-6 text-lg font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
        >
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
        {variant === "modal" ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 px-6 text-lg font-medium text-stone-800 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-800"
          >
            Cerrar
          </button>
        ) : (
          <Link
            href="/dashboard/admin/vacas/informacion"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 px-6 text-lg font-medium text-stone-800 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-800"
          >
            Volver al listado
          </Link>
        )}
      </div>
    </form>
  );
}
