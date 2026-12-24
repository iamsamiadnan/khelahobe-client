"use client";

import { Alert } from "./alert";
import { Button } from "./button";
import { Modal } from "./modal";

type Props = {
  title: string;
  confirmLabel: string;
  loading: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ title, confirmLabel, loading, error, onConfirm, onCancel }: Props) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="space-y-4">
        {error && <Alert message={error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Back
          </Button>
          <Button loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
