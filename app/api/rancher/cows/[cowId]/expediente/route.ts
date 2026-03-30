import { NextResponse } from "next/server";

import { rancherCowContextOrResponse } from "@/lib/api/rancher-cow-auth";
import { listCowExpedienteEventsForAdmin } from "@/lib/cows/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ cowId: string }> }
) {
  const { cowId } = await context.params;
  const gate = await rancherCowContextOrResponse(cowId);
  if (!gate.ok) {
    return gate.response;
  }

  const rows = await listCowExpedienteEventsForAdmin(cowId, gate.session.sub);
  const events = rows.map((r) => ({
    id: r.id,
    recorded_at: r.recorded_at.toISOString(),
    kind: r.kind,
    payload: r.payload,
    actor_name: r.actor_name,
    assigned_to_name: r.assigned_to_name,
  }));

  const c = gate.cow;
  const profile = {
    ear_tag: c.ear_tag,
    name: c.name,
    birth_date: c.birth_date ? c.birth_date.toISOString().slice(0, 10) : null,
    ranch_name: c.ranch_name,
    ranch_estado: c.estado,
    ranch_municipio: c.municipio,
    assigned_to_name: c.assigned_to_name,
  };

  return NextResponse.json({
    events,
    photo_path: c.photo_path,
    profile,
  });
}
