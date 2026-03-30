"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import type { SessionPayload } from "@/lib/auth/jwt";
import { requireRoles, requireSession } from "@/lib/auth/require-session";
import {
  type CowDiseaseInitialRow,
  parseDiseaseRecordsFromFormData,
  validateDiseaseRecords,
} from "@/lib/cows/disease-form";
import {
  type CowVaccineInitialRow,
  parseVaccinationRecordsFromFormData,
  validateVaccinationRecords,
} from "@/lib/cows/vaccine-form";
import type { CreateCowState } from "@/lib/cows/create-cow-types";
import type { SaveCowDiseasesState } from "@/lib/cows/save-diseases-types";
import type { SaveCowVaccinesState } from "@/lib/cows/save-vaccines-types";
import type { UpdateCowState } from "@/lib/cows/update-cow-types";
import {
  type CowInactiveReasonCode,
  type RancherOption,
  getCalvingByIdForAdmin,
  getCowAssignmentOptions,
  getCowByIdForAdmin,
  getCowByIdForCaretaker,
  getRanchersForCowEdit,
  insertCalvingForMother,
  insertCow,
  insertExpedienteCareEvent,
  insertExpedienteProfileEvent,
  type ProfileExpedientePayload,
  listCalvingsForCowAdmin,
  listCowExpedienteEventsForAdmin,
  listDiseaseRecordsForCowAdmin,
  markCowInactiveInDb,
  upsertDiseaseRecordsForCow,
  upsertVaccinationsForCow,
  listVaccinationsForCowAdmin,
  updateCow,
  updateCalvingCalfId,
  userCanReceiveCowAssignment,
  userIsRanchAdminFor,
} from "@/lib/cows/queries";
import { getPool } from "@/lib/db";

/** Ficha clínica compartida: admin del rancho (toda vaca) o ganadero con vaca asignada. */
async function getCowForSharedClinicalAccess(
  cowId: string,
  session: SessionPayload
) {
  if (session.role === "ranch_admin") {
    return getCowByIdForAdmin(cowId, session.sub);
  }
  if (session.role === "rancher") {
    return getCowByIdForCaretaker(cowId, session.sub);
  }
  return null;
}

function revalidateVacasViews() {
  revalidatePath("/dashboard/admin/vacas", "layout");
  revalidatePath("/dashboard/ganadero/vacas");
}

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: string }).code === "23505"
  );
}

export async function createCowAction(
  _prev: CreateCowState,
  formData: FormData
): Promise<CreateCowState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const ranchId = String(formData.get("ranch_id") ?? "").trim();
  const earTag = String(formData.get("ear_tag") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const birthDateRaw = String(formData.get("birth_date") ?? "").trim();
  const assignedRaw = String(formData.get("assigned_to_user_id") ?? "").trim();

  if (!ranchId) {
    return { error: "Selecciona un rancho." };
  }
  const allowed = await userIsRanchAdminFor(session.sub, ranchId);
  if (!allowed) {
    return { error: "No administras ese rancho." };
  }

  if (!earTag) {
    return { error: "Indica el número de arete." };
  }
  if (earTag.length > 64) {
    return { error: "El arete no puede superar 64 caracteres." };
  }
  if (!name) {
    return { error: "Indica el nombre o identificación de la vaca." };
  }
  if (name.length > 255) {
    return { error: "El nombre es demasiado largo." };
  }
  const birthDate: string | null =
    birthDateRaw === "" ? null : birthDateRaw;

  let assignedToUserId: string | null = null;
  if (assignedRaw) {
    const ok = await userCanReceiveCowAssignment(assignedRaw, ranchId);
    if (!ok) {
      return {
        error:
          "La persona seleccionada no puede recibir vacas en ese rancho (debe ser ganadero o administrador del rancho).",
      };
    }
    assignedToUserId = assignedRaw;
  }

  try {
    const cow = await insertCow({
      ranchId,
      earTag,
      name,
      birthDate,
      assignedToUserId,
    });

    const pool = getPool();
    await insertExpedienteCareEvent(
      pool,
      cow.id,
      assignedToUserId,
      session.sub
    );
    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.create",
      entityType: "cow",
      entityId: cow.id,
      metadata: { ranchId, ear_tag: earTag, name },
    });

    revalidatePath("/dashboard/admin/vacas", "layout");
    return { error: null, success: true };
  } catch (err) {
    if (isUniqueViolation(err)) {
      return {
        error:
          "Ya existe una vaca con ese número de arete en el rancho seleccionado.",
      };
    }
    return {
      error:
        "No se pudo guardar la vaca. Revisa los datos o inténtalo de nuevo.",
    };
  }
}

