"use client";

type HamburgerButtonProps = {
  expanded: boolean;
  onToggle: () => void;
  controlsId: string;
};

/**
 * Botón de menú hamburguesa (solo visible en móvil desde el padre con `md:hidden`).
 */
export function HamburgerButton({
  expanded,
  onToggle,
  controlsId,
}: HamburgerButtonProps) {
  return (
    <button
      type="button"
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-800 shadow-sm hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-controls={controlsId}
    >
      <span className="sr-only">
        {expanded ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
      </span>
      <svg
        className="size-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden
      >
        {expanded ? (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        ) : (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16"
          />
        )}
      </svg>
    </button>
  );
}
