import { mkdir, writeFile } from "fs/promises";
import path from "path";

import {
  extFromMime,
  MAX_COW_PHOTO_BYTES,
  removePublicUploadIfExists,
} from "@/lib/cows/photo-storage";

export const MAX_BRANDING_PHOTO_BYTES = MAX_COW_PHOTO_BYTES;

export { extFromMime };

export function userBrandingRelativePath(
  userId: string,
  fileName: string
): string {
  return `uploads/users/${userId}/${fileName}`;
}

function uploadsRoot(): string {
  return path.join(process.cwd(), "public", "uploads");
}

export async function writeUserBrandingPhotoFile(params: {
  userId: string;
  buffer: Buffer;
  ext: string;
}): Promise<string> {
  const fileName = `${crypto.randomUUID()}.${params.ext}`;
  const dir = path.join(uploadsRoot(), "users", params.userId);
  await mkdir(dir, { recursive: true });
  const abs = path.join(dir, fileName);
  await writeFile(abs, params.buffer);
  return userBrandingRelativePath(params.userId, fileName);
}

export { removePublicUploadIfExists };
