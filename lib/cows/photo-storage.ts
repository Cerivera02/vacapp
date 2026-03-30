import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

export const MAX_COW_PHOTO_BYTES = 5 * 1024 * 1024;

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function extFromMime(contentType: string): string | null {
  return MIME_TO_EXT[contentType] ?? null;
}

function uploadsRoot(): string {
  return path.join(process.cwd(), "public", "uploads");
}

/** Ruta relativa URL: uploads/cows/ranchId/cowId/archivo.ext */
export function cowPhotoRelativePath(
  ranchId: string,
  cowId: string,
  fileName: string
): string {
  return `uploads/cows/${ranchId}/${cowId}/${fileName}`;
}

export async function writeCowPhotoFile(params: {
  ranchId: string;
  cowId: string;
  buffer: Buffer;
  ext: string;
}): Promise<string> {
  const fileName = `${crypto.randomUUID()}.${params.ext}`;
  const dir = path.join(uploadsRoot(), "cows", params.ranchId, params.cowId);
  await mkdir(dir, { recursive: true });
  const abs = path.join(dir, fileName);
  await writeFile(abs, params.buffer);
  return cowPhotoRelativePath(params.ranchId, params.cowId, fileName);
}

/** Elimina archivo bajo public/ si la ruta es uploads/... */
export async function removePublicUploadIfExists(
  relativePath: string
): Promise<void> {
  if (!relativePath || !relativePath.startsWith("uploads/")) return;
  const segments = relativePath.split("/").filter(Boolean);
  if (segments.some((s) => s === "..")) return;
  const abs = path.join(process.cwd(), "public", ...segments);
  const root = path.resolve(uploadsRoot());
  const resolved = path.resolve(abs);
  if (!resolved.startsWith(root)) return;
  try {
    await unlink(resolved);
  } catch (err: unknown) {
    const code = (err as { code?: string }).code;
    if (code !== "ENOENT") throw err;
  }
}
