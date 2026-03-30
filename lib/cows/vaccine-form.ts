export type VaccineCategory = "preventive" | "disease_treatment";

export type VaccinationRecordInput = {
  recordId?: string;
  appliedDate: string;
  category: VaccineCategory;
  vaccineName: string;
  notes: string | null;
  /** Obligatoria si category es disease_treatment; null si preventiva. */
  diseaseRecordId: string | null;
};

export type CowVaccineInitialRow = {
  id?: string;
  applied_date: string;
  category: VaccineCategory;
  vaccine_name: string;
  notes: string;
  disease_record_id: string | null;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseLocalDate(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y!, m! - 1, d!).getTime();
}

export function parseVaccinationRecordsFromFormData(
  formData: FormData
): VaccinationRecordInput[] {
  const ids = formData.getAll("vacc_record_id").map((v) => String(v).trim());
  const applied = formData.getAll("vacc_applied_date").map((v) => String(v).trim());
  const categories = formData
    .getAll("vacc_category")
    .map((v) => String(v).trim() as VaccineCategory);
  const names = formData.getAll("vacc_name").map((v) => String(v).trim());
  const notes = formData.getAll("vacc_notes").map((v) => String(v).trim());
  const diseaseIds = formData
    .getAll("vacc_disease_record_id")
    .map((v) => String(v).trim());
  const len = Math.max(
    ids.length,
    applied.length,
    categories.length,
    names.length,
    notes.length,
    diseaseIds.length
  );
  const out: VaccinationRecordInput[] = [];
  for (let i = 0; i < len; i++) {
    const vaccineName = names[i] ?? "";
    const appliedDate = applied[i] ?? "";
    const catRaw = categories[i] ?? "";
    const n = notes[i] ?? "";
    const did = diseaseIds[i] ?? "";
    const rid = ids[i] ?? "";
    if (!vaccineName && !appliedDate && !n && !catRaw && !did) continue;
    if (!vaccineName) continue;
    const category: VaccineCategory =
      catRaw === "disease_treatment" ? "disease_treatment" : "preventive";
    const diseaseRecordId =
      category === "preventive" ? null : did || null;
    out.push({
      ...(rid ? { recordId: rid } : {}),
      appliedDate,
      category,
      vaccineName,
      notes: n || null,
      diseaseRecordId,
    });
  }
  return out;
}

const MAX_VACC = 100;
const MAX_NAME = 255;
const MAX_NOTES = 5000;

export function validateVaccinationRecords(
  records: VaccinationRecordInput[]
): string | null {
  if (records.length > MAX_VACC) {
    return `Como máximo ${MAX_VACC} registros de vacunación por vaca.`;
  }
  for (const rec of records) {
    if (!rec.appliedDate || !DATE_RE.test(rec.appliedDate)) {
      return "Cada vacuna debe tener una fecha de aplicación válida.";
    }
    if (Number.isNaN(parseLocalDate(rec.appliedDate))) {
      return "Hay una fecha de aplicación no válida.";
    }
    if (rec.vaccineName.length > MAX_NAME) {
      return "El nombre de la vacuna es demasiado largo.";
    }
    if (rec.notes && rec.notes.length > MAX_NOTES) {
      return "Las notas son demasiado largas.";
    }
    if (rec.category === "disease_treatment" && !rec.diseaseRecordId) {
      return "Si la vacuna es tratamiento de un cuadro, elige la enfermedad asociada.";
    }
    if (rec.category === "preventive" && rec.diseaseRecordId) {
      return "Las vacunas preventivas no deben ligarse a un cuadro de enfermedad.";
    }
  }
  return null;
}
