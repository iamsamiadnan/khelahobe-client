"use client";

import { Alert } from "@/components/alert";
import { DataList, type Column } from "@/components/data-list";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/skeleton";
import { TurfImage } from "@/components/turf-image";
import type { Turf } from "@/lib/api";
import { capitalize, formatHours, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";

const columns: Column<Turf>[] = [
  {
    header: "Turf",
    cell: (turf) => (
      <div className="flex items-center justify-end gap-3 lg:justify-start">
        <div className="w-20 shrink-0">
          <TurfImage src={turf.imageUrl} name={turf.name} sport={turf.sport} />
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
];

export default function OwnerTurfsPage() {
  const { data: turfs, error, reload } = useApi<Turf[]>("/turfs/mine");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">My turfs</h1>
      {error ? (
        <Alert message={error.message} onRetry={reload} />
      ) : !turfs ? (
        <Skeleton />
      ) : turfs.length === 0 ? (
        <EmptyState message="No turfs yet." />
      ) : (
        <DataList columns={columns} rows={turfs} rowKey={(turf) => turf.id} />
      )}
    </div>
  );
}
