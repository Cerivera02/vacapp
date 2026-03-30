import type { DiseaseRecordInput } from "@/lib/cows/disease-form";
import type { VaccinationRecordInput } from "@/lib/cows/vaccine-form";
import type { DbClient } from "@/lib/db";
import { getPool } from "@/lib/db";

export type RanchForAdminOption = {
  id: string;
  name: string;
  estado: string;
  municipio: string;
};

/** Ranchos donde el usuario es administrador de ganaderos. */
export async function getRanchesWhereUserIsAdmin(
  userId: string
): Promise<RanchForAdminOption[]> {
  const pool = getPool();
  const r = await pool.query<RanchForAdminOption>(
    `SELECT r.id, r.name, r.estado, r.municipio
     FROM ranch_members rm
     INNER JOIN ranches r ON r.id = rm.ranch_id
     WHERE rm.user_id = $1 AND rm.member_role = 'ranch_admin'
     ORDER BY r.estado, r.municipio, r.name`,
    [userId]
  );
  return r.rows;
}

export type RancherOption = {
  id: string;
  full_name: string;
};

/**
 * Ganaderos y administradores del rancho que pueden tener vacas asignadas a su nombre
 * (el administrador también puede ser dueño de ganado en el mismo rancho).
 */
export async function getCowAssignmentOptions(
  ranchId: string
): Promise<RancherOption[]> {
  const pool = getPool();
  const r = await pool.query<RancherOption>(
    `SELECT u.id, u.full_name
     FROM ranch_members rm
     INNER JOIN users u ON u.id = rm.user_id
     WHERE rm.ranch_id = $1 AND rm.member_role IN ('rancher', 'ranch_admin')
     ORDER BY u.full_name`,
    [ranchId]
  );
  return r.rows;
}

/** Puede recibir una vaca asignada: ganadero o administrador de ese rancho. */
export async function userCanReceiveCowAssignment(
  userId: string,
  ranchId: string
): Promise<boolean> {
  const pool = getPool();
  const r = await pool.query(
    `SELECT 1 FROM ranch_members
     WHERE ranch_id = $1 AND user_id = $2
       AND member_role IN ('rancher', 'ranch_admin')
     LIMIT 1`,
    [ranchId, userId]
  );
  return (r.rowCount ?? 0) > 0;
}

/**
 * Lista para editar vaca; si hay asignado y ya no está en el rancho,
 * se añade al inicio para poder conservar o cambiar la asignación.
 */
export async function getRanchersForCowEdit(
  ranchId: string,
  assignedToUserId: string | null
): Promise<RancherOption[]> {
  const ranchers = await getCowAssignmentOptions(ranchId);
  if (!assignedToUserId || ranchers.some((x) => x.id === assignedToUserId)) {
    return ranchers;
  }
  const pool = getPool();
  const r = await pool.query<RancherOption>(
    `SELECT id, full_name FROM users WHERE id = $1`,
    [assignedToUserId]
  );
  const row = r.rows[0];
  if (!row) return ranchers;
  return [
    {
      ...row,
      full_name: `${row.full_name} (asignación actual)`,
    },
    ...ranchers,
  ];
}

export type CowListRow = {
  id: string;
  ranch_id: string;
  ear_tag: string;
  name: string;
  birth_date: Date | null;
  assigned_to_user_id: string | null;
  /** Ruta bajo public/ (uploads/cows/...) o null */
  photo_path: string | null;
  ranch_name: string;
  ranch_estado: string;
  ranch_municipio: string;
  assigned_to_name: string | null;
  /** Enfermedades sin fecha de resolución */
  unresolved_disease_count: number;
  /** Pariciones registradas (como madre) */
  calving_count: number;
};

