import type { RanchHistoryEventKind } from "@/lib/cows/queries";

/** Evento serializable para el panel de historial (cliente). */
export type VacasHistorialEventSerialized = {
  kind: RanchHistoryEventKind;
  /** YYYY-MM-DD */
  event_date: string;
  cow_id: string;
  ear_tag: string;
  cow_name: string;
  summary: string;
  notes: string | null;
  vaccine_category: "preventive" | "disease_treatment" | null;
};

/** Valores del filtro por tipo de evento. */
export type HistorialTipoFiltro =
  | "all"
  | "disease"
  | "calving"
  | "vaccine_preventive"
  | "vaccine_treatment";
