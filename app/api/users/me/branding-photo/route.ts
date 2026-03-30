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
  setUserBrandingPhotoPath,
} from "@/lib/users/queries";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "rancher") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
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

  const userId = session.sub;
  const buffer = Buffer.from(await file.arrayBuffer());
  const previous = await getUserBrandingPhotoPath(userId);
  const relativePath = await writeUserBrandingPhotoFile({
    userId,
    buffer,
    ext,
  });

  await setUserBrandingPhotoPath(userId, relativePath);
  if (previous) {
    await removePublicUploadIfExists(previous);
  }

  revalidatePath("/dashboard/ganadero", "layout");
  return NextResponse.json({ branding_photo_path: relativePath });
}

export async function DELETE() {
  const session = await getSession();
  if (!session || session.role !== "rancher") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const row = await getUserRoleAndBranding(session.sub);
  if (!row || row.role !== "rancher") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const previous = row.branding_photo_path;
  await setUserBrandingPhotoPath(session.sub, null);
  if (previous) {
    await removePublicUploadIfExists(previous);
  }

  revalidatePath("/dashboard/ganadero", "layout");
  return NextResponse.json({ branding_photo_path: null });
}
