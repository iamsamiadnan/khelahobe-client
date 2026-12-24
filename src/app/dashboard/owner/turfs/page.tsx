"use client";

import { useState } from "react";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataList, type Column } from "@/components/data-list";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/skeleton";
import { TurfForm } from "@/components/turf-form";
import { TurfImage } from "@/components/turf-image";
import { api, ApiError, type Turf } from "@/lib/api";
import { capitalize, formatHours, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function OwnerTurfsPage() {
  const { data: turfs, error, reload } = useApi<Turf[]>("/turfs/mine");
  // The open form: a turf to edit, or "new"
  const [editing, setEditing] = useState<Turf | "new">();
  const [deleting, setDeleting] = useState<Turf>();
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();

  function closeDialog() {
    setDeleting(undefined);
    setDeleteError(undefined);
  }

  async function remove(turf: Turf) {
    setBusy(true);
    setDeleteError(undefined);
    try {
      await api(`/turfs/${turf.id}`, "DELETE");
      reload();
      closeDialog();
    } catch (failure) {
      setDeleteError((failure as ApiError).message);
    }
    setBusy(false);
  }

  const columns: Column<Turf>[] = [
    {
      header: "Turf",
      cell: (turf) => (
        <div className="flex items-center justify-end gap-3 lg:justify-start">
          <div className="w-20 shrink-0">
            <TurfImage key={turf.imageUrl} src={turf.imageUrl} name={turf.name} />
          </div>
          <span className="font-medium">{turf.name}</span>
        </div>
      ),
    },
    { header: "City", cell: (turf) => turf.city },
    { header: "Sport", cell: (turf) => capitalize(turf.sport) },
    {
      header: "Price",
      cell: (turf) => <span className="tabular-nums">{formatMoney(turf.pricePerHour)}/hr</span>,
    },
    {
      header: "Hours",
      cell: (turf) => (
        <span className="tabular-nums">{formatHours(turf.openHour, turf.closeHour)}</span>
      ),
    },
    {
      header: "Actions",
      cell: (turf) => (
        <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
          <Button
            variant="secondary"
            aria-label={`Edit ${turf.name}`}
            onClick={() => setEditing(turf)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            aria-label={`Delete ${turf.name}`}
            onClick={() => setDeleting(turf)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if (editing) {
    const turf = editing === "new" ? undefined : editing;
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">{turf ? "Edit turf" : "Add turf"}</h1>
        <TurfForm
          turf={turf}
          onCancel={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">My turfs</h1>
        <Button onClick={() => setEditing("new")}>Add turf</Button>
      </div>
      {error ? (
        <Alert message={error.message} onRetry={reload} />
      ) : !turfs ? (
        <Skeleton />
      ) : turfs.length === 0 ? (
        <EmptyState message="No turfs yet." />
      ) : (
        <DataList columns={columns} rows={turfs} rowKey={(turf) => turf.id} />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          confirmLabel="Delete"
          loading={busy}
          error={deleteError}
          onConfirm={() => remove(deleting)}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
}