export async function listCowsForAdminRanches(
  ranchIds: string[]
): Promise<CowListRow[]> {
  if (ranchIds.length === 0) return [];
  const pool = getPool();
  const r = await pool.query<CowListRow>(
    `SELECT c.id, c.ranch_id, c.ear_tag, c.name, c.birth_date, c.assigned_to_user_id,
            c.photo_path,
            r.name AS ranch_name,
            r.estado AS ranch_estado,
            r.municipio AS ranch_municipio,
            u.full_name AS assigned_to_name,
            COALESCE(
              (SELECT COUNT(*)::int FROM disease_records dr
               WHERE dr.cow_id = c.id AND dr.resolved_date IS NULL),
              0
            ) AS unresolved_disease_count,
            COALESCE(
              (SELECT COUNT(*)::int FROM calvings cv WHERE cv.cow_id = c.id),
              0
            ) AS calving_count
     FROM cows c
     INNER JOIN ranches r ON r.id = c.ranch_id
     LEFT JOIN users u ON u.id = c.assigned_to_user_id
     WHERE c.ranch_id = ANY($1::uuid[])
       AND c.visible = true
     ORDER BY c.created_at DESC
     LIMIT 300`,
    [ranchIds]
  );
  return r.rows;
}

export type InsertCowParams = {
  ranchId: string;
  earTag: string;
  name: string;
  /** null si no se conoce la fecha */
  birthDate: string | null;
  assignedToUserId: string | null;
  /** Si la vaca nace de una parición registrada */
  birthCalvingId?: string | null;
};

export type CowEditRow = {
  id: string;
  ranch_id: string;
  ear_tag: string;
  name: string;
  birth_date: Date | null;
  assigned_to_user_id: string | null;
  assigned_to_name: string | null;
  photo_path: string | null;
  ranch_name: string;
  estado: string;
  municipio: string;
  visible: boolean;
};

/** Acceso a ficha: administrador del rancho o ganadero al que la vaca está asignada. */
const ACCESS_RM_FOR_COW = `(
       rm.member_role = 'ranch_admin'
       OR (
         rm.member_role = 'rancher'
         AND c.assigned_to_user_id IS NOT NULL
         AND c.assigned_to_user_id = rm.user_id
       )
     )`;

/** Vaca si el usuario es administrador de su rancho; si no, null. */
export async function getCowByIdForAdmin(
  cowId: string,
  adminUserId: string
): Promise<CowEditRow | null> {
  const pool = getPool();
  const r = await pool.query<CowEditRow>(
    `SELECT c.id, c.ranch_id, c.ear_tag, c.name, c.birth_date, c.assigned_to_user_id,
            assignee.full_name AS assigned_to_name,
            c.photo_path,
            r.name AS ranch_name, r.estado, r.municipio, c.visible
     FROM cows c
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $2
       AND rm.member_role = 'ranch_admin'
     INNER JOIN ranches r ON r.id = c.ranch_id
     LEFT JOIN users assignee ON assignee.id = c.assigned_to_user_id
     WHERE c.id = $1`,
    [cowId, adminUserId]
  );
  return r.rows[0] ?? null;
}

/**
 * Vaca visible si el usuario la administra o es su ganadero asignado.
 * Usado para expediente, cuadros, vacunas y pariciones compartidos con el rol ganadero.
 */
export async function getCowByIdForCaretaker(
  cowId: string,
  userId: string
): Promise<CowEditRow | null> {
  const pool = getPool();
  const r = await pool.query<CowEditRow>(
    `SELECT c.id, c.ranch_id, c.ear_tag, c.name, c.birth_date, c.assigned_to_user_id,
            assignee.full_name AS assigned_to_name,
            c.photo_path,
            r.name AS ranch_name, r.estado, r.municipio, c.visible
     FROM cows c
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id AND rm.user_id = $2 AND ${ACCESS_RM_FOR_COW}
     INNER JOIN ranches r ON r.id = c.ranch_id
     LEFT JOIN users assignee ON assignee.id = c.assigned_to_user_id
     WHERE c.id = $1::uuid AND c.visible = true`,
    [cowId, userId]
  );
  return r.rows[0] ?? null;
}

export type UpdateCowParams = {
  cowId: string;
  earTag: string;
  name: string;
  birthDate: string | null;
  assignedToUserId: string | null;
};

