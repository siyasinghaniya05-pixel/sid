"use client";

import type { CareerOpening } from "@/types/database";
import { Modal } from "@/components/ui/Modal";
import { CareerApplicationForm } from "@/components/forms/CareerApplicationForm";

interface CareerApplicationModalProps {
  opening: CareerOpening | null;
  onClose: () => void;
}

export function CareerApplicationModal({
  opening,
  onClose,
}: CareerApplicationModalProps) {
  return (
    <Modal
      open={!!opening}
      onClose={onClose}
      title={opening ? `Apply: ${opening.title}` : "Apply"}
      subtitle={opening ? `${opening.type} · ${opening.mode}` : undefined}
      maxWidthClass="max-w-2xl"
    >
      {opening && (
        <CareerApplicationForm
          key={opening.id}
          selectedOpening={opening.title}
          onDone={onClose}
        />
      )}
    </Modal>
  );
}
