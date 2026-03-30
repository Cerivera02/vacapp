import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import {
  extFromMime,
  MAX_BRANDING_PHOTO_BYTES,
  removePublicUploadIfExists,
  writeUserBrandingPhotoFile,
} from "@/lib/users/branding-photo-storage";
import {
  getUserBrandingPhotoPath,
  getUserRoleAndBranding,
  ranchAdminManagesRancher,
  setUserBrandingPhotoPath,
} from "@/lib/users/queries";

export async function POST(
  request: Request,
  context: { params: Promise<{ rancherUserId: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ranch_admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { rancherUserId } = await context.params;

  const target = await getUserRoleAndBranding(rancherUserId);
  if (!target || target.role !== "rancher") {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const allowed = await ranchAdminManagesRancher(session.sub, rancherUserId);
  if (!allowed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const file = formData.get("photo");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "Adjunta un archivo en el campo photo." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BRANDING_PHOTO_BYTES) {
    return NextResponse.json(
      { error: "La imagen no puede superar 5 MB." },
      { status: 400 }
    );
  }

  const ext = extFromMime(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Usa JPEG, PNG o WebP." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const previous = await getUserBrandingPhotoPath(rancherUserId);
  const relativePath = await writeUserBrandingPhotoFile({
    userId: rancherUserId,
    buffer,
    ext,
  });

  await setUserBrandingPhotoPath(rancherUserId, relativePath);
  if (previous) {
    await removePublicUploadIfExists(previous);
  }

  revalidatePath("/dashboard/admin", "layout");
  return NextResponse.json({ branding_photo_path: relativePath });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ rancherUserId: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ranch_admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { rancherUserId } = await context.params;

  const target = await getUserRoleAndBranding(rancherUserId);
  if (!target || target.role !== "rancher") {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const allowed = await ranchAdminManagesRancher(session.sub, rancherUserId);
  if (!allowed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const previous = target.branding_photo_path;
  await setUserBrandingPhotoPath(rancherUserId, null);
  if (previous) {
    await removePublicUploadIfExists(previous);
  }

  revalidatePath("/dashboard/admin", "layout");
  return NextResponse.json({ branding_photo_path: null });
}
