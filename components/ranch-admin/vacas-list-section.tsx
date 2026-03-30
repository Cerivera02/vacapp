"use client";

import { useId, useMemo, useState } from "react";
import {
  VacasCowEditModal,
  type CowForModal,
} from "@/components/ranch-admin/vacas-cow-edit-modal";
import { VacasCowDiseasesModal } from "@/components/ranch-admin/vacas-cow-diseases-modal";
import {
  VacasDiseaseHistoryModal,
  type CowForDiseaseHistory,
} from "@/components/ranch-admin/vacas-disease-history-modal";
import { VacasCowVaccinesModal } from "@/components/ranch-admin/vacas-cow-vaccines-modal";
import { VacasVaccineHistoryModal } from "@/components/ranch-admin/vacas-vaccine-history-modal";
import {
  VacasCowInactiveModal,
  type CowForInactive,
} from "@/components/ranch-admin/vacas-cow-inactive-modal";
import {
  VacasCowReproductionModal,
  type CowForReproduction,
} from "@/components/ranch-admin/vacas-cow-reproduction-modal";
import {
  VacasCowExpedienteModal,
  type CowForExpediente,
} from "@/components/ranch-admin/vacas-cow-expediente-modal";
import { VacasRowActionsMenu } from "@/components/ranch-admin/vacas-row-actions-menu";

export type VacasListCowSerialized = {
  id: string;
  ranch_id: string;
  ear_tag: string;
  name: string;
  birth_date: string | null;
  assigned_to_user_id: string | null;
  photo_path: string | null;
  ranch_name: string;
  ranch_estado: string;
  ranch_municipio: string;
  assigned_to_name: string | null;
  /** Cuadros sin fecha de resolución */
  unresolved_disease_count: number;
  /** Pariciones registradas (como madre) */
  calving_count: number;
};

type Props = {
  cows: VacasListCowSerialized[];
  showRanchName: boolean;
};

