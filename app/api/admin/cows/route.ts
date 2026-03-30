import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import {
  getRanchesWhereUserIsAdmin,
  listCowsForAdminRanches,
} from "@/lib/cows/queries";
import { serializeCowListRows } from "@/lib/cows/serialize-cow-list";

/**
 * GET /api/admin/cows
 * Lista vacas y ranchos del administrador de ganaderos autenticado.
 */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ranch_admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const ranches = await getRanchesWhereUserIsAdmin(session.sub);
  const ranchIds = ranches.map((r) => r.id);
  const cows = await listCowsForAdminRanches(ranchIds);

  return NextResponse.json({
    ranches,
    cows: serializeCowListRows(cows),
  });
}
