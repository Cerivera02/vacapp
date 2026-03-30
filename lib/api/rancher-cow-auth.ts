import { NextResponse } from "next/server";

import type { SessionPayload } from "@/lib/auth/jwt";
import { getSession } from "@/lib/auth/session";
import { getCowByIdForCaretaker, type CowEditRow } from "@/lib/cows/queries";

export type RancherCowOk = {
  ok: true;
  session: SessionPayload;
  cow: CowEditRow;
};

export type RancherCowErr = {
  ok: false;
  response: NextResponse;
};

/**
 * Sesión ganadero + vaca asignada visible. Respuestas JSON sin redirect.
 */
export async function rancherCowContextOrResponse(
  cowId: string
): Promise<RancherCowOk | RancherCowErr> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "No autorizado" }, { status: 401 }),
    };
  }
  if (session.role !== "rancher") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Prohibido" }, { status: 403 }),
    };
  }
  const cow = await getCowByIdForCaretaker(cowId, session.sub);
  if (!cow) {
    return {
      ok: false,
      response: NextResponse.json({ error: "No encontrado" }, { status: 404 }),
    };
  }
  return { ok: true, session, cow };
}
