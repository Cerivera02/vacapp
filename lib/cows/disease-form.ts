export type DiseaseRecordInput = {
  /** Si existe, se actualiza ese registro; si no, se inserta uno nuevo. */
  recordId?: string;
  onsetDate: string;
  diseaseName: string;
  notes: string | null;
  resolvedDate: string | null;
};

/** Fechas `YYYY-MM-DD` para rehidratar el formulario (alta/edición). */
export type CowDiseaseInitialRow = {
  /** Registro ya persistido (no se puede quitar del listado salvo reglas futuras). */
  id?: string;
  onset_date: string;
  disease_name: string;
  notes: string;
  resolved_date: string | null;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseLocalDate(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y!, m! - 1, d!).getTime();
}

export function parseDiseaseRecordsFromFormData(
  formData: FormData
): DiseaseRecordInput[] {
  const onsets = formData.getAll("disease_onset").map((v) => String(v).trim());
  const names = formData.getAll("disease_name").map((v) => String(v).trim());
  const notes = formData.getAll("disease_notes").map((v) => String(v).trim());
  const resolved = formData
    .getAll("disease_resolved")
    .map((v) => String(v).trim());
  const recordIds = formData
    .getAll("disease_record_id")
    .map((v) => String(v).trim());
  const len = Math.max(
    onsets.length,
    names.length,
    notes.length,
    resolved.length,
    recordIds.length
  );
  const out: DiseaseRecordInput[] = [];
  for (let i = 0; i < len; i++) {
    const diseaseName = names[i] ?? "";
    const onsetDate = onsets[i] ?? "";
    const n = notes[i] ?? "";
    const r = resolved[i] ?? "";
    const rid = recordIds[i] ?? "";
    if (!diseaseName && !onsetDate && !n && !r) continue;
    if (!diseaseName) continue;
    const recordId = rid || undefined;
    out.push({
      ...(recordId ? { recordId } : {}),
      onsetDate,
      diseaseName,
      notes: n || null,
      resolvedDate: r || null,
    });
  }
  return out;
}

const MAX_DISEASES = 100;
const MAX_NAME = 255;
const MAX_NOTES = 5000;

/** Devuelve mensaje de error o null si todo es válido. */
export function validateDiseaseRecords(
  records: DiseaseRecordInput[]
): string | null {
  if (records.length > MAX_DISEASES) {
    return `Como máximo ${MAX_DISEASES} registros de enfermedad por vaca.`;
  }
  for (const rec of records) {
    if (!rec.onsetDate || !DATE_RE.test(rec.onsetDate)) {
      return "Cada enfermedad debe tener una fecha de inicio válida.";
    }
    if (Number.isNaN(parseLocalDate(rec.onsetDate))) {
      return "Hay una fecha de inicio de enfermedad no válida.";
    }
    if (rec.diseaseName.length > MAX_NAME) {
      return "El nombre de una enfermedad es demasiado largo.";
    }
    if (rec.notes && rec.notes.length > MAX_NOTES) {
      return "Las notas de una enfermedad son demasiado largas.";
    }
    if (rec.resolvedDate) {
      if (!DATE_RE.test(rec.resolvedDate)) {
        return "Hay una fecha de resolución no válida.";
      }
      if (Number.isNaN(parseLocalDate(rec.resolvedDate))) {
        return "Hay una fecha de resolución no válida.";
      }
      if (parseLocalDate(rec.resolvedDate) < parseLocalDate(rec.onsetDate)) {
        return "La fecha de resolución no puede ser anterior al inicio del cuadro.";
      }
    }
  }
  return null;
}
