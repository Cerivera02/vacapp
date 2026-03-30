"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { AppSelect } from "@/components/ui/app-select";
import { createCowAction } from "@/lib/cows/actions";
import { createCowInitialState } from "@/lib/cows/create-cow-types";
import type { RancherOption, RanchForAdminOption } from "@/lib/cows/queries";

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

type Props = {
  ranches: RanchForAdminOption[];
  ranchersByRanch: Record<string, RancherOption[]>;
};

export function CreateCowForm({ ranches, ranchersByRanch }: Props) {
  const uid = useId().replace(/:/g, "");
  const [state, formAction, pending] = useActionState(
    createCowAction,
    createCowInitialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [ranchId, setRanchId] = useState(
    ranches.length === 1 ? ranches[0]!.id : "",
  );
  const [assignedToUserId, setAssignedToUserId] = useState("");

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setAssignedToUserId("");
      if (ranches.length === 1) {
        setRanchId(ranches[0]!.id);
      } else {
        setRanchId("");
      }
    }
  }, [state.success, ranches]);

  useEffect(() => {
    setAssignedToUserId("");
  }, [ranchId]);

  const ranchers =
    ranchId && ranchersByRanch[ranchId] ? ranchersByRanch[ranchId]! : [];

  const ranchSelectOptions = ranches.map((r) => ({
    value: r.id,
    label: `${r.name} — ${r.municipio}, ${r.estado}`,
  }));

  const assigneeOptions = ranchers.map((g) => ({
    value: g.id,
    label: g.full_name,
  }));

  if (ranches.length === 0) {
    return null;
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
        Registrar vaca
      </h2>

      {ranches.length === 1 ? (
        <input type="hidden" name="ranch_id" value={ranches[0]!.id} />
      ) : (
        <div className="space-y-2">
          <label
            htmlFor="ranch_id"
            className="block text-base font-medium text-stone-800 dark:text-stone-100"
          >
            Rancho
          </label>
          <AppSelect
            instanceId={`${uid}-ranch`}
            id="ranch_id"
            name="ranch_id"
            options={ranchSelectOptions}
            value={ranchId}
            onChange={setRanchId}
            placeholder="Selecciona un rancho…"
            isClearable={false}
          />
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="ear_tag"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Número de arete
        </label>
        <input
          id="ear_tag"
          name="ear_tag"
          type="text"
          required
          maxLength={64}
          className={inputClass}
          placeholder="Ej. AR-1024"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="cow_name"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Nombre
        </label>
        <input
          id="cow_name"
          name="name"
          type="text"
          required
          maxLength={255}
          className={inputClass}
          placeholder="Nombre de la vaca"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="birth_date"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Fecha de nacimiento{" "}
          <span className="font-normal text-stone-500 dark:text-stone-400">
            (opcional)
          </span>
        </label>
        <input
          id="birth_date"
          name="birth_date"
          type="date"
          className={inputClass}
        />
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Si no la conoces, deja el campo vacío.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="assigned_to_user_id"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Asignar cuidado{" "}
          <span className="font-normal text-stone-500 dark:text-stone-400">
            (ganadero o administrador del rancho, opcional)
          </span>
        </label>
        <AppSelect
          key={ranchId || "none"}
          instanceId={`${uid}-assign`}
          id="assigned_to_user_id"
          name="assigned_to_user_id"
          options={assigneeOptions}
          value={assignedToUserId}
          onChange={setAssignedToUserId}
          placeholder="Sin asignar"
          isDisabled={!ranchId || ranchers.length === 0}
        />
        {ranchId && ranchers.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            No hay personas en el rancho para asignar; puedes dejar sin
            asignar.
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
          Vaca registrada correctamente.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || (ranches.length > 1 && !ranchId)}
        className="min-h-12 rounded-xl bg-green-800 px-6 text-lg font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
      >
        {pending ? "Guardando…" : "Guardar vaca"}
      </button>
    </form>
  );
}