export type DiseaseRecordRow = {
  id: string;
  onset_date: Date;
  disease_name: string;
  notes: string | null;
  resolved_date: Date | null;
};

/** Registros de enfermedad de una vaca (solo si el usuario administra el rancho). */
export async function listDiseaseRecordsForCowAdmin(
  cowId: string,
  adminUserId: string,
  options?: { order?: "asc" | "desc" }
): Promise<DiseaseRecordRow[]> {
  const pool = getPool();
  const ord = options?.order === "asc" ? "ASC" : "DESC";
  const r = await pool.query<DiseaseRecordRow>(
    `SELECT dr.id, dr.onset_date, dr.disease_name, dr.notes, dr.resolved_date
     FROM disease_records dr
     INNER JOIN cows c ON c.id = dr.cow_id
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $2
       AND ${ACCESS_RM_FOR_COW}
     WHERE dr.cow_id = $1
     ORDER BY dr.onset_date ${ord}, dr.created_at ${ord}`,
    [cowId, adminUserId]
  );
  return r.rows;
}

/**
 * Inserta filas nuevas y actualiza las existentes por ID.
 * No elimina registros (el historial clínico se conserva; la baja solo tendría sentido
 * con reglas adicionales, p. ej. vaca fallecida).
 */
export async function upsertDiseaseRecordsForCow(
  db: DbClient,
  cowId: string,
  adminUserId: string,
  records: DiseaseRecordInput[]
): Promise<void> {
  for (const rec of records) {
    if (rec.recordId) {
      const r = await db.query(
        `UPDATE disease_records dr
         SET onset_date = $3::date,
             disease_name = $4,
             notes = $5,
             resolved_date = $6::date
         WHERE dr.id = $1::uuid AND dr.cow_id = $2::uuid
         AND EXISTS (
           SELECT 1 FROM ranch_members rm
           INNER JOIN cows c ON c.ranch_id = rm.ranch_id AND c.id = dr.cow_id
           WHERE rm.user_id = $7::uuid AND rm.member_role = 'ranch_admin'
         )`,
        [
          rec.recordId,
          cowId,
          rec.onsetDate,
          rec.diseaseName,
          rec.notes,
          rec.resolvedDate,
          adminUserId,
        ]
      );
      if ((r.rowCount ?? 0) === 0) {
        throw new Error("Registro de enfermedad no encontrado o sin permiso.");
      }
    } else {
      const ins = await db.query(
        `INSERT INTO disease_records (cow_id, onset_date, disease_name, notes, resolved_date)
         SELECT $1::uuid, $2::date, $3, $4, $5::date
         WHERE EXISTS (
           SELECT 1 FROM cows c
           INNER JOIN ranch_members rm ON rm.ranch_id = c.ranch_id AND rm.user_id = $6
           WHERE c.id = $1::uuid AND rm.member_role = 'ranch_admin'
         )`,
        [
          cowId,
          rec.onsetDate,
          rec.diseaseName,
          rec.notes,
          rec.resolvedDate,
          adminUserId,
        ]
      );
      if ((ins.rowCount ?? 0) === 0) {
        throw new Error("No se pudo crear el cuadro clínico o sin permiso.");
      }
    }
  }
}

export async function updateCow(
  params: UpdateCowParams,
  db: DbClient = getPool()
): Promise<void> {
  await db.query(
    `UPDATE cows
     SET ear_tag = $2,
         name = $3,
         birth_date = $4::date,
         assigned_to_user_id = $5,
         updated_at = now()
     WHERE id = $1`,
    [
      params.cowId,
      params.earTag,
      params.name,
      params.birthDate,
      params.assignedToUserId,
    ]
  );
}

export async function setCowPhotoPath(
  cowId: string,
  photoPath: string | null,
  db: DbClient = getPool()
): Promise<void> {
  await db.query(
    `UPDATE cows SET photo_path = $2, updated_at = now() WHERE id = $1`,
    [cowId, photoPath]
  );
}

