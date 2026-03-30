"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/auth/actions";
import { HamburgerButton } from "@/components/layout/hamburger-button";
import { RanchAdminVacasMenu } from "@/components/layout/ranch-admin-vacas-menu";
import type { UserRole } from "@/lib/types/domain";

const headerClass =
  "border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90";

const linkNav =
  "min-h-11 inline-flex items-center rounded-lg px-2 text-base font-medium text-stone-600 underline-offset-4 hover:underline dark:text-stone-400";

const btnLogout =
  "min-h-11 w-full rounded-xl border border-stone-300 bg-white px-4 text-base font-medium text-stone-800 shadow-sm hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800 sm:w-auto";

export type DashboardNavbarProps = {
  userRole: UserRole | null;
};

export function DashboardNavbar({ userRole }: DashboardNavbarProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const showSuperAdmin = userRole === "super_admin";
  const showRanchAdmin = userRole === "ranch_admin";
  const showRancher = userRole === "rancher";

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
        <Link
          href="/dashboard"
          className="text-lg font-semibold text-green-800 dark:text-green-400"
          onClick={() => setOpen(false)}
        >
          Vacapp
        </Link>

        <nav
          className="hidden items-center gap-3 md:flex"
          aria-label="Principal"
        >
          <Link href="/dashboard" className={linkNav}>
            Inicio
          </Link>
          {showSuperAdmin ? (
            <>
              <Link
                href="/dashboard/super-admin/ranchos"
                className={linkNav}
              >
                Ranchos
              </Link>
              <Link
                href="/dashboard/super-admin/usuarios"
                className={linkNav}
              >
                Usuarios
              </Link>
            </>
          ) : null}
          {showRanchAdmin ? (
            <>
              <RanchAdminVacasMenu variant="desktop" />
              <Link href="/dashboard/admin/ganaderos" className={linkNav}>
                Ganaderos
              </Link>
            </>
          ) : null}
          {showRancher ? (
            <>
              <Link href="/dashboard/ganadero/vacas" className={linkNav}>
                Mis vacas
              </Link>
              <Link href="/dashboard/ganadero/mi-marca" className={linkNav}>
                Mi marca
              </Link>
            </>
          ) : null}
          <form action={logoutAction}>
            <button type="submit" className={btnLogout}>
              Cerrar sesión
            </button>
          </form>
        </nav>

        <div className="md:hidden">
          <HamburgerButton
            expanded={open}
            onToggle={() => setOpen((o) => !o)}
            controlsId={panelId}
          />
        </div>
      </div>

      <div
        id={panelId}
        className={`border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 md:hidden ${open ? "block" : "hidden"}`}
      >
        <nav
          className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-4"
          aria-label="Principal móvil"
        >
          <Link
            href="/dashboard"
            className={`${linkNav} py-2`}
            onClick={() => setOpen(false)}
          >
            Inicio
          </Link>
          {showSuperAdmin ? (
            <>
              <Link
                href="/dashboard/super-admin/ranchos"
                className={`${linkNav} py-2`}
                onClick={() => setOpen(false)}
              >
                Ranchos
              </Link>
              <Link
                href="/dashboard/super-admin/usuarios"
                className={`${linkNav} py-2`}
                onClick={() => setOpen(false)}
              >
                Usuarios
              </Link>
            </>
          ) : null}
          {showRanchAdmin ? (
            <>
              <RanchAdminVacasMenu
                variant="mobile"
                onNavigate={() => setOpen(false)}
              />
              <Link
                href="/dashboard/admin/ganaderos"
                className={`${linkNav} py-2`}
                onClick={() => setOpen(false)}
              >
                Ganaderos
              </Link>
            </>
          ) : null}
          {showRancher ? (
            <>
              <Link
                href="/dashboard/ganadero/vacas"
                className={`${linkNav} py-2`}
                onClick={() => setOpen(false)}
              >
                Mis vacas
              </Link>
              <Link
                href="/dashboard/ganadero/mi-marca"
                className={`${linkNav} py-2`}
                onClick={() => setOpen(false)}
              >
                Mi marca
              </Link>
            </>
          ) : null}
          <form action={logoutAction} className="pt-1">
            <button type="submit" className={`${btnLogout} w-full`}>
              Cerrar sesión
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
