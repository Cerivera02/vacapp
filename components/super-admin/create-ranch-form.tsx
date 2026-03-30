"use client";

import { useActionState, useEffect, useRef } from "react";
import { createRanchAction } from "@/lib/ranches/actions";
import { createRanchInitialState } from "@/lib/ranches/create-ranch-types";

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

export function CreateRanchForm() {
  const [state, formAction, pending] = useActionState(
    createRanchAction,
    createRanchInitialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
        Nuevo rancho
      </h2>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        No puede repetirse la misma combinación de nombre, estado y municipio.
        Puedes usar el mismo nombre en otro municipio o estado.
      </p>
      <div className="space-y-2">
        <label
          htmlFor="ranch-name"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Nombre del rancho
        </label>
        <input
          id="ranch-name"
          name="name"
          type="text"
          required
          maxLength={255}
          autoComplete="organization"
          className={inputClass}
          placeholder="Ej. Rancho San José"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="ranch-estado"
            className="block text-base font-medium text-stone-800 dark:text-stone-100"
          >
            Estado
          </label>
          <input
            id="ranch-estado"
            name="estado"
            type="text"
            required
            maxLength={128}
            autoComplete="address-level1"
            className={inputClass}
            placeholder="Ej. Jalisco"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="ranch-municipio"
            className="block text-base font-medium text-stone-800 dark:text-stone-100"
          >
            Municipio
          </label>
          <input
            id="ranch-municipio"
            name="municipio"
            type="text"
            required
            maxLength={128}
            autoComplete="address-level2"
            className={inputClass}
            placeholder="Ej. Guadalajara"
          />
        </div>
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
          Rancho guardado correctamente.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-xl bg-green-800 px-6 text-lg font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
      >
        {pending ? "Guardando…" : "Crear rancho"}
      </button>
    </form>
  );
}