export async function insertCow(
  params: InsertCowParams,
  db: DbClient = getPool()
): Promise<{ id: string }> {
  const r = await db.query<{ id: string }>(
    `INSERT INTO cows (ranch_id, ear_tag, name, birth_date, assigned_to_user_id, birth_calving_id)
     VALUES ($1, $2, $3, $4::date, $5, $6::uuid)
     RETURNING id`,
    [
      params.ranchId,
      params.earTag,
      params.name,
      params.birthDate,
      params.assignedToUserId,
      params.birthCalvingId ?? null,
    ]
  );
  const id = r.rows[0]?.id;
  if (!id) throw new Error("No se pudo crear la vaca.");
  return { id };
}

/** Comprueba que el usuario sea administrador del rancho indicado. */
export async function userIsRanchAdminFor(
  userId: string,
  ranchId: string
): Promise<boolean> {
  const pool = getPool();
  const r = await pool.query(
    `SELECT 1 FROM ranch_members
     WHERE user_id = $1 AND ranch_id = $2 AND member_role = 'ranch_admin'
     LIMIT 1`,
    [userId, ranchId]
  );
  return (r.rowCount ?? 0) > 0;
}

/** Comprueba que el usuario sea ganadero en ese rancho. */
export async function userIsRancherInRanch(
  assigneeId: string,
  ranchId: string
): Promise<boolean> {
  const pool = getPool();
  const r = await pool.query(
    `SELECT 1 FROM ranch_members
     WHERE user_id = $1 AND ranch_id = $2 AND member_role = 'rancher'
     LIMIT 1`,
    [assigneeId, ranchId]
  );
  return (r.rowCount ?? 0) > 0;
}

export type VaccinationRecordRow = {
  id: string;
  applied_date: Date;
  category: "preventive" | "disease_treatment";
  vaccine_name: string;
  notes: string | null;
  disease_record_id: string | null;
  disease_name: string | null;
};

/** Vacunas de la vaca (admin del rancho). Incluye nombre del cuadro si aplica. */
export async function listVaccinationsForCowAdmin(
  cowId: string,
  adminUserId: string,
  options?: { order?: "asc" | "desc" }
): Promise<VaccinationRecordRow[]> {
  const pool = getPool();
  const ord = options?.order === "asc" ? "ASC" : "DESC";
  const r = await pool.query<VaccinationRecordRow>(
    `SELECT v.id, v.applied_date, v.category, v.vaccine_name, v.notes, v.disease_record_id,
            dr.disease_name AS disease_name
     FROM vaccinations v
     INNER JOIN cows c ON c.id = v.cow_id
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $2
       AND ${ACCESS_RM_FOR_COW}
     LEFT JOIN disease_records dr ON dr.id = v.disease_record_id
     WHERE v.cow_id = $1
     ORDER BY v.applied_date ${ord}, v.created_at ${ord}`,
    [cowId, adminUserId]
  );
  return r.rows;
}

