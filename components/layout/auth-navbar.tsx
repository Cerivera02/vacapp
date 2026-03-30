"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { HamburgerButton } from "@/components/layout/hamburger-button";

const headerClass =
  "border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90";

const linkBack =
  "min-h-11 inline-flex items-center rounded-lg text-base font-medium text-green-800 underline-offset-4 hover:underline dark:text-green-400";

export function AuthNavbar() {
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
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-4">
        <Link href="/" className={`${linkBack} hidden sm:inline`}>
          ← Inicio
        </Link>
        <span className="text-lg font-semibold text-green-800 dark:text-green-400">
          Vacapp
        </span>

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
          className="mx-auto flex max-w-lg flex-col gap-2 px-4 py-4"
          aria-label="Navegación móvil"
        >
          <Link href="/" className={`${linkBack} py-2`} onClick={() => setOpen(false)}>
            ← Volver al inicio
          </Link>
        </nav>
      </div>
    </header>
  );
}
