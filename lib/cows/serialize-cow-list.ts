import type { CowListRow } from "@/lib/cows/queries";

/** Serialización estable para cliente (páginas y API). */
export function serializeCowListRows(cows: CowListRow[]) {
  return cows.map((c) => ({
    id: c.id,
    ranch_id: c.ranch_id,
    ear_tag: c.ear_tag,
    name: c.name,
    birth_date: c.birth_date ? c.birth_date.toISOString() : null,
    assigned_to_user_id: c.assigned_to_user_id,
    photo_path: c.photo_path,
    ranch_name: c.ranch_name,
    ranch_estado: c.ranch_estado,
    ranch_municipio: c.ranch_municipio,
    assigned_to_name: c.assigned_to_name,
    unresolved_disease_count: c.unresolved_disease_count,
    calving_count: c.calving_count,
  }));
}
