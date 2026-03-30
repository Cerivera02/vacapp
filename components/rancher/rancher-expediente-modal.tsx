"use client";

import { useCallback, useEffect, useState } from "react";

import {
  CowExpedienteFicha,
  type CowExpedienteProfile,
} from "@/components/cows/cow-expediente-ficha";
import { CowProfilePhoto } from "@/components/cows/cow-profile-photo";
import { Modal } from "@/components/ui/modal";

import {
  type RancherCowHeader,
  type RancherExpedienteEvent,
  rancherCowApiUrl,
} from "@/components/rancher/rancher-cow-types";

type Props = {
  cow: RancherCowHeader | null;
  open: boolean;
  onClose: () => void;
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBirthShort(iso: string | null | undefined) {
  if (iso == null || iso === "") return "sin fecha";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ProfileChangeBlock({
  label,
  from,
  to,
}: {
  label: string;
  from: string;
  to: string;
}) {
  return (
    <p className="text-sm">
      <span className="font-medium text-stone-700 dark:text-stone-300">
        {label}:{" "}
      </span>
      <span className="line-through opacity-80">{from}</span>
      {" → "}
      <span className="font-semibold text-stone-900 dark:text-stone-100">{to}</span>
    </p>
  );
}

export function RancherExpedienteModal({ cow, open, onClose }: Props) {
  const [items, setItems] = useState<RancherExpedienteEvent[]>([]);
  const [profile, setProfile] = useState<CowExpedienteProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoPath, setPhotoPath] = useState<string | null>(null);

  const load = useCallback(async (cowId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(rancherCowApiUrl(cowId, "expediente"), {
        credentials: "same-origin",
      });
      if (!res.ok) {
        setError(
          res.status === 404
            ? "No se encontró la vaca o no tienes permiso."
            : "No se pudo cargar el expediente."
        );
        setItems([]);
        setPhotoPath(null);
        setProfile(null);
        return;
      }
      const json = (await res.json()) as {
        events: RancherExpedienteEvent[];
        photo_path?: string | null;
        profile?: CowExpedienteProfile;
      };
      setItems(json.events ?? []);
      setPhotoPath(json.photo_path ?? null);
      setProfile(json.profile ?? null);
    } catch {
      setError("Error al cargar el expediente.");
      setItems([]);
      setPhotoPath(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !cow) {
      setItems([]);
      setError(null);
      setPhotoPath(null);
      setProfile(null);
      return;
    }
    void load(cow.id);
  }, [open, cow, load]);

  if (!cow) {
    return null;
  }

  const photoAltName = profile?.name ?? cow.name;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Expediente — ${cow.name}`}
      maxWidthClassName="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="text-sm text-stone-600 dark:text-stone-400">
          Foto y datos registrados por el administrador. Más abajo, el historial
          de cuidador y cambios de arete, nombre y fecha de nacimiento.
        </p>

        {loading ? (
          <p className="py-6 text-center text-stone-600 dark:text-stone-400">
            Cargando datos e historial…
          </p>
        ) : error ? (
          <p className="text-red-700 dark:text-red-300" role="alert">
            {error}
          </p>
        ) : (
          <>
            <CowProfilePhoto
              path={photoPath}
              alt={`Foto de referencia de ${photoAltName}`}
            />

            {profile ? <CowExpedienteFicha profile={profile} /> : null}

            <div>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                Historial del expediente
              </h3>
              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
                  No hay movimientos en el historial.
                </p>
              ) : (
                <ol className="relative space-y-0 border-l-2 border-emerald-200 pl-6 dark:border-emerald-900">
                  {items.map((e, i) => (
                    <li key={e.id} className="pb-6 last:pb-0">
                      <span className="absolute -left-[9px] mt-1.5 size-4 rounded-full border-2 border-emerald-700 bg-white dark:border-emerald-500 dark:bg-stone-900" />
                      <p className="text-sm font-medium text-stone-500 dark:text-stone-400">
                        {formatDateTime(e.recorded_at)}
                        {i === 0 ? (
                          <span className="ml-2 rounded bg-emerald-100 px-1.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                            Actual
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                        Registrado por:{" "}
                        <span className="font-medium text-stone-700 dark:text-stone-300">
                          {e.actor_name ?? "— (histórico)"}
                        </span>
                      </p>

                      {e.kind === "care_assignment" ? (
                        <div className="mt-2 text-base text-stone-900 dark:text-stone-100">
                          {e.assigned_to_name ? (
                            <>
                              Cuidador:{" "}
                              <span className="font-semibold">
                                {e.assigned_to_name}
                              </span>
                            </>
                          ) : (
                            <span className="text-stone-600 dark:text-stone-400">
                              Sin persona asignada (disponible en el rancho)
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="mt-2 space-y-1.5 rounded-lg border border-stone-200 bg-white/80 px-3 py-2 dark:border-stone-700 dark:bg-stone-900/60">
                          <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                            Cambio de datos
                          </p>
                          {(() => {
                            const p = e.payload as {
                              ear_tag?: { from: string; to: string };
                              name?: { from: string; to: string };
                              birth_date?: {
                                from: string | null;
                                to: string | null;
                              };
                            };
                            return (
                              <>
                                {p.ear_tag ? (
                                  <ProfileChangeBlock
                                    label="Arete"
                                    from={p.ear_tag.from}
                                    to={p.ear_tag.to}
                                  />
                                ) : null}
                                {p.name ? (
                                  <ProfileChangeBlock
                                    label="Nombre"
                                    from={p.name.from}
                                    to={p.name.to}
                                  />
                                ) : null}
                                {p.birth_date ? (
                                  <ProfileChangeBlock
                                    label="Nacimiento"
                                    from={formatBirthShort(p.birth_date.from)}
                                    to={formatBirthShort(p.birth_date.to)}
                                  />
                                ) : null}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
