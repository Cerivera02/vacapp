"use client";

import { useRouter } from "next/navigation";

import { UserBrandingPhotoUpload } from "@/components/users/user-branding-photo-upload";

export type RancherRowSerialized = {
  id: string;
  email: string;
  full_name: string;
  branding_photo_path: string | null;
  ranch_id: string;
  ranch_name: string;
  estado: string;
  municipio: string;
};

type Props = {
  ranchers: RancherRowSerialized[];
};

export function RanchAdminGanaderosClient({ ranchers }: Props) {
  const router = useRouter();

  if (ranchers.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-10 text-center text-base text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
        No hay ganaderos asignados a tus ranchos por ahora. Los ganaderos se
        registran desde el panel del super administrador y deben pertenecer a
        un rancho que administras.
      </p>
    );
  }

  return (
    <ul className="space-y-6">
      {ranchers.map((r) => {
        const ranchLabel = `${r.ranch_name} (${r.municipio}, ${r.estado})`;
        const postUrl = `/api/admin/ranchers/${encodeURIComponent(r.id)}/branding-photo`;
        return (
          <li
            key={`${r.id}-${r.ranch_id}`}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
          >
            <div className="mb-4 border-b border-stone-100 pb-4 dark:border-stone-800">
              <p className="text-lg font-semibold text-stone-900 dark:text-stone-50">
                {r.full_name}
              </p>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                {r.email}
              </p>
              <p className="mt-2 text-sm font-medium text-stone-700 dark:text-stone-300">
                {ranchLabel}
              </p>
            </div>
            <UserBrandingPhotoUpload
              userLabel={r.full_name}
              initialPhotoPath={r.branding_photo_path}
              postUrl={postUrl}
              deleteUrl={postUrl}
              onChanged={() => router.refresh()}
            />
          </li>
        );
      })}
    </ul>
  );
}