export async function upsertVaccinationsForCow(
  db: DbClient,
  cowId: string,
  adminUserId: string,
  records: VaccinationRecordInput[]
): Promise<void> {
  for (const rec of records) {
    const diseaseId =
      rec.category === "preventive" ? null : rec.diseaseRecordId;
    if (rec.recordId) {
      const r = await db.query(
        `UPDATE vaccinations v
         SET applied_date = $3::date,
             category = $4::vaccine_category,
             vaccine_name = $5,
             notes = $6,
             disease_record_id = $7::uuid
         WHERE v.id = $1::uuid AND v.cow_id = $2::uuid
         AND EXISTS (
           SELECT 1 FROM ranch_members rm
           INNER JOIN cows c ON c.ranch_id = rm.ranch_id AND c.id = v.cow_id
           WHERE rm.user_id = $8::uuid AND rm.member_role = 'ranch_admin'
         )
         AND (
           $7::uuid IS NULL
           OR EXISTS (
             SELECT 1 FROM disease_records dr
             WHERE dr.id = $7::uuid AND dr.cow_id = v.cow_id
           )
         )
         AND (
           $4::vaccine_category <> 'preventive'::vaccine_category
           OR $7::uuid IS NULL
         )`,
        [
          rec.recordId,
          cowId,
          rec.appliedDate,
          rec.category,
          rec.vaccineName,
          rec.notes,
          diseaseId,
          adminUserId,
        ]
      );
      if ((r.rowCount ?? 0) === 0) {
        throw new Error("Registro de vacuna no encontrado o sin permiso.");
      }
    } else {
      const r = await db.query(
        `INSERT INTO vaccinations (cow_id, applied_date, category, vaccine_name, notes, disease_record_id)
         SELECT $1::uuid, $2::date, $3::vaccine_category, $4, $5, $6::uuid
         WHERE EXISTS (
           SELECT 1 FROM ranch_members rm
           INNER JOIN cows c ON c.ranch_id = rm.ranch_id AND c.id = $1::uuid
           WHERE rm.user_id = $7::uuid AND rm.member_role = 'ranch_admin'
         )
         AND (
           $6::uuid IS NULL
           OR EXISTS (
             SELECT 1 FROM disease_records dr
             WHERE dr.id = $6::uuid AND dr.cow_id = $1::uuid
           )
         )
         AND (
           $3::vaccine_category <> 'preventive'::vaccine_category
           OR $6::uuid IS NULL
         )`,
        [
          cowId,
          rec.appliedDate,
          rec.category,
          rec.vaccineName,
          rec.notes,
          diseaseId,
          adminUserId,
        ]
      );
      if ((r.rowCount ?? 0) === 0) {
        throw new Error("No se pudo registrar la vacuna. Revisa el cuadro de enfermedad o los permisos.");
      }
    }
  }
}

/** Vaca asignada al ganadero en un rancho donde sigue siendo miembro. */
export type CowForRancherCard = {
  id: string;
  ranch_id: string;
  ear_tag: string;
  name: string;
  ranch_name: string;
};

/** Vacas cuyo cuidado está asignado a este usuario (solo ranchos donde sigue como ganadero). */
export async function listCowsAssignedToRancher(
  userId: string
): Promise<CowForRancherCard[]> {
  const pool = getPool();
  const r = await pool.query<CowForRancherCard>(
    `SELECT c.id, c.ranch_id, c.ear_tag, c.name, r.name AS ranch_name
     FROM cows c
     INNER JOIN ranches r ON r.id = c.ranch_id
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $1
       AND rm.member_role = 'rancher'
     WHERE c.assigned_to_user_id = $1
       AND c.visible = true
     ORDER BY r.name, c.ear_tag`,
    [userId]
  );
  return r.rows;
}

/** Evento unificado para bitácora por rancho (enfermedades, vacunas, pariciones). */
export type RanchHistoryEventKind = "disease" | "vaccination" | "calving";

export type RanchHistoryEventRow = {
  kind: RanchHistoryEventKind;
  event_date: Date;
  cow_id: string;
  ear_tag: string;
  cow_name: string;
  ranch_name: string;
  summary: string;
  notes: string | null;
  vaccine_category: "preventive" | "disease_treatment" | null;
};

/**
 * Historial cronológico de todos los eventos clínicos de las vacas de los ranchos dados.
 */
