/** Rol global en la aplicación */
export type UserRole = "super_admin" | "ranch_admin" | "rancher";

/** Rol de un usuario dentro de un rancho */
export type RanchMemberRole = "ranch_admin" | "rancher";

/** Vacuna preventiva o aplicada por enfermedad */
export type VaccineCategory = "preventive" | "disease_treatment";
