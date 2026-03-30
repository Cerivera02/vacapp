import { NextResponse } from "next/server";

import { rancherCowContextOrResponse } from "@/lib/api/rancher-cow-auth";
import { listCalvingsForCowAdmin } from "@/lib/cows/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ cowId: string }> }
) {
  const { cowId } = await context.params;
  const gate = await rancherCowContextOrResponse(cowId);
  if (!gate.ok) {
    return gate.response;
  }

  const rows = await listCalvingsForCowAdmin(cowId, gate.session.sub);
  const calvings = rows.map((r) => ({
    id: r.id,
    calving_date: r.calving_date.toISOString().slice(0, 10),
    notes: r.notes,
    calf_cow_id: r.calf_cow_id,
    calf_ear_tag: r.calf_ear_tag,
    calf_name: r.calf_name,
  }));

  return NextResponse.json({ calvings });
}