export async function listRanchHistoryForAdminRanches(
  ranchIds: string[],
  options?: { limit?: number }
): Promise<RanchHistoryEventRow[]> {
  if (ranchIds.length === 0) return [];
  const limit = Math.min(Math.max(options?.limit ?? 500, 1), 1000);
  const pool = getPool();
  const r = await pool.query<RanchHistoryEventRow>(
    `SELECT * FROM (
       SELECT
         'disease'::text AS kind,
         dr.onset_date AS event_date,
         c.id AS cow_id,
         c.ear_tag,
         c.name AS cow_name,
         r.name AS ranch_name,
         dr.disease_name AS summary,
         dr.notes,
         NULL::text AS vaccine_category
       FROM disease_records dr
       INNER JOIN cows c ON c.id = dr.cow_id
       INNER JOIN ranches r ON r.id = c.ranch_id
       WHERE c.ranch_id = ANY($1::uuid[])

       UNION ALL

       SELECT
         'vaccination'::text AS kind,
         v.applied_date AS event_date,
         c.id,
         c.ear_tag,
         c.name,
         r.name,
         v.vaccine_name AS summary,
         v.notes,
         v.category::text AS vaccine_category
       FROM vaccinations v
       INNER JOIN cows c ON c.id = v.cow_id
       INNER JOIN ranches r ON r.id = c.ranch_id
       WHERE c.ranch_id = ANY($1::uuid[])

       UNION ALL

       SELECT
         'calving'::text AS kind,
         cv.calving_date AS event_date,
         c.id,
         c.ear_tag,
         c.name,
         r.name,
         'Parición'::text AS summary,
         cv.notes,
         NULL::text AS vaccine_category
       FROM calvings cv
       INNER JOIN cows c ON c.id = cv.cow_id
       INNER JOIN ranches r ON r.id = c.ranch_id
       WHERE c.ranch_id = ANY($1::uuid[])
     ) t
     ORDER BY event_date DESC NULLS LAST, cow_id ASC
     LIMIT $2`,
    [ranchIds, limit]
  );
  return r.rows.map((row) => ({
    ...row,
    kind: row.kind as RanchHistoryEventKind,
    vaccine_category: row.vaccine_category as RanchHistoryEventRow["vaccine_category"],
  }));
}

/** Motivo de baja al ocultar la vaca del listado activo. */
export type CowInactiveReasonCode = "sale" | "death" | "loss" | "other";

export type CalvingListRow = {
  id: string;
  calving_date: Date;
  notes: string | null;
  calf_cow_id: string | null;
  calf_ear_tag: string | null;
  calf_name: string | null;
};

export async function listCalvingsForCowAdmin(
  cowId: string,
  adminUserId: string
): Promise<CalvingListRow[]> {
  const pool = getPool();
  const r = await pool.query<CalvingListRow>(
    `SELECT cv.id, cv.calving_date, cv.notes, cv.calf_cow_id,
            cc.ear_tag AS calf_ear_tag, cc.name AS calf_name
     FROM calvings cv
     INNER JOIN cows c ON c.id = cv.cow_id
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $2
       AND ${ACCESS_RM_FOR_COW}
     LEFT JOIN cows cc ON cc.id = cv.calf_cow_id
     WHERE cv.cow_id = $1
     ORDER BY cv.calving_date DESC, cv.created_at DESC`,
    [cowId, adminUserId]
  );
  return r.rows;
}

export type CalvingMotherRow = {
  id: string;
  cow_id: string;
  ranch_id: string;
  calving_date: Date;
  calf_cow_id: string | null;
};

export async function getCalvingByIdForAdmin(
  calvingId: string,
  adminUserId: string
): Promise<CalvingMotherRow | null> {
  const pool = getPool();
  const r = await pool.query<CalvingMotherRow>(
    `SELECT cv.id, cv.cow_id, c.ranch_id, cv.calving_date, cv.calf_cow_id
     FROM calvings cv
     INNER JOIN cows c ON c.id = cv.cow_id
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $2
       AND ${ACCESS_RM_FOR_COW}
     WHERE cv.id = $1`,
    [calvingId, adminUserId]
  );
  return r.rows[0] ?? null;
}

export async function insertCalvingForMother(
  db: DbClient,
  motherCowId: string,
  calvingDate: string,
  notes: string | null
): Promise<{ id: string }> {
  const r = await db.query<{ id: string }>(
    `INSERT INTO calvings (cow_id, calving_date, notes)
     VALUES ($1::uuid, $2::date, $3)
     RETURNING id`,
    [motherCowId, calvingDate, notes]
  );
  const id = r.rows[0]?.id;
  if (!id) throw new Error("No se pudo registrar la parición.");
  return { id };
}

export async function updateCalvingCalfId(
  db: DbClient,
  calvingId: string,
  calfCowId: string
): Promise<void> {
  await db.query(`UPDATE calvings SET calf_cow_id = $2::uuid WHERE id = $1::uuid`, [
    calvingId,
    calfCowId,
  ]);
}

