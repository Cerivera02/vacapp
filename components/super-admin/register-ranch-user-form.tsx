"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AppSelect } from "@/components/ui/app-select";
import { registerRanchUserAction } from "@/lib/users/actions";
import { registerRanchUserInitialState } from "@/lib/users/register-ranch-user-types";

export type RanchOption = {
  id: string;
  name: string;
  estado: string;
  municipio: string;
};

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50";

type Props = {
  ranches: RanchOption[];
};

export function RegisterRanchUserForm({ ranches }: Props) {
  const [state, formAction, pending] = useActionState(
    registerRanchUserAction,
    registerRanchUserInitialState
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [ranchId, setRanchId] = useState("");

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setRanchId("");
    }
  }, [state.success]);

  if (ranches.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-6 dark:border-amber-900 dark:bg-amber-950/40">
        <p className="text-base text-stone-800 dark:text-stone-200">
          No hay ranchos todavía. Crea al menos uno para poder registrar usuarios
          asignados a un rancho.
        </p>
        <Link
          href="/dashboard/super-admin/ranchos"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-800 px-4 text-base font-semibold text-white hover:opacity-95 dark:bg-green-600"
        >
          Ir a ranchos
        </Link>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
        Registrar usuario
      </h2>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        El usuario podrá iniciar sesión con el correo y la contraseña que definas
        y quedará ligado al rancho elegido.
      </p>

      <div className="space-y-2">
        <label
          htmlFor="full_name"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Nombre completo
        </label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          required
          maxLength={255}
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={255}
          autoComplete="email"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-base font-medium text-stone-800 dark:text-stone-100"
          >
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="password_confirm"
            className="block text-base font-medium text-stone-800 dark:text-stone-100"
          >
            Confirmar contraseña
          </label>
          <input
            id="password_confirm"
            name="password_confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="ranch_id"
          className="block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Rancho
        </label>
        <AppSelect
          instanceId="register-ranch-user-ranch"
          id="ranch_id"
          name="ranch_id"
          options={ranches.map((r) => ({
            value: r.id,
            label: `${r.name} — ${r.municipio}, ${r.estado}`,
          }))}
          value={ranchId}
          onChange={setRanchId}
          placeholder="Selecciona un rancho…"
          isClearable={false}
        />
      </div>

      <div className="space-y-2">
        <span className="block text-base font-medium text-stone-800 dark:text-stone-100">
          Rol en el rancho
        </span>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 px-4 py-3 dark:border-stone-600">
            <input
              type="radio"
              name="role"
              value="ranch_admin"
              required
              className="size-4 accent-green-800"
            />
            <span className="text-base text-stone-800 dark:text-stone-200">
              Administrador de ganaderos
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 px-4 py-3 dark:border-stone-600">
            <input
              type="radio"
              name="role"
              value="rancher"
              className="size-4 accent-green-800"
            />
            <span className="text-base text-stone-800 dark:text-stone-200">
              Ganadero
            </span>
          </label>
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
          Usuario registrado correctamente.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || !ranchId}
        className="min-h-12 rounded-xl bg-green-800 px-6 text-lg font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
      >
        {pending ? "Guardando…" : "Registrar usuario"}
      </button>
    </form>
  );
}
