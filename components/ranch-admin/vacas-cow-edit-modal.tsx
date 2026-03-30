"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadRanchersForCowEditAction } from "@/lib/cows/actions";
import { birthDateToInputValue } from "@/lib/cows/date-input";
import type { RancherOption } from "@/lib/cows/queries";
import { EditCowForm, type EditCowFormCow } from "@/components/ranch-admin/edit-cow-form";
import { Modal } from "@/components/ui/modal";

/** Datos de vaca serializables desde el servidor (fechas como string). */
export type CowForModal = {
  id: string;
  ear_tag: string;
  name: string;
  birth_date: string | null;
  assigned_to_user_id: string | null;
  photo_path: string | null;
  ranch_name: string;
  ranch_estado: string;
  ranch_municipio: string;
};

type Props = {
  cow: CowForModal | null;
  open: boolean;
  onClose: () => void;
};

export function VacasCowEditModal({ cow, open, onClose }: Props) {
  const router = useRouter();
  const [ranchers, setRanchers] = useState<RancherOption[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRanchers = useCallback(async (cowId: string) => {
    setLoading(true);
    try {
      const list = await loadRanchersForCowEditAction(cowId);
      setRanchers(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !cow) {
      setRanchers([]);
      return;
    }
    void loadRanchers(cow.id);
  }, [open, cow, loadRanchers]);

  const handleSaved = useCallback(() => {
    router.refresh();
    onClose();
  }, [router, onClose]);

  if (!cow) {
    return null;
  }

  const formCow: EditCowFormCow = {
    id: cow.id,
    ear_tag: cow.ear_tag,
    name: cow.name,
    birthDateInput: birthDateToInputValue(cow.birth_date),
    assigned_to_user_id: cow.assigned_to_user_id,
    photo_path: cow.photo_path,
    ranch_name: cow.ranch_name,
    estado: cow.ranch_estado,
    municipio: cow.ranch_municipio,
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar vaca">
      {loading ? (
        <p className="py-8 text-center text-stone-600 dark:text-stone-400">
          Cargando…
        </p>
      ) : (
        <EditCowForm
          key={`${cow.id}-${cow.photo_path ?? "0"}`}
          cow={formCow}
          ranchers={ranchers}
          variant="modal"
          onCancel={onClose}
          onSaved={handleSaved}
          onPhotoChanged={() => router.refresh()}
        />
      )}
    </Modal>
  );
}
