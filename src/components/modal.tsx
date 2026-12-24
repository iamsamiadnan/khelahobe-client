"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

type Props = { title: string; onClose: () => void; children: React.ReactNode };

// The native dialog brings focus trapping and Esc
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-stone-200 bg-white p-4 text-stone-900 shadow-lg backdrop:bg-stone-900/40"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold break-words">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-m-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-stone-600 hover:text-stone-900"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
