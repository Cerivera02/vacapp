"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/auth/actions";

const initial: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form
      action={formAction}
      className="flex w-full max-w-md flex-col gap-5"
      noValidate
    >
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
          autoComplete="email"
          inputMode="email"
          required
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 placeholder:text-stone-400 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-50 dark:focus:border-green-500"
          placeholder="tu@correo.com"
        />
      </div>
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
          autoComplete="current-password"
          required
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg text-stone-900 shadow-sm outline-none ring-green-800/20 focus:border-green-800 focus:ring-4 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-50 dark:focus:border-green-500"
        />
      </div>
      {state.error ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-xl bg-green-800 px-6 text-lg font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 dark:bg-green-600"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
