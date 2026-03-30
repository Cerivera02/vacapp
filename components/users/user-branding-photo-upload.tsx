"use client";

import { useEffect, useId, useState } from "react";

const inputClass =
  "min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 shadow-sm file:mr-3 file:rounded-lg file:border-0 file:bg-green-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-green-900 hover:file:bg-green-200 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-50 dark:file:bg-green-950 dark:file:text-green-100";

type Props = {
  /** Para key interna y título de vista previa */
  userLabel: string;
  initialPhotoPath: string | null;
  postUrl: string;
  deleteUrl: string;
  onChanged?: () => void;
};

export function UserBrandingPhotoUpload({
  userLabel,
  initialPhotoPath,
  postUrl,
  deleteUrl,
  onChanged,
}: Props) {
  const fid = useId().replace(/:/g, "");
  const [path, setPath] = useState<string | null>(initialPhotoPath);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setPath(initialPhotoPath);
  }, [initialPhotoPath, postUrl]);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setErr(null);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("photo", file);
      const res = await fetch(postUrl, {
        method: "POST",
        body: fd,
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        branding_photo_path?: string;
      };
      if (!res.ok) {
        setErr(json.error ?? "No se pudo subir la imagen.");
        return;
      }
      if (json.branding_photo_path) {
        setPath(json.branding_photo_path);
        onChanged?.();
      }
    } catch {
      setErr("Error de red al subir.");
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async () => {
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(deleteUrl, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(json.error ?? "No se pudo quitar la imagen.");
        return;
      }
      setPath(null);
      onChanged?.();
    } catch {
      setErr("Error de red.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-900/60">
      <div>
        <label
          htmlFor={`brand-photo-${fid}`}
          className="mb-1.5 block text-base font-medium text-stone-800 dark:text-stone-100"
        >
          Marca de herrar ({userLabel})
        </label>
        <p className="mb-2 text-sm text-stone-500 dark:text-stone-400">
          JPEG, PNG o WebP. Máximo 5 MB. Sirve para identificar el hierro del
          ganadero.
        </p>
        <input
          id={`brand-photo-${fid}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={inputClass}
          disabled={busy}
          onChange={(e) => void onFileChange(e)}
        />
      </div>
      {path ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <img
            src={`/${path}`}
            alt={`Marca de herrar — ${userLabel}`}
            className="max-h-40 rounded-lg border border-stone-200 object-contain dark:border-stone-600"
          />
          <button
            type="button"
            onClick={() => void removePhoto()}
            disabled={busy}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-900 hover:bg-red-100 disabled:opacity-50 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100 dark:hover:bg-red-950"
          >
            Quitar imagen
          </button>
        </div>
      ) : null}
      {busy ? (
        <p className="text-sm text-stone-500 dark:text-stone-400">Procesando…</p>
      ) : null}
      {err ? (
        <p className="text-sm text-red-700 dark:text-red-300" role="alert">
          {err}
        </p>
      ) : null}
    </div>
  );
}