export async function updateCowAction(
  _prev: UpdateCowState,
  formData: FormData
): Promise<UpdateCowState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const cowId = String(formData.get("cow_id") ?? "").trim();
  const earTag = String(formData.get("ear_tag") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const birthDateRaw = String(formData.get("birth_date") ?? "").trim();
  const assignedRaw = String(formData.get("assigned_to_user_id") ?? "").trim();

  if (!cowId) {
    return { error: "Falta identificar la vaca." };
  }

  const existing = await getCowByIdForAdmin(cowId, session.sub);
  if (!existing) {
    return { error: "No encontramos esa vaca o no tienes permiso para editarla." };
  }

  const ranchId = existing.ranch_id;

  if (!earTag) {
    return { error: "Indica el número de arete." };
  }
  if (earTag.length > 64) {
    return { error: "El arete no puede superar 64 caracteres." };
  }
  if (!name) {
    return { error: "Indica el nombre o identificación de la vaca." };
  }
  if (name.length > 255) {
    return { error: "El nombre es demasiado largo." };
  }

  const birthDate: string | null =
    birthDateRaw === "" ? null : birthDateRaw;

  let assignedToUserId: string | null = null;
  if (assignedRaw) {
    const ok = await userCanReceiveCowAssignment(assignedRaw, ranchId);
    if (!ok) {
      return {
        error:
          "La persona seleccionada no puede recibir vacas en ese rancho (debe ser ganadero o administrador del rancho).",
      };
    }
    assignedToUserId = assignedRaw;
  }

  try {
    const prevAssign = existing.assigned_to_user_id ?? null;
    await updateCow({
      cowId,
      earTag,
      name,
      birthDate,
      assignedToUserId,
    });

    const pool = getPool();
    const nextAssign = assignedToUserId;
    if (prevAssign !== nextAssign) {
      await insertExpedienteCareEvent(
        pool,
        cowId,
        nextAssign,
        session.sub
      );
    }

    const profilePayload: ProfileExpedientePayload = {};
    if (existing.ear_tag !== earTag) {
      profilePayload.ear_tag = { from: existing.ear_tag, to: earTag };
    }
    if (existing.name !== name) {
      profilePayload.name = { from: existing.name, to: name };
    }
    const prevBirth = existing.birth_date
      ? existing.birth_date.toISOString().slice(0, 10)
      : null;
    if (prevBirth !== birthDate) {
      profilePayload.birth_date = { from: prevBirth, to: birthDate };
    }
    if (Object.keys(profilePayload).length > 0) {
      await insertExpedienteProfileEvent(
        pool,
        cowId,
        session.sub,
        profilePayload
      );
    }
    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.update",
      entityType: "cow",
      entityId: cowId,
      metadata: { ranchId, ear_tag: earTag, name },
    });

    revalidatePath("/dashboard/admin/vacas", "layout");
    return { error: null, success: true };
  } catch (err) {
    if (isUniqueViolation(err)) {
      return {
        error:
          "Ya existe otra vaca con ese número de arete en este rancho.",
      };
    }
    return {
      error:
        "No se pudo actualizar la vaca. Revisa los datos o inténtalo de nuevo.",
    };
  }
}

/** Ganaderos para el formulario de edición (modal). */
export async function loadRanchersForCowEditAction(
  cowId: string
): Promise<RancherOption[]> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow) {
    return [];
  }
  return getRanchersForCowEdit(cow.ranch_id, cow.assigned_to_user_id);
}

export type CowExpedienteEventSerialized = {
  id: string;
  recorded_at: string;
  kind: "care_assignment" | "profile_update";
  payload: Record<string, unknown>;
  actor_name: string | null;
  assigned_to_name: string | null;
};

/** Expediente: cuidador, cambios de ficha y quién registró cada movimiento. */
export async function loadCowExpedienteHistoryAction(
  cowId: string
): Promise<CowExpedienteEventSerialized[] | null> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin", "rancher"]);
  const existing = await getCowForSharedClinicalAccess(cowId, session);
  if (!existing) {
    return null;
  }
  const rows = await listCowExpedienteEventsForAdmin(cowId, session.sub);
  return rows.map((r) => ({
    id: r.id,
    recorded_at: r.recorded_at.toISOString(),
    kind: r.kind,
    payload: r.payload,
    actor_name: r.actor_name,
    assigned_to_name: r.assigned_to_name,
  }));
}