function formatBirthLabel(iso: string | null) {
  if (!iso) return "no registrada";
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function matchesCowSearch(c: VacasListCowSerialized, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  return (
    c.name.toLowerCase().includes(q) ||
    c.ear_tag.toLowerCase().includes(q)
  );
}

export function VacasListSection({ cows, showRanchName }: Props) {
  const searchId = useId();
  const [search, setSearch] = useState("");
  const filteredCows = useMemo(() => {
    if (!search.trim()) return cows;
    return cows.filter((c) => matchesCowSearch(c, search));
  }, [cows, search]);

  const [editCow, setEditCow] = useState<CowForModal | null>(null);
  const [historyCow, setHistoryCow] = useState<CowForDiseaseHistory | null>(
    null
  );
  const [diseasesCow, setDiseasesCow] = useState<CowForDiseaseHistory | null>(
    null
  );
  const [vaccineHistCow, setVaccineHistCow] =
    useState<CowForDiseaseHistory | null>(null);
  const [vaccinesCow, setVaccinesCow] = useState<CowForDiseaseHistory | null>(
    null
  );
  const [repCow, setRepCow] = useState<CowForReproduction | null>(null);
  const [inactiveCow, setInactiveCow] = useState<CowForInactive | null>(null);
  const [expedienteCow, setExpedienteCow] = useState<CowForExpediente | null>(
    null
  );

  const openEdit = (c: VacasListCowSerialized) => {
    setEditCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      birth_date: c.birth_date,
      assigned_to_user_id: c.assigned_to_user_id,
      photo_path: c.photo_path,
      ranch_name: c.ranch_name,
      ranch_estado: c.ranch_estado,
      ranch_municipio: c.ranch_municipio,
    });
  };

  const openHistory = (c: VacasListCowSerialized) => {
    setHistoryCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      ranch_name: c.ranch_name,
    });
  };

  const openDiseases = (c: VacasListCowSerialized) => {
    setDiseasesCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      ranch_name: c.ranch_name,
    });
  };

  const openVaccineHistory = (c: VacasListCowSerialized) => {
    setVaccineHistCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      ranch_name: c.ranch_name,
    });
  };

  const openVaccines = (c: VacasListCowSerialized) => {
    setVaccinesCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      ranch_name: c.ranch_name,
    });
  };

  const openReproduction = (c: VacasListCowSerialized) => {
    setRepCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      ranch_name: c.ranch_name,
      ranch_id: c.ranch_id,
    });
  };

  const openInactive = (c: VacasListCowSerialized) => {
    setInactiveCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      ranch_name: c.ranch_name,
    });
  };

  const openExpediente = (c: VacasListCowSerialized) => {
    setExpedienteCow({
      id: c.id,
      ear_tag: c.ear_tag,
      name: c.name,
      birth_date: c.birth_date,
      ranch_name: c.ranch_name,
      ranch_estado: c.ranch_estado,
      ranch_municipio: c.ranch_municipio,
      assigned_to_name: c.assigned_to_name,
      photo_path: c.photo_path,
    });
  };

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

        {filteredCows.length === 0 && cows.length > 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center text-stone-600 dark:border-stone-600 dark:bg-stone-900/40 dark:text-stone-400">
            No hay vacas que coincidan con la búsqueda. Prueba con otro arete o
            nombre.
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-700 dark:border-stone-800 dark:bg-stone-900">
        {filteredCows.map((c) => (
          <li key={c.id} className="px-4 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <span className="text-lg font-medium text-stone-900 dark:text-stone-50">
                  {c.name}
                </span>
                <p className="text-sm font-medium text-stone-500 dark:text-stone-400">
                  Arete {c.ear_tag}
                </p>
              </div>
              <VacasRowActionsMenu
                cow={{ name: c.name, ear_tag: c.ear_tag }}
                onExpediente={() => openExpediente(c)}
                onDiseaseHistory={() => openHistory(c)}
                onVaccineHistory={() => openVaccineHistory(c)}
                onDiseases={() => openDiseases(c)}
                onVaccines={() => openVaccines(c)}
                onEdit={() => openEdit(c)}
                onReproduction={() => openReproduction(c)}
                onInactive={() => openInactive(c)}
              />
            </div>
            {showRanchName ? (
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                {c.ranch_name}
              </p>
            ) : null}
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              Nacimiento: {formatBirthLabel(c.birth_date)}
              {c.assigned_to_name ? (
                <span> · Asignada a {c.assigned_to_name}</span>
              ) : (
                <span> · Sin cuidador asignado</span>
              )}
              {c.unresolved_disease_count > 0 ? (
                <span>
                  {" "}
                  ·{" "}
                  <span className="font-medium text-amber-800 dark:text-amber-300">
                    {c.unresolved_disease_count === 1
                      ? "1 cuadro activo"
                      : `${c.unresolved_disease_count} cuadros activos`}
                  </span>
                </span>
              ) : null}
              <span>
                {" "}
                · Pariciones registradas:{" "}
                <span className="font-medium text-stone-800 dark:text-stone-200">
                  {c.calving_count}
                </span>
              </span>
            </p>
          </li>
        ))}
          </ul>
        )}
      </div>

      <VacasCowEditModal
        cow={editCow}
        open={editCow !== null}
        onClose={() => setEditCow(null)}
      />

      <VacasDiseaseHistoryModal
        cow={historyCow}
        open={historyCow !== null}
        onClose={() => setHistoryCow(null)}
      />

      <VacasCowDiseasesModal
        cow={diseasesCow}
        open={diseasesCow !== null}
        onClose={() => setDiseasesCow(null)}
      />

      <VacasVaccineHistoryModal
        cow={vaccineHistCow}
        open={vaccineHistCow !== null}
        onClose={() => setVaccineHistCow(null)}
      />

      <VacasCowVaccinesModal
        cow={vaccinesCow}
        open={vaccinesCow !== null}
        onClose={() => setVaccinesCow(null)}
      />

      <VacasCowReproductionModal
        cow={repCow}
        open={repCow !== null}
        onClose={() => setRepCow(null)}
      />

      <VacasCowInactiveModal
        cow={inactiveCow}
        open={inactiveCow !== null}
        onClose={() => setInactiveCow(null)}
      />

      <VacasCowExpedienteModal
        cow={expedienteCow}
        open={expedienteCow !== null}
        onClose={() => setExpedienteCow(null)}
      />
    </>
  );
}
