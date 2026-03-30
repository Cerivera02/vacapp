import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import {
  getRanchesWhereUserIsAdmin,
  listRanchHistoryForAdminRanches,
} from "@/lib/cows/queries";

/**
 * GET /api/admin/cows/history
 * Bitácora unificada (enfermedades, vacunas, pariciones) de los ranchos del admin.
 */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ranch_admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const ranches = await getRanchesWhereUserIsAdmin(session.sub);
  const ranchIds = ranches.map((r) => r.id);
  const rows =
    ranchIds.length === 0
      ? []
      : await listRanchHistoryForAdminRanches(ranchIds);

  const events = rows.map((e) => ({
    kind: e.kind,
    event_date: e.event_date.toISOString().slice(0, 10),
    cow_id: e.cow_id,
    ear_tag: e.ear_tag,
    cow_name: e.cow_name,
    ranch_name: e.ranch_name,
    summary: e.summary,
    notes: e.notes,
    vaccine_category: e.vaccine_category,
  }));

  return NextResponse.json({ events });
}
