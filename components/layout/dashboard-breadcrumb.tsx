import Link from "next/link";

const linkClass =
  "inline-flex min-h-10 items-center font-medium text-green-800 underline-offset-4 hover:underline dark:text-green-400";

const currentClass =
  "inline-flex min-h-10 items-center font-medium text-stone-800 dark:text-stone-200";

const sepClass = "text-stone-400 select-none dark:text-stone-500";

export type DashboardBreadcrumbItem = {
  label: string;
  /** Omite en el último ítem (página actual). */
  href?: string;
};

type Props = {
  items: DashboardBreadcrumbItem[];
};

/**
 * Migas de pan para páginas internas del panel (`/dashboard/...`).
 */
export function DashboardBreadcrumb({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Migas de pan" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {i > 0 ? (
                <span className={sepClass} aria-hidden="true">
                  /
                </span>
              ) : null}
              {isLast ? (
                <span className={currentClass} aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link href={item.href!} className={linkClass}>
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
