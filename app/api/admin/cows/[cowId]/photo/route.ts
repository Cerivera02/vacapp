import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import {
  getCowByIdForAdmin,
  setCowPhotoPath,
} from "@/lib/cows/queries";
import {
  extFromMime,
  MAX_COW_PHOTO_BYTES,
  removePublicUploadIfExists,
  writeCowPhotoFile,
} from "@/lib/cows/photo-storage";

/**
 * POST: subir foto (JPEG, PNG, WebP, máx. 5 MB). Guarda en public/uploads/cows/{ranchId}/{cowId}/.
 * DELETE: quita foto y archivo.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ cowId: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ranch_admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { cowId } = await context.params;
  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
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

  if (file.size > MAX_COW_PHOTO_BYTES) {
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
  const previous = cow.photo_path;
  const relativePath = await writeCowPhotoFile({
    ranchId: cow.ranch_id,
    cowId: cow.id,
    buffer,
    ext,
  });

  await setCowPhotoPath(cowId, relativePath);
  if (previous) {
    await removePublicUploadIfExists(previous);
  }

  revalidatePath("/dashboard/admin/vacas", "layout");
  return NextResponse.json({ photo_path: relativePath });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ cowId: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ranch_admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { cowId } = await context.params;
  const cow = await getCowByIdForAdmin(cowId, session.sub);
  if (!cow) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const previous = cow.photo_path;
  await setCowPhotoPath(cowId, null);
  if (previous) {
    await removePublicUploadIfExists(previous);
  }

  revalidatePath("/dashboard/admin/vacas", "layout");
  return NextResponse.json({ photo_path: null });
}
