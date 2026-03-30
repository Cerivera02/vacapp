import { RancherMiMarcaClient } from "@/components/rancher/rancher-mi-marca-client";
import { requireRoles, requireSession } from "@/lib/auth/require-session";
import { getUserBrandingPhotoPath } from "@/lib/users/queries";

export const metadata = {
  title: "Mi marca de herrar — Vacapp",
  description: "Imagen de tu marca de herrar para identificación.",
};

export default async function GanaderoMiMarcaPage() {
  const session = await requireSession();
  requireRoles(session, ["rancher"]);
  const brandingPath = await getUserBrandingPhotoPath(session.sub);

  return (
    <RancherMiMarcaClient
      userName={session.name}
      initialBrandingPath={brandingPath}
    />
  );
}
