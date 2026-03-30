"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

const subLink =
  "block min-h-11 rounded-lg px-3 py-2 text-base font-medium text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800";

const submenuPanel =
  "absolute left-0 top-full z-30 mt-1.5 min-w-[240px] rounded-xl border border-stone-200 bg-white py-1 shadow-lg ring-1 ring-black/5 dark:border-stone-700 dark:bg-stone-900 dark:ring-white/10";

const VACAS_LINKS = [
  {
    href: "/dashboard/admin/vacas/registrar",
    label: "Registrar vacas",
  },
  {
    href: "/dashboard/admin/vacas/informacion",
    label: "Información de vacas",
  },
  {
    href: "/dashboard/admin/vacas/historial",
    label: "Historial de vacas",
  },
] as const;

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`size-4 shrink-0 text-current transition-transform duration-200 ease-out ${
        open ? "rotate-180" : "rotate-0"
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}

type Props = {
  /** Cierra el panel móvil al navegar */
  onNavigate?: () => void;
  variant: "desktop" | "mobile";
};

export function RanchAdminVacasMenu({ onNavigate, variant }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const btnId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const el = wrapRef.current;
      if (!(el instanceof HTMLElement)) return;
      if (!el.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [open]);

  const closeAll = () => {
    setOpen(false);
    onNavigate?.();
  };

  const triggerClass =
    variant === "desktop"
      ? `inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-base font-medium underline-offset-4 transition-colors ${
          open
            ? "text-green-800 underline dark:text-green-400"
            : "text-stone-600 hover:underline dark:text-stone-400"
        }`
      : `flex w-full min-h-11 cursor-pointer items-center justify-between gap-1 rounded-lg border-0 bg-transparent px-2 py-2 text-left text-base font-medium underline-offset-4 transition-colors ${
          open
            ? "text-green-800 underline dark:text-green-400"
            : "text-stone-600 hover:underline dark:text-stone-400"
        }`;

  return (
    <div
      ref={wrapRef}
      className={variant === "desktop" ? "relative" : "w-full"}
    >
      <button
        id={btnId}
        type="button"
        className={triggerClass}
        title={open ? "Cerrar menú de vacas" : "Abrir menú de vacas"}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <span>Vacas</span>
        <ChevronIcon open={open} />
      </button>

      {open ? (
        <ul
          id={menuId}
          role="list"
          aria-labelledby={btnId}
          className={
            variant === "desktop"
              ? submenuPanel
              : "mt-2 flex flex-col gap-0.5 rounded-xl border border-stone-200 bg-stone-50/90 p-1.5 shadow-md dark:border-stone-700 dark:bg-stone-900/95"
          }
        >
          {VACAS_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={variant === "desktop" ? subLink : `${subLink} px-2`}
                onClick={closeAll}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
