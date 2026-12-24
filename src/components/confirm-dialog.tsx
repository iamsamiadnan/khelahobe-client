"use client";

import { useEffect, useId, useRef } from "react";
import { Alert } from "./alert";
import { Button } from "./button";

type Props = {
  title: string;
  confirmLabel: string;
  loading: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// The native dialog brings focus trapping and Esc
export function ConfirmDialog({ title, confirmLabel, loading, error, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onCancel}
      className="m-auto w-[calc(100%-2rem)] max-w-sm space-y-4 rounded-lg border border-stone-200 bg-white p-4 text-stone-900 shadow-lg backdrop:bg-stone-900/40"
    >
      <h2 id={titleId} className="text-lg font-semibold break-words">
        {title}
      </h2>
      {error && <Alert message={error} />}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
