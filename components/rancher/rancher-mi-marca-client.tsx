"use client";

import { useRouter } from "next/navigation";

import { DashboardBreadcrumb } from "@/components/layout/dashboard-breadcrumb";
import { UserBrandingPhotoUpload } from "@/components/users/user-branding-photo-upload";

type Props = {
  userName: string;
  initialBrandingPath: string | null;
};

export function RancherMiMarcaClient({
  userName,
  initialBrandingPath,
}: Props) {
  const router = useRouter();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <DashboardBreadcrumb
          items={[
            { label: "Inicio", href: "/dashboard" },
            { label: "Mi marca de herrar" },
          ]}
        />
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Mi marca de herrar
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400">
          Sube una foto clara de tu hierro o marca. El administrador de tu rancho
          también puede actualizarla si hace falta corregir el archivo.
        </p>
      </div>

      <UserBrandingPhotoUpload
        userLabel={userName}
        initialPhotoPath={initialBrandingPath}
        postUrl="/api/users/me/branding-photo"
        deleteUrl="/api/users/me/branding-photo"
        onChanged={() => router.refresh()}
      />
    </div>
  );
}