/** Registros actuales para el modal de gestión de enfermedades. */
export async function loadCowDiseasesForManageAction(
  cowId: string
): Promise<CowDiseaseInitialRow[]> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow) {
    return [];
  }
  const rows = await listDiseaseRecordsForCowAdmin(cowId, session.sub, {
    order: "desc",
  });
  return rows.map((d) => ({
    id: d.id,
    onset_date: d.onset_date.toISOString().slice(0, 10),
    disease_name: d.disease_name,
    notes: d.notes ?? "",
    resolved_date: d.resolved_date
      ? d.resolved_date.toISOString().slice(0, 10)
      : null,
  }));
}

export async function saveCowDiseaseRecordsAction(
  _prev: SaveCowDiseasesState,
  formData: FormData
): Promise<SaveCowDiseasesState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const cowId = String(formData.get("cow_id") ?? "").trim();
  if (!cowId) {
    return { error: "Falta identificar la vaca." };
  }

  const existing = await getCowByIdForAdmin(cowId, session.sub);
  if (!existing) {
    return { error: "No encontramos esa vaca o no tienes permiso." };
  }

  const diseases = parseDiseaseRecordsFromFormData(formData);
  const diseaseErr = validateDiseaseRecords(diseases);
  if (diseaseErr) {
    return { error: diseaseErr };
  }

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await upsertDiseaseRecordsForCow(client, cowId, session.sub, diseases);
    await client.query("COMMIT");

    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.diseases.update",
      entityType: "cow",
      entityId: cowId,
      metadata: {
        ranchId: existing.ranch_id,
        disease_count: diseases.length,
      },
    });

    revalidateVacasViews();
    return { error: null, success: true };
  } catch (e) {
    await client.query("ROLLBACK");
    const msg =
      e instanceof Error && e.message
        ? e.message
        : "No se pudieron guardar los cuadros. Inténtalo de nuevo.";
    return { error: msg };
  } finally {
    client.release();
  }
}

export type CowDiseaseHistoryItem = {
  id: string;
  onset_date: string;
  disease_name: string;
  notes: string | null;
  resolved_date: string | null;
};

/** Historial de enfermedades de una vaca (cronológico, más antiguo primero). Solo lectura. */
export async function loadCowDiseaseHistoryAction(
  cowId: string
): Promise<CowDiseaseHistoryItem[] | null> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin", "rancher"]);
  const cow = await getCowForSharedClinicalAccess(cowId, session);
  if (!cow) {
    return null;
  }
  const rows = await listDiseaseRecordsForCowAdmin(cowId, session.sub, {
    order: "asc",
  });
  return rows.map((d) => ({
    id: d.id,
    onset_date: d.onset_date.toISOString().slice(0, 10),
    disease_name: d.disease_name,
    notes: d.notes,
    resolved_date: d.resolved_date
      ? d.resolved_date.toISOString().slice(0, 10)
      : null,
  }));
}

/** Cuadros de enfermedad para elegir al registrar vacuna de tratamiento. */
export async function loadCowVaccineDiseaseOptionsAction(
  cowId: string
): Promise<{ id: string; label: string }[]> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow) {
    return [];
  }
  const rows = await listDiseaseRecordsForCowAdmin(cowId, session.sub, {
    order: "desc",
  });
  return rows.map((d) => ({
    id: d.id,
    label: `${d.disease_name} (${d.onset_date.toISOString().slice(0, 10)})`,
  }));
}

export async function loadCowVaccinesForManageAction(
  cowId: string
): Promise<CowVaccineInitialRow[]> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow) {
    return [];
  }
  const rows = await listVaccinationsForCowAdmin(cowId, session.sub, {
    order: "desc",
  });
  return rows.map((v) => ({
    id: v.id,
    applied_date: v.applied_date.toISOString().slice(0, 10),
    category: v.category,
    vaccine_name: v.vaccine_name,
    notes: v.notes ?? "",
    disease_record_id: v.disease_record_id,
  }));
}

