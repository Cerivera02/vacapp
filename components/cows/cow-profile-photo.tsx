type Props = {
  path: string | null;
  /** Texto alternativo accesible */
  alt: string;
};

/** Imagen de referencia servida desde /public (ruta tipo uploads/cows/...). */
export function CowProfilePhoto({ path, alt }: Props) {
  if (!path) return null;

  return (
    <figure className="overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-stone-700 dark:bg-stone-800">
      <img
        src={`/${path}`}
        alt={alt}
        className="max-h-72 w-full object-contain"
        loading="lazy"
        decoding="async"
      />
    </figure>
  );
}
