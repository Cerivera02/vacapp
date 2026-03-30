"use client";

import { useId, useMemo, useState } from "react";

import { RancherCalvingHistoryModal } from "@/components/rancher/rancher-calving-history-modal";
import { RancherCowActionsModal } from "@/components/rancher/rancher-cow-actions-modal";
import type { RancherCowHeader } from "@/components/rancher/rancher-cow-types";
import { RancherDiseaseHistoryModal } from "@/components/rancher/rancher-disease-history-modal";
import { RancherExpedienteModal } from "@/components/rancher/rancher-expediente-modal";
import { RancherVaccineHistoryModal } from "@/components/rancher/rancher-vaccine-history-modal";
import type { CowForRancherCard } from "@/lib/cows/queries";

type Props = {
  cows: CowForRancherCard[];
  showRanchName: boolean;
};

function toHeader(c: CowForRancherCard): RancherCowHeader {
  return {
    id: c.id,
    ear_tag: c.ear_tag,
    name: c.name,
    ranch_name: c.ranch_name,
  };
}

function matchesCowSearch(c: CowForRancherCard, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  return (
    c.name.toLowerCase().includes(q) || c.ear_tag.toLowerCase().includes(q)
  );
}

/** Listado en página y modales al tocar una tarjeta. */
export function RancherVacasSection({ cows, showRanchName }: Props) {
  const searchId = useId();
  const [search, setSearch] = useState("");
  const filteredCows = useMemo(() => {
    if (!search.trim()) return cows;
    return cows.filter((c) => matchesCowSearch(c, search));
  }, [cows, search]);

  const [pickerCow, setPickerCow] = useState<CowForRancherCard | null>(null);
  const [expedienteCow, setExpedienteCow] = useState<RancherCowHeader | null>(
    null,
  );
  const [historyCow, setHistoryCow] = useState<RancherCowHeader | null>(null);
  const [vaccineHistCow, setVaccineHistCow] = useState<RancherCowHeader | null>(
    null,
  );
  const [calvingHistCow, setCalvingHistCow] = useState<RancherCowHeader | null>(
    null,
  );

  if (cows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/80 px-4 py-10 text-center text-base text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
        No tienes vacas asignadas por ahora. Tu administrador puede asignarte
        vacas desde el registro del rancho.
      </p>
    );
  }

  return (
    <>
      <div className="space-y-3">
        <div>
          <label
            htmlFor={searchId}
            className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300"
          >
            Buscar por arete o nombre
          </label>
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ej. 1024 o Luna"
            autoComplete="off"
            className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30 dark:border-stone-600 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-green-500 dark:focus:ring-green-500/30"
          />
          {search.trim() && filteredCows.length > 0 ? (
            <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
              Mostrando {filteredCows.length} de {cows.length}
            </p>
          ) : null}
        </div>

        {filteredCows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            No hay vacas que coincidan con la búsqueda. Prueba con otro arete o
            nombre.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCows.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => setPickerCow(row)}
                  aria-label={`Información: ${row.name}, arete ${row.ear_tag}`}
                  className="relative w-full rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm outline-none ring-green-700/30 transition hover:border-stone-300 hover:shadow-md focus-visible:ring-2 dark:border-stone-700 dark:bg-stone-900 dark:hover:border-stone-600"
                >
                  <div
                    className="pointer-events-none absolute inset-e-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed border-stone-300 bg-stone-50 dark:border-stone-600 dark:bg-stone-800"
                    aria-hidden
                  />
                  <div className="pe-14">
                    <p className="font-mono text-2xl font-bold tabular-nums tracking-tight text-stone-900 dark:text-stone-50">
                      {row.ear_tag}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold leading-snug text-stone-800 dark:text-stone-100">
                      {row.name}
                    </h2>
                    {showRanchName ? (
                      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                        {row.ranch_name}
                      </p>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pickerCow ? (
        <RancherCowActionsModal
          key={pickerCow.id}
          open
          onRequestClose={() => setPickerCow(null)}
          cow={{ name: pickerCow.name, ear_tag: pickerCow.ear_tag }}
          onExpediente={() => setExpedienteCow(toHeader(pickerCow))}
          onDiseaseHistory={() => setHistoryCow(toHeader(pickerCow))}
          onVaccineHistory={() => setVaccineHistCow(toHeader(pickerCow))}
          onCalvingHistory={() => setCalvingHistCow(toHeader(pickerCow))}
        />
      ) : null}

      <RancherExpedienteModal
        cow={expedienteCow}
        open={expedienteCow !== null}
        onClose={() => setExpedienteCow(null)}
      />

      <RancherDiseaseHistoryModal
        cow={historyCow}
        open={historyCow !== null}
        onClose={() => setHistoryCow(null)}
      />

      <RancherVaccineHistoryModal
        cow={vaccineHistCow}
        open={vaccineHistCow !== null}
        onClose={() => setVaccineHistCow(null)}
      />

      <RancherCalvingHistoryModal
        cow={calvingHistCow}
        open={calvingHistCow !== null}
        onClose={() => setCalvingHistCow(null)}
      />
    </>
  );
}
