/** Valor para `<input type="date" />` sin depender de la zona horaria del servidor. */
export function formatDateForDateInput(d: Date | null): string {
  if (!d) return "";
  const date = d instanceof Date ? d : new Date(d);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Acepta `Date` o string ISO desde props serializados (cliente). */
export function birthDateToInputValue(value: unknown): string {
  if (value == null || value === "") return "";
  if (typeof value === "string") {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return formatDateForDateInput(d);
  }
  if (value instanceof Date) {
    return formatDateForDateInput(value);
  }
  return "";
}
