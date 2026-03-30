import { NextResponse } from "next/server";

import { rancherCowContextOrResponse } from "@/lib/api/rancher-cow-auth";
import { listDiseaseRecordsForCowAdmin } from "@/lib/cows/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ cowId: string }> }
) {
  const { cowId } = await context.params;
  const gate = await rancherCowContextOrResponse(cowId);
  if (!gate.ok) {
    return gate.response;
  }

  const rows = await listDiseaseRecordsForCowAdmin(cowId, gate.session.sub, {
    order: "asc",
  });
  const items = rows.map((d) => ({
    id: d.id,
    onset_date: d.onset_date.toISOString().slice(0, 10),
    disease_name: d.disease_name,
    notes: d.notes,
    resolved_date: d.resolved_date
      ? d.resolved_date.toISOString().slice(0, 10)
      : null,
  }));

  return NextResponse.json({ items });
}