export async function saveCowVaccineRecordsAction(
  _prev: SaveCowVaccinesState,
  formData: FormData
): Promise<SaveCowVaccinesState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const cowId = String(formData.get("cow_id") ?? "").trim();
  if (!cowId) {
    return { error: "Falta identificar la vaca." };
  }

  const existing = await getCowByIdForAdmin(cowId, session.sub);
  if (!existing) {
    return { error: "No encontramos esa vaca o no tienes permiso." };
  }

  const records = parseVaccinationRecordsFromFormData(formData);
  const err = validateVaccinationRecords(records);
  if (err) {
    return { error: err };
  }

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await upsertVaccinationsForCow(client, cowId, session.sub, records);
    await client.query("COMMIT");

    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.vaccines.update",
      entityType: "cow",
      entityId: cowId,
      metadata: {
        ranchId: existing.ranch_id,
        vaccination_count: records.length,
      },
    });

    revalidateVacasViews();
    return { error: null, success: true };
  } catch (e) {
    await client.query("ROLLBACK");
    const msg =
      e instanceof Error && e.message
        ? e.message
        : "No se pudieron guardar las vacunas. Inténtalo de nuevo.";
    return { error: msg };
  } finally {
    client.release();
  }
}

export type CowVaccineHistoryItem = {
  id: string;
  applied_date: string;
  category: "preventive" | "disease_treatment";
  vaccine_name: string;
  notes: string | null;
  disease_name: string | null;
};

export async function loadCowVaccineHistoryAction(
  cowId: string
): Promise<CowVaccineHistoryItem[] | null> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin", "rancher"]);
  const cow = await getCowForSharedClinicalAccess(cowId, session);
  if (!cow) {
    return null;
  }
  const rows = await listVaccinationsForCowAdmin(cowId, session.sub, {
    order: "asc",
  });
  return rows.map((v) => ({
    id: v.id,
    applied_date: v.applied_date.toISOString().slice(0, 10),
    category: v.category,
    vaccine_name: v.vaccine_name,
    notes: v.notes,
    disease_name: v.disease_name,
  }));
}

export type CalvingRowSerialized = {
  id: string;
  calving_date: string;
  notes: string | null;
  calf_cow_id: string | null;
  calf_ear_tag: string | null;
  calf_name: string | null;
};

export async function loadCowAssignmentOptionsAction(
  ranchId: string
): Promise<RancherOption[]> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);
  const ok = await userIsRanchAdminFor(session.sub, ranchId);
  if (!ok) return [];
  return getCowAssignmentOptions(ranchId);
}

export async function loadCalvingsForCowAction(
  cowId: string
): Promise<CalvingRowSerialized[]> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin", "rancher"]);
  const cow = await getCowForSharedClinicalAccess(cowId, session);
  if (!cow) {
    return [];
  }
  const rows = await listCalvingsForCowAdmin(cowId, session.sub);
  return rows.map((r) => ({
    id: r.id,
    calving_date: r.calving_date.toISOString().slice(0, 10),
    notes: r.notes,
    calf_cow_id: r.calf_cow_id,
    calf_ear_tag: r.calf_ear_tag,
    calf_name: r.calf_name,
  }));
}

export async function registerCalvingAction(
  _prev: import("@/lib/cows/reproduction-types").ReproductionFormState,
  formData: FormData
): Promise<import("@/lib/cows/reproduction-types").ReproductionFormState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const cowId = String(formData.get("cow_id") ?? "").trim();
  const calvingDate = String(formData.get("calving_date") ?? "").trim();
  const notesRaw = String(formData.get("notes") ?? "").trim();

  if (!cowId || !calvingDate) {
    return { error: "Indica la fecha de la parición.", success: false };
  }

  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow || !cow.visible) {
    return { error: "No encontramos esa vaca activa o no tienes permiso.", success: false };
  }

  const pool = getPool();
  try {
    await insertCalvingForMother(pool, cowId, calvingDate, notesRaw || null);
    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.calving.create",
      entityType: "cow",
      entityId: cowId,
      metadata: { calving_date: calvingDate },
    });
    revalidateVacasViews();
    return { error: null, success: true };
  } catch {
    return {
      error: "No se pudo registrar la parición. Inténtalo de nuevo.",
      success: false,
    };
  }
}

