"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { HamburgerButton } from "@/components/layout/hamburger-button";

const headerClass =
  "border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90";

const btnPrimary =
  "min-h-11 inline-flex w-full items-center justify-center rounded-xl border border-green-800/30 bg-white px-4 text-base font-semibold text-green-800 shadow-sm transition hover:bg-green-50 dark:border-green-500/40 dark:bg-stone-900 dark:text-green-400 dark:hover:bg-stone-800 sm:w-auto";

const btnGhost =
  "min-h-11 inline-flex w-full items-center justify-center rounded-xl border border-stone-300 bg-white px-4 text-base font-semibold text-stone-800 shadow-sm hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800 sm:w-auto";

export function MarketingNavbar() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={headerClass}>
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
        <span className="text-lg font-semibold tracking-tight text-green-800 dark:text-green-400">
          Vacapp
        </span>

        <div className="hidden items-center gap-4 sm:flex">
          <span className="hidden text-sm text-stone-500 lg:inline">
            Control de ganado
          </span>
          <Link
            href="/login"
            className="min-h-11 inline-flex items-center justify-center rounded-xl border border-green-800/30 bg-white px-4 text-base font-semibold text-green-800 shadow-sm transition hover:bg-green-50 dark:border-green-500/40 dark:bg-stone-900 dark:text-green-400 dark:hover:bg-stone-800"
          >
            Entrar
          </Link>
        </div>

        <div className="sm:hidden">
          <HamburgerButton
            expanded={open}
            onToggle={() => setOpen((o) => !o)}
            controlsId={panelId}
          />
        </div>
      </div>

      <div
        id={panelId}
        className={`border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 sm:hidden ${open ? "block" : "hidden"}`}
      >
        <nav
          className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4"
          aria-label="Navegación móvil"
        >
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Control de ganado
          </p>
          <Link href="/login" className={btnPrimary} onClick={() => setOpen(false)}>
            Entrar
          </Link>
          <Link href="/#roles" className={btnGhost} onClick={() => setOpen(false)}>
            Ver roles
          </Link>
        </nav>
      </div>
    </header>
  );
}
