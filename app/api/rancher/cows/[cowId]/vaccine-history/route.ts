import { NextResponse } from "next/server";

import { rancherCowContextOrResponse } from "@/lib/api/rancher-cow-auth";
import { listVaccinationsForCowAdmin } from "@/lib/cows/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ cowId: string }> }
) {
  const { cowId } = await context.params;
  const gate = await rancherCowContextOrResponse(cowId);
  if (!gate.ok) {
    return gate.response;
  }

  const rows = await listVaccinationsForCowAdmin(cowId, gate.session.sub, {
    order: "asc",
  });
  const items = rows.map((v) => ({
    id: v.id,
    applied_date: v.applied_date.toISOString().slice(0, 10),
    category: v.category,
    vaccine_name: v.vaccine_name,
    notes: v.notes,
    disease_name: v.disease_name,
  }));

  return NextResponse.json({ items });
}