export async function registerCalfFromCalvingAction(
  _prev: import("@/lib/cows/reproduction-types").ReproductionFormState,
  formData: FormData
): Promise<import("@/lib/cows/reproduction-types").ReproductionFormState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const calvingId = String(formData.get("calving_id") ?? "").trim();
  const earTag = String(formData.get("ear_tag") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const birthDateRaw = String(formData.get("birth_date") ?? "").trim();
  const assignedRaw = String(formData.get("assigned_to_user_id") ?? "").trim();

  if (!calvingId || !earTag || !name) {
    return { error: "Arete y nombre de la cría son obligatorios.", success: false };
  }
  if (earTag.length > 64 || name.length > 255) {
    return { error: "Arete o nombre demasiado largo.", success: false };
  }

  const calving = await getCalvingByIdForAdmin(calvingId, session.sub);
  if (!calving || calving.calf_cow_id) {
    return {
      error: "Parición no encontrada o ya tiene cría registrada en el sistema.",
      success: false,
    };
  }

  const mother = await getCowByIdForAdmin(calving.cow_id, session.sub);
  if (!mother || !mother.visible) {
    return { error: "La vaca madre no está disponible.", success: false };
  }

  const ranchId = calving.ranch_id;
  const birthDate =
    birthDateRaw === "" ? calving.calving_date.toISOString().slice(0, 10) : birthDateRaw;

  let assignedToUserId: string | null = null;
  if (assignedRaw) {
    const ok = await userCanReceiveCowAssignment(assignedRaw, ranchId);
    if (!ok) {
      return {
        error:
          "La persona seleccionada no puede recibir la cría en ese rancho.",
        success: false,
      };
    }
    assignedToUserId = assignedRaw;
  }

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { id: calfId } = await insertCow(
      {
        ranchId,
        earTag,
        name,
        birthDate,
        assignedToUserId,
        birthCalvingId: calvingId,
      },
      client
    );
    await insertExpedienteCareEvent(
      client,
      calfId,
      assignedToUserId,
      session.sub
    );
    await updateCalvingCalfId(client, calvingId, calfId);
    await client.query("COMMIT");

    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.calf.create",
      entityType: "cow",
      entityId: calfId,
      metadata: { calving_id: calvingId, mother_cow_id: calving.cow_id },
    });

    revalidateVacasViews();
    return { error: null, success: true };
  } catch (err) {
    await client.query("ROLLBACK");
    if (isUniqueViolation(err)) {
      return {
        error: "Ya existe una vaca con ese arete en este rancho.",
        success: false,
      };
    }
    return {
      error: "No se pudo registrar la cría. Inténtalo de nuevo.",
      success: false,
    };
  } finally {
    client.release();
  }
}

const INACTIVE_REASONS: readonly CowInactiveReasonCode[] = [
  "sale",
  "death",
  "loss",
  "other",
];

function parseInactiveReason(raw: string): CowInactiveReasonCode | null {
  return INACTIVE_REASONS.includes(raw as CowInactiveReasonCode)
    ? (raw as CowInactiveReasonCode)
    : null;
}

export async function markCowInactiveAction(
  _prev: import("@/lib/cows/reproduction-types").InactiveCowFormState,
  formData: FormData
): Promise<import("@/lib/cows/reproduction-types").InactiveCowFormState> {
  const session = await requireSession();
  requireRoles(session, ["ranch_admin"]);

  const cowId = String(formData.get("cow_id") ?? "").trim();
  const reason = parseInactiveReason(
    String(formData.get("inactive_reason") ?? "").trim()
  );
  const notes = String(formData.get("inactive_notes") ?? "").trim() || null;

  if (!cowId || !reason) {
    return { error: "Selecciona el motivo de la baja.", success: false };
  }
  if (reason === "other" && !notes) {
    return {
      error: "Describe el motivo cuando eliges «Otro».",
      success: false,
    };
  }

  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow || !cow.visible) {
    return {
      error: "No encontramos esa vaca activa o no tienes permiso.",
      success: false,
    };
  }

  const pool = getPool();
  try {
    await markCowInactiveInDb(pool, cowId, reason, notes);
    await writeAuditLog(pool, {
      userId: session.sub,
      action: "cow.inactive",
      entityType: "cow",
      entityId: cowId,
      metadata: { reason, ranch_id: cow.ranch_id },
    });
    revalidatePath("/dashboard/admin/vacas", "layout");
    return { error: null, success: true };
  } catch {
    return {
      error: "No se pudo dar de baja la vaca. Inténtalo de nuevo.",
      success: false,
    };
  }
}