export async function markCowInactiveInDb(
  db: DbClient,
  cowId: string,
  reason: CowInactiveReasonCode,
  notes: string | null
): Promise<void> {
  await db.query(
    `UPDATE cows
     SET visible = false,
         inactive_reason = $2::cow_inactive_reason,
         inactive_notes = $3,
         inactive_at = now(),
         updated_at = now()
     WHERE id = $1::uuid`,
    [cowId, reason, notes]
  );
}

export type ExpedienteEventKind = "care_assignment" | "profile_update";

/** Cambios de arete, nombre o nacimiento (solo campos que cambiaron). */
export type ProfileExpedientePayload = {
  ear_tag?: { from: string; to: string };
  name?: { from: string; to: string };
  birth_date?: { from: string | null; to: string | null };
};

/** Cuidador asignado (alta o traspaso). Requiere actor (quien registró). */
export async function insertExpedienteCareEvent(
  db: DbClient,
  cowId: string,
  assignedToUserId: string | null,
  actorUserId: string
): Promise<void> {
  await db.query(
    `INSERT INTO cow_expediente_events (cow_id, actor_user_id, kind, payload)
     VALUES ($1::uuid, $2::uuid, 'care_assignment'::cow_expediente_event_kind, $3::jsonb)`,
    [
      cowId,
      actorUserId,
      JSON.stringify({ assigned_to_user_id: assignedToUserId }),
    ]
  );
}

/** Cambio de ficha: arete, nombre o fecha de nacimiento. */
export async function insertExpedienteProfileEvent(
  db: DbClient,
  cowId: string,
  actorUserId: string,
  payload: ProfileExpedientePayload
): Promise<void> {
  await db.query(
    `INSERT INTO cow_expediente_events (cow_id, actor_user_id, kind, payload)
     VALUES ($1::uuid, $2::uuid, 'profile_update'::cow_expediente_event_kind, $3::jsonb)`,
    [cowId, actorUserId, JSON.stringify(payload)]
  );
}

export type CowExpedienteEventRow = {
  id: string;
  recorded_at: Date;
  kind: ExpedienteEventKind;
  payload: Record<string, unknown>;
  actor_user_id: string | null;
  actor_name: string | null;
  assigned_to_name: string | null;
};

export async function listCowExpedienteEventsForAdmin(
  cowId: string,
  adminUserId: string
): Promise<CowExpedienteEventRow[]> {
  const pool = getPool();
  const r = await pool.query<{
    id: string;
    recorded_at: Date;
    kind: string;
    payload: Record<string, unknown>;
    actor_user_id: string | null;
    actor_name: string | null;
    assigned_to_name: string | null;
  }>(
    `SELECT e.id, e.recorded_at, e.kind::text AS kind, e.payload,
            e.actor_user_id,
            ua.full_name AS actor_name,
            assignee.full_name AS assigned_to_name
     FROM cow_expediente_events e
     INNER JOIN cows c ON c.id = e.cow_id
     INNER JOIN ranch_members rm
       ON rm.ranch_id = c.ranch_id
       AND rm.user_id = $2
       AND ${ACCESS_RM_FOR_COW}
     LEFT JOIN users ua ON ua.id = e.actor_user_id
     LEFT JOIN users assignee ON e.kind = 'care_assignment'::cow_expediente_event_kind
       AND assignee.id = (
         CASE
           WHEN jsonb_typeof(e.payload->'assigned_to_user_id') = 'string'
             THEN (e.payload->>'assigned_to_user_id')::uuid
           ELSE NULL
         END
       )
     WHERE e.cow_id = $1
     ORDER BY e.recorded_at DESC, e.id DESC`,
    [cowId, adminUserId]
  );
  return r.rows.map((row) => ({
    id: row.id,
    recorded_at: row.recorded_at,
    kind: row.kind as ExpedienteEventKind,
    payload: row.payload,
    actor_user_id: row.actor_user_id,
    actor_name: row.actor_name,
    assigned_to_name: row.assigned_to_name,
  }));
}
