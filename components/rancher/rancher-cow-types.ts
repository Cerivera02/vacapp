/** Tipos para respuestas GET /api/rancher/cows/... (sin importar server actions). */

export type RancherCowHeader = {
  id: string;
  ear_tag: string;
  name: string;
  ranch_name: string;
};

export type RancherExpedienteEvent = {
  id: string;
  recorded_at: string;
  kind: "care_assignment" | "profile_update";
  payload: Record<string, unknown>;
  actor_name: string | null;
  assigned_to_name: string | null;
};

export type RancherDiseaseHistoryItem = {
  id: string;
  onset_date: string;
  disease_name: string;
  notes: string | null;
  resolved_date: string | null;
};

export type RancherVaccineHistoryItem = {
  id: string;
  applied_date: string;
  category: "preventive" | "disease_treatment";
  vaccine_name: string;
  notes: string | null;
  disease_name: string | null;
};

export type RancherCalvingRow = {
  id: string;
  calving_date: string;
  notes: string | null;
  calf_cow_id: string | null;
  calf_ear_tag: string | null;
  calf_name: string | null;
};

export function rancherCowApiUrl(
  cowId: string,
  segment: "expediente" | "disease-history" | "vaccine-history" | "calvings"
) {
  return `/api/rancher/cows/${encodeURIComponent(cowId)}/${segment}`;
}
